# python bake.py name file.glb : one model of the file, lighter, with a small bright picture of its own -> name.npz, name.png (file's own axes and size)
import sys,json,struct,io,glob,numpy as np,trimesh,xatlas,fast_simplification as fs,cv2
from scipy.spatial import cKDTree
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
IT=dict(jeo=(11000,1024),skirt=(12000,1024),boot=(5500,1024),nori=(3000,512),ear=(5000,768),bag=(4000,768)) # triangles, size of the picture
k=sys.argv[1];NT,S=IT[k];f=open(sys.argv[2],'rb').read();n=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+n]);B=f[28+n:]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];w={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);z=np.dtype(t).itemsize
    return np.ndarray((a['count'],w),t,B,o,(v.get('byteStride') or z*w,z)).copy()
def img(i):v=J['bufferViews'][J['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')
q=J['meshes'][0]['primitives'][0];P=acc(q['attributes']['POSITION']).astype(float);U=acc(q['attributes']['TEXCOORD_0']);F=acc(q['indices']).reshape(-1,3).astype(int)
u,i=np.unique(P.round(6),axis=0,return_inverse=True);i=i.ravel();G=i[F];ok=(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2]);G=G[ok];FF=F[ok]
v,g=fs.simplify(u.astype('f4'),G,target_count=NT,agg=7);m=trimesh.Trimesh(v,g,process=True);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();v,g=np.array(m.vertices),np.array(m.faces);vn=np.array(m.vertex_normals)
at=xatlas.Atlas();at.add_mesh(v.astype('f4'),g.astype('u4'),vn.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=S;po.padding=3;at.generate(co,po);vm,ix,uv=(np.array(x) for x in at[0]);vm=vm.astype(int);ix=ix.astype(int)
nv=np.nan_to_num(vn[vm]);l=np.linalg.norm(nv,axis=1);nv[l<1e-6]=[0,1,0];nv/=np.linalg.norm(nv,axis=1)[:,None];pv=v[vm]
pos=np.zeros((S,S,3),np.float32);nor=np.zeros((S,S,3),np.float32);hit=np.zeros((S,S),bool)
for t in ix:
    a,b,c=q=uv[t]*S-.5;x0,y0=np.floor(q.min(0)-1).astype(int).clip(0);x1,y1=np.ceil(q.max(0)+1).astype(int).clip(0,S-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9:continue
    w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2;o=(w0>-.02)&(w1>-.02)&(w2>-.02);W=np.stack([w0,w1,w2],-1)[o];pos[Y[o],X[o]]=W@pv[t];nor[Y[o],X[o]]=W@nv[t];hit[Y[o],X[o]]=True
p=pos[hit].astype(float);nn=nor[hit].astype(float);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9
full=trimesh.Trimesh(u,G,process=False);fn=full.face_normals;tri=full.triangles;_,cand=cKDTree(full.triangles_center).query(p,k=10,workers=2);al=(fn[cand]*nn[:,None]).sum(-1);best=np.full(len(p),np.inf);bi=np.zeros(len(p),int);bb=np.zeros((len(p),3))
R=np.abs(P).max()
for j in range(10):
    f_=cand[:,j];t=tri[f_];cp=trimesh.triangles.closest_point(t,p);d=np.linalg.norm(cp-p,axis=1)+np.where(al[:,j]<.2,.04*R,0);s=d<best;best[s]=d[s];bi[s]=f_[s];bb[s]=np.nan_to_num(trimesh.triangles.points_to_barycentric(t[s],cp[s]),nan=1/3)
bb=bb.clip(0,1);bb/=bb.sum(1)[:,None]+1e-9;tu=(U[FF[bi]]*bb[...,None]).sum(1);T=np.asarray(img(J['textures'][J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source'])).astype(np.float32)
H=T.shape[0];T=cv2.GaussianBlur(T,(0,0),H/2600);c=T[np.clip((tu[:,1]%1*H).astype(int),0,H-1),np.clip((tu[:,0]%1*H).astype(int),0,H-1)].astype(float)
fv=(full.vertex_normals[G[bi]]*bb[...,None]).sum(1);fv/=np.linalg.norm(fv,axis=1)[:,None]+1e-9
np.savez(k+'.npz',p=pv,n=nv,u=uv,f=ix,hit=hit,c=c,q=p,nn=nn,fv=fv);print(k,len(pv),len(ix),hit.mean().round(2),np.percentile(c,[5,50,95],axis=0).round().tolist())
