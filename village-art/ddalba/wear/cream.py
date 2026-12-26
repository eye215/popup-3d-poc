# the shearling jacket (top 12), the white suit under it, and the arm around the drink, from originals/cream-jacket.glb. The bones are the file's own.
# Run from the repository root; writes public/village-ddalba/cream-1.js, cream-1.webp (its own colours) and coat-1.webp (which part is where, for the other versions). Needs xatlas and embreex
import json,struct,io,base64,sys,numpy as np,trimesh,xatlas,fast_simplification as fs
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
SMOOTH=40;V='public/village-ddalba/';K=1/.47582;Z=1024;L=lambda a:np.linalg.norm(a,axis=-1)
b=open('village-art/originals/cream-jacket.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];return np.frombuffer(B,t,a['count']*c,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
def tex(i,N=2048):v=J['bufferViews'][J['images'][J['textures'][i]['source']]['bufferView']];o=v['byteOffset'];return np.asarray(Image.open(io.BytesIO(B[o:o+v['byteLength']])).convert('RGB').resize((N,N),Image.BOX)).astype(float)
r=open(V+'rig-5.js').read();r=json.JSONDecoder().raw_decode(r[r.index('window.RIG=')+11:])[0];ID={k:i for i,k in enumerate(r['names'])};nb=len(ID);NM=[J['nodes'][x]['name'] for x in J['skins'][0]['joints']];MP=np.array([ID[k] for k in NM]);S={}
def prim(q):
    a=q['attributes'];p=acc(a['POSITION']).astype(float)*K;f=acc(q['indices']).reshape(-1,3).astype(int);nn=acc(a['NORMAL']).astype(float)
    if (np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])*nn[f].sum(1)).sum(1).mean()<0:f=f[:,::-1] # some parts are wound inside out
    m=J['materials'][q['material']]['pbrMetallicRoughness'];c=np.tile(np.array(m.get('baseColorFactor',[1,1,1,1])[:3])**(1/2.2)*255,(len(p),1))
    if 'baseColorTexture' in m:i=m['baseColorTexture']['index'];S.setdefault(i,None);S[i]=tex(i) if S[i] is None else S[i];uv=acc(a['TEXCOORD_0']);c=c/255*S[i][np.clip((uv[:,1]%1*2048).astype(int),0,2047),np.clip((uv[:,0]%1*2048).astype(int),0,2047)]
    w=np.zeros((len(p),nb))
    if 'JOINTS_0' in a:
        j=MP[acc(a['JOINTS_0']).astype(int)];x=acc(a['WEIGHTS_0']).astype(float)
        for k in range(4):np.add.at(w,(np.arange(len(p)),j[:,k]),x[:,k])
        w/=w.sum(1)[:,None]
    return p,f,nn,c,w
def pack(w):
    j=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,j,1);x/=x.sum(1,keepdims=True);x=np.floor(x*255+.5);x[:,0]+=255-x.sum(1);j=np.where(x>0,j,0);return np.c_[j,x].astype('u1')
e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def model(p,n,c,al,f,u,w):return dict(p=e(p.astype('f4')),n=e(np.c_[(n*127).round(),np.zeros(len(p))].astype('i1')),c=e(np.c_[c.clip(0,255).round(),np.broadcast_to(al,len(p))].astype('u1')),i=e(f.astype('u2')),u=e(u.astype('f4')),w=e(pack(w)))
# --- the jacket: its own points for colour and bones, and part by part a lighter shape
P=[];F=[];NP=[];C=[];W=[];PT=[];lq=[];lp=[];lf=[];o=oo=0
for k,q in enumerate(J['meshes'][1]['primitives']):
    p,f,nn,c,w=prim(q);P.append(p);F.append(f+o);NP.append(nn/(L(nn)[:,None]+1e-9));C.append(c);W.append(w);PT.append(np.full(len(p),{0:0,1:0,2:0,3:0}.get(k,k)));o+=len(p)
    u,ix=np.unique(p.round(5),axis=0,return_inverse=True);g=ix.ravel()[f];g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])];T={0:5000,1:700,2:700,3:900,6:7500,4:200,5:200}.get(k,len(g))
    v,h=fs.simplify(u.astype('f4'),g.astype('i4'),target_count=T,agg=3) if T<len(g) else (u,g);lp.append(v);lq.append(np.full(len(h),PT[-1][0]));lf.append(h+oo);oo+=len(v)
