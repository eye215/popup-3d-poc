# python3 pack.py <folder with tex0..7.npz, hatS_*.npz, room.json> <bunny_out.json>   from village-art/ddalba/wear/hairs
# -> public/village-ddalba/hairs-1.js: five new hairs, the three old ones with strands, two hats, the rabbit bag with its chains,
#    room for the hair under each hat, and pins, sleep masks and jar lids seated on the new hairs
import sys,re,json,base64,numpy as np,trimesh
from scipy.spatial import cKDTree
from PIL import Image
from trimesh.ray import ray_pyembree
D,BUN=sys.argv[1:3];pub='../../../../public/village-ddalba/';e64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def js(f):
    t=open(pub+f).read();x=t.index('{',t.index('window.MODELS,'));return json.JSONDecoder().raw_decode(t[x:])[0]
W={**js('wear-13.js'),**js('suit-1.js')};g=lambda k,q,ty,w:np.frombuffer(base64.b64decode(W[k][q]),ty).reshape(-1,w)
NM=['ChHair2','ChHair','ChHair3','ChHair4','ChHair5','ChHair6','ChHair7','ChHair8'];SRC=[5,6,7,0,1,2,3,4];M={};MOVE={};R=[];TOP=[]
def add(k,p,n,c,f,u=None):
    lo,hi=p.min(0),p.max(0);n=n[:,:3].astype(float);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
    M[k]=dict(b=[round(float(x),5) for x in[*lo,*(hi-lo)]],p=e64(np.round((p-lo)/(hi-lo)*65535).astype('u2')),n=e64((n*127).round().astype('i1')),c=e64(np.asarray(c).clip(0,255).astype('u1')),i=e64(f.astype('u2')))
    if u is not None:M[k]['u']=e64(np.where(u<-.5,65535,np.round(u.clip(0,1)*65000)).astype('u2')) # 65535: no picture here
CEN=np.array([0,1.35,0.])
hd=np.load(D+'/head.npz');SKIN=trimesh.Trimesh(hd['v'],hd['f'][(hd['v'][hd['f']][:,:,1]>1.36).all(1)]).subdivide_to_size(.02);SKIN.merge_vertices()
def fill(d): # the hair is open under its own ribbons and pins: a patch in the hair's colour right on the head, for when something else is worn there
    p,c,f=d['p'],d['c'],d['f'];h=f[(c[f][:,:,3]<90).all(1)];one=np.unique(p.round(4),axis=0,return_inverse=True)[1].ravel();e=np.r_[h[:,[0,1]],h[:,[1,2]],h[:,[2,0]]];k=np.sort(one[e],1)
    _,i,n=np.unique(k,axis=0,return_inverse=True,return_counts=True);e=e[n[i.ravel()]==1];o=one[e];m=np.unique(o);l=trimesh.graph.connected_component_labels(np.searchsorted(m,o),node_count=len(m))[np.searchsorted(m,o[:,0])]
    V=SKIN.vertices;use=np.zeros(len(V),bool);seen=[]
    for x in np.unique(l):
        q=p[e[l==x][:,0]];mid=q.mean(0)
        if len(q)<4 or mid[1]<1.42 or np.ptp(q,0).max()>.25:continue
        seen.append(q);use|=(cKDTree(q).query(V)[0]<.05)|(np.linalg.norm(V-mid,axis=1)<np.ptp(q,0).max()*.5)
    if not seen:return
    F=SKIN.faces[use[SKIN.faces].all(1)];v,F=np.unique(F,return_inverse=True);F=F.reshape(-1,3);n=np.array(SKIN.vertex_normals)[v];P=V[v]+n*.010;g_=(c[:,3]<90)&(d['u'][:,0]>=0);w=cKDTree(p[g_]).query(P)[1]
    tone=np.asarray(Image.open(D+'/'+d['pic']).convert('L')).astype(float);U=d['u'][g_];t_=tone[(U[:,1]*1023).astype(int).clip(0,1023),(U[:,0]*1023).astype(int).clip(0,1023)];uv=U[abs(t_-100).argmin()] # one quiet tone
    t=len(p);d['p']=np.r_[p,P];d['n']=np.r_[d['n'],n];d['c']=np.r_[c,c[g_][w]];d['u']=np.r_[d['u'],np.tile(uv,(len(P),1))];d['f']=np.r_[f,F+t];print('patched',len(F))
for j,k in enumerate(SRC):
    d=dict(np.load(f'{D}/tex{k}.npz'))
    if k==5:d['f']=d['f'][(d['c'][d['f']][:,:,3]<100).all(1)] # its own berry was never shown
    d['n']=np.nan_to_num(d['n'])[:,:3]
    d['pic']=f'hair{k}.webp'
    if j>2:fill(d)
    add(NM[j],d['p'],d['n'],d['c'],d['f'],d['u']);f=d['f'][(d['c'][d['f']][:,:,3]<90).all(1)]
    R.append(trimesh.Trimesh(d['p'],f,process=False));TOP.append(d['p'])
def hit(j,o,d): # outermost point of hair j on each ray from o along d, with the way it faces
    far=o+d*2;loc,ri,ti=ray_pyembree.RayMeshIntersector(R[j]).intersects_location(far,-d,multiple_hits=False);s=np.full(len(o),np.nan);n=np.zeros((len(o),3));s[ri]=((loc-o[ri])*d[ri]).sum(1);n[ri]=R[j].face_normals[ti];return s,n
