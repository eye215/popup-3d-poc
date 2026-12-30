"""Residual upper-garment correction: pose compression and surface strain.
No new triangulation or silhouette changes. retain source UV/trim tags,
alternate cup sleeve, and exact boundary weights. Tested against existing clips."""
import sys,json
from pathlib import Path
import numpy as np
from scipy.sparse import csr_matrix
import armpit_stage2 as a
from armpit_stage2_refine import project
from armpit_mesh_polish import load,save
from armpit_local_develop import polish,normalize
from armpit_all_top_audit import setmetric
def measure(m,k):
 p,f,w=m['p'],m['i'],m['w'];center=p[f].mean(1)
 # Ignore tiny UV slivers: require a meaningful rest edge. 5 distinct clips, 9 samples each.
 keep=(center[:,1]>.67)&(center[:,1]<1.06)&(abs(center[:,0])>.12)&(abs(center[:,0])<.37)
 if k=='ChBody':keep&=(m['n'][f,3]>=-69.5).all(1)
 f=f[keep]
 tri=p[f];e0=np.linalg.norm(tri-np.roll(tri,-1,axis=1),axis=2);den=np.maximum(e0,.010)
 area0=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)
 good=area0>3e-5
 total=0;severe=0;collapse=0;peak=0.;area_sum=0.
 for c in a.clips:
  s=[];low=[];ar=[]
  for B in a.P[c]:
   P=a.skin(p,w,B)[f];e=np.linalg.norm(P-np.roll(P,-1,axis=1),axis=2);s.append((e/den).max(1))
   rat=e/np.maximum(e0,1e-7);low.append(np.where(e0>.008,rat,1).min(1))
   ar.append(np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1)/np.maximum(area0,1e-10))
  s=np.max(s,axis=0);low=np.min(low,axis=0);ar=np.min(ar,axis=0);severe+=int((s>2.).sum());collapse+=int(((ar<.30)&good).sum());peak=max(peak,float(s.max()))
  total+=float(np.sum(np.maximum(s-1.35,0)**2+.8*np.maximum(.65-low,0)**2));area_sum+=float(np.sum(np.maximum(.5-ar[good],0)**2))
 return dict(severe=severe,collapse=collapse,peak=round(peak,3),loss=round(total+area_sum*1.5,3))
def optimize(keys,ms,iterations=50,knit_rim=False):
 p=np.vstack([m['p'] for m in ms]);w=np.vstack([m['w'] for m in ms]);offs=np.r_[0,np.cumsum([len(m['p']) for m in ms])]
 # Preserve intentional knit split and held right arm; avoid averaging disconnected patches.
 coords=(p*100000).round().astype('i4');fixed=np.zeros(len(p),bool)
 if keys[0] in ('ChBody','ArmDown'):
  tag=ms[0]['n'][:,3].astype(int);coords=np.c_[coords,np.where(p[:,1]<.90,np.sign(tag)*(1+(abs(tag)>64)),0)]
  if knit_rim:
   if keys[0]=='ChBody':fixed|=tag<64
   else:
    # Only the actual shared rim is anchored. -64 also labels many interior cap vertices.
    from scipy.spatial import cKDTree
    from armpit_all_top_audit import knit
    ob=knit('ChBody');od=knit('ArmDown');r=ob['n'][:,3]==-64
    near=cKDTree(ob['p'][r]).query(od['p'])[0]<.0002
    fixed|=(tag>-64)|((tag==-64)&near)
  else:fixed|=(tag<=64) if keys[0]=='ChBody' else (tag>=-64)
 # protect the original cup sleeve of ChBody, rims, cuffs, bottom, center and decoration.
 fixed|=(np.abs(p[:,0])<.13)|(np.abs(p[:,0])>.35)|(p[:,1]<.68)|(p[:,1]>1.045)
 _,ix=np.unique(coords,axis=0,return_inverse=True);ix=ix.ravel();n=ix.max()+1
 C=csr_matrix((np.ones(len(ix),np.float32),(ix,np.arange(len(ix)))),(n,len(ix)));count=np.asarray(C.sum(1));q=np.asarray(C@p/count,dtype='f4')
 allW=np.asarray(C@a.dense(w)/count,dtype='f4');act=np.flatnonzero(allW.max(0)>.001);W0=allW[:,act].copy();W0/=W0.sum(1,keepdims=True)
 ff=np.vstack([ix[m['i']+offs[i]] for i,m in enumerate(ms)]);ff=ff[(ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2])]
 edge=np.unique(np.sort(np.r_[ff[:,[0,1]],ff[:,[1,2]],ff[:,[2,0]]],axis=1),axis=0);l,r=edge.T;m=len(edge)
 D=csr_matrix((np.tile([1.,-1.],m).astype('f4'),(np.repeat(np.arange(m),2),edge.ravel())),(m,n));DT=D.T.tocsr()
 G=csr_matrix((np.ones(2*m,'f4'),(np.r_[l,r],np.r_[r,l])),(n,n));deg=np.maximum(np.asarray(G.sum(1)),1)
 rest=np.linalg.norm(D@q,axis=1);den=np.maximum(rest,.010)
 poses=[]
 for clip in a.clips:
  ranked=[]
  for B in a.P[clip]:
   T=B[act].astype('f4');V=np.einsum('bcd,nd->nbc',T[:,:3,:3],q)+T[None,:,:3,3]
   L=np.linalg.norm(D@np.einsum('nb,nbc->nc',W0,V),axis=1)
   merit=np.sum(np.maximum(L/den-1.35,0)**2+np.maximum(.70-L/np.maximum(rest,.006),0)**2)
   ranked.append((merit,B))
  poses.extend(B for _,B in sorted(ranked,key=lambda z:z[0],reverse=True)[:2])
 T=np.array(poses,'f4')[:,act];V=np.einsum('tbcd,nd->tnbc',T[:,:,:3,:3],q)+T[:,None,:,:3,3]
 ref=np.argmax(W0,axis=1);absref=V[:,np.arange(n),ref,:].copy();V-=absref[:,:,None,:]
 base=np.einsum('nb,tnbc->tnc',W0,V)+absref
 L0=np.linalg.norm((D@base.transpose(1,0,2).reshape(n,-1)).reshape(m,len(T),3),axis=2)
 high=np.max(L0/den[:,None],axis=1);low=np.min(L0/np.maximum(rest[:,None],.006),axis=1);hot=np.zeros(n,'f4')
 h=np.maximum(np.clip(high-1.35,0,3),np.where(rest>.008,np.clip(.72-low,0,1)*2,0));np.maximum.at(hot,l,h);np.maximum.at(hot,r,h)
 free=hot>.22
 for _ in range(2):free|=(G@free.astype('f4'))>0
 free&=((C@fixed.astype('f4'))==0)
 allowed=(W0>.0001)|((G@(W0>.015).astype('f4'))>0)
 W=project(W0,allowed);W[~free]=W0[~free]
 mv=np.zeros_like(W);v2=np.zeros_like(W)
 # Weighted symmetric strain, with extra weight on vertices that currently collapse or stretch.
 coef=((free[l]|free[r])*(1+np.clip(h*1.2,0,3)))[:,None,None]/den[:,None,None]**2
 for t in range(1,iterations+1):
  pos=np.einsum('nb,tnbc->tnc',W,V)+absref
  delta=(D@pos.transpose(1,0,2).reshape(n,-1)).reshape(m,len(T),3);L=np.linalg.norm(delta,axis=2)
  over=np.maximum(L-1.23*den[:,None],0);under=np.minimum(L-.77*rest[:,None],0)
  g=coef*(over+.88*under)[:,:,None]*delta/np.maximum(L[:,:,None],1e-7)
  gp=(DT@g.reshape(m,-1)).reshape(n,len(T),3).transpose(1,0,2)+(pos-base)*120.
  grad=np.einsum('tnbc,tnc->nb',V,gp)/len(T)/deg+.10*(W-W0)
  grad=np.where(allowed,grad,0);grad-=np.where(allowed,grad.sum(1,keepdims=True)/np.maximum(allowed.sum(1,keepdims=True),1),0)
  mv=.9*mv+.1*grad;v2=.99*v2+.01*grad**2;step=.012*(1-.6*t/iterations)
  W=project(W-step*mv/(1-.9**t)/(np.sqrt(v2/(1-.99**t))+1e-7),allowed);W[~free]=W0[~free]
 full=np.zeros_like(allW);full[:,act]=W;packed=a.pack(full[ix]);packed[~free[ix]]=w[~free[ix]]
 print(keys,'free vertices',int(free.sum()),flush=True)
 return [packed[offs[i]:offs[i+1]] for i in range(len(ms))]