P,F,NP,C,W,PT=map(np.concatenate,(P,F,NP,C,W,PT));m=trimesh.Trimesh(np.concatenate(lp),np.concatenate(lf),process=True);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();v,f=np.array(m.vertices),np.array(m.faces);T=cKDTree(P);lq=np.concatenate(lq);cc=np.concatenate(lp)[np.concatenate(lf)].mean(1);FQ=lq[cKDTree(cc).query(v[f].mean(1))[1]] # which part a face belongs to: straps and buckles keep their own colour
# its picture: the file's colours and fine folds, with a soft shadow under the collar, belt and cuffs
vn=np.array(m.vertex_normals);at=xatlas.Atlas();at.add_mesh(v.astype('f4'),f.astype('u4'),vn.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=Z;po.padding=4;at.generate(co,po);vm,ix,uv=(np.array(x) for x in at[0]);ix=ix.astype(int);vm=vm.astype(int);key={tuple(sorted(t)):k for k,t in enumerate(f)};FM=np.array([key[tuple(sorted(t))] for t in vm[ix]])
H=np.full((Z,Z),-1);BA=np.zeros((Z,Z,3));px=uv*Z
for a_,t in enumerate(ix):
    q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],Z)),np.arange(max(lo[1],0),min(hi[1],Z)));g=np.stack([xs+.5,ys+.5],-1)-q[0];e1,e2=q[1]-q[0],q[2]-q[0];dt=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(dt)<1e-9:continue
    b1=(g[...,0]*e2[1]-g[...,1]*e2[0])/dt;b2=(e1[0]*g[...,1]-e1[1]*g[...,0])/dt;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=a_;BA[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
yy,xx=np.where(H>=0);t=vm[ix[H[yy,xx]]];w=BA[yy,xx];p=(v[t]*w[...,None]).sum(1);dn=(vn[t]*w[...,None]).sum(1);dn/=L(dn)[:,None]+1e-9
d,i=np.zeros((len(p),12)),np.zeros((len(p),12),int);tq=FQ[FM[H[yy,xx]]]
for q in np.unique(tq):z=np.where(PT==q)[0];y=tq==q;d[y],g=cKDTree(P[z]).query(p[y],12,workers=-1);i[y]=z[g]
w8=np.where((NP[i]*dn[:,None]).sum(-1)>.25,1.,1e-4)/(d+.0015);w8/=w8.sum(1)[:,None];col=(C[i]*w8[...,None]).sum(1);nn=(NP[i[:,:6]]*w8[:,:6,None]).sum(1);nn/=L(nn)[:,None]+1e-9
rng=np.random.default_rng(2);R=RayMeshIntersector(m);N_=48;ry=rng.normal(size=(N_,3));ry/=L(ry)[:,None];o_=np.repeat(v+vn*.004,N_,0);D=np.tile(ry,(len(v),1));c=(D*np.repeat(vn,N_,0)).sum(1);D=np.where(c[:,None]<0,-D,D);loc,ri,_=R.intersects_location(o_,D,multiple_hits=False);di=np.full(len(o_),9.);di[ri]=L(loc-o_[ri]);ao=(np.clip(di/.10,0,1)*abs(c)).reshape(-1,N_).sum(1)/abs(c).reshape(-1,N_).sum(1)
d,i=cKDTree(v).query(p,12,workers=-1);wa=np.where((vn[i]*dn[:,None]).sum(-1)>.3,1.,1e-4)*np.exp(-(d/.014)**2)+1e-9;A=(ao[i]*wa).sum(1)/wa.sum(1);kl=np.array([-.35,.75,.55]);kl/=L(kl)
sh=(.76+.24*A**.8)*(1+.55*((nn-dn)@kl))*(.93+.10*(dn@kl));sh=np.maximum(sh,.3);G=np.clip(col/255*sh[:,None]**np.array([.85,1.05,1.1])*1.05,0,1);I=np.zeros((Z,Z,3));I[yy,xx]=G;M=np.zeros((Z,Z),bool);M[yy,xx]=True;j=distance_transform_edt(~M,return_distances=False,return_indices=True);Image.fromarray((I[j[0],j[1]]*255).round().astype('u1')).save(V+'cream-1.webp',quality=84,method=6)
# the other versions (JACKET in dress.js) are coloured in the map: six grey pictures side by side, cloth, leather and metal / light, sleeve, empty. What is none of the first three is fleece
Pk=np.concatenate([np.full(J['accessors'][q['attributes']['POSITION']]['count'],k) for k,q in enumerate(J['meshes'][1]['primitives'])]);near=np.zeros(len(p),int)
for q in np.unique(tq):z=np.where(PT==q)[0];y=tq==q;near[y]=Pk[z[cKDTree(P[z]).query(p[y],workers=-1)[1]]]
q=J['meshes'][1]['primitives'][0];u=acc(q['attributes']['POSITION']).astype(float)*K;g=trimesh.Trimesh(u,acc(q['indices']).reshape(-1,3),process=False);np.random.seed(0);z=trimesh.sample.sample_surface(g,300000)[0]
y=np.where((near==0)|(near==6))[0];fur=(cKDTree(P[Pk==6][::3]).query(p[y],workers=-1)[0]<cKDTree(z).query(p[y],workers=-1)[0]+.004).astype(float);g=cKDTree(p[y]).query(p[y],40,workers=-1)[1]
for _ in range(3):fur=fur[g].mean(1)
near[y]=np.where((fur>.5)|(p[y,1]>.955)&(p[y,2]>.15)&(np.abs(p[y,0])<.11),6,0) # with the lining that shows between the two halves of the collar
part=[near==0,(near>6)&(near<10),(near==4)|(near==5)|(near>9),(near>0)&(near<4)|(near==6)];lum=col@[.3,.59,.11];rel=np.ones(len(p))
for m_ in part:rel[m_]=np.clip(lum[m_]/np.median(lum[m_]),.72,1.15)
arm=sum(W[:,ID[k]] for k in ID if k.split('.')[0].rstrip('0123') in('UpperArm','Forearm','Hand'));d,i=cKDTree(P[Pk<4]).query(p,8,workers=-1);sl=arm[Pk<4][i].mean(1)>.5
def grey(x):I=np.zeros((Z,Z));I[yy,xx]=x;return I[j[0],j[1]]
sheet=np.vstack([np.hstack([grey(part[0]),grey(part[1]),grey(part[2])]),np.hstack([grey(np.clip(rel**.8*sh/1.6,0,1)),grey(sl),np.zeros((Z,Z))])]);Image.fromarray((sheet*255).round().astype('u1')).save(V+'coat-1.webp',quality=80,method=6)
d,i=T.query(v,4);w=1/(d+1e-5);w/=w.sum(1)[:,None];y=(W[i]*w[...,None]).sum(1)
# around the armpit the cloth gives gradually, or its underside tears into points when the arm goes up. Straps and buckles hold on to the cloth they lie on
shoulder,down,out_=np.array([.18,.925,.155]),np.array([.617,-.779,.113]),np.array([.779,.617,0]);ax=np.c_[np.abs(v[:,0]),v[:,1:]];al=(ax-shoulder)@down;main=np.zeros(len(v),bool);main[f[(FQ==0)|(FQ==6)]]=True
E=np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1),axis=0);free=main&(ax[:,0]>.12)&(v[:,1]>.68)&(v[:,1]<1.03)&(al<.17);dg=np.maximum(np.bincount(E.ravel(),minlength=len(v)),1)[:,None]
for _ in range(SMOOTH):z=np.zeros_like(y);np.add.at(z,E[:,0],y[E[:,1]]);np.add.at(z,E[:,1],y[E[:,0]]);y=np.where(free[:,None],.4*y+.6*z/dg,y)
z=np.where(main)[0];y[~main]=y[z[cKDTree(v[z]).query(v[~main])[1]]];JP,JN,JF,JW=v[vm],vn[vm],ix,y[vm]
# --- the white suit, painted on the body in the file: cut out along clean lines
exec(open('village-art/ddalba/wear/basewear.py').read().split('# --- shape tools')[1].split('# --- end of shape tools')[0])
p,f,nn,c,w=prim(J['meshes'][0]['primitives'][0]);u,k,ix=np.unique(p.round(5),axis=0,return_index=True,return_inverse=True);g=ix.ravel()[f];g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])];w,c=w[k],c[k];n_=norm(u,g);t=cKDTree(u)
armpit=lambda q:np.where(q[:,1]>.70,.03-((q*[0,1,1]+np.abs(q[:,:1])*[1,0,0]-shoulder)@np.array([.779,.617,0])),1)
pale=lambda c:np.where((c.max(1)-c.min(1)<.10*c.max(1))[:,None],c,[236,232,230])
def suit(lo,hi,slim=0):
    q,h=cut(u+n_*.004,g,lambda q:np.minimum.reduce([q[:,1]-lo,hi-q[:,1],.235-np.abs(q[:,0])-slim*.135*np.clip((q[:,1]-.74)/.06,0,1),armpit(q)]));q,h=tidy(q,h);lab=trimesh.graph.connected_component_labels(trimesh.Trimesh(q,h,process=False).face_adjacency,node_count=len(h));h=h[lab==np.bincount(lab).argmax()];q,h=tidy(q,h)
    d,i=t.query(q,3);x=1/(d+1e-5);x/=x.sum(1)[:,None];mix=lambda y:(y[i]*x[...,None]).sum(1);m_=norm(q,h);l=np.array([-.25,.45,.85]);l/=L(l);return q,m_,np.array([250,246,243])*(.91+.09*np.clip(m_@l+.25,0,1))[:,None]*(mix(pale(c)).mean(1)/232).clip(.94,1.03)[:,None],h,mix(w)
