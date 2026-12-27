# python3 village-art/ddalba/wear/pinkboots.py strawberry-pink-heart-boots.glb   from the top of the repository -> boots-2.js, hairs/boot.webp
# needs numpy, scipy, trimesh, fast-simplification, xatlas, opencv, pillow
import sys,json,struct,io,numpy as np
from PIL import Image
f=open(sys.argv[1],'rb').read()
n=struct.unpack('<I',f[12:16])[0];J=json.loads(f[20:20+n]);B=f[28+n:]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']];w={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    st=v.get('byteStride') or np.dtype(t).itemsize*w
    return np.ndarray((a['count'],w),t,B,o,(st,np.dtype(t).itemsize)).copy()
def img(i):v=J['bufferViews'][J['images'][i]['bufferView']];o=v.get('byteOffset',0);return Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB')
out=[]
for m in J['meshes']:
    p=m['primitives'][0];out.append([acc(p['attributes']['POSITION']),acc(p['attributes']['NORMAL']),acc(p['attributes']['TEXCOORD_0']),acc(p['indices']).reshape(-1,3).astype(int)])
# one boot of the file, lighter, with a small picture of its own; the other one is its reflection
import trimesh,fast_simplification as fs,xatlas,base64,json,sys,cv2
from scipy.spatial import cKDTree
K=2.48;P,N,U,F=out[1];P=P.astype(float);print('left x',P[:,0].min(),P[:,0].max())
u,i=np.unique(P.round(6),axis=0,return_inverse=True);i=i.ravel();G=i[F];ok=(G[:,0]!=G[:,1])&(G[:,1]!=G[:,2])&(G[:,0]!=G[:,2]);G=G[ok];FF=F[ok]
def small(n):
    v,g=fs.simplify(u.astype('f4'),G,target_count=n,agg=3);m=trimesh.Trimesh(v,g,process=True);return np.array(m.vertices),np.array(m.faces)
v,g=small(9000)
# never seen: the sole's underside details stay, the inside deep down goes
M=trimesh.Trimesh(v,g,process=False)
R=2048;vm,ix,uv=xatlas.parametrize(v.astype('f4'),g.astype('u4'));print('atlas',len(vm))
# every texel: its place on the light boot -> nearest spot of the full boot -> that one's picture
T=np.asarray(img(1)).astype(np.float32);NM=np.asarray(img(0)).astype(np.float32)
full=trimesh.Trimesh(u,G,process=False);S=1024
pos=np.zeros((S,S,3),np.float32);nor=np.zeros((S,S,3),np.float32);hit=np.zeros((S,S),bool);nv=M.vertex_normals[vm];pv=v[vm]
for t in ix.astype(int):
    q=uv[t]*S-.5;x0,y0=np.floor(q.min(0)-1).astype(int).clip(0);x1,y1=np.ceil(q.max(0)+1).astype(int).clip(0,S-1);X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));a,b,c=q;d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
    if abs(d)<1e-9:continue
    w1=((X-a[0])*(c[1]-a[1])-(c[0]-a[0])*(Y-a[1]))/d;w2=((b[0]-a[0])*(Y-a[1])-(X-a[0])*(b[1]-a[1]))/d;w0=1-w1-w2;m=(w0>-.02)&(w1>-.02)&(w2>-.02)
    if not m.any():continue
    W=np.stack([w0,w1,w2],-1)[m];pos[Y[m],X[m]]=W@pv[t];nor[Y[m],X[m]]=W@nv[t];hit[Y[m],X[m]]=True
q=pos[hit].astype(float)
fc=full.triangles_center;tr=cKDTree(fc);fn=full.face_normals;nn=nor[hit];nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-9
_,cand=tr.query(q,k=12,workers=4);al=(fn[cand]*nn[:,None]).sum(-1);best=np.full(len(q),np.inf);bi=np.zeros(len(q),int);bb=np.zeros((len(q),3))
for k in range(12):
    f_=cand[:,k];t=full.triangles[f_];cp=trimesh.triangles.closest_point(t,q);d=np.linalg.norm(cp-q,axis=1)+np.where(al[:,k]<.2,.004,0);s=d<best;best[s]=d[s];bi[s]=f_[s];bb[s]=np.nan_to_num(trimesh.triangles.points_to_barycentric(t[s],cp[s]),nan=1/3)