def spot(j,x,w): # surface and smoothed facing around the direction of x
    d=(x-CEN)/np.linalg.norm(x-CEN);s,_=hit(j,CEN[None],d[None]);q=CEN+d*s[0];fc=R[j].triangles_center;m=np.linalg.norm(fc-q,axis=1)<w;n=(R[j].face_normals[m]*R[j].area_faces[m][:,None]);n=n[(n@d)>0].sum(0);return q,n/np.linalg.norm(n)
def turn(a,b):
    v=np.cross(a,b);K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+a@b)
# pins: every piece keeps the way it sits on hair 0, moved to the same spot of the new hair and turned the way that faces
for name in('PinStar','PinBow'):
    p,n,c,f=g(name+'0','p','f4',3).astype(float),g(name+'0','n','i1',4)[:,:3]/127.,g(name+'0','c','u1',4),g(name+'0','i','u2',3).astype(int)
    one=np.unique(p.round(4),axis=0,return_inverse=True)[1].ravel();e=np.r_[one[f][:,:2],one[f][:,1:]];lab=trimesh.graph.connected_component_labels(e,node_count=len(p))[one] if 'Star' in name else np.zeros(len(p),int)
    for j in range(3,8):
        P,N=p.copy(),n.copy()
        for l in np.unique(lab):
            s=lab==l;x=(p[s].min(0)+p[s].max(0))/2;w=np.linalg.norm(p[s]-x,axis=1).max();q0,n0=spot(0,x,w);q,n1=spot(j,x,w);T=turn(n0,n1)
            if 'Bow' in name:T=turn(n0,(n0+n1)/np.linalg.norm(n0+n1))
            P[s]=(p[s]-q0)@T.T+q;N[s]=n[s]@T.T;print(name,j,'moved',np.linalg.norm(q-q0).round(3),'turned',int(np.degrees(np.arccos(np.clip(n0@n1,-1,1)))))
        add(name+str(j),P,N,c,f)
BERRY=[]
for j in range(3,8):
    x=np.array([.31,1.59,.35]);q0,_=spot(0,x,.1);q,_=spot(j,x,.1);BERRY.append([round(float(v),3) for v in x+(q-q0)])
print('berries',BERRY)
# sleep masks: pushed out or in as a whole, and up with the fringe
p=g('Mask0','p','f4',3).astype(float)
for j in range(3,8):
    q=p[::5];o=np.c_[q[:,:2],np.zeros(len(q))];z=np.tile([0,0,1.],(len(q),1));s0,_=hit(0,o,z);s,_=hit(j,o,z);d=np.nanpercentile(s-q[:,2],99)+.004;print('mask',j,'forward',d.round(3));MOVE[f'Mask{j}']=['Mask0',0,0,round(float(d),3)]
# jar lids
def top(j):
    q=TOP[j];t=q[np.hypot(q[:,0]+.07,q[:,2]-.10)<.20][:,1];return np.percentile(t[t>1.3],97)
for j in range(3,8):print('lid',j,'up',(top(j)-top(0)).round(3));MOVE[f'JarLid{j}']=['JarLid0',0,round(float(top(j)-top(0)),3),0]
for a,b in(('bon','HatBon'),('win','HatWin')):
    d=np.load(f'{D}/hatS_{a}.npz');add(b,d['p'],d['n'],np.tile([255,255,255,150],(len(d['p']),1)),d['f'],d['u'])
o=json.load(open(BUN));B=lambda m,q,ty,w:np.frombuffer(base64.b64decode(m[q]),ty).reshape(-1,w)
for k,m in o['M'].items():
    if k!='Chain45':add(k,B(m,'p','f4',3),B(m,'n','i1',4),B(m,'c','u1',4),B(m,'i','u2',3),B(m,'u','f4',2) if 'u' in m else None)
s='''/* Hairs with drawn strands, two hats and the rabbit bag. Built by village-art/ddalba/wear/hairs/pack.py */
window.HAIRS='''+json.dumps(dict(berry=BERRY,room=json.load(open(D+'/room.json'))),separators=(',',':'))+''';window.BAGZ.BagBunny='''+json.dumps(o['Z'][:5])+''';
{const B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,H=RIG.names.indexOf('Head'),C=RIG.names.indexOf('Chest'),M='''+json.dumps(M,separators=(',',':'))+''';
/* places come as 16 bit numbers inside a box; the map wants plain ones */
for(const k in M){const m=M[k],b=m.b,q=new Uint16Array(B(m.p)),n=new Int8Array(B(m.n)),l=q.length/3,p=new Float32Array(l*3),N=new Int8Array(l*4);for(let i=0;i<l*3;i++)p[i]=b[i%3]+q[i]/65535*b[3+i%3];for(let i=0;i<l;i++)for(let j=0;j<3;j++)N[i*4+j]=n[i*3+j];
MODELS[k]={p:p.buffer,n:N.buffer,c:B(m.c),i:B(m.i),u:m.u&&Float32Array.from(new Uint16Array(B(m.u)),x=>x>65000?-1:x/65000).buffer,w:/^(Bag|Chain)/.test(k)?C:H}}
const V='''+json.dumps(MOVE)+''';for(const k in V){const[f,...d]=V[k],p=new Float32Array(B(MODELS[f].p));for(let i=0;i<p.length;i++)p[i]+=d[i%3];MODELS[k]={...MODELS[f],p:p.buffer,w:H}}}
''';open(pub+'hairs-1.js','w').write(s);print(len(s)//1024,'KB')
