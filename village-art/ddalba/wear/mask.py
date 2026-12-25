# sleep mask for the three hair styles, made from village-art/parts/sleep-mask.glb with its frill kept.
# It rests on the front of the hair: curved around the head from side to side, but never folded over the top.
# python3 mask.py old-wear.js new-wear.js   (run after gen.py; replaces Mask0..2)
import numpy as np,json,base64,glob,os,sys,trimesh
import fast_simplification as fs
from scipy.spatial import cKDTree
here=os.path.dirname(os.path.abspath(__file__));pub=here+'/../../../public/';M={}
SIZE=[.47,.47,.44];Y=[1.455,1.46,1.415];TILT=[15,15,15];GAP=[.030,.012,.008];TRIS=5000
def read(f):
    t=open(f).read();x=t.index('{',t.index('window.MODELS,'));M.update(json.JSONDecoder().raw_decode(t[x:])[0]);return t
for f in('village/people.js','village/hair2.js'):read(pub+f)
read(glob.glob(pub+'village-ddalba/hair3-*.js')[0]);t=read(sys.argv[1]);B=lambda k,q,ty,w:np.frombuffer(base64.b64decode(M[k][q]),ty).reshape(-1,w)
b=open(here+'/../../parts/sleep-mask.glb','rb').read();q=int.from_bytes(b[12:16],'little');J=json.loads(b[20:20+q]);BV=J['bufferViews']
acc=lambda k,ty,w:np.frombuffer(b,ty,J['accessors'][k]['count']*w,20+q+8+BV[J['accessors'][k]['bufferView']].get('byteOffset',0)).reshape(-1,w)
V=acc(0,'f4',3).astype(float);col=acc(2,'f4',3).clip(0,1)**(1/2.2);FA=acc(3,'u2',1).reshape(-1,3).astype(int)
w=trimesh.Trimesh(V,FA,process=False);w.merge_vertices(merge_tex=True,merge_norm=True);v,f=fs.simplify(np.array(w.vertices,'f4'),np.array(w.faces,'i4'),target_count=TRIS,agg=5);m=trimesh.Trimesh(v,f,process=False);v=v.astype(float)
# three plain colours: cream, pink, lashes
lum=col.mean(1);cls=np.where(lum<.55,2,np.where(col[:,0]-col[:,1]>.13,1,0));KD=cKDTree(V);
for _ in range(2):cls=np.array([np.bincount(x,minlength=3).argmax() for x in cls[KD.query(V,9)[1]]])
MED=[np.median(col[cls==k],0) for k in range(3)];print('classes',np.bincount(cls),np.round(MED,2))
from cut import cut,weld
N=np.array(w.vertex_normals);vn=N[cKDTree(np.array(w.vertices)).query(v,4)[1]].mean(1);vn/=np.linalg.norm(vn,axis=1)[:,None]+1e-9
tr=[(tuple(v[a]),tuple(vn[a]),0) for a in f];tree=[cKDTree(V[cls==k]) for k in range(3)];inv=[cKDTree(V[cls!=k]) for k in range(3)]
for k in(1,2):tr=cut(tr,k,inv,tree)
p0,n0,k0,F=weld(tr);print(len(p0),'points',len(F),'triangles')
def rays(P,T,o,d): # first hit of rays o+s*d
    a,b,c=(P[T[:,k]] for k in range(3));e,g_=b-a,c-a;h=np.cross(d,g_);z=(e*h).sum(1);z=np.where(abs(z)<1e-9,1e-9,z);out=np.full(len(o),np.nan)
    for i,q0 in enumerate(o):
        q=q0-a;u=(q*h).sum(1)/z;r=np.cross(q,e);s=(r@d)/z;x=(g_*r).sum(1)/z;k=(u>=0)&(s>=0)&(u+s<=1)&(x>0)
        if k.any():out[i]=x[k].min()
    return out
e64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
for j,hk in enumerate(['ChHair2','ChHair','ChHair3']):
    P=B(hk,'p','f4',3).astype(float);c=B(hk,'c','u1',4);T=B(hk,'i','u2',3).astype(int);T=T[(c[T,3]<90).all(1)]
    a=np.radians(-TILT[j]);R=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]);O=np.array([0,Y[j],.15]);Q=(P-O)@R # the mask's own frame
    s=SIZE[j];X=np.linspace(-.30,.30,25);W=np.linspace(-.20,.32,17)*s;G=np.array([[x,y,3.] for x in X for y in W]);H=3-rays(Q,T,G,np.array([0,0,-1.])).reshape(25,17);H=np.nanmax(np.fmax(H,H[::-1]),1)
    A=np.c_[np.ones(25),X**2];co=np.linalg.lstsq(A,H,rcond=None)[0];lift=(H-A@co)[abs(X)<.26].max();b=np.clip(co[1],-1.35,-1.0);lift=(H-co[0]-b*X**2)[abs(X)<.28].max()
    p=p0*s;back=p0[:,2].copy();base=np.median(V[(abs(V[:,0])<.5),2])-.02;x=p[:,0];p[:,2]=(p0[:,2]-base)*s+co[0]+lift+GAP[j]+b*x**2
    n=n0.copy();n[:,0]-=n0[:,2]*2*b*x;n/=np.linalg.norm(n,axis=1)[:,None]+1e-9;p=p@R.T+O;n=n@R.T
    sh=np.clip((n@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1);sh=np.array([.80,.70,.80])+(1.03-np.array([.80,.70,.80]))*(sh*sh*(3-2*sh))[:,None]
    cc=np.array([[1,.965,.92],[1,1,1],[.40,.20,.24]])[k0]*sh
    M['Mask%d'%j]=dict(p=e64(p.astype('f4')),n=e64(np.c_[(n*127).round(),np.zeros(len(n))].astype('i1')),c=e64(np.c_[(cc*255).clip(0,255).round(),np.where(k0==1,0,255)].astype('u1')),i=e64(F.astype('u2')))
    print('Mask%d'%j,p.min(0).round(2),p.max(0).round(2),'curve',b.round(2),'lift',lift.round(3))
x=t.index('{',t.index('window.MODELS,'));D,y=json.JSONDecoder().raw_decode(t[x:]);D.update({k:M[k] for k in('Mask0','Mask1','Mask2')});open(sys.argv[2],'w').write(t[:x]+json.dumps(D)+t[x+y:]);print((os.path.getsize(sys.argv[2])-len(t))//1024,'KB more')
