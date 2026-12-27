# the strawberry boutique, shape and colours of the GLB it came as (97 MB, not in the repository): fewer triangles and one picture. Needs xatlas, embreex and pymeshlab.
# python3 boutique.py 딸기-부티크.glb   (from the repository root) writes boutique-1.js and boutique-1.webp
# python3 boutique.py 화장품-부스.glb 24000 JarBooth   writes jarbooth-1.js and jarbooth-1.webp: the cosmetics booth by the sled run, made with Meshy (54 MB, not in the repository), its hot pink brought back to the pastel of the drawing
import sys,json,struct,io,base64,numpy as np,trimesh,xatlas,fast_simplification as fs,pymeshlab as ml
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
OUT='public/village-ddalba/';Z=2048;NAME=sys.argv[3] if len(sys.argv)>3 else 'Boutique';FILE=NAME.lower()+'-1';L=lambda a:np.linalg.norm(a,axis=-1)
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
    return np.frombuffer(B,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
q=J['meshes'][0]['primitives'][0];p=acc(q['attributes']['POSITION']).astype(float);nn=acc(q['attributes']['NORMAL']).astype(float);uv=acc(q['attributes']['TEXCOORD_0']);f=acc(q['indices']).reshape(-1,3).astype(int)
v=J['bufferViews'][J['images'][J['textures'][0]['source']]['bufferView']];o=v.get('byteOffset',0);t=np.asarray(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')).astype(float)
S=t.shape[0]
# one colour for every triangle, from its middle: the corners lie on the picture's seams
m_=uv[f].mean(1);C=t[np.clip((m_[:,1]*S).astype(int),0,S-1),np.clip((m_[:,0]*S).astype(int),0,S-1)];ctr=p[f].mean(1);nf=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);nf/=L(nf)[:,None]+1e-15
u,i=np.unique(p.round(6),axis=0,return_inverse=True);F=i.ravel()[f];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
v,g=u.astype('f4'),F.astype('i4')
for k in(800000,200000):
    v,g=fs.simplify(v,g,target_count=k,agg=2);m=trimesh.Trimesh(v,g,process=True);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();v,g=np.array(m.vertices,'f4'),np.array(m.faces,'i4')
mid=m;s=ml.MeshSet();s.add_mesh(ml.Mesh(v.astype(float),g))
s.meshing_decimation_quadric_edge_collapse(targetfacenum=int(sys.argv[2]) if len(sys.argv)>2 else 28000,preservenormal=True,qualitythr=.3,planarquadric=True);v,g=s.current_mesh().vertex_matrix().astype('f4'),s.current_mesh().face_matrix().astype('i4');print(len(v),len(g),flush=True)
# nobody sees it from below
y0=v[:,1].min();g=g[~((v[g][:,:,1].max(1)<y0+.004))];m=trimesh.Trimesh(v,g,process=True);v,g=np.array(m.vertices),np.array(m.faces)
# soft normals, but hard edges stay hard: corners split where the faces turn more than 50 degrees
fn=np.array(m.face_normals);ar=np.array(m.area_faces);inc=[[] for _ in range(len(v))]
for a_,t_ in enumerate(g):
    for c_ in t_:inc[c_].append(a_)
CN=np.zeros((len(g),3,3))
for a_,t_ in enumerate(g):
    for k,c_ in enumerate(t_):r=np.array(inc[c_]);r=r[fn[r]@fn[a_]>.64];CN[a_,k]=(fn[r]*ar[r,None]).sum(0)
CN/=L(CN)[...,None]+1e-12
key=np.c_[g.reshape(-1),(CN.reshape(-1,3)*60).round().astype(int)];_,first,ix=np.unique(key,axis=0,return_index=True,return_inverse=True);v2=v[g.reshape(-1)[first]];n2=CN.reshape(-1,3)[first];g2=ix.ravel().reshape(-1,3)
at=xatlas.Atlas();at.add_mesh(v2.astype('f4'),g2.astype('u4'),n2.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=1;co.max_cost=4.;po=xatlas.PackOptions();po.resolution=Z;po.padding=8;at.generate(co,po);vm,ix,uv=at[0];uv,ix,vm=np.array(uv),np.array(ix).astype(int),np.array(vm).astype(int);print('charts',at.chart_count,'filled',round(at.utilization,2),len(vm),len(ix),flush=True)
H=np.full((Z,Z),-1);BA=np.zeros((Z,Z,3));px=uv*Z
for a_,t_ in enumerate(ix):
    q=px[t_];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],Z)),np.arange(max(lo[1],0),min(hi[1],Z)));d_=np.stack([xs+.5,ys+.5],-1)-q[0];e1,e2=q[1]-q[0],q[2]-q[0];dt=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(dt)<1e-9:continue
    b1=(d_[...,0]*e2[1]-d_[...,1]*e2[0])/dt;b2=(e1[0]*d_[...,1]-e1[1]*d_[...,0])/dt;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=a_;BA[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
yy,xx=np.where(H>=0);t_=vm[ix[H[yy,xx]]];w=BA[yy,xx];P=(v2[t_]*w[...,None]).sum(1);dn=(n2[t_]*w[...,None]).sum(1);dn/=L(dn)[:,None]+1e-9
dd,i=cKDTree(ctr).query(P,6,workers=-1);al=(nf[i]*dn[:,None]).sum(-1);w8=np.where(al>.3,1.,1e-4)/(dd+.0012);lu=C[i].sum(-1);od=np.argsort(lu,1);cw=np.cumsum(np.take_along_axis(w8,od,1),1);md=(cw<cw[:,-1:]*.5).sum(1);ml=np.take_along_axis(np.take_along_axis(lu,od,1),md[:,None],1);w9=w8*np.exp(-((lu-ml)/60)**2);w9/=w9.sum(1)[:,None];col=(C[i]*w9[...,None]).sum(1);rel=(nf[i]*w9[...,None]).sum(1);rel/=L(rel)[:,None]+1e-9;print('colours',flush=True)
if NAME=='JarBooth':
    R_,G_,B_=col.T;w=(np.clip((R_-G_-40)/60,0,1)*np.clip((B_-G_+25)/25,0,1))[:,None];col=col+(255-col)*np.array([.35,.27,.22])*w
    # the back wall inside, and the snow, are one colour each: the model has smudges of their neighbours on them
    z0=P[:,2];y9=P[:,1]-y0;wall=(dn[:,2]>.9)&(np.abs(P[:,0])<.80)&(y9>.56)&(y9<1.10)&(z0<np.percentile(z0,60)-.0);zs=z0[wall];h_,e_=np.histogram(zs,60);zw=e_[h_.argmax()];wall&=np.abs(z0-zw)<.03;col[wall]=np.median(col[wall],0)
    snow=(y9>1.0)&(dn[:,1]>.12);ref=np.median(col[snow&(dn[:,1]>.8)],0);odd=snow&(np.abs(col-ref).sum(1)>45)&(cKDTree(P[snow&(np.abs(col-ref).sum(1)<25)][::7]).query(P,1,workers=-1)[0]<.012);col[odd]=ref;print('wall',wall.sum(),'snow',odd.sum(),ref)
# soft shadow in the corners and under the snow, measured on a fine grid all over the surface: at the corners of the triangles alone it comes out blotchy on large flat walls
R=RayMeshIntersector(mid);g4=np.where((yy%4==0)&(xx%4==0))[0];mv,mn=P[g4],dn[g4];rng=np.random.default_rng(2);N=64;ry=rng.normal(size=(N,3));ry/=L(ry)[:,None];ao=np.zeros(len(mv))
for a_ in range(0,len(mv),20000):
    pv,pn=mv[a_:a_+20000],mn[a_:a_+20000];c=pn@ry.T;D=np.where(c[...,None]<0,-ry[None],ry[None]).reshape(-1,3);o=np.repeat(pv+pn*.006,N,0);loc,ri,_=R.intersects_location(o,D,multiple_hits=False);di=np.full(len(o),9.);di[ri]=L(loc-o[ri]);w_=np.abs(c);ao[a_:a_+20000]=(np.clip(di.reshape(-1,N)/.22,0,1)*w_).sum(1)/w_.sum(1)
da,ia=cKDTree(mv).query(P,16,workers=-1);wa=np.where((mn[ia]*dn[:,None]).sum(-1)>.6,1.,1e-4)*np.exp(-(da/.014)**2)+1e-9;A=(ao[ia]*wa).sum(1)/wa.sum(1)
kl=np.array([-.35,.75,.55]);kl/=L(kl);sh=(.66+.34*A)*(1+.35*((rel-dn)@kl));x=np.clip(col/255*sh[:,None]**np.array([.8,1.05,1.0]),0,1)
I=np.zeros((Z,Z,3));I[yy,xx]=x;M=np.zeros((Z,Z),bool);M[yy,xx]=True;j=distance_transform_edt(~M,return_distances=False,return_indices=True);I=I[j[0],j[1]];Image.fromarray((I*255).round().astype('u1')).save(OUT+FILE+'.webp',quality=82,method=6)
Q=v2[vm]-[0,y0,0];e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();assert len(vm)<65536
# the picture is read upside down, like the plane's
s='/* '+NAME+', built by village-art/ddalba/landmark/boutique.py */\nwindow.MODELS.'+NAME+'='+json.dumps(dict(p=e(Q.astype('<f4')),n=e(np.c_[(n2[vm]*127).round(),np.zeros(len(vm))].astype('i1')),c=e(np.full((len(vm),4),255,'u1')),i=e(ix.astype('<u2')),u=e(np.c_[uv[:,0],1-uv[:,1]].astype('<f4'))))+';\n'
open(OUT+FILE+'.js','w').write(s);import os;print(len(vm),len(ix),Q.min(0).round(3),Q.max(0).round(3),len(s)//1024,'KB',os.path.getsize(OUT+FILE+'.webp')//1024,'KB')
