# the red duffle coat (top 17), its plaid skirt (bottom 16), the cherry bag (bag 7) and the red bow (head 8), from four Meshy models (30-60 MB each, too big for the repository).
# python3 -I village-art/ddalba/wear/red/fit.py COAT.glb SKIRT.glb CHERRY.glb BOW.glb   from the top of the repository -> public/village-ddalba/red/: red-1.bin (same layout as hanbok/clothes-1.bin), coat.webp, plaid.webp, cherry.webp, bow.webp. Needs xatlas and embreex
import sys,os,json,struct,io,base64,re,numpy as np,trimesh,xatlas,fast_simplification as fs
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
V='public/village-ddalba/';O=V+'red/';os.makedirs(O,exist_ok=True);L=lambda a:np.linalg.norm(a,axis=-1);A=np.array
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def glb(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];J=json.loads(b[20:20+n]);B=28+n
    def acc(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];t=np.dtype({5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']]);c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];return np.ndarray((a['count'],c),t,b,B+v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride') or t.itemsize*c,t.itemsize)).copy()
    q=J['meshes'][0]['primitives'][0];a=q['attributes'];im=J['images'][J['textures'][J['materials'][q['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=J['bufferViews'][im['bufferView']];o=B+v.get('byteOffset',0);T=np.asarray(Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB')).astype(float);Z=len(T);uv=acc(a['TEXCOORD_0'])%1;p=acc(a['POSITION']).astype(float);f=acc(q['indices']).reshape(-1,3).astype(int);return p,f,T[(uv[:,1]*Z).astype(int).clip(0,Z-1),(uv[:,0]*Z).astype(int).clip(0,Z-1)]
# --- the map's own clothes and bones
def obj(f,key):
    t=open(V+f).read();return json.JSONDecoder().raw_decode(t[t.index('{',t.index(key)):])[0]
RIG=obj('rig-5.js','window.RIG=');NAMES=RIG['names'];ID={k:i for i,k in enumerate(NAMES)};M={}
for f in('wear-12.js','cream-1.js','base-2.js','rig-5.js'):
    t=open(V+f).read()
    for x in re.finditer(r'window\.MODELS,\s*\{',t):M.update(json.JSONDecoder().raw_decode(t[x.end()-1:])[0])
dec=lambda k,q,ty,w:np.frombuffer(base64.b64decode(M[k][q]),ty).reshape(-1,w);P=lambda k:dec(k,'p','<f4',3).astype(float)
def W(k):
    a=np.frombuffer(base64.b64decode(M[k].get('w') or RIG['w'][k]),'u1').reshape(-1,8);w=np.zeros((len(a),len(NAMES)))
    for j in range(4):np.add.at(w,(np.arange(len(a)),a[:,j]),a[:,4+j]/255)
    return w
def bones(k,p,sel=slice(None),K=6):
    q,w=P(k)[sel],W(k)[sel];d,i=cKDTree(q).query(p,K);x=1/(d+.004);x/=x.sum(1)[:,None];return (w[i]*x[...,None]).sum(1)
def pack(w):
    j=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,j,1);x/=x.sum(1,keepdims=True);x=np.floor(x*255+.5);x[:,0]+=255-x.sum(1);return np.c_[np.where(x>0,j,0),x].astype('u1')
# --- fewer faces, only what can be seen from outside, one picture
def light(p,f,c,faces,drop=None,open_=.03):
    u,ix=np.unique(p.round(5),axis=0,return_inverse=True);g=ix.ravel()[f];g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
    v,g=fs.simplify(u.astype('f4'),g.astype('i4'),target_count=faces*2,agg=3);m=trimesh.Trimesh(v,g,process=True);m.update_faces(m.nondegenerate_faces());rng=np.random.default_rng(1);n_=64;ry=rng.normal(size=(n_,3));ry/=L(ry)[:,None];ce=m.triangles_center+m.face_normals*.003;D=np.tile(ry,(len(ce),1));N=np.repeat(m.face_normals,n_,0);D*=np.sign((D*N).sum(1))[:,None];hit=RayMeshIntersector(m).intersects_any(np.repeat(ce,n_,0),D).reshape(-1,n_)
    keep=(~hit).mean(1)>open_
    if drop is not None:keep&=~drop(m)
    m.update_faces(keep);lab=trimesh.graph.connected_component_labels(m.face_adjacency,node_count=len(m.faces));big=np.bincount(lab);m.update_faces(big[lab]>40);m.remove_unreferenced_vertices();v,g=fs.simplify(np.array(m.vertices,'f4'),np.array(m.faces,'i4'),target_count=faces,agg=3);m=trimesh.Trimesh(v,g,process=True);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();return m
def picture(m,p,f,c,paint,Z,name,occl):
    v,g=np.array(m.vertices),np.array(m.faces);vn=np.array(m.vertex_normals);at=xatlas.Atlas();at.add_mesh(v.astype('f4'),g.astype('u4'),vn.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=Z;po.padding=4;at.generate(co,po);vm,ix,uv=(np.array(x) for x in at[0]);ix=ix.astype(int);vm=vm.astype(int);uv=uv.astype(float)
    H=np.full((Z,Z),-1);BA=np.zeros((Z,Z,3));px=uv*Z
    for k,t in enumerate(ix):
        q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],Z)),np.arange(max(lo[1],0),min(hi[1],Z)));r=np.stack([xs+.5,ys+.5],-1)-q[0];e1,e2=q[1]-q[0],q[2]-q[0];dt=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(dt)<1e-9:continue
        b1=(r[...,0]*e2[1]-r[...,1]*e2[0])/dt;b2=(e1[0]*r[...,1]-e1[1]*r[...,0])/dt;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=k;BA[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
    yy,xx=np.where(H>=0);t=vm[ix[H[yy,xx]]];w=BA[yy,xx];q=(v[t]*w[...,None]).sum(1);dn=(vn[t]*w[...,None]).sum(1);dn/=L(dn)[:,None]+1e-9
    N=np.zeros_like(p);cr=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    for k in range(3):
        for a in range(3):N[:,a]+=np.bincount(f[:,k],cr[:,a],len(p))
    N/=L(N)[:,None]+1e-12;d,i=cKDTree(p).query(q,8,workers=-1);w8=np.where((N[i]*dn[:,None]).sum(-1)>.2,1.,1e-4)/(d+.0015);w8/=w8.sum(1)[:,None];col=(c[i]*w8[...,None]).sum(1);nn=(N[i]*w8[...,None]).sum(1);nn/=L(nn)[:,None]+1e-9
    rng=np.random.default_rng(2);n_=64;ry=rng.normal(size=(n_,3));ry/=L(ry)[:,None];D=np.tile(ry,(len(v),1));cs=(D*np.repeat(vn,n_,0)).sum(1);D=np.where(cs[:,None]<0,-D,D);o_=np.repeat(v+vn*.008,n_,0);loc,ri,_=RayMeshIntersector(m).intersects_location(o_,D,multiple_hits=False);di=np.full(len(o_),9.);di[ri]=L(loc-o_[ri]);ao=(np.clip(di/.22,0,1)*abs(cs)).reshape(-1,n_).sum(1)/abs(cs).reshape(-1,n_).sum(1);AO=(ao[t]*w).sum(1)
    kl=A([-.35,.75,.55]);kl/=L(kl);sh=np.maximum((1-occl+occl*AO**.8)*(1+.35*((nn-dn)@kl))*(.97+.05*(dn@kl)),.55);I=np.zeros((Z,Z,3));I[yy,xx]=np.clip(paint(col,q)/255*sh[:,None]**A([.8,1.,1.]),0,1);ma=np.zeros((Z,Z),bool);ma[yy,xx]=True;j=distance_transform_edt(~ma,return_distances=False,return_indices=True);Image.fromarray((I[j[0],j[1]]*255).round().astype('u1')).save(O+name,quality=86,method=6);print(name,len(v),'points',len(g),'faces',os.path.getsize(O+name)//1024,'KB');return v,vm,ix,uv
def normals(p,f):
    i=np.unique(p.round(6),axis=0,return_inverse=True)[1].ravel();n=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);a=np.zeros((i.max()+1,3))
    for j in range(3):np.add.at(a,i[f[:,j]],n)
    a=a[i];return a/(L(a)[:,None]+1e-12)
blob=b'';head={}
def add(q):
    global blob
    blob+=b'\0'*(-len(blob)%4);s=[len(blob),len(q)];blob+=q;return s
def put(k,p,n,uv,f,w,c=None,plain=None):
    assert len(p)<65536;lo=p.min(0);sz=np.ptp(p,0);head[k]={'b':[round(float(x),6) for x in(*lo,*sz)],'p':add(((p-lo)/sz*65535).round().astype('<u2').tobytes()),'n':add(n.astype('i1').tobytes()),'u':add((uv.clip(0,1)*65535).round().astype('<u2').tobytes()),'i':add(f.astype('<u2').tobytes()),'w':add(w.tobytes())}
    if plain:head[k]['c']=add(c.tobytes());head[k]['plain']=int(plain)
    print(k,len(p),len(f),lo.round(3),p.max(0).round(3))
n4=lambda n:np.c_[(n*127).round(),np.zeros(len(n))]
# --- the coat: its size is the file's; only the sleeves turn out onto the arms and are a little shorter
def coatpaint(c,q):
    l=c@[.3,.59,.11];ty=np.min([abs(q[:,1]-y) for y in(.285,-.02,-.345)],0);near=(q[:,2]>.18)&(abs(q[:,0])<.31)&(ty<.115)
    cream=near*sm(105,150,c[:,1]);wood=near*(abs(q[:,0])<.09)*sm(95,75,c[:,0]-c[:,1])*(1-cream);md=np.median(l[~near]);r=np.where(l>md*1.18,1,l/md).clip(.80,1.10)
    o=A([206,34,50.])*r[:,None]**.8;o=o*(1-cream[:,None])+np.minimum(c*A([1.04,1.04,1.02]),255)*cream[:,None];return o*(1-wood[:,None])+c*1.12*wood[:,None]
p,f,c=glb(sys.argv[1]);m=light(p,f,c,13000);v,vm,ix,uv=picture(m,p,f,c,coatpaint,1024,'coat.webp',.30)
S=A([.45,.45,.475]);off=A([0,.79,.165]);ax=abs(v[:,0]);sg=np.where(v[:,0]>0,1,-1);A0,A1=A([.47,.34]),A([.81,-.36]);B0,B1=A([.208,.930]),A([.366,.708]);dn=(A1-A0)*S[:2];ln=L(dn);dn/=ln;dt=B1-B0;lt=L(dt);dt/=lt;r=np.c_[ax,v[:,1]]*S[:2]-A0*S[:2];al=r@dn;pe=r@A([-dn[1],dn[0]])
q=v*S+off;arm=B0+al[:,None]*(lt/ln)*dt+pe[:,None]*.92*A([-dt[1],dt[0]]);w=sm(-.105,-.055,pe)*sm(-.10,.16,al)
q=np.c_[sg*(abs(q[:,0])*(1-w)+arm[:,0]*w),q[:,1]*(1-w)+arm[:,1]*w,q[:,2]]
coat=dec('Shearling','c','u1',4)[:,3]==150;CP,CW=P('Shearling'),W('Shearling');AR=sum(CW[:,ID[k+e]] for k in('UpperArm','Forearm','Hand') for e in('.L','.R'))
bw=bones('Shearling',q,coat&(AR<.55),8);ar=np.zeros_like(bw)
for g in(1,-1):
    k=sg==g;side=coat&(AR>.75)&(np.sign(CP[:,0])==g);t_=(al/ln).clip(0,1.1);T=P('Shearling')[side];TW=CW[side];ta=(np.c_[abs(T[:,0]),T[:,1]]-B0)@dt/lt;x_=np.linspace(0,1.1,23);R=np.stack([(TW*np.exp(-((ta-x)/.07)**2)[:,None]).sum(0) for x in x_]);R/=R.sum(1)[:,None]+1e-12;ar[k]=np.stack([np.interp(t_[k],x_,R[:,j]) for j in range(R.shape[1])],1) # everything at one length of the sleeve turns together
aw=(w*sm(-.02,.30,al/ln))[:,None];jw=bw*(1-aw)+ar*aw;E=m.edges_unique;dg=np.maximum(np.bincount(E.ravel(),minlength=len(v)),1)[:,None]
for _ in range(8):z=np.zeros_like(jw);np.add.at(z,E[:,0],jw[E[:,1]]);np.add.at(z,E[:,1],jw[E[:,0]]);jw=.4*jw+.6*z/dg
# under it, the top the shearling jacket has under it, in the brown of the skirt
u=dec('Shearling','u','<f4',2)[:,0]<0;ren=np.cumsum(u)-1;sf=dec('Shearling','i','<u2',3).astype(int);sf=ren[sf[u[sf].all(1)]];sp=P('Shearling')[u];sn=dec('Shearling','n','i1',4)[u];sc=dec('Shearling','c','u1',4)[u].copy();sc[:,:3]=(sc[:,:3]/255*A([128,70,58])).round()
def coatout(k,q):
    n=normals(q[vm],ix);pp=np.r_[q[vm],sp];put(k,pp,np.r_[n4(n),sn],np.r_[uv,np.zeros((len(sp),2))],np.r_[ix,sf+len(vm)],np.r_[pack(jw[vm]),dec('Shearling','w','u1',8)[u]],np.r_[np.tile(A([255,255,255,150],'u1'),(len(vm),1)),sc],len(vm))
coatout('Coat',q)
# over the wide skirts the lower half opens like an umbrella
k=(sm(.80,.60,q[:,1])*(1-w))[:,None];wide=q.copy();wide[:,[0,2]]=(q[:,[0,2]]-[0,.155])*(1+k*A([.36,.60]))+[0,.155];wide[:,0]+=sg*w*.06*sm(0,1,al/ln);coatout('CoatWide',wide)
# --- the skirt: the closed top and bottom go, the waist gets as narrow as the character's
def caps(m):
    c=m.triangles_center;r=np.hypot(c[:,0],c[:,2]);return(r<.44)&(abs(m.face_normals[:,1])>.6)|(c[:,1]<-.45)&(r<.72)
p,f,c=glb(sys.argv[2]);m=light(p,f,c,11000,caps);v,vm,ix,uv=picture(m,p,f,c,lambda c,q:np.clip(c*A([1.16,1.04,1.02]),0,255),1024,'plaid.webp',.22)
y=v[:,1];Y=np.interp(y,[-.65,.65],[.300,.800]);rs=np.interp(y,[-.65,-.42,-.18,.06,.30,.53,.65],[.93,.945,.82,.735,.635,.52,.51]);full=lambda X,Zr:np.c_[v[:,0]/rs*np.interp(Y,*X),Y,v[:,2]/rs*np.interp(Y,*Zr)+.152]
YS=[.30,.39,.48,.57,.66,.75,.80]
for k,X,Zr in(('Plaid',[.385,.385,.345,.300,.250,.192,.176],[.365,.365,.325,.275,.225,.160,.142]),('PlaidU',[.385,.372,.285,.225,.196,.178,.168],[.360,.335,.245,.196,.165,.142,.134])):
    q=full((YS,X),(YS,Zr));put(k,q[vm],n4(normals(q[vm],ix)),uv,ix,pack(bones('BotFrill',q))[vm])
# --- the cherries hang where the cupcake bag hangs, on its chains; z: how far they move for each outfit
def cherrypaint(c,q):
    l=c@[.3,.59,.11];g=sm(-10,15,c[:,1]-c[:,0])[:,None];return A([214,30,52.])*(1-g)*np.clip(l/np.median(l[g[:,0]<.1]),.85,1.15)[:,None]+g*A([124,166,92.])*np.clip(l/np.median(l[g[:,0]>.9]),.8,1.2)[:,None]
p,f,c=glb(sys.argv[3]);m=light(p,f,c,5000);v,vm,ix,uv=picture(m,p,f,c,cherrypaint,512,'cherry.webp',.18)
t=open(V+'bags/cup-1.bin','rb').read();n=struct.unpack('<I',t[:4])[0];z=json.loads(t[4:4+n])['BagCup']['z'];q=v*.132+[.285,.681,.420]
def thing(k,q,**x):
    n=normals(q[vm],ix);put(k,q[vm],n4(n),uv,ix,pack(np.eye(len(NAMES))[np.full(len(vm),ID[x.pop('bone')])]));head[k].update(x)
thing('BagCherry',q,bone='Chest',z=z)
# --- the bow: on every hair where the ribbon pin sits, on the side ponytail (3) at the tie
def pin(h):
    for w_ in('hairs-1.js','wear-12.js'):
        t=open(V+w_).read();i=t.find(f'"PinBow{h}"')
        if i<0:continue
        o=json.JSONDecoder().raw_decode(t[t.index('{',i):])[0];r=base64.b64decode(o['p']);return A(o['b'][:3])+np.frombuffer(r,'<u2').reshape(-1,3)/65535*A(o['b'][3:]) if 'b' in o else np.frombuffer(r,'<f4').reshape(-1,3).astype(float)
unit=lambda a:a/L(a)
p,f,c=glb(sys.argv[4]);m=light(p,f,c,3000);v,vm,ix,uv=picture(m,p,f,c,lambda c,q:np.tile(A([222,36,58.]),(len(c),1))*np.clip((c@[.3,.59,.11])/np.median(c@[.3,.59,.11]),.9,1.12)[:,None],512,'bow.webp',.25)
for h in range(8):
    b=pin(h);hi=b[b[:,1]>np.percentile(b[:,1],45)];at=hi.mean(0);spots=[(at,(at-[0,1.22,.05])*[1,.75,1],[.93,-.32,0],.155)]
    if h==3:spots=[(A([.350,1.212,.175]),[.42,.05,.90],[.90,.22,-.40],.150),(A([.277,1.230,-.235]),[.25,.05,-.96],[-.80,-.45,-.2],.155)] # the tie has one in front and one behind
    q=[]
    for at,nn,x,k in spots:nn=unit(A(nn,float));x=A(x,float);x=unit(x-nn*(x@nn));q.append(v@np.stack([x,np.cross(nn,x),nn])*k+at)
    vm_,ix_,uv_=vm,ix,uv;q=np.concatenate(q);n_=len(spots);vm=np.concatenate([vm_+len(v)*i for i in range(n_)]);ix=np.concatenate([ix_+len(vm_)*i for i in range(n_)]);uv=np.tile(uv_,(n_,1));thing(f'BowRed{h}',q,bone='Head');vm,ix,uv=vm_,ix_,uv_
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(O+'red-1.bin','wb').write(struct.pack('<I',len(h))+h+blob);print('red-1.bin',(len(h)+len(blob))//1024,'KB')
