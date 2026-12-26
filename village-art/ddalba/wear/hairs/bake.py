# strands, soft shadow and light for one hair, as one grey picture: python3 bake.py K   (0-4 new, 5 long, 6 curly, 7 braids)
import sys,re,json,base64,numpy as np,trimesh,xatlas,time
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
k=int(sys.argv[1]);Z=int(sys.argv[2]) if len(sys.argv)>2 else 1024;L=lambda a:np.linalg.norm(a,axis=-1);T0=time.time();rng=np.random.default_rng(4)
def smooth_tree(T,w,q,n):d,i=T.query(q,n,workers=-1);a=1/(d+.004);return (w[i]*a[...,None]).sum(1)/a.sum(1)[:,None]
if k<5:
    d=np.load('hair%d.npz'%k);P,N,C,F=d['p'],d['n'],d['c'],d['f'];s=np.load('src%d.npz'%k);v,f,occ=s['v'],s['f'],s['occ']
else:
    V='public/';fn,key=[('village/hair2.js','ChHair2'),('village/hair2.js','ChHair'),('village-ddalba/hair3-4.js','ChHair3')][k-5];t=open(V+fn).read();m=re.search(r'"?%s"?\s*:\s*(?=\{)'%key,t);o=json.JSONDecoder().raw_decode(t[m.end():])[0]
    B=lambda a,ty,w:np.frombuffer(base64.b64decode(o[a]),ty).reshape(-1,w);P,N,C,F=B('p','<f4',3).astype(float),B('n','i1',4)[:,:3]/127.,B('c','u1',4).astype(float),B('i','<u2',3).astype(int)
    h=(C[F][:,:,3]<100).all(1);q,inv=np.unique(P.round(5),axis=0,return_inverse=True);f=inv.reshape(-1)[F[h]];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];v=q;m=trimesh.Trimesh(v,f,process=False)
    v,f=trimesh.remesh.subdivide_loop(v,f,1) if False else trimesh.remesh.subdivide(v,f);occ=f
hf=(C[F][:,:,3]<100).all(1);u_=np.unique(f);r=np.full(len(v),-1);r[u_]=np.arange(len(u_));v,f_=v[u_],r[f];m=trimesh.Trimesh(v,f_,process=False);n=np.array(m.vertex_normals);bad=~(L(n)>.5);n[bad]=[0,1,0]
# light on the source: hollows and lumps read from the surface itself, spread evenly over it
import scipy.sparse as sp
e_=m.edges_unique;W_=sp.coo_matrix((np.ones(len(e_)*2),(np.r_[e_[:,0],e_[:,1]],np.r_[e_[:,1],e_[:,0]])),shape=(len(v),)*2).tocsr();dg=np.maximum(np.asarray(W_.sum(1)).ravel(),1);A_=sp.diags(1/dg)@W_;el=np.median(L(v[e_[:,0]]-v[e_[:,1]]))
def flow(x,r):
    for _ in range(int(np.clip((r/el)**2*2.2,1,260))):x=.4*x+.6*(A_@x)
    return x
