# a jeogori is tied with one loop, on the wearer's left: the other loop is tucked into the knot. python3 one.py in.npz in.webp out.npz jeog|red
import sys;from kit import *
class Path:
    def __init__(s,v):s.v=np.array(v)
    def contains_points(s,q):
        r=np.zeros(len(q),bool)
        for (x1,y1),(x2,y2) in zip(s.v,np.roll(s.v,-1,0)):
            c=(y1>q[:,1])!=(y2>q[:,1]);r^=c&(q[:,0]<(x2-x1)*(q[:,1]-y1)/(y2-y1+1e-12)+x1)
        return r
i,pic,o,k=sys.argv[1:];d=np.load(S+i);p,n,f,u=[d[x].astype(float) if x!='f' else d[x].astype(int) for x in('p','n','f','u')]
W=lambda P:[(-.18+.3*x/360,.92-.3*y/360) for x,y in P]
px,tail,lift,to={'jeog':([(41,72),(58,57),(100,51),(146,48),(150,107),(126,118),(100,138),(66,150),(52,132)],(100,120),.003,(163,82)),
 'red':([(35,99),(52,84),(100,69),(133,61),(138,117),(121,128),(100,152),(72,176),(52,162)],(68,125),.003,(155,92))}[k];poly=W(px)
import trimesh;from trimesh.ray.ray_pyembree import RayMeshIntersector as R;from scipy.interpolate import RBFInterpolator
def ring(p,f): # the cloth right beside the loop says how far out the cloth under it lies
    c=np.array(px,float);q=[]
    for g in(5,9,14):
        for i in range(len(c)):
            A0,B0=c[i],c[(i+1)%len(c)];e=B0-A0;m=np.array([e[1],-e[0]])/np.linalg.norm(e)
            for t in np.linspace(0,1,9):q.append(A0+e*t+m*g)
    q=np.array(q);q=q[(q[:,0]<128)&~((q[:,0]>tail[0]-14)&(q[:,1]>tail[1]))];q=q[~Path(px).contains_points(q)];w=np.array(W(q));r=R(trimesh.Trimesh(p,f,process=False));l,i,_=r.intersects_location(np.c_[w,np.full(len(w),2.)],np.tile([0,0,-1.],(len(w),1)),multiple_hits=False);print('ring',len(l),l[:,2].min().round(3),l[:,2].max().round(3));return RBFInterpolator(l[:,:2]*10,l[:,2],smoothing=.05,kernel='thin_plate_spline',degree=1)
p0,f0,u0=p.copy(),f.copy(),u.copy();Q=ring(p,f);H=lambda p:p[:,2]-Q(p[:,:2]*10)
P=Path(poly);inn=lambda p:P.contains_points(p[:,:2])&(H(p)>lift)&(H(p)<.14)
for _ in range(3): # finer where the cut runs
    a=inn(p)[f];x=np.where(a.any(1)&~a.all(1))[0];E={};P2=[p];N2=[n];U2=[u];c=len(p);nf=[]
    # whole neighbourhood, so no gaps open along the split edges
    pos={};key=np.unique(p.round(6),axis=0,return_inverse=True)[1].ravel();ed=set()
    for t in f[x]:
        for q in range(3):ed.add(tuple(sorted((key[t[q]],key[t[(q+1)%3]]))))
    mid={};ap=[];an=[];au=[]
    def m_(a_,b_):
        global c
        z=(min(a_,b_),max(a_,b_))
        if z not in mid:mid[z]=c;c+=1;ap.append((p[a_]+p[b_])/2);v=n[a_]+n[b_];an.append(v/(np.linalg.norm(v)+1e-9));au.append((u[a_]+u[b_])/2)
        return mid[z]
    for t in f:
        s=[tuple(sorted((key[t[q]],key[t[(q+1)%3]]))) in ed for q in range(3)];A_,B_,C_=t
        if not any(s):nf.append(t);continue
        M=[m_(t[q],t[(q+1)%3]) if s[q] else None for q in range(3)];ring=[]
        for q in range(3):
            ring.append(t[q])
            if M[q] is not None:ring.append(M[q])
        if all(s):nf+=[[A_,M[0],M[2]],[M[0],B_,M[1]],[M[2],M[1],C_],[M[0],M[1],M[2]]]
        else:
            st=ring.index(next(M[q] for q in range(3) if M[q] is not None));ring=ring[st:]+ring[:st];nf+=[[ring[0],ring[q],ring[q+1]] for q in range(1,len(ring)-1)]
    p=np.r_[p,ap];n=np.r_[n,an];u=np.r_[u,au];f=np.array(nf)
g=inn(p);x0,y0=W([to])[0];z0=p[(abs(p[:,0]-x0)<.012)&(abs(p[:,1]-y0)<.012)&(p[:,2]>.1),2].max()-.016
a=g[f];kn=np.array([x0,y0]);far=np.linalg.norm(p[f][:,:,:2]-kn,axis=2)
cut=a.any(1)&~a.all(1)&((far*~a).max(1)>{'jeog':.024,'red':.026}[k]);print('cut',cut.sum())
f=f[~a.all(1)&~cut];a=None
# crumbs of the loop that are left lying on the cloth
import scipy.sparse as sp;from scipy.sparse.csgraph import connected_components as CC
key=np.unique(p.round(6),axis=0,return_inverse=True)[1].ravel();e=key[np.r_[f[:,[0,1]],f[:,[1,2]]]];lab=CC(sp.coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(key.max()+1,)*2),directed=False)[1][key[f[:,0]]]
io=P.contains_points(p[:,:2])[f].all(1)
for l in np.unique(lab[io]):
    q=lab==l
    if q.sum()<400:print('crumb',q.sum());f=f[~q];lab=lab[~q]
