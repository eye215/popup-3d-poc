# how far the hair may stand off the head in every direction, under each hat -> room.json
import numpy as np,trimesh,json,base64
from trimesh.ray import ray_pyembree
from scipy.ndimage import maximum_filter,gaussian_filter
C=np.array([0,1.33,.05]);W,Hh=96,48
la=(np.arange(Hh)+.5)/Hh*np.pi-np.pi/2;lo=(np.arange(W)+.5)/W*2*np.pi-np.pi
LO,LA=np.meshgrid(lo,la);D=np.stack([np.sin(LO)*np.cos(LA),np.sin(LA),np.cos(LO)*np.cos(LA)],-1).reshape(-1,3)
def ray(v,f,first):
    m=trimesh.Trimesh(v,f,process=False);loc,ri,_=ray_pyembree.RayMeshIntersector(m).intersects_location(np.tile(C,(len(D),1)),D,multiple_hits=not first)
    d=np.linalg.norm(loc-C,axis=1);r=np.full(len(D),np.nan)
    for i,x in zip(ri,d):r[i]=x if np.isnan(r[i]) else (min if first else max)(r[i],x)
    return r.reshape(Hh,W)
pad=lambda a:np.pad(a,((4,4),(0,0)),'edge')
def soft(a,s):return gaussian_filter(pad(a),s,mode=['nearest','wrap'])[4:-4]
h=np.load('head.npz');R=ray(h['v'],h['f'],False);R=np.where(np.isnan(R),np.nanmin(R),R);R=soft(R,.8)
b=lambda a,k:base64.b64encode(np.clip(np.round(a*k),0,255).astype('u1').tobytes()).decode()
out={'head':b(R,400)}
for n in('bon','win'):
    d=np.load('hatS_%s.npz'%n);r=ray(d['p'],d['f'],True);gap=r-R-.012;y=C[1]+D[:,1].reshape(Hh,W)*r
    ok=~np.isnan(r)&(y>1.0);inv=np.where(ok,1/np.clip(gap,.012,9),0);inv=np.minimum(inv,80)
    print(n,'covered',ok.mean().round(2),'gap',np.nanquantile(gap[ok],[0,.05,.25,.5,.9]).round(3),'front column gap',[None if not ok[i,W//2] else round(float(gap[i,W//2]),2) for i in range(18,46,2)])
    inv=soft(maximum_filter(inv,(3,3),mode=['nearest','wrap']),.8);out[n]=b(inv,3)
json.dump(out,open('room.json','w'));print(R.min().round(2),R.max().round(2))
