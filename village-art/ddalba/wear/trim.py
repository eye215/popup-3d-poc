# makes the pajamas' piping run in clean lines: moves the edge between cloth and trim, never the shape. Run last, on a finished wear file:
#   python3 trim.py wear-in.js wear-out.js
import sys,json,base64,numpy as np,trimesh
from scipy.sparse import coo_matrix,diags
t=open(sys.argv[1]).read();x=t.index('{',t.index('window.MODELS,'));W,e=json.JSONDecoder().raw_decode(t[x:])
g=lambda m,a,ty,w:np.frombuffer(base64.b64decode(m[a]),ty).reshape(-1,w)
BIG=2.5e-5 # smaller slivers that turn over are not seen, and holding them back leaves the line ragged
for name in('SetPj','PjUp','PjDown'):
    m=W[name];P=g(m,'p','f4',3).astype(float);C=g(m,'c','u1',4);I=g(m,'i','u2',3)
    _,ix,inv=np.unique(P.round(4),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();V=P[ix].copy();F=inv[I];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])
    r=C[:,1]/np.maximum(C[:,0],1).astype(float);kind=np.where(C[:,3]<100,0,np.where((r>.45)&(r<.8),1,2));k=kind[I[:,0]] # cloth, trim, strawberry
    E=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]][np.r_[ok,ok,ok]],axis=1);kk=np.tile(k,3)[np.r_[ok,ok,ok]];u,j,n=np.unique(E,axis=0,return_inverse=True,return_counts=True);j=j.ravel()
    lo=np.full(len(u),9);hi=np.full(len(u),-1);np.minimum.at(lo,j,kk);np.maximum.at(hi,j,kk)
    line=u[(lo==0)&(hi==1)];rim=np.zeros(len(V),bool);rim[u[n==1].ravel()]=True;keep=rim.copy();keep[np.unique(F[k==2])]=True
    N=len(V);adj=lambda q:(lambda a:diags(1/np.maximum(np.asarray(a.sum(1)).ravel(),1))@a)(coo_matrix((np.ones(2*len(q)),(np.r_[q[:,0],q[:,1]],np.r_[q[:,1],q[:,0]])),(N,N)).tocsr())
    L=adj(line);A=adj(u);on=np.bincount(line.ravel(),minlength=N);onl=(on>0)&~keep;near=(A@(on>0).astype(float)>0)&(on==0)&~keep
    body=trimesh.Trimesh(P[ix],F[ok],process=False);X=V.copy();nr=lambda q:trimesh.proximity.closest_point(body,q)[0]
    for a in range(30):
        X[onl]+=.5*((L@X)-X)[onl] if a%2==0 else -.47*((L@X)-X)[onl]
        X[near]+=.3*((A@X)-X)[near]
        if a%6==5:mv=onl|near;X[mv]=nr(X[mv])
    d=np.linalg.norm(X-V,axis=1);lim=.02;X=V+(X-V)*np.minimum(1,lim/np.maximum(d,1e-9))[:,None];mv=onl|near;X[mv]=nr(X[mv])
    G=F[ok];nrm=lambda q:(lambda z:z/np.maximum(np.linalg.norm(z,axis=1,keepdims=True),1e-12))(np.cross(q[G[:,1]]-q[G[:,0]],q[G[:,2]]-q[G[:,0]]));n0=nrm(V) # a triangle that would turn over or tilt goes back
    for a in range(40):
        bad=((nrm(X)*n0).sum(1)<.3)&(np.linalg.norm(np.cross(X[G[:,1]]-X[G[:,0]],X[G[:,2]]-X[G[:,0]]),axis=1)>BIG)
        if not bad.any():break
        z=np.unique(G[bad]);X[z]=V[z]+(X[z]-V[z])*(.5 if a<12 else 0)
    print('still turned',int(bad.sum()))
    print(name,'line',onl.sum(),'moved mean',d[onl].mean().round(4) if onl.any() else 0,'max',d.max().round(4))
    m['p']=base64.b64encode((P+(X-V)[inv]).astype('f4').tobytes()).decode()
open(sys.argv[2],'w').write(t[:x]+json.dumps(W)+t[x+e:])