p[g]=[x0,y0,z0];tri=np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1)>1e-9;f=f[tri]

# a piece of cloth where the loop used to touch the jacket; its picture comes from a whole part of the same jacket
pc=S+pic;im=np.asarray(Image.open(pc).convert('RGB')).astype(float);Z=len(im)
def view(sg,x0,y0,w,h): # colours seen from the front or the back, one pixel = .3/360
    m=trimesh.Trimesh(p0,f0,process=False);X,Y=np.meshgrid(np.arange(w)+x0,np.arange(h)+y0);wo=np.array(W(np.c_[X.ravel(),Y.ravel()]));wo[:,0]*=sg
    l,i,t=R(m).intersects_location(np.c_[wo,np.full(len(wo),2.*sg)],np.tile([0,0,-1.*sg],(len(wo),1)),multiple_hits=False);b=trimesh.triangles.points_to_barycentric(m.triangles[t],l);q=(u0[f0[t]]*b[...,None]).sum(1);I=np.zeros((w*h,3));I[i]=im[np.clip((q[:,1]*Z).astype(int),0,Z-1),np.clip((q[:,0]*Z).astype(int),0,Z-1)];return I.reshape(h,w,3)
bx=np.array(px);X0,Y0=bx.min(0)-6;X1,Y1=bx.max(0)+6;w_,h_=X1-X0,Y1-Y0
from scipy.ndimage import gaussian_filter as gf,distance_transform_edt as edt
yy,xx=np.mgrid[0:h_,0:w_];IN=Path(px).contains_points(np.c_[xx.ravel()+X0,yy.ravel()+Y0]).reshape(h_,w_);out=edt(~IN);rg=(out>1)&(out<6)&(xx+X0<128)&~((xx+X0>tail[0]-14)&(yy+Y0>tail[1]))
fv=view(1,X0,Y0,w_,h_);bk=view(-1,60,60,300,250);best=(1e18,)
for fl in(0,1):
    B0=bk[:,::-1] if fl else bk
    for a_ in range(0,B0.shape[0]-h_,2):
        for b_ in range(0,B0.shape[1]-w_,2):
            c_=B0[a_:a_+h_,b_:b_+w_];e_=((c_[rg]-fv[rg])**2).mean()
            if e_<best[0]:best=(e_,c_)
c_=best[1].copy();print('match',best[0]**.5);lo=fv[rg].mean(0)-c_[rg].mean(0);c_=(c_+lo).clip(0,255)
add={'jeog':96,'red':144}[k];N=Z+add;big=np.zeros((N,N,3));big[:Z,:Z]=im;big[Z:]=im.mean((0,1));big[:,Z:]=im.mean((0,1))
tw=add-8;th=int(round(tw*h_/w_));sm=np.asarray(Image.fromarray(c_.astype('u1')).resize((tw,th),3)).astype(float);big[:th+8,Z:]=np.pad(sm,((4,4),(4,4),(0,0)),mode='edge')
Image.fromarray(big.round().astype('u1')).save(o.replace('.npz','.webp'),lossless=True)
g1=[(x,y) for y in np.linspace(0,h_,22) for x in np.linspace(0,w_,22)];g1=np.array(g1);sc=g1+[X0,Y0];d_=np.array([out[min(int(y),h_-1),min(int(x),w_-1)] for x,y in g1]);wv=np.array(W(sc));z_=Q(wv*10)+.0012-.0035*np.clip((d_-2)/4,0,1);e_=1e-3
nx=-(Q((wv+[e_,0])*10)-Q((wv-[e_,0])*10))/2/e_;ny=-(Q((wv+[0,e_])*10)-Q((wv-[0,e_])*10))/2/e_;nn=np.c_[nx,ny,np.ones(len(nx))];nn/=np.linalg.norm(nn,axis=1)[:,None]
q=np.arange(22*22).reshape(22,22);A_,B_,C_,D_=q[:-1,:-1].ravel(),q[:-1,1:].ravel(),q[1:,:-1].ravel(),q[1:,1:].ravel();pf=np.r_[np.c_[A_,C_,B_],np.c_[B_,C_,D_]];pf=pf[(d_[pf]<8).all(1)]
uv=np.c_[(Z+4+g1[:,0]/w_*tw)/N,(4+g1[:,1]/h_*th)/N];base=len(p);p=np.r_[p,np.c_[wv,z_]];n=np.r_[n,nn];u=np.r_[u*Z/N,uv];g=np.r_[g,np.zeros(len(uv),bool)];f=np.r_[f,pf+base];pt=np.r_[np.zeros(base,bool),np.ones(len(uv),bool)]
use=np.unique(f);re=np.zeros(len(p),int);re[use]=np.arange(len(use));p,n,u,f,pt=p[use],n[use],u[use],re[f],pt[use];print(k,len(p),len(f));z=np.linalg.norm(n,axis=1)<.5;n[z]=[0,0,1];np.savez(o,p=p,n=n.astype('f4'),f=f,u=u.astype('f4'),pt=pt)
