"""How deep every point of the winter hat lies, from its shape: between the curls and petals (near), under the rim and the lobes (wide), turned down. Kept as hat-src/shade.webp.
python3 hat_shade.py HAT.json   {p,n,i,u} of MODELS.HatWin in the open map as lists of bytes"""
import json,sys,numpy as np,trimesh,cv2
from pathlib import Path
from trimesh.ray.ray_pyembree import RayMeshIntersector
h=json.load(open(sys.argv[1]));b=lambda k,t:np.frombuffer(bytes(h[k]),t)
p=b('p','<f4').reshape(-1,3).astype(float);n=b('n','i1').reshape(-1,4)[:,:3]/127.;n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;f=b('i','<u2').reshape(-1,3).astype(int);u=b('u','<f4').reshape(-1,2)
X=RayMeshIntersector(trimesh.Trimesh(p,f,process=False));rng=np.random.default_rng(5);near=np.zeros(len(p));wide=near.copy();N=140
for _ in range(N):
    d=rng.normal(size=(len(p),3));d/=np.linalg.norm(d,axis=1)[:,None];d=d+n*1.02;d/=np.linalg.norm(d,axis=1)[:,None]
    q,ri,_t=X.intersects_location(p+n*.004,d,multiple_hits=False);r=np.full(len(p),9.);r[ri]=np.linalg.norm(q-(p+n*.004)[ri],axis=1);near+=np.exp(-(r/.030)**2);wide+=np.exp(-(r/.16)**2)
near/=N;wide/=N;down=np.clip(.35-n[:,1]*.65,0,1);T=1024;im=np.zeros((T,T,3),np.float32);seen=np.zeros((T,T),np.uint8);a=np.c_[near,wide,down].astype(np.float32)
for t in f: # every triangle into the picture
    c=u[t]*T-.5;lo=np.maximum(np.floor(c.min(0)).astype(int)-1,0);hi=np.minimum(np.ceil(c.max(0)).astype(int)+2,T)
    if (hi<=lo).any():continue
    x,y=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));m=np.array([c[1]-c[0],c[2]-c[0]]).T;D=np.linalg.det(m)
    if abs(D)<1e-9:continue
    s=((x-c[0,0])*m[1,1]-(y-c[0,1])*m[0,1])/D;v=(-(x-c[0,0])*m[1,0]+(y-c[0,1])*m[0,0])/D;e=.6/np.sqrt(abs(D));k=(s>=-e)&(v>=-e)&(s+v<=1+e)
    w=np.clip(np.stack([1-s-v,s,v],-1),0,1);w/=w.sum(-1,keepdims=True);im[y[k],x[k]]=(w@a[t])[k];seen[y[k],x[k]]=1
for _ in range(6): # a seam's width further out
    g=cv2.blur(im*seen[...,None],(3,3));w=cv2.blur(seen.astype(np.float32),(3,3));new=(seen==0)&(w>0);im[new]=(g/np.maximum(w,1e-6)[...,None])[new];seen[new]=1
print('near',np.percentile(near,[5,50,95]).round(2),'wide',np.percentile(wide,[5,50,95]).round(2),'covered',seen.mean().round(3))
cv2.imwrite(str(Path(__file__).resolve().parent/'hat-src/shade.webp'),(im*255).clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