bb=bb.clip(0,1);bb/=bb.sum(1)[:,None]+1e-9;tu=(U[FF[bi]]*bb[...,None]).sum(1);H=T.shape[0]
T2=cv2.GaussianBlur(T,(0,0),1.6);col=T2[np.clip((tu[:,1]%1*H).astype(int),0,H-1),np.clip((tu[:,0]%1*H).astype(int),0,H-1)]
im=np.zeros((S,S,3),np.float32);im[hit]=col
# colour runs out past the edges of every piece
o=hit.copy()
for _ in range(12):
    k=np.ones((3,3),np.float32);w=cv2.filter2D(o.astype(np.float32),-1,k);a=cv2.filter2D(im*o[...,None],-1,k);n=(~o)&(w>0);im[n]=a[n]/w[n][:,None];o|=n
im[~o]=im[hit].mean(0)
k=np.clip((im[...,0]-im[...,1]-60)/40,0,1)[...,None]*np.clip((im[...,2]-im[...,1]+45)/30,0,1)[...,None];im=im*(1-k)+(im*[1.02,1.05,1.20]+[6,12,14])*k # a lighter, clearer pink; the brass and the fleece stay

# --- into the map: the size of the lilac boots, on the ground, round the same leg; bends with the foot the way they do
p=pv*K;p[:,1]-=.025*K;p[:,2]-=.032;n=np.nan_to_num(nv);l_=np.linalg.norm(n,axis=1);n[l_<1e-6]=[0,1,0];n/=np.linalg.norm(n,axis=1)[:,None];f=ix.astype(int)
p=np.r_[p,p*[-1,1,1]];n=np.r_[n,n*[-1,1,1]];u2=np.r_[uv,uv];f=np.r_[f,f[:,::-1]+len(pv)]
e64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def js(name,key):
    t=open('public/village-ddalba/'+name).read();x=t.index('{',t.index(key));return json.JSONDecoder().raw_decode(t[x:])[0]
old=js('shoes-2.js','window.MODELS,')['ShoeBoots'];q=np.frombuffer(base64.b64decode(old['p']),'f4').reshape(-1,3)
near=cKDTree(q).query(p)[1]
lo,hi=p.min(0),p.max(0);print(lo.round(3),hi.round(3))
m=dict(b=[round(float(x),5) for x in[*lo,*(hi-lo)]],p=e64(np.round((p-lo)/(hi-lo)*65535).astype('u2')),n=e64((n*127).round().astype('i1')),u=e64(np.round(u2.clip(0,1)*65535).astype('u2')),i=e64(f.astype('u2')),w=e64(near.astype('u2')))
open('public/village-ddalba/boots-2.js','w').write("""/* Pink heart boots. Built by village-art/ddalba/wear/pinkboots.py; the picture is hairs/boot.webp */
{const B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,m="""+json.dumps(m,separators=(',',':'))+""",b=m.b,q=new Uint16Array(B(m.p)),n=new Int8Array(B(m.n)),l=q.length/3,p=new Float32Array(l*3),low=new Float32Array(l*3),N=new Int8Array(l*4),c=new Uint8Array(l*4),i=new Uint16Array(B(m.i)),u=Float32Array.from(new Uint16Array(B(m.u)),x=>x/65535);
for(let j=0;j<l;j++){for(let k=0;k<3;k++){p[j*3+k]=b[k]+q[j*3+k]/65535*b[3+k];N[j*4+k]=n[j*3+k];c[j*4+k]=255}c[j*4+3]=150;
/* under pajama trousers: narrower towards the top, and cut off inside them */
const x=p[j*3],y=p[j*3+1],z=p[j*3+2],w=Math.min(1,Math.max(0,(y-.10)/.10))*.24;low[j*3]=x+(Math.sign(x)*.135-x)*w;low[j*3+1]=y;low[j*3+2]=z+(.10-z)*w}
const cut=[];for(let j=0;j<i.length;j+=3)if([0,1,2].every(k=>p[i[j+k]*3+1]<.30))cut.push(i[j],i[j+1],i[j+2]);
MODELS.ShoePink={p:p.buffer,n:N.buffer,c:c.buffer,i:i.buffer,u:u.buffer};MODELS.PinkLow={...MODELS.ShoePink,p:low.buffer,i:new Uint16Array(cut).buffer};
/* each point follows the foot like the nearest one of the lilac boots */
const o=new Uint8Array(B(RIG.w.ShoeBoots)),g=new Uint16Array(B(m.w)),k=o.length/(atob(MODELS.ShoeBoots.p).length/12),w=new Uint8Array(l*k);for(let j=0;j<l;j++)w.set(o.subarray(g[j]*k,g[j]*k+k),j*k);RIG.w.ShoePink=RIG.w.PinkLow=w.buffer}
""")
Image.fromarray(im.clip(0,255).astype('u1')).resize((768,768),Image.LANCZOS).save('public/village-ddalba/hairs/boot.webp',quality=84,method=6)
