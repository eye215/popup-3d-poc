# the sleep mask again from village-art/parts/sleep-mask.glb, with the ribbon and frill kept round (mask.py had cut it to 5000 triangles).
# It takes the place and the curve of the masks that are already there.
# python3 mask_fine.py masks.json   -> public/village-ddalba/mask-1.js   (masks.json: MODELS.Mask0 and Mask2 of the open map)
import numpy as np,json,base64,os,sys,trimesh
import fast_simplification as fs
from scipy.spatial import cKDTree
from scipy.optimize import minimize
from cut import cut,weld
here=os.path.dirname(os.path.abspath(__file__));TRIS=9000
b=open(here+'/../../parts/sleep-mask.glb','rb').read();q=int.from_bytes(b[12:16],'little');J=json.loads(b[20:20+q]);BV=J['bufferViews']
acc=lambda k,ty,w:np.frombuffer(b,ty,J['accessors'][k]['count']*w,20+q+8+BV[J['accessors'][k]['bufferView']].get('byteOffset',0)).reshape(-1,w)
V=acc(0,'f4',3).astype(float);col=acc(2,'f4',3).clip(0,1)**(1/2.2);w=trimesh.Trimesh(V,acc(3,'u2',1).reshape(-1,3).astype(int),process=False);w.merge_vertices(merge_tex=True,merge_norm=True)
W=np.array(w.vertices)
# the ribbon is as thin as paper and folded, and its back showed through its front: the whole mask is wrapped again as one soft body, and what is narrower than 2*FILL is closed
from scipy.ndimage import distance_transform_edt,gaussian_filter,label,map_coordinates
from skimage.measure import marching_cubes
G_=.0075;FILL=.030;lo_=W.min(0)-.09;dim=np.ceil((W.max(0)+.09-lo_)/G_).astype(int);q_,_=trimesh.sample.sample_surface(trimesh.Trimesh(W,w.faces,process=False),3000000,seed=1);solid=np.zeros(dim,bool);solid[tuple(((q_-lo_)/G_).round().astype(int).T)]=True;lab_,_=label(~solid);solid=lab_!=lab_[0,0,0]
grown=distance_transform_edt(~solid)*G_;air=grown>FILL;e_=gaussian_filter(distance_transform_edt(~air)*G_-distance_transform_edt(air)*G_,.8);v,f,_,_=marching_cubes(e_,FILL-.004,spacing=(G_,)*3);print('wrapped',len(f));v,f=fs.simplify((v+lo_).astype('f4'),f.astype('i4'),target_count=TRIS,agg=3);v=v.astype(float);sm=gaussian_filter(e_,.8);vn_=-np.stack([map_coordinates(g_,((v-lo_)/G_).T,order=1) for g_ in np.gradient(sm)],1)
lum=col.mean(1);cls=np.where(lum<.55,2,np.where(col[:,0]-col[:,1]>.13,1,0));KD=cKDTree(V)
for _ in range(3):cls=np.array([np.bincount(x,minlength=3).argmax() for x in cls[KD.query(V,9)[1]]])
# only the pad itself is cream and only the lashes on it are dark: specks of either on the ribbon and frill looked like holes
E=KD.query(W)[1];ec=cls[E];ed=w.edges_unique;ok=ec!=1;lab=trimesh.graph.connected_component_labels(ed[ok[ed].all(1)],len(W));big=np.bincount(lab[ok]).argmax();bad=ok&(lab!=big);print('specks',bad.sum());cls=np.where(bad[cKDTree(W).query(V)[1]],1,cls)
N=np.array(w.vertex_normals);vn=vn_;vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
for size,far in((.030,.030),(.014,.012)): # small triangles where the lashes and the edge of the pad are drawn
    cen=v[f].mean(1);edge=np.minimum.reduce([np.maximum(cKDTree(V[cls==k]).query(cen)[0],cKDTree(V[cls!=k]).query(cen)[0]) for k in((2,) if size<.02 else(1,2))]);big=np.linalg.norm(v[f]-v[np.roll(f,1,1)],axis=2).max(1)>size;pick=np.where((edge<far+size)&big)[0]
    if len(pick):v,f=trimesh.remesh.subdivide(v,f,face_index=pick)
vn_=-np.stack([map_coordinates(g_,((v-lo_)/G_).T,order=1) for g_ in np.gradient(sm)],1);vn=vn_/(np.linalg.norm(vn_,axis=1)[:,None]+1e-9);print('triangles before the cut',len(f))
tr=[(tuple(v[a]),tuple(vn[a]),0) for a in f];tree=[cKDTree(V[cls==k]) for k in range(3)];inv=[cKDTree(V[cls!=k]) for k in range(3)]
for k in(1,2):tr=cut(tr,k,inv,tree)
p0,n0,k0,F=weld(tr);F=np.array(F);print(len(p0),'points',len(F),'triangles')
# how deep a point lies in a fold, from the shape itself: soft shade of the same colour, no dark side
G=w.vertex_neighbors;S=W.copy()
for _ in range(14):S=np.array([S[g].mean(0) if g else S[i] for i,g in enumerate(G)])
deep=((S-W)*N).sum(1);deep=deep/np.percentile(abs(deep),95);T=cKDTree(W);fold=deep[T.query(p0,6)[1]].mean(1).clip(-1,1);sh=np.where(k0==2,1,.97-.10*fold.clip(0,1)+.03*(-fold).clip(0,1))
D=json.load(open(sys.argv[1]));out={}
for k,s,Y in(('Mask0',.47,1.455),('Mask2',.44,1.415)):
    P=np.frombuffer(base64.b64decode(D[k]['p']),'f4').reshape(-1,3).astype(float);a=np.radians(-15);R=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);O=np.array([0,Y,.15]);Q=(P-O)@R
    bend=lambda c,b_:np.c_[V[:,0]*s,V[:,1]*s,V[:,2]*s+c+b_*(V[:,0]*s)**2]
    c0=np.median(Q[abs(Q[:,0])<.1,2])-np.median(V[abs(V[:,0])<.2,2])*s
    e=min((minimize(lambda t:np.median(cKDTree(bend(*t)).query(Q[::4])[0]),[c0,g],method='Nelder-Mead') for g in(-1.0,-1.2,-1.35)),key=lambda r:r.fun);c,bb=e.x;print(k,'fit',e.x.round(3),'off by',round(e.fun,5))
    out[k]=dict(s=s,y=Y,c=round(c,4),b=round(bb,4))
cc=np.array([[1,.965,.92],[1,1,1],[.40,.20,.24]])[k0]*sh[:,None];e64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
L,H=p0.min(0),p0.max(0)
o=dict(lo=L.round(5).tolist(),hi=H.round(5).tolist(),p=e64(((p0-L)/(H-L)*65535).round().astype('u2')),n=e64(np.c_[(n0*127).round(),np.zeros(len(n0))].astype('i1')),c=e64(np.c_[(cc*255).clip(0,255).round(),np.where(k0==1,0,255)].astype('u1')),i=e64(F.astype('u2')),fit=out)
g=here+'/../../../public/village-ddalba/mask-1.js';open(g,'w').write('window.MASK='+json.dumps(o)+';\n');print(os.path.getsize(g)//1024,'KB')
