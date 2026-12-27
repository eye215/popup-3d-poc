# the soft shade in joints and folds. For every building, and for benches, lamps, tables, the sled, the plane and the cosmetics booth, a box of distances to its nearest surface (0 to 90 cm), which the map reads a little way out from each point:
# on an open wall the next surface is as far as you went, in a corner it is nearer. Run: node shade/dump.cjs <folder>; python3 shade/bake.py <folder>
import sys,json,os,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
src=sys.argv[1];out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/village-ddalba/shade');os.makedirs(out,exist_ok=True)
info=json.load(open(src+'/at.json'));CELL=dict(boutique=.075,booth=.05,fountain=.09,shop=.105,Bench=.035,Lamp=.045,TeaSet=.04,Sled=.035,Plane=.13,JarBooth=.05);TOP=dict(boutique=99,booth=99,fountain=99,shop=6.6);FAR=.9
rng=np.random.default_rng(1);res={}
for k,v in info.items():
    if k not in CELL:continue
    t=np.fromfile(f'{src}/{k}.f32',np.float32).reshape(-1,3,3).astype(float);x,z,c,s=v['at'];a=t[...,0]-x,t[...,2]-z
    t=np.stack([a[0]*c-a[1]*s,t[...,1],a[0]*s+a[1]*c],-1);T=TOP.get(k,99);t=t[t[...,1].min(1)<T];h=CELL[k]
    lo=t.min((0,1))-.40;hi=np.minimum(t.max((0,1)),[99,T,99])+.40;lo[1]=max(lo[1],-.1)
    e1,e2=t[:,1]-t[:,0],t[:,2]-t[:,0];area=np.linalg.norm(np.cross(e1,e2),axis=1)/2;n=np.minimum(np.ceil(area/(h*.30)**2),40000).astype(int)+3
    i=np.repeat(np.arange(len(t)),n);u=rng.random((len(i),2));f=u.sum(1)>1;u[f]=1-u[f];pts=np.concatenate([t[i,0]+e1[i]*u[:,:1]+e2[i]*u[:,1:],t.reshape(-1,3)]).astype(np.float32)
    N=np.ceil((hi-lo)/h).astype(int);g=[lo[q]+(np.arange(N[q])+.5)*h for q in range(3)]
    Z,Y,X=np.meshgrid(g[2],g[1],g[0],indexing='ij');d=cKDTree(pts).query(np.stack([X,Y,Z],-1).reshape(-1,3),distance_upper_bound=FAR,workers=-1)[0]
    d=np.round(np.clip(d/FAR,0,1)*255).astype(np.uint8).reshape(N[2],N[1],N[0]);cols=int(np.ceil(np.sqrt(N[2]*N[1]/N[0])));rows=-(-N[2]//cols)
    im=np.full((rows*N[1],cols*N[0]),255,np.uint8)
    for l in range(N[2]):im[l//cols*N[1]:(l//cols+1)*N[1],l%cols*N[0]:(l%cols+1)*N[0]]=d[l]
    Image.fromarray(im).save(f'{out}/{k}-1.png',optimize=True);res[k]=dict(at=[round(q,5) for q in v['at']],**({'scale':v['scale']} if v.get('scale') else {}),lo=[round(float(q),4) for q in lo],size=[round(float(q*h),4) for q in N],n=[int(q) for q in N],cols=cols)
    print(k,len(t),'triangles',N,im.shape,os.path.getsize(f'{out}/{k}-1.png')//1024,'KB',flush=True)
json.dump(res,open(out+'/seams-1.json','w'),separators=(',',':'))
