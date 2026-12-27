# the pink fur cape (top 16), from the user's file chibi-animated-v7-strawberry-pink-fur-separate-sleeves.glb (244 MB, too big for the repository). The bones are the file's own.
# python3 -I village-art/ddalba/wear/cape.py THE.glb   from the top of the repository -> public/village-ddalba/cape/: wear/cape-1.bin (same layout as hanbok/clothes-1.bin; wear/cape_drape.py then makes cape/cape-2.bin of it) and cape-0.webp. Needs xatlas and embreex
import json,struct,io,base64,sys,os,mmap,numpy as np,trimesh,xatlas,fast_simplification as fs
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
V='public/village-ddalba/';O=V+'cape/';os.makedirs(O,exist_ok=True);K=1/.47582;Z=1024;FACES=9000;L=lambda a:np.linalg.norm(a,axis=-1)
fh=open(sys.argv[1],'rb');b=mmap.mmap(fh.fileno(),0,access=mmap.ACCESS_READ);n0=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n0]);B0=28+n0
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]);c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];return np.ndarray((a['count'],c),t,b,B0+v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or t.itemsize*c,t.itemsize)).copy()
def tex(i,N=4096):v=J['bufferViews'][J['images'][J['textures'][i]['source']]['bufferView']];o=B0+v['byteOffset'];return np.asarray(Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB').resize((N,N),Image.BOX)).astype(float)
r=open(V+'rig-5.js').read();r=json.JSONDecoder().raw_decode(r[r.index('window.RIG=')+11:])[0];ID={k:i for i,k in enumerate(r['names'])};nb=len(ID);MP=np.array([ID[J['nodes'][x]['name']] for x in J['skins'][0]['joints']])
# --- the three pieces (middle and two sides) as one cloth; the plain facings between them are not needed then
P=[];F=[];NP=[];C=[];W=[];o=0
for m in J['meshes']:
    if not m['name'].startswith('Pink_Fur_'):continue
    q=m['primitives'][0];a=q['attributes'];T=J['materials'][q['material']]['pbrMetallicRoughness']['baseColorTexture']['index']
    if not C:tx=tex(T)
    p=acc(a['POSITION']).astype(float)*K;uv=acc(a['TEXCOORD_0'])%1;w=np.zeros((len(p),nb));j=MP[acc(a['JOINTS_0']).astype(int)];x=acc(a['WEIGHTS_0']).astype(float)
    for k in range(4):np.add.at(w,(np.arange(len(p)),j[:,k]),x[:,k])
    P.append(p);NP.append(acc(a['NORMAL']).astype(float));C.append(tx[(uv[:,1]*4096).astype(int).clip(0,4095),(uv[:,0]*4096).astype(int).clip(0,4095)]);W.append(w/w.sum(1)[:,None]);F.append(acc(q['indices']).reshape(-1,3).astype(int)+o);o+=len(p)
P,F,NP,C,W=map(np.concatenate,(P,F,NP,C,W));NP/=L(NP)[:,None]+1e-9
if (np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])*NP[F].sum(1)).sum(1).mean()<0:F=F[:,::-1]
u,ix=np.unique(P.round(5),axis=0,return_inverse=True);g=ix.ravel()[F];g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
v,f=fs.simplify(u.astype('f4'),g.astype('i4'),target_count=FACES,agg=3);m=trimesh.Trimesh(v,f,process=True);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices()
lab=trimesh.graph.connected_component_labels(m.face_adjacency,node_count=len(m.faces));big=np.bincount(lab);print('pieces',len(big),big[np.argsort(-big)][:8]);m.update_faces(big[lab]>12);m.remove_unreferenced_vertices();v,f=np.array(m.vertices),np.array(m.faces);T=cKDTree(P)
# --- its picture: the file's colours and stitches, with a soft shadow under the collar and the frill
vn=np.array(m.vertex_normals);at=xatlas.Atlas();at.add_mesh(v.astype('f4'),f.astype('u4'),vn.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=Z;po.padding=4;at.generate(co,po);vm,ix,uv=(np.array(x) for x in at[0]);ix=ix.astype(int);vm=vm.astype(int)
H=np.full((Z,Z),-1);BA=np.zeros((Z,Z,3));px=uv*Z
for a_,t in enumerate(ix):
    q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],Z)),np.arange(max(lo[1],0),min(hi[1],Z)));g=np.stack([xs+.5,ys+.5],-1)-q[0];e1,e2=q[1]-q[0],q[2]-q[0];dt=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(dt)<1e-9:continue
    b1=(g[...,0]*e2[1]-g[...,1]*e2[0])/dt;b2=(e1[0]*g[...,1]-e1[1]*g[...,0])/dt;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=a_;BA[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
yy,xx=np.where(H>=0);t=vm[ix[H[yy,xx]]];w=BA[yy,xx];p=(v[t]*w[...,None]).sum(1);dn=(vn[t]*w[...,None]).sum(1);dn/=L(dn)[:,None]+1e-9
d,i=T.query(p,10,workers=-1);w8=np.where((NP[i]*dn[:,None]).sum(-1)>.25,1.,1e-4)/(d+.0008);w8/=w8.sum(1)[:,None];col=(C[i]*w8[...,None]).sum(1);nn=(NP[i[:,:6]]*w8[:,:6,None]).sum(1);nn/=L(nn)[:,None]+1e-9
rng=np.random.default_rng(2);R=RayMeshIntersector(m);N_=48;ry=rng.normal(size=(N_,3));ry/=L(ry)[:,None];o_=np.repeat(v+vn*.004,N_,0);D=np.tile(ry,(len(v),1));c=(D*np.repeat(vn,N_,0)).sum(1);D=np.where(c[:,None]<0,-D,D);loc,ri,_=R.intersects_location(o_,D,multiple_hits=False);di=np.full(len(o_),9.);di[ri]=L(loc-o_[ri]);ao=(np.clip(di/.10,0,1)*abs(c)).reshape(-1,N_).sum(1)/abs(c).reshape(-1,N_).sum(1)
d,i=cKDTree(v).query(p,12,workers=-1);wa=np.where((vn[i]*dn[:,None]).sum(-1)>.3,1.,1e-4)*np.exp(-(d/.014)**2)+1e-9;A=(ao[i]*wa).sum(1)/wa.sum(1);kl=np.array([-.35,.75,.55]);kl/=L(kl)
sh=np.maximum((.86+.14*A**.8)*(1+.42*((nn-dn)@kl))*(.97+.06*(dn@kl)),.45);M=np.zeros((Z,Z),bool);M[yy,xx]=True;j=distance_transform_edt(~M,return_distances=False,return_indices=True);
# the colours: only the pink cloth and the bow change, fleece, embroidery, pearl and gold stay. Cloth, bow
ss=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1));rg=col[:,0]-col[:,1];pk=ss((rg-26)/34)*ss((22-(col[:,1]-col[:,2]))/16);pk=np.where((np.abs(p[:,0])<.09)&(p[:,1]<.79)&(p[:,2]>0),0,pk);lum=col@[.3,.59,.11];mid=np.median(lum[pk>.9]);bow=(pk>.5)&(rg>np.percentile(rg[pk>.9],70))&(np.abs(p[:,0])<.19)&(p[:,2]>.2)&(p[:,1]>.86);z_=np.where((np.abs(p[:,0])<.22)&(p[:,2]>.15)&(p[:,1]>.80))[0];g_=cKDTree(p[z_]).query(p[z_],60,workers=-1)[1];y_=bow[z_].astype(float)
for _ in range(4):y_=(y_[g_].mean(1)>.5).astype(float)
bow[z_]=y_>.5
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def paint(cl,bw):
    c=col
    if cl:t=np.where(bow[:,None],hx(bw),hx(cl));rel=np.clip(lum/np.where(bow,np.median(lum[bow]),mid),.6,1.35)[:,None];c=col*(1-pk[:,None])+np.minimum(t*rel**.8,252)*pk[:,None]
    else:c=col*(1+pk[:,None]*np.array([.05,-.10,-.06]))
    I=np.zeros((Z,Z,3));I[yy,xx]=np.clip(c/255*sh[:,None]**np.array([.85,1.05,1.1])*1.13,0,1)**.93;return Image.fromarray((I[j[0],j[1]]*255).round().astype('u1'))