tp,tn,tc,tf,tw=suit(.70,.955,1);bp,bn,bc,bf,bw=suit(.468,.80);no=lambda p:np.tile([-1.,0],(len(p),1))
OUT=dict(Shearling=model(np.r_[JP,tp],np.r_[JN,tn],np.r_[np.full(JP.shape,255.),tc],np.r_[np.full(len(JP),150),np.full(len(tp),255)],np.r_[JF,tf+len(JP)],np.r_[uv,no(tp)],np.r_[JW,tw]),SuitBot=model(bp,bn,bc,255,bf,no(bp),bw))
print('jacket',len(JF),'suit',len(tf),len(bf))
# --- the arm around the drink: the file holds a posed copy of the body, each bone's move is read off its points
Q=J['meshes'][2]['primitives'][0]['attributes'];h=acc(Q['POSITION']).astype(float)*K;p,_,_,_,w=prim(J['meshes'][0]['primitives'][0]);bones=[i for k,i in ID.items() if k.endswith('.R') and k.split('.')[0].rstrip('0123') in('Clavicle','UpperArm','Forearm','Hand','Index','Middle','Ring','Pinky','Thumb')];Y={i:np.eye(3,4) for i in range(nb)}
def rigid(a,b,x):ca,cb=(a*x[:,None]).sum(0)/x.sum(),(b*x[:,None]).sum(0)/x.sum();U,_,q=np.linalg.svd(((a-ca)*x[:,None]).T@(b-cb));R=(q.T*[1,1,np.sign(np.linalg.det(q.T@U.T))])@U.T;return np.c_[R,cb-R@ca]
for i in bones:m_=w[:,i]>=min(.985,np.sort(w[:,i])[-12]);Y[i]=rigid(p[m_],h[m_],w[m_,i])
go=lambda i,q:q@Y[i][:,:3].T+Y[i][:,3];posed=lambda:sum(w[:,[i]]*go(i,p) for i in range(nb) if w[:,i].any())
for _ in range(12):
    for i in bones:m_=w[:,i]>.02;x=w[m_,i];Y[i]=rigid(p[m_],(h[m_]-posed()[m_])/x[:,None]+go(i,p[m_]),x*x)
print('arm off by',L(posed()-h).mean().round(5),L(posed()-h).max().round(3))
# the village's cup is wider and stands a little lower and nearer than the file's: hand and forearm go there, the elbow stays
to=np.array([float(x) for x in sys.argv[1:4]] or [.004,-.05,-.065]);el,wr=np.array([-.262,.822,.170]),np.array([-.415,.640,.200]);ax=(wr-el)/((wr-el)@(wr-el))
for i in bones:
    k=r['names'][i]
    if k=='Forearm.R':Y[i]=Y[i]+np.outer(to,np.r_[ax,-ax@el])
    elif k not in('Clavicle.R','UpperArm.R'):Y[i]=Y[i]+np.c_[np.zeros((3,3)),to]
s='/* Shearling jacket, white suit and the arm around the drink, from originals/cream-jacket.glb. Built by village-art/ddalba/wear/cream.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\nwindow.HOLD='+json.dumps({r['names'][i]:Y[i].round(5).ravel().tolist() for i in bones},separators=(',',':'))+';\n';open(V+'cream-1.js','w').write(s);print(len(s)//1024,'KB')
