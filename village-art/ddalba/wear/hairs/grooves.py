# combed hair, as on the character sheets: long soft grooves that run along every lock. Drawn on the hair itself, not in the flat picture, so they pass over the joins of the picture without a cut.
# python3 village-art/ddalba/wear/hairs/grooves.py [numbers]   from the top of the repository, after hollow.py: hairs/N-2.webp (kept in wear/hairs/shade) + the shapes -> public/village-ddalba/hairs/N-3.webp. Red is the shade as it was, green the grooves (128 is flat)
import sys,os,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from hollow import shape,NAMES,L,V
SRC='village-art/ddalba/wear/hairs/shade/'
def run(i):
    p,n,f,u=shape(NAMES[i]);f=f[(u[f]<=65000).all((1,2))];a=np.asarray(Image.open(SRC+f'{i}-2.webp').convert('L')).astype(np.float32)/255;H,Z=a.shape;uv=u/65000.*[Z,H]
    P=np.zeros((H,Z,3));N=np.zeros((H,Z,3));K=np.zeros((H,Z),bool);G=np.zeros((H,Z,3));gy,gx=np.gradient(gaussian_filter(a,1.6))
    for t in f:
        q=uv[t];lo=np.floor(q.min(0)-1).astype(int).clip(0);hi=(np.ceil(q.max(0)).astype(int)+2).clip(0,[Z,H]);xs,ys=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));x=xs+.5-q[0,0];y=ys+.5-q[0,1];b,c=q[1]-q[0],q[2]-q[0];d=b[0]*c[1]-b[1]*c[0]
        if abs(d)<1e-9:continue
        s=(x*c[1]-y*c[0])/d;r=(b[0]*y-b[1]*x)/d;o=(s>=-.03)&(r>=-.03)&(s+r<=1.03);yy,xx=ys[o],xs[o];w=np.stack([1-s-r,s,r],-1)[o];P[yy,xx]=w@p[t];N[yy,xx]=w@n[t];K[yy,xx]=True
        E=np.stack([p[t[1]]-p[t[0]],p[t[2]]-p[t[0]]],1);J=E@np.linalg.inv(np.stack([b,c],1));G[yy,xx]=np.stack([gx[yy,xx],gy[yy,xx]],-1)@np.linalg.pinv(J) # the slope of the picture, laid on the hair
    e=distance_transform_edt(K);y,x=np.where(K);k=(y%2==0)&(x%2==0);pt=P[y[k],x[k]];nm=N[y[k],x[k]];nm/=L(nm);g=G[y[k],x[k]]*(e[y[k],x[k]]>4)[:,None];g*=np.minimum(1,2./L(g));tr=cKDTree(pt)
    # across a lock both the drawn strands and the round of the lock itself change most: the lock runs at a right angle to that
    d,j=tr.query(pt,56,distance_upper_bound=.034,workers=1);bad=j==len(pt);j=np.where(bad,0,j);w=np.exp(-(d/.015)**2)*((nm[j]*nm[:,None]).sum(-1)>.1);w[bad]=0
    dn=nm[j]-nm[:,None];A=np.einsum('ab,abi,abj->aij',w,g[j],g[j]);B=np.einsum('ab,abi,abj->aij',w,dn,dn);tc=lambda M:np.trace(M,axis1=1,axis2=2)[:,None,None]+1e-9;A=A/(tc(A)+np.median(tc(A))*.3)+.8*B/(tc(B)+np.median(tc(B))*.3)
    for _ in range(3):A=np.einsum('ab,abij->aij',w,A[j])/(w.sum(1)[:,None,None]+1e-9)
    I=np.eye(3)-nm[:,:,None]*nm[:,None];val,vec=np.linalg.eigh(I@A@I);along=np.cross(nm,vec[:,:,2]);along/=L(along)
    rng=np.random.default_rng(i);lo=pt.min(0)-.1;R=.004;S=((np.ptp(pt,0)+.2)/R).astype(int)+2;out=0
    def carry(z,T=30,st=.007):
        s=z.copy();c=np.ones(len(z))
        for sg in(1,-1):
            q=pt.copy();v=along*sg;at=np.arange(len(pt));live=np.ones(len(pt),bool)
            for _ in range(T):
                q=q+v*st;dd,nx=tr.query(q,workers=1);live&=(dd<.02)&((nm[nx]*nm[at]).sum(1)>-.2);at=np.where(live,nx,at);v2=along[at];v=v2*np.where((v2*v).sum(1)<0,-1,1)[:,None];q=pt[at]*.5+q*.5;s+=np.where(live,z[at],0);c+=live
        return s/c
    for sg,wt in((3.9,.80),(2.5,.20)):
        z=gaussian_filter(rng.standard_normal(S).astype(np.float32),sg);z/=z.std();q=carry(map_coordinates(z,((pt-lo)/R).T,order=1));q-=(w*q[j]).sum(1)/(w.sum(1)+1e-9)*.6;out=out+wt*q/q.std()
    w1=np.exp(-(d/.007)**2)*(w>0);out=(w1*out[j]).sum(1)/(w1.sum(1)+1e-9)
    out/=out.std();out=np.where(out<0,-np.abs(out)**1.2,out*.8) # narrow grooves, wide rolls
    y,x=np.where(K);d,j=tr.query(P[y,x],14,workers=1);m=N[y,x];m/=L(m);w=np.exp(-(d/np.maximum(d[:,-1:]*.6,.003))**2)*((nm[j]*m[:,None]).sum(-1)>.1)+1e-6;g=np.zeros((H,Z));g[y,x]=(w*out[j]).sum(1)/w.sum(1)
    dd,ix=distance_transform_edt(~K,return_indices=True);g=np.where(dd<8,g[ix[0],ix[1]],0);g=np.clip(128+g*42,0,255)
    Image.fromarray(np.dstack([a*255,g,g]).round().clip(0,255).astype(np.uint8)).save(V+f'hairs/{i}-3.webp',quality=84,method=6);print(i,'done',len(pt),flush=True)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(3) as q:q.map(run,[int(v) for v in sys.argv[1:]] or range(8),chunksize=1)
