# shade that follows the shape of each hair: the grooves between the locks and the insides of the curls get deeper, the round of every lock stays light.
# python3 village-art/ddalba/wear/hairs/hollow.py   from the top of the repository: the grey pictures of bake.py (wear/hairs/grey/N.webp) + the shapes in hairs-1.js -> wear/hairs/shade/N-2.webp; then run grooves.py. Bows and pins can be taken off, so they throw no shade. Needs trimesh, embreex, scipy
import json,base64,re,sys,numpy as np,trimesh
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector
V='public/village-ddalba/';ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));L=lambda a:np.linalg.norm(a,axis=-1,keepdims=True)+1e-9
s=open(V+'hairs-1.js').read();M=json.JSONDecoder().raw_decode(s[s.index('M={')+2:])[0];D=lambda q,t,c:np.frombuffer(base64.b64decode(q),t).reshape(-1,c)
NAMES=['ChHair2','ChHair','ChHair3','ChHair4','ChHair5','ChHair6','ChHair7','ChHair8'];N=40
def shape(k):
    m=M[k];b=np.array(m['b']);p=b[:3]+D(m['p'],'<u2',3)/65535*b[3:];return p,D(m['n'],'i1',3)/127.,D(m['i'],'<u2',3).astype(int),D(m['u'],'<u2',2)
KN='village-art/ddalba/wear/hairs/knots.npz'
def knot(i):
    k=np.load(KN)
    if f'v{i}' not in k:return None
    v,t=k[f'v{i}'],k[f'f{i}'].astype(int);x,m=v[:,:3],v[:,3:]
    return x,m*(1 if ((x-[0,1.33,.05])*m).sum(1).mean()>0 else -1),t
