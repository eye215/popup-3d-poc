import numpy as np,trimesh,sys,fast_simplification as fs
from collections import defaultdict
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components as CC
from trimesh.ray.ray_pyembree import RayMeshIntersector
L=lambda a:np.linalg.norm(a,axis=-1)
k=int(sys.argv[1]);d=np.load('al%d.npz'%k);v,f=d['v'].astype(float),d['f'];sk=np.load('seg%d.npz'%k)['skin'];lab=np.load('acc%d.npz'%k)['lab'].copy()
lab=np.where(lab>0,lab,np.where(sk,-1,0));m=trimesh.Trimesh(v,f,process=False);A=m.area_faces;adj=m.face_adjacency;N=len(f)
el=L(v[m.face_adjacency_edges[:,0]]-v[m.face_adjacency_edges[:,1]])
G=csr_matrix((np.r_[el,el],(np.r_[adj[:,0],adj[:,1]],np.r_[adj[:,1],adj[:,0]])),(N,N));ks=np.unique(lab)
def scraps(lab,mn):
    for _ in range(3):
        e=adj[lab[adj[:,0]]==lab[adj[:,1]]];_,l=CC(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(N,N)),False);a=np.bincount(l,A);bad=np.where(a[l]<mn)[0]
        votes=np.stack([G@(lab==q).astype(float) for q in ks],1);votes[np.arange(N),np.searchsorted(ks,lab)]=0
        S=csr_matrix((np.ones(N),(l,np.arange(N))),(l.max()+1,N))@votes;ok=S[l].sum(1)>0;to=ks[S[l].argmax(1)];b=bad[ok[bad]];lab=lab.copy();lab[b]=to[b]
    return lab
lab=scraps(lab,.0035)
for _ in range(12): # straighten the cut: every face goes with most of its border
    votes=np.stack([G@(lab==q).astype(float) for q in ks],1);own=votes[np.arange(N),np.searchsorted(ks,lab)];b=votes.argmax(1);lab=np.where(votes.max(1)>own*1.001,ks[b],lab)
lab=scraps(lab,.0035)
# slide the points of the cut until it runs smoothly
bd=lab[adj[:,0]]!=lab[adj[:,1]];E=m.face_adjacency_edges[bd];nb=defaultdict(set)
for a,b in E:nb[a].add(b);nb[b].add(a)
ids=np.array([a for a in nb if len(nb[a])==2]);pr=np.array([list(nb[a]) for a in ids]);v2=v.copy()
for _ in range(14):v2[ids]=v2[ids]*.5+v2[pr].mean(1)*.5
mv=v2-v;w=np.zeros(len(v));w[ids]=1;ve=m.edges_unique;Vn=csr_matrix((np.ones(2*len(ve)),(np.r_[ve[:,0],ve[:,1]],np.r_[ve[:,1],ve[:,0]])),(len(v),len(v)));dg=np.maximum(np.asarray(Vn.sum(1)).ravel(),1);fixed=np.zeros(len(v),bool);fixed[ids]=True;u=mv.copy()
for _ in range(8):u=np.where(fixed[:,None],mv,(Vn@u)/dg[:,None])
v=v+u
hh_=np.load('head.npz');q=hh_['v'][np.unique(hh_['f'])];q=q[(q[:,1]>1.12)&~((abs(q[:,0])>.27)&(q[:,1]<1.36))];O_=np.array([0,1.36,.13]);qr=L(q-O_);tr=cKDTree((q-O_)/qr[:,None])
def lift(v,fv,gap=.018):
    # how far the outside of the hair sits from the scalp in each direction; short places raise their whole neighbourhood, so the locks keep their shape
    n=6000;a=np.arange(n)+.5;ph=np.arccos(1-2*a/n);th=np.pi*(1+5**.5)*a;U_=np.stack([np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)],1);U_=U_[U_[:,1]>-.45]
    w,i=tr.query(U_,8);w=1/(w+.01);R=(qr[i]*w).sum(1)/w.sum(1)
    I=RayMeshIntersector(trimesh.Trimesh(v,fv,process=False));loc,ri,_=I.intersects_location(np.tile(O_,(len(U_),1))+U_*1.4,-U_,multiple_hits=False)
    E=np.full(len(U_),np.nan);E[ri]=((loc-O_)*U_[ri]).sum(1);need=np.where(np.isnan(E)|(E<R-.14),0,np.clip(R+gap-E,0,.14))
    T_=cKDTree(U_);D=np.array([need[x].max() for x in T_.query_ball_point(U_,.10)]);B_=T_.query_ball_point(U_,.30);G_=np.array([np.average(D[x],weights=np.exp(-((U_[x]-U_[c])**2).sum(1)/(2*.11**2))) for c,x in enumerate(B_)])
    d=v-O_;l=L(d);u=d/l[:,None];w,i=T_.query(u,6);w=1/(w+.01);p=(G_[i]*w).sum(1)/w.sum(1);t=np.clip((v[:,1]-1.12)/.14,0,1);print(k,'raise max',p.max().round(3));return v+u*(p*t*t*(3-2*t))[:,None]
