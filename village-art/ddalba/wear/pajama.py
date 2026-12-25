# the pajama set: trims painted in, sleeves bent to the character's arms. Reads village-art/parts/pajama.glb, saves pajama.npz for gen.py
import numpy as np,trimesh,fast_simplification as fs,os,sys
from scipy.spatial import cKDTree
SRC=next(q for q in('../../parts/pajama.glb','/home/user/popup-3d-poc/village-art/parts/pajama.glb') if os.path.exists(q))
g=list(trimesh.load(SRC,process=False).geometry.values())[0];v,i=np.unique(np.array(g.vertices).round(6),axis=0,return_inverse=True);f=i.reshape(-1)[g.faces]
v,f=fs.simplify(v.astype('f4'),f.astype('i4'),target_count=9500,agg=3);v=v.astype(float)
# ---- trims, measured on the front view: distance to a line, minus half its width
def line(q,P,r):
    P=np.array(P,float);d=np.full(len(q),9.)
    for a,b in zip(P,P[1:]):t=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1);d=np.minimum(d,np.linalg.norm(q-a-t[:,None]*(b-a),axis=1))
    return d-r
U=lambda L:[(x/833.3-.45,.97-y/833.3) for x,y in L] # pixels of the measuring picture
def trims(p):
    x,y,z=p.T;q=p[:,:2];ax=abs(x);F=lambda d,lo:np.maximum(d,lo-z)
    o=[F(line(q,U([(108,84),(94,185),(112,214),(245,216),(213,258),(222,284),(300,308),(382,350)]),.0125),.0),F(line(q,U([(640,84),(654,188),(638,212),(505,216),(543,258),(534,284),(455,310),(384,350)]),.0125),.0)]
    o.append(np.maximum(abs(y-(.803+.06*(x/.32)**2))-.0125,np.maximum(z+.02,ax-.36))) # collar at the back
    o.append(F(line(q,U([(388,350),(402,400),(402,700),(398,775)]),.010),.1)) # front edge
    a=np.array([.67,.155]);n=np.array([.590,-.807]);s=np.c_[ax,y]-a;o.append(np.maximum(abs(s@n)-.0125,.12-(s@np.array([.807,.590])+.31))) # cuffs
    hl=-.010+.044*(x/.47)**2;o.append(np.maximum(np.maximum(y-hl-.030,hl-.006-y),ax-.50)) # hem
    o.append(F(line(q,U([(462,350),(638,357),(640,545),(615,565),(500,562),(461,520),(462,350)]),.008),.1)) # pocket
    for c in((345,395),(343,522),(343,660)):o.append(F(np.linalg.norm(q-U([c])[0],axis=1)-.044,.1))
    for L in([(385,795),(365,790),(290,810),(250,860),(255,900),(285,917),(320,895),(355,820),(385,795)],[(355,820),(330,900),(313,1005)],[(385,795),(395,790),(470,810),(498,870),(495,900),(470,917),(425,890),(395,820),(385,795)],[(395,820),(420,920),(438,1005)]):o.append(F(line(q,U(L),.0165),.19))
    for c in((313,1030),(438,1030)):o.append(F(np.linalg.norm(q-U([c])[0],axis=1)-.034,.15))
    o.append(abs(y-np.interp(ax,[.0,.05,.20,.35,.50,.645,.70],[-.745,-.745,-.737,-.72,-.682,-.632,-.61]))-.017) # above the frill
    o.append(y-np.interp(ax,[0,.25,.42,.587,.763],[-.955,-.945,-.912,-.868,-.79])-.022) # frill edge
    pink=np.min(o,0);k=(q-U([(554,476)])[0])/.062;h=np.abs(k[:,0]);berry=F((np.hypot(h-.36,np.minimum(k[:,1],.0)*0+k[:,1]-.25)-.50),.1);berry=np.minimum(berry,F(np.maximum(h*.80+(-k[:,1])*.62-.62,k[:,1]-.3),.1));leaf=F(np.minimum(np.hypot(h*1.0,(k[:,1]-.86)*2.2)-.52,np.hypot(h*2.6,(k[:,1]-1.05))-.36),.1)
    return np.c_[pink,berry*.062,leaf*.062]
