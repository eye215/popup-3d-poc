# the shade each hair throws on the face: under its fringe, beside its side locks. One small picture, eight rows (hair 0..7), read by angle round the head and height.
# python3 village-art/ddalba/wear/hairs/face_shade.py BODY.json   from the top of the repository. BODY.json: {p,i} of MODELS.ChBody in the open map as lists of bytes -> public/village-ddalba/hairs/face-1.webp
import json,sys,numpy as np,trimesh
from PIL import Image
from scipy.ndimage import gaussian_filter
from trimesh.ray.ray_pyembree import RayMeshIntersector
from hollow import shape,NAMES,L,ss
W,H,Y0,Y1,A=128,64,1.00,1.64,2.0 # angle -A..A, height Y0..Y1; the shader knows these numbers
b=json.load(open(sys.argv[1]));p=np.frombuffer(bytes(b['p']),'<f4').reshape(-1,3).astype(float);f=np.frombuffer(bytes(b['i']),'<u2').reshape(-1,3).astype(int);f=f[(p[f][:,:,1]>.97).all(1)&(np.abs(p[f][:,:,0])<.3).all(1)]
T=trimesh.Trimesh(p,f,process=False);R=RayMeshIntersector(T);a=(np.arange(W)+.5)/W*2*A-A;y=Y0+(np.arange(H)+.5)/H*(Y1-Y0);Y,G=np.meshgrid(y,a,indexing='ij');d=np.stack([np.sin(G),0*G,np.cos(G)],-1).reshape(-1,3);o=np.stack([0*Y,Y,0*Y+.14],-1).reshape(-1,3)+d*1.
q,ri,ti=R.intersects_location(o,-d,multiple_hits=False);P=np.full((W*H,3),np.nan);P[ri]=q;miss=np.isnan(P[:,0]);P[miss]=(o-d*.80)[miss];M=d.copy();M[ri]=T.face_normals[ti];M=np.where((M*d).sum(1,keepdims=True)<0,-M,M);M=M+.8*d;M/=L(M)
U=np.array([0,.86,.51]);rng=np.random.default_rng(3);z=rng.normal(size=(260,3));z/=L(z);out=[]
for n in NAMES:
    h,_,g,u=shape(n);g=g[(u[g]<=65000).all((1,2))];X=RayMeshIntersector(trimesh.Trimesh(h,g,process=False));s=np.zeros(W*H);t=0*s
    for v in z: # light from above and in front, so a lock shades what is under and beside it, softer the farther it hangs
        c=np.clip(M@v,0,1)*(.22+3.2*max((v@U-.45)/.55,0)**1.2);q,ri,_=X.intersects_location(P+M*.004,np.tile(v,(W*H,1)),multiple_hits=False);r=np.full(W*H,9.);r[ri]=np.sqrt(((q-P[ri])**2).sum(1));s+=c*np.exp(-(r/(.06 if n in NAMES[:2] else .105))**2);t+=c
    s=gaussian_filter((s/np.maximum(t,1e-6)).reshape(H,W),.8);print(n,np.percentile(s,[10,50,90]).round(2),flush=True);out.append(ss(.08,.55,s))
Image.fromarray((np.concatenate(out)*255).round().astype('u1')).save('public/village-ddalba/hairs/face-1.webp',lossless=True)