for _ in range(3):v=lift(v,f[lab>=0])
m=trimesh.Trimesh(v,f,process=False);A=m.area_faces;fnr=m.face_normals
h=np.load('head.npz');hm=trimesh.Trimesh(h['v'],h['f'],process=False);hm.remove_unreferenced_vertices();hs,hi=trimesh.sample.sample_surface(hm,60000,seed=1);hT=cKDTree(hs);hn=hm.face_normals[hi]
def loops(F):
    s=set(map(tuple,np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]));nx=defaultdict(list);[nx[b].append(a) for a,b in s if (b,a) not in s];o=[]
    while nx:
        a=next(iter(nx));p=[a]
        while True:
            b=nx[p[-1]].pop()
            if not nx[p[-1]]:del nx[p[-1]]
            if b==a or b not in nx:break
            p.append(b)
        if len(p)>4:o.append(np.array(p))
    return o
P,Nn,F,K=[],[],[],[];base=0
def piece(F0,q,target):
    global base
    sf=F0;vn=np.zeros((len(v),3));w=fnr[lab==q]*A[lab==q][:,None]
    for j in range(3):np.add.at(vn,sf[:,j],w)
    us=np.unique(sf);vn[us]/=L(vn[us])[:,None]+1e-12
    # the hair is closed: under the pins with a soft cap, along the face with a rim that dives into the head
    PV,NV,FV=[v],[vn],[sf];b0=len(v)
    for lp in loops(sf):
        X=v[lp];ce=X.mean(0);z=vn[lp].mean(0);z/=L(z)+1e-9;peri=L(X-np.roll(X,1,0)).sum()
        other=np.unique(lab[np.isin(f,lp).any(1)]);pin=q==0 and (other>0).mean()>0 and not (other<0).any() and peri<1.2
        if pin:
            n=len(lp);R=L(X-ce).mean();r=[ce+(X-ce)*t+z*R*.10*(1-t*t) for t in(.7,.4)]+[(ce+z*R*.10)[None]];PV+=r;NV+=[np.tile(z,(n,1))]*2+[z[None]];idx=[lp,b0+np.arange(n),b0+n+np.arange(n)]
            for a_,b_ in zip(idx[:-1],idx[1:]):FV+=[np.c_[np.roll(a_,-1),a_,b_][:, [1,0,2]],np.c_[np.roll(a_,-1),b_,np.roll(b_,-1)][:, [0,2,1]]] 
            FV.append(np.c_[idx[2],np.roll(idx[2],-1),np.full(n,b0+2*n)]);b0+=2*n+1
        else:
            i=hT.query(X,8)[1];hh=hn[i].mean(1);hh/=L(hh)[:,None]+1e-9
            if q>0:hh=np.tile(z,(len(X),1))
            Y=X-hh*(.030 if q<=0 else .02);PV.append(Y);NV.append(vn[lp]);a_=lp;b_=b0+np.arange(len(lp));FV+=[np.c_[a_,np.roll(a_,-1),b_],np.c_[np.roll(a_,-1),np.roll(b_,-1),b_]];b0+=len(lp)
    PV,NV,FV=np.concatenate(PV),np.concatenate(NV),np.concatenate(FV);u_,inv=np.unique(FV,return_inverse=True);PV,NV,FV=PV[u_],NV[u_],inv.reshape(-1,3)
    a,b=fs.simplify(PV.astype('f4'),FV.astype('i4'),target_count=min(target,len(FV)-2),agg=3);a=a.astype(float);_,j=cKDTree(PV).query(a,3);nn=NV[j].sum(1);nn/=L(nn)[:,None]+1e-9
    P.append(a);Nn.append(nn);F.append(b+base);K.append(np.full(len(a),q));base+=len(a);print(k,'piece',q,len(b),'triangles')