n=flow(n,.009);n/=L(n)[:,None]+1e-9
hd=np.load('head.npz');src=np.load('src%d.npz'%k)['v'] if k<5 else trimesh.remesh.subdivide(q,inv.reshape(-1)[F[hf]])[0]
O=trimesh.Trimesh(np.r_[src,hd['v']],np.r_[occ,hd['f']+len(src)],process=False);R=RayMeshIntersector(O);S=72;ry=rng.normal(size=(S,3));ry/=L(ry)[:,None];pick=np.arange(len(v)) if len(v)<30000 else rng.permutation(len(v))[:30000]
o=np.repeat(v[pick]+n[pick]*.006,S,0);D=np.tile(ry,(len(pick),1));c=(D*np.repeat(n[pick],S,0)).sum(1);D=np.where(c[:,None]<0,-D,D);c=abs(c);loc,ri,_=R.intersects_location(o,D,multiple_hits=False);di=np.full(len(o),9.);di[ri]=L(loc-o[ri]);a0=(np.clip(di/.20,0,1)*c).reshape(-1,S).sum(1)/(c.reshape(-1,S).sum(1)+1e-9)
T=cKDTree(v);dd,ii=cKDTree(v[pick]).query(v,6,workers=-1);w0=(np.exp(-(dd/.02)**2)+1e-6)*np.clip((n[pick][ii]*n[:,None]).sum(-1),.02,1);ao=(a0[ii]*w0).sum(1)/w0.sum(1);ao=flow(ao,.022)
sub=rng.permutation(len(v))[:22000];TS=cKDTree(v[sub]);kl=np.array([-.35,.75,.55]);kl/=L(kl);lt=np.clip(n@kl*.5+.5,0,1)
def lump(r):x=((v-flow(v,r))*n).sum(1);return flow(np.tanh(x/(np.percentile(abs(x),70)+1e-9)),r*.45)*.5+.5
st=lambda x:np.clip((x-np.quantile(x,.03))/(np.quantile(x,.97)-np.quantile(x,.03)),0,1)
tone=st(.30*lump(.030)+.34*lump(.060)+.40*st(ao)+.14*lt)
# which way the locks run: along the direction that bends least, agreed upon with the neighbours
d,i=T.query(v[sub],40,workers=-1);ns=n[sub];dp=v[i]-v[sub][:,None];dn=n[i]-ns[:,None];good=((n[i]*ns[:,None]).sum(-1)>.35)[...,None];dp=dp*good;dn=dn*good
X=np.cross(ns,[.3,1,.2]);X/=L(X)[:,None];Y=np.cross(ns,X);E=np.stack([X,Y],1);a=np.einsum('nij,nkj->nki',E,dp);b=np.einsum('nij,nkj->nki',E,dn);M=np.linalg.solve(np.einsum('nki,nkj->nij',a,a)+np.eye(2)*1e-7,np.einsum('nki,nkj->nij',a,b));M=(M+M.transpose(0,2,1))/2;w,U=np.linalg.eigh(M@M)
al=np.einsum('ni,nij->nj',U[:,:,0],E);an=np.sqrt(np.maximum(w[:,1],0))-np.sqrt(np.maximum(w[:,0],0));Q=np.einsum('ni,nj->nij',al,al)*np.clip(an/np.quantile(an,.8),0,1.5)[:,None,None];d,i=TS.query(v[sub],26,workers=-1);W=np.exp(-(d/.030)**2)*np.clip((ns[i]*ns[:,None]).sum(-1),0,1)**2
for _ in range(14):Q=np.einsum('nk,nkij->nij',W,Q[i])/W.sum(1)[:,None,None]*.8+Q*.2
Pj=np.eye(3)-np.einsum('ni,nj->nij',ns,ns);Q=np.nan_to_num(Pj@Q@Pj);al=np.linalg.eigh(Q)[1][:,:,2]
# a flat sheet for the picture
vm,ix,uv=xatlas.parametrize(P.astype('f4'),F[hf].astype('u4'),N.astype('f4')) if False else (None,None,None)
at=xatlas.Atlas();hv=np.unique(F[hf]);rr=np.full(len(P),-1);rr[hv]=np.arange(len(hv));at.add_mesh(P[hv].astype('f4'),rr[F[hf]].astype('u4'),N[hv].astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.normal_seam_weight=.5;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=Z;po.padding=4;po.bilinear=True;at.generate(co,po);vm,ix,uv=at[0];uv=np.array(uv);ix=np.array(ix).astype(int);vm=hv[np.array(vm)];print(k,'charts',at.chart_count,'use',round(at.utilization,2) if not hasattr(at.utilization,'__len__') else at.utilization,'points',len(hv),'->',len(vm))
H=np.full((Z,Z),-1);BA=np.zeros((Z,Z,3));px=uv*Z
for a_,t in enumerate(ix):
    q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],Z)),np.arange(max(lo[1],0),min(hi[1],Z)));p=np.stack([xs+.5,ys+.5],-1);e1,e2=q[1]-q[0],q[2]-q[0];dt=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(dt)<1e-9:continue
    g=p-q[0];b1=(g[...,0]*e2[1]-g[...,1]*e2[0])/dt;b2=(e1[0]*g[...,1]-e1[1]*g[...,0])/dt;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=a_;BA[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
yy,xx=np.where(H>=0);tr=vm[ix[H[yy,xx]]];w=BA[yy,xx];p=(P[tr]*w[...,None]).sum(1);nn=(N[tr]*w[...,None]).sum(1);nn/=L(nn)[:,None]+1e-9;print('texels',len(p),round(time.time()-T0,1),'s')
tn=smooth_tree(T,tone[:,None],p,4)[:,0]
def along(m,step):
    base=al[TS.query(p,workers=-1)[1]];tot=tn.copy();cnt=np.ones(len(p))
    for sg in(1,-1):
        q=p.copy();dr=base*sg
        for s_ in range(m):
            q=q+dr*step;j=TS.query(q,3,workers=-1)[1];d_=al[j];d_=d_*np.sign((d_*dr[:,None]).sum(-1))[...,None];d_=d_.mean(1);d_/=L(d_)[:,None]+1e-9;q=q-ns[j[:,0]]*((q-v[sub][j[:,0]])*ns[j[:,0]]).sum(1)[:,None]*.6;dr=d_;w_=(1-s_/m)*np.clip((ns[j[:,0]]*nn).sum(1),0,1);tot+=tone[sub][j].mean(1)*w_;cnt+=w_
    return tot/cnt
tn=.35*tn+.65*along(7,.011)
# strands: noise smeared along the locks. The noise lives in space, so it is the same on both sides of a seam
def field(q,sc,seed):
    g=q*sc;i0=np.floor(g).astype(int);fr=g-i0;fr=fr*fr*(3-2*fr);o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                j=i0+[a,b,c];hsh=np.sin(j[:,0]*127.1+j[:,1]*311.7+j[:,2]*74.7+seed)*43758.5453;o=o+(hsh-np.floor(hsh))*np.where(a,fr[:,0],1-fr[:,0])*np.where(b,fr[:,1],1-fr[:,1])*np.where(c,fr[:,2],1-fr[:,2])
    return o
def smear(step,m,sc,seed):
    tot=field(p,sc,seed);cnt=np.ones(len(p));base=al[TS.query(p,workers=-1)[1]]
    for sg in(1,-1):
        q=p.copy();dr=base*sg
        for s_ in range(m):
            q=q+dr*step;j=TS.query(q,3,workers=-1)[1];d_=al[j];d_=d_*np.sign((d_*dr[:,None]).sum(-1))[...,None];d_=d_.mean(1);d_/=L(d_)[:,None]+1e-9;q=q-ns[j[:,0]]*((q-v[sub][j[:,0]])*ns[j[:,0]]).sum(1)[:,None]*.6;dr=d_;w_=1-s_/m;tot+=field(q,sc,seed)*w_;cnt+=w_
    return tot/cnt
z=lambda x:np.clip((x-x.mean())/x.std(),-2.5,2.5)
fine=z(smear(.008,12,170.,3.));wide=z(smear(.010,14,62.,9.));print('strands',round(time.time()-T0,1),'s')
G=np.clip(.04+.90*tn+(.030*fine+.012*wide)*(.5+.6*tn),0,1);I=np.zeros((Z,Z));I[yy,xx]=G;m_=np.zeros((Z,Z),bool);m_[yy,xx]=True;j=distance_transform_edt(~m_,return_distances=False,return_indices=True);I=I[j[0],j[1]];im=Image.fromarray((I*255).round().astype('u1'));im.save('hair%d.webp'%k,quality=72,method=6)
import os;keep=~hf;rest=np.unique(F[keep]) if keep.any() else np.array([],int);rm=np.full(len(P),-1);rm[rest]=np.arange(len(rest))+len(vm)
idx=np.r_[vm,rest].astype(int);NF=np.r_[ix,rm[F[keep]]] if keep.any() else ix;UV=np.r_[np.c_[uv[:,0],uv[:,1]],np.full((len(rest),2),-1.)];np.savez('tex%d.npz'%k,p=P[idx],n=np.r_[(lambda a:a/(L(a)[:,None]+1e-9))(smooth_tree(T,n,P[vm],4)),N[rest].astype(float)],c=C[idx],f=NF,u=UV);print(k,'picture',os.path.getsize('hair%d.webp'%k)//1024,'KB',len(idx),'points',round(time.time()-T0,1),'s')