# make triangles small enough near a trim, then cut them along its border
STAGE=sys.argv[1]
if STAGE=='1':
  tr=v[f]
  for _ in range(5):
      e=np.linalg.norm(tr-np.roll(tr,-1,1),axis=2);d=trims(tr.reshape(-1,3)).reshape(-1,3,3);m=trims(tr.mean(1));near=((np.abs(d).min(1)<e.max(1)[:,None]*.75)|(np.abs(m)<e.max(1)[:,None]*.75)).any(1)&(e.max(1)>.028)
      # split the longest edge everywhere it is shared, so no cracks open
      key=lambda a,b:np.sort(np.stack([np.unique(tr.reshape(-1,3).round(6),axis=0,return_inverse=True)[1].reshape(-1,3)[:,a],np.unique(tr.reshape(-1,3).round(6),axis=0,return_inverse=True)[1].reshape(-1,3)[:,b]],1),1)
      id_=np.unique(tr.reshape(-1,3).round(6),axis=0,return_inverse=True)[1].reshape(-1,3);E=np.sort(np.stack([id_,np.roll(id_,-1,1)],2),2);code=E[:,:,0]*10**7+E[:,:,1];sp=set(code[near][e[near]>.022].tolist());out=[]
      for t,c in zip(tr,code):
          s=[c[a] in sp for a in range(3)];n=sum(s)
          if not n:out.append(t);continue
          M=[(t[a]+t[(a+1)%3])/2 for a in range(3)]
          if n==3:out+=[[t[0],M[0],M[2]],[M[0],t[1],M[1]],[M[2],M[1],t[2]],[M[0],M[1],M[2]]]
          elif n==1:a=s.index(True);out+=[[t[a],M[a],t[(a+2)%3]],[M[a],t[(a+1)%3],t[(a+2)%3]]]
          else:a=(s.index(False)+1)%3;A,B,C=t[a],t[(a+1)%3],t[(a+2)%3];out+=[[M[a],B,M[(a+1)%3]],[A,M[a],M[(a+1)%3]],[A,M[(a+1)%3],C]]
      tr=np.array([np.array(t) for t in out]);print('split',near.sum(),len(tr))
  lab=np.zeros(len(tr),int)
  for k in range(3):
      d=trims(tr.reshape(-1,3))[:,k].reshape(-1,3);T,L=[],[]
      for t,s,l in zip(tr,d,lab):
          if (s>=0).all():T.append(t);L.append(l);continue
          if (s<=0).all():T.append(t);L.append(k+1);continue
          for sg,kk in((-1,k+1),(1,l)):
              P=[]
              for a in range(3):
                  b=(a+1)%3
                  if s[a]*sg>0:P.append(t[a])
                  if (s[a]*sg>0)!=(s[b]*sg>0):P.append(t[a]+(t[b]-t[a])*s[a]/(s[a]-s[b]))
              for m in range(1,len(P)-1):T.append(np.array([P[0],P[m],P[m+1]]));L.append(kk)
      tr,lab=np.array(T),np.array(L)
  print('cut',len(tr),np.bincount(lab))
  P=tr.reshape(-1,3);u,inv=np.unique(P.round(5),axis=0,return_inverse=True);F=inv.reshape(-1,3);ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);F=F[ok];lab=lab[ok]
  # the lining is never seen and would poke through a bent sleeve
  t=u[F];m=t.mean(1);n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12);ax=np.abs(m[:,0]);ed=np.where(m[:,1]>.36,.42-(m[:,1]-.36)*.25,.425+(.36-m[:,1])*.24);sl=(ax>ed)&(m[:,1]>-.12)
  a=np.array([.42,.54,-.01]);b=np.array([.75,.032,-.01]);d=(b-a)/np.linalg.norm(b-a);q=m*np.c_[np.sign(m[:,0]),np.ones((len(m),2))];h=(q-a)@d;rs=q-a-h[:,None]*d;rs[:,0]*=np.sign(m[:,0]);rt=m*[1,0,1.5]
  rad=np.where(sl[:,None],rs,rt);k=(n*rad).sum(1)/np.maximum(np.linalg.norm(rad,axis=1),1e-9);inn=(k<-.25)&np.where(sl,h<.44,(m[:,1]>.03)&(m[:,1]<.50)|(m[:,1]>.03)&(ax>.24)&(m[:,1]<.72))&(lab==0)
  print('lining',inn.sum());dense=trimesh.Trimesh(u,F,process=False);F=F[~inn];lab=lab[~inn];
  from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
  c=cc(coo_matrix((np.ones(2*len(F)),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(u),len(u))),directed=False)[1][F[:,0]];ar=np.linalg.norm(np.cross(u[F[:,1]]-u[F[:,0]],u[F[:,2]]-u[F[:,0]]),axis=1)/2;A_=np.bincount(c,ar);print('pieces',len(np.unique(c)),np.sort(A_)[::-1][:12].round(4));ok=A_[c]>.02;F=F[ok];lab=lab[ok]
  np.savez('pajama_cut.npz',p=u,i=F,l=lab);sys.exit()