for k,q in enumerate([(None,None),('#f3a596','#d9584f'),('#bda6e6','#8e6fcb'),('#9bbfb1','#e08a94'),('#c2354a','#a51f38'),('#9eb3cf','#e399aa')]):paint(*q).save(O+f'cape-{k}.webp',quality=84,method=6)
d,i=T.query(v,4);w=1/(d+1e-5);w/=w.sum(1)[:,None];y=((W[i]*w[...,None]).sum(1))[vm]
# --- under it, the white top the shearling jacket has under it too (the points without a picture)
s=open(V+'cream-1.js').read();o=json.JSONDecoder().raw_decode(s[s.index('Object.assign(window.MODELS,')+28:])[0]['Shearling'];D=lambda k,t,n:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,n)
sp,sn,sc,sf,su,sw=D('p','<f4',3),D('n','i1',4),D('c','u1',4),D('i','<u2',3).astype(int),D('u','<f4',2),D('w','u1',8);k=su[:,0]<0;ren=np.cumsum(k)-1;sf=ren[sf[k[sf].all(1)]];j=np.argsort(-y,1)[:,:4];x=np.take_along_axis(y,j,1);x/=x.sum(1,keepdims=True);x=np.floor(x*255+.5);x[:,0]+=255-x.sum(1);j=np.where(x>0,j,0)
p=np.r_[v[vm],sp[k]];n=np.r_[np.c_[(vn[vm]*127).round(),np.zeros(len(vm))],sn[k]].astype('i1');c=np.r_[np.tile([255,255,255,150],(len(vm),1)),sc[k]].astype('u1');f=np.r_[ix,sf+len(vm)];w=np.r_[np.c_[j,x],sw[k]].astype('u1');uv=np.r_[uv,np.zeros((k.sum(),2))]
blob=b'';head={}
def add(q):
    global blob
    blob+=b'\0'*(-len(blob)%4);s=[len(blob),len(q)];blob+=q;return s