def pick(keys,ms,geom=None,knit_rim=False):
 old=[measure(m,k) for k,m in zip(keys,ms)]
 cand=optimize(keys,ms,knit_rim=knit_rim);variants=[]
 for mix in (.35,.65,1.):
  new=[]
  for m,w in zip(ms,cand):
   v={**m,'w':a.pack((1-mix)*a.dense(m['w'])+mix*a.dense(w))};new.append(v)
  variants.append((f'w{mix}',new))
 if geom is not None:
  # preserve all source materials; move only the validated small underarm offsets.
  for t in (.25,.5):
   vv=[]
   for m,n in zip(ms,geom):
    v={**m,'p':(m['p']+t*(n['p']-m['p'])).astype('f4')}
    nn=m['n'].copy();nn[:,:3]=np.rint(normalize((1-t)*m['n'][:,:3]+t*n['n'][:,:3])*127).astype('i1');v['n']=nn;vv.append(v)
   variants.append((f'p{t}',vv))
 best=ms;bestval=sum(x['loss'] for x in old);chosen='unchanged';newstat=old
 for label,v in variants:
  stat=[measure(m,k) for k,m in zip(keys,v)]
  valid=all(n['severe']<=o['severe']+max(3,o['severe']*.08) and n['peak']<=o['peak']*1.065 and n['collapse']<=o['collapse']+max(5,o['collapse']*.03) for o,n in zip(old,stat))
  total=sum(x['loss'] for x in stat)
  if valid and total<bestval*.997:best,bestval,newstat,chosen=v,total,stat,label
  print(keys,label,stat,'valid',valid,flush=True)
 print('CHOSEN',keys,chosen,old,'->',newstat,flush=True)
 return best,dict(before=old,after=newstat,choice=chosen)
def main():
 b=load(sys.argv[1]);s=dict(np.load(sys.argv[2]));report={}
 for keys in [['ChBody'],['ArmDown'],['TopHood','HoodDown','HoodUp'],['SetPj'],['Jeogori'],['Jeog']]:
  if keys[0] in b:ms=[b[k] for k in keys]
  else:ms=[{q[len(k)+1:]:s[q] for q in s if q.startswith(k+'_')} for k in keys]
  geom=None
  if keys==['SetPj']:
   p,better=polish(ms,'pj',.012)
   if better:geom=p
  new,res=pick(keys,ms,geom);report['+'.join(keys)]=res
  for k,v in zip(keys,new):
   if k in b:b[k]=v
   else:
    for f in ('p','n','w'):
     if f in v:s[k+'_'+f]=v[f]
  save(sys.argv[3],b);np.savez(sys.argv[4],**s);Path(sys.argv[5]).write_text(json.dumps(report,indent=2))
if __name__=='__main__':main()