q=np.load('pajama_small.npz');u,F,lab=q['p'].astype(float),q['i'],q['l']
# ---- onto the character
S0,W=np.array([.50,.50,.62]),lambda q:q*S0+np.array([0,.63,.15]);A,Bq=W(np.array([.42,.54,-.01])),W(np.array([.75,.032,-.01]));L0=np.linalg.norm(Bq-A);D=(Bq-A)/L0;e2=np.array([0,0,1.]);e1=np.cross(e2,D)
def bent(u,ctrl): # sleeves along a curve, given for the +x side
    w=W(u);x=np.abs(u[:,0]);y=u[:,1];edge=np.where(y>.36,.42-(y-.36)*.25,.425+(.36-y)*.24);on=np.where(y<.33,(x>edge)*1.,np.clip((x-edge)/.09,0,1));on=on*on*(3-2*on)*(y>-.12)
    C=np.array(ctrl,float);ts=np.linspace(0,1,60)[:,None];c=(1-ts)**3*C[0]+3*(1-ts)**2*ts*C[1]+3*(1-ts)*ts**2*C[2]+ts**3*C[3];tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);sg=np.where(u[:,:1]<0,[-1,1,1],1)
    q=w*sg;r=q-A;t=r@D/L0;a,b=r@e1,r@e2;N1=[e1]
    for k in range(1,60):n=N1[-1]-tg[k]*(N1[-1]@tg[k]);N1.append(n/np.linalg.norm(n))
    N1=np.array(N1);N2=np.cross(tg,N1);k=np.clip(t,0,1)*59;j=np.minimum(k.astype(int),58);h=(k-j)[:,None];g=lambda M:M[j]*(1-h)+M[j+1]*h
    z=g(c)+a[:,None]*g(N1)+b[:,None]*g(N2)+(np.maximum(t-1,0)*L0)[:,None]*tg[-1]+(np.minimum(t,0)*L0)[:,None]*tg[0];o=(q+(z-q)*on[:,None])*sg
    lo=np.clip((.42-w[:,1])/.16,0,1)[:,None]*(y[:,None]<-.2);o=o+((o-[0,0,.125])*[0,0,.22]+[0,0,-.012])*lo;return o,np.clip(t/.55,0,1)*on,on
LOW,UP=[A,A+D*.10,[.315,.79,.172],[.338,.735,.182]],[A,A+D*.12,[.335,.765,.17],[.322,.80,.285]]
down,wt,on=bent(u,LOW);up,_,_=bent(u,UP);w=W(u);leg=np.clip((.47-w[:,1])/.12,0,1)*60*np.sign(u[:,0]);leg[on>0]=0
right=(u[:,0]<0)&(on>0);fr=(right[F]&(u[F][:,:,0]<0)).any(1)
q=np.load('pajama_cut.npz');du,dF=q['p'],q['i'];dn=[np.array(trimesh.Trimesh(bent(du,c)[0],dF,process=False).vertex_normals) for c in(LOW,UP)];nr=cKDTree(du).query(u)[1]
bone=np.where(on>0,np.where(wt>0,64+60*wt,0),leg).round();out={}
for nm,pos,sel in(('body',down,~fr),('up',up,fr),('down',down,fr)):
    b=bone*np.where((on>0)&(u[:,0]<0),-1,1);n=dn[nm=='up'][nr]
    # smooth cloth, but keep the crease next to each trim: one normal per point, colour per trim
    f_=F[sel];l_=np.repeat(lab[sel],3);ky,ix,iv=np.unique(np.c_[f_.reshape(-1),l_],axis=0,return_index=True,return_inverse=True);j=f_.reshape(-1)[ix];iv=iv.reshape(-1,3)
    out.update({nm+'_p':pos[j],nm+'_n':n[j],nm+'_k':l_[ix],nm+'_i':iv,nm+'_b':b[j]});print(nm,len(j),len(iv),pos[j].min(0).round(2),pos[j].max(0).round(2))
np.savez('pajama.npz',**out)