lo=p.min(0);sz=p.max(0)-lo;head['Cape']={'b':[round(float(q),6) for q in(*lo,*sz)],'p':add(((p-lo)/sz*65535).round().astype('<u2').tobytes()),'n':add(n.tobytes()),'c':add(c.tobytes()),'u':add((uv*65535).round().astype('<u2').tobytes()),'plain':int(len(vm)),'i':add(f.astype('<u2').tobytes()),'w':add(w.tobytes())}
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open('village-art/ddalba/wear/cape-1.bin','wb').write(struct.pack('<I',len(h))+h+blob);print('cape',len(ix),'faces, white top',len(sf),(len(h)+len(blob))//1024,'KB, picture',os.path.getsize(O+'cape-0.webp')//1024,'KB',p.min(0).round(2),p.max(0).round(2))
# its line in the pattern row, under those of the hanbok; wear/tone.py then makes cape/swatch-3.webp of it
T_=132;old=Image.open('village-art/ddalba/wear/hanbok/swatch-1.webp').convert('RGB');sw=Image.new('RGB',(old.width,old.height+T_),(255,240,245));sw.paste(old,(0,0));X,Y=np.meshgrid(np.linspace(-.13,.13,T_)+.17,np.linspace(.13,-.13,T_)+.84);q=trimesh.Trimesh(v[vm],ix,process=False);l,i,t=RayMeshIntersector(q).intersects_location(np.c_[X.ravel(),Y.ravel(),np.full(T_*T_,3.)],np.tile([0,0,-1.],(T_*T_,1)),multiple_hits=False);at_=(uv[ix[t]]*trimesh.triangles.points_to_barycentric(q.triangles[t],l)[...,None]).sum(1)
for k in range(6):g=np.asarray(Image.open(O+f'cape-{k}.webp').convert('RGB'));I=np.full((T_*T_,3),(255,240,245),'u1');I[i]=g[(at_[:,1]*Z).astype(int).clip(0,Z-1),(at_[:,0]*Z).astype(int).clip(0,Z-1)];sw.paste(Image.fromarray(I.reshape(T_,T_,3)),(k*T_,old.height))
sw.save('village-art/ddalba/wear/swatch-2.webp',quality=86,method=6)