piece(f[lab==0],0,12500)
for q in ks[ks>0]:
    ar=A[lab==q].sum();piece(f[lab==q],q,int(np.clip(ar*(22000 if k==3 else 11000),220,1100)))
P,Nn,F,K=map(np.concatenate,(P,Nn,F,K))
# soft shadow, as on the braids
ho=hm;occ=trimesh.Trimesh(np.r_[v,hm.vertices],np.r_[f[lab>=0],hm.faces+len(v)],process=False);R=RayMeshIntersector(occ);r=np.random.default_rng(0).normal(size=(64,3));r/=L(r)[:,None];O=np.repeat(P+Nn*.005,64,0);D=np.tile(r,(len(P),1));s=(D*np.repeat(Nn,64,0)).sum(1);D=np.where(s[:,None]<0,-D,D);s=abs(s)
loc,ri,_=R.intersects_location(O,D,multiple_hits=False);dist=np.full(len(O),9.);dist[ri]=L(loc-O[ri]);vis=np.clip(dist/.28,0,1);ao=(vis*s).reshape(-1,64).sum(1)/s.reshape(-1,64).sum(1)
key=np.array([-.35,.75,.55]);key/=L(key);lt=np.clip(Nn@key*.5+.5,0,1);sh=np.clip((.25+.85*ao)*(.62+.45*lt),0,1);B=K>0;hd=~B
X=v[np.unique(f[lab==0])];XN=m.vertex_normals[np.unique(f[lab==0])];XT=cKDTree(X)
def bulge(rad):
    o=np.zeros(len(P))
    for a,q in enumerate(XT.query_ball_point(P,rad)):
        q=np.array(q,int);q=q[(XN[q]@Nn[a])>-.3] if len(q) else q;o[a]=((P[a]-X[q].mean(0))@Nn[a])/rad if len(q) else 0
    return o
rk=lambda x:np.interp(x,np.quantile(x[hd],np.linspace(0,1,21)),np.linspace(0,1,21));q=rk(.36*rk(bulge(.03))+.26*rk(bulge(.07))+.22*rk(ao)+.16*rk(lt))
T=cKDTree(P)
for _ in range(2):w,nn=T.query(P,9);same=((Nn[nn]*Nn[:,None]).sum(-1)>.6)/(w+.01);q=(q[nn]*same).sum(1)/same.sum(1)
ramp=np.array([[110,56,70],[117,86,92],[123,124,121],[129,166,155],[137,216,196.]]);C=np.stack([np.interp(q,[0,.25,.5,.75,1],ramp[:,j]) for j in range(3)],1);Al=np.full(len(P),60)
tone=np.array([255,214,112.]) if k==3 else np.array([255,236,226.]);bs=np.clip(sh[B]*1.12,.35,1.03)[:,None];C[B]=tone*np.power(bs,np.array([.55,.95,.85]));Al[B]=200 if k else 240
np.savez('src%d.npz'%k,v=v,f=f[lab==0],occ=f[lab>=0]);np.savez('hair%d.npz'%k,p=P,n=Nn,c=np.c_[C.clip(0,255).round(),Al],f=F,k=K);print(k,len(P),'points',len(F),'triangles',P.min(0).round(2),P.max(0).round(2))