def run(i):
    kn=knot(i)
    p,n,f,u=shape(NAMES[i]);f=f[(u[f]<=65000).all((1,2))];src=Image.open(f'village-art/ddalba/wear/hairs/grey/{i}.webp').convert('L');Z=src.width;H=src.height;uv=u/65000.;ok=(u[f]<=65000).all((1,2))
    T=trimesh.Trimesh(p,f,process=False);R=RayMeshIntersector(T);rng=np.random.default_rng(1);z=rng.normal(size=(24,3));z/=L(z);ce=p[f].mean(1);cn=n[f].mean(1);cn/=L(cn);shut=np.zeros(len(f))
    for v in z:d=np.where((cn@v)[:,None]<0,-v,v);shut+=R.intersects_any(ce+cn*.004,d)
    f=f[np.argsort(-shut)];ok=(u[f]<=65000).all((1,2)) # where two pieces share a place in the picture, the one in the open is drawn last and wins
    P=np.zeros((H,Z,3));Q=np.zeros((H,Z,3));K=np.zeros((H,Z),bool)
    for t in f[ok]:
        q=uv[t]*[Z,H];lo=np.floor(q.min(0)-1).astype(int).clip(0);hi=(np.ceil(q.max(0)).astype(int)+2).clip(0,[Z,H]);xs,ys=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));gx,gy=xs+.5-q[0,0],ys+.5-q[0,1];a,b=q[1]-q[0],q[2]-q[0];d=a[0]*b[1]-a[1]*b[0]
        if abs(d)<1e-9:continue
        b1=(gx*b[1]-gy*b[0])/d;b2=(a[0]*gy-a[1]*gx)/d;o=(b1>=-.03)&(b2>=-.03)&(b1+b2<=1.03);y,x=ys[o],xs[o];w=np.stack([1-b1-b2,b1,b2],-1)[o];P[y,x]=w@p[t];Q[y,x]=w@n[t];K[y,x]=True
    G0=np.asarray(src).astype(float)/255;top=np.median(G0[K])
    # every second point is enough, the shade is soft
    y,x=np.where(K);e=(y+x)%2==0;y,x=y[e],x[e];pt=P[y,x];nm=Q[y,x];nm/=L(nm)
    rng=np.random.default_rng(1);T=trimesh.Trimesh(p,f,process=False);R=RayMeshIntersector(T);z=rng.normal(size=(N,3));z/=L(z);z[:,2]=abs(z[:,2]);near=np.zeros(len(pt));wide=np.zeros(len(pt));W=0;back=np.zeros(len(pt))
    t1=np.cross(nm,np.where(abs(nm[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));t1/=L(t1);t2=np.cross(nm,t1)
    for v in z:
        d=t1*v[0]+t2*v[1]+nm*v[2];loc,ri,_=R.intersects_location(pt+nm*.004,d,multiple_hits=False);r=np.full(len(pt),9.);r[ri]=np.sqrt(((loc-pt[ri])**2).sum(1));c=v[2]+.15;W+=c;fn=T.face_normals[_];np.add.at(back,ri,((fn*d[ri]).sum(1)>0)*c);near+=c*np.exp(-(r/.030)**2);wide+=c*np.exp(-(r/.10)**2)
    near/=W;wide/=W;bad=back/W>.35;pass # small patches that close holes lie under or face into the hair: they take the shade of what is round them
    if bad.any():
        g_=~bad;d,j=cKDTree(pt[g_]).query(pt[bad],12,workers=-1);near[bad]=np.median(near[g_][j],1);wide[bad]=np.median(wide[g_][j],1)
    d,j=cKDTree(pt).query(pt,16,distance_upper_bound=.012,workers=-1);j=np.where(j==len(pt),np.arange(len(pt))[:,None],j);same=(nm[j]*nm[:,None]).sum(-1)>.2;soft=lambda a:(a[j]*same).sum(1)/same.sum(1)
    near=soft(near);wide=soft(wide);print(i,Z,'near',np.percentile(near,[5,50,90,98]).round(2),'wide',np.percentile(wide,[5,50,90,98]).round(2),flush=True)
    hollow=np.clip(.80*ss(.06,.46,near)+.22*ss(.30,.80,wide),0,1);h=np.zeros((H,Z));m=np.zeros((H,Z),bool);h[y,x]=hollow;m[y,x]=True;e=distance_transform_edt(~m,return_distances=False,return_indices=True);h=h[e[0],e[1]]
    g=np.where(G0<top,G0+(top-G0)*.55,G0);o=g*(1-.80*h)+.10*(1-h)*(g>top-.1);F=np.where(K,G0,top);thin=np.clip(gaussian_filter(F,11)-gaussian_filter(F,1.2)-.012,0,.25);o=o-gaussian_filter(np.minimum(1.6*thin,.24),1.5)*(1-h) # the fine lines between the locks, thin and deep
    if kn:
        sm=lambda a:np.cumsum(np.cumsum(np.pad(a.astype(int),((1,0),(1,0))),0),1);c=sm(K)
        for SW,SH,up in((96,20,0),(20,96,1),(64,14,0),(14,64,1),(48,10,0),(10,48,1),(32,8,0),(8,32,1)):
            e=c[SH:,SW:]-c[:-SH,SW:]-c[SH:,:-SW]+c[:-SH,:-SW];r,q=np.unravel_index(np.argmin(e),e.shape)
            if e[r,q]==0:break
        else:raise SystemExit(f'{i}: no room for the scale')
        print(i,'scale',SW,SH) # a free corner of the picture holds a scale from deep to light, for the filled places
        x_,_,t_=kn;nk=len(x_);dd,jj=cKDTree(pt).query(x_,8,workers=-1);near_=gaussian_filter(o,3)[y,x][jj].mean(1);rim=dd[:,0]<.009;rim[0]|=not rim.any() # a filled place takes the shade of the hair along its rim and runs softly from one side to the other
        import scipy.sparse as sp;ed=np.r_[t_[:,[0,1]],t_[:,[1,2]],t_[:,[2,0]]];A=sp.coo_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(nk,nk)).tocsr();A.data[:]=1;dg=np.maximum(np.asarray(A.sum(1)).ravel(),1);kv=near_.copy()
        for _ in range(1500):q_=A@kv/dg;kv=np.where(rim,.6*near_+.4*q_,q_)
        kv=(kv*(.93-.40*ss(.006,.045,dd[:,0]))).clip(0,1);n_=max(SW,SH);g_=np.linspace(0,1,n_);o[r:r+SH,q:q+SW]=g_[:,None] if up else g_[None];a_=.5+kv*(n_-1);U=np.c_[np.full(nk,(q+SW/2)/Z),(r+a_)/H] if up else np.c_[(q+a_)/Z,np.full(nk,(r+SH/2)/H)]
        np.savez(f'/tmp/knot{i}.npz',u=U)
    Image.fromarray((o.clip(0,1)*255).round().astype('u1')).save(f'village-art/ddalba/wear/hairs/shade/{i}-2.webp',quality=88,method=6)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as q:q.map(run,range(8),chunksize=1)
    import os;J={};e=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode()
    for i in range(8):
        k=knot(i)
        if k:x,m,t=k;lo=x.min(0);sp=x.max(0)-lo;w=f'/tmp/knot{i}.npz';J[NAMES[i]]=dict(b=[round(float(a),5) for a in(*lo,*sp)],p=e((x-lo)/sp*65535,'<u2'),n=e((m/L(m)*127).round(),'i1'),u=e((np.load(w)['u']*65000).round(),'<u2'),i=e(t,'<u2'));os.remove(w)
    open(V+'knots-1.js','w').write('''/* Hair under the bows and pins that can be taken off. Built by village-art/ddalba/wear/hairs/knot.py and hollow.py; joined to the hairs of hairs-1.js */
{const M='''+json.dumps(J)+''',B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,add=(a,b,T)=>{const A=new T(a),o=new T(A.length+b.length);o.set(A);o.set(b,A.length);return o.buffer};
for(const k in M){const m=M[k],h=MODELS[k],q=new Uint16Array(B(m.p)),n=new Int8Array(B(m.n)),l=q.length/3,at=h.p.byteLength/12,N=new Int8Array(l*4),C=new Uint8Array(l*4).fill(60),N0=new Int8Array(h.n);for(let i=0;i<l;i++){for(let j=0;j<3;j++)N[i*4+j]=n[i*3+j];N[i*4+3]=N0[3]}
MODELS[k]={...h,p:add(h.p,Float32Array.from(q,(v,i)=>m.b[i%3]+v/65535*m.b[3+i%3]),Float32Array),n:add(h.n,N,Int8Array),c:add(h.c,C,Uint8Array),u:add(h.u,Float32Array.from(new Uint16Array(B(m.u)),v=>v/65000),Float32Array),i:add(h.i,Uint16Array.from(new Uint16Array(B(m.i)),v=>v+at),Uint16Array)}}}
''')
