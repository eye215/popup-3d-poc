"""Split the face out of basic_body.glb, refine it, add morph targets + one texture per expression.
usage: build.py body.glb textures_dir out.glb"""
import sys, json, struct, io, numpy as np
from PIL import Image
from scipy.sparse import csr_matrix, diags, eye
from scipy.sparse.linalg import spsolve
from scipy.ndimage import gaussian_filter, map_coordinates
X0, Y0, W, H = 47, 390, 800, 500
U = .32 / 1024                                    # metres per unit
CX, CY = .02, .63
body, texdir, out = sys.argv[1:4]
raw = open(body, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20+n]); B = raw[28+n:]
def acc(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; dt = {5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]
    k = {'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
    r = np.frombuffer(B, dt, a['count']*k, v.get('byteOffset',0)+a.get('byteOffset',0)); return r.reshape(-1,k) if k>1 else r
pr = J['meshes'][0]['primitives'][0]; P, N, T = (acc(pr['attributes'][k]).astype(float) for k in ('POSITION','NORMAL','TEXCOORD_0')); F = acc(pr['indices']).astype(int).reshape(-1,3)
units = lambda p: np.stack([(p[:,0]-CX)/U+512, 512-(p[:,1]-CY)/U], 1)

def raster(q, z, F, scale=1):                      # front-most depth and triangle id on the window grid (sample at pixel centres)
    h, w = H*scale, W*scale; Z = np.full((h,w), -np.inf); I = np.full((h,w), -1)
    g = (q-[X0,Y0])*scale-.5
    for k, f in enumerate(F):
        a, b, c = g[f]; lo = np.floor(np.minimum(np.minimum(a,b),c)).astype(int); hi = np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)
        lo = np.maximum(lo,0); hi = np.minimum(hi,[w-1,h-1])
        if (hi<lo).any(): continue
        d = (b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9: continue
        x, y = np.meshgrid(np.arange(lo[0],hi[0]+1), np.arange(lo[1],hi[1]+1))
        v = ((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/d; t = ((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/d
        m = (v>=-1e-6)&(t>=-1e-6)&(v+t<=1+1e-6); zz = z[f[0]]+v*(z[f[1]]-z[f[0]])+t*(z[f[2]]-z[f[0]])
        s = Z[lo[1]:hi[1]+1, lo[0]:hi[0]+1]; m &= zz>s; s[m] = zz[m]; I[lo[1]:hi[1]+1, lo[0]:hi[0]+1][m] = k
    return Z, I

# ---- 1. weld by position, pick the face patch ----
key = np.round(P*1e6).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel()
VP = P[first]; VN = np.zeros_like(VP); np.add.at(VN, inv, N); VN /= np.linalg.norm(VN,axis=1,keepdims=True)+1e-12
WF = inv[F]; q = units(VP)
fn = np.cross(VP[WF[:,1]]-VP[WF[:,0]], VP[WF[:,2]]-VP[WF[:,0]]); fnz = fn[:,2]/(np.linalg.norm(fn,axis=1)+1e-15)
front = (fnz>0)&(VP[WF][:,:,2].mean(1)>0)&(q[WF][:,:,1].min(1)>330)&(q[WF][:,:,1].max(1)<950)
cand = np.nonzero(front)[0]; Zb, Ib = raster(q, VP[:,2], WF[cand])
c3 = q[WF]; inside = ((c3[:,:,0]>X0+4)&(c3[:,:,0]<X0+W-4)&(c3[:,:,1]>Y0+4)&(c3[:,:,1]<Y0+H-4)).all(1)
# the head surface around the features: reachable from the nose without crossing the window or the head's side
pick = inside & (VP[WF][:,:,2].min(1) > .06) & (fnz>.22)
CORE = lambda x,y: ((x>80)&(x<814)&(y>425)&(y<775)&(np.abs(x-447)>95)) | ((np.abs(x-447)<=95)&(y>425)&(y<868))
cen = c3.mean(1); core = inside & CORE(cen[:,0],cen[:,1]) & (VP[WF][:,:,2].min(1)>.05)   # keeps lash folds and socket walls
pick |= core & (np.abs(cen[:,0]-447)<360)
cu = np.where(c3[:,:,0]>447, 894-c3[:,:,0], c3[:,:,0])            # stay clear of the ears and the steep jaw next to them
pick &= (cu > 66 + np.maximum(0, c3[:,:,1]-630)*.5).all(1)
edge = {}
for k in np.nonzero(pick)[0]:
    for a,b in ((0,1),(1,2),(2,0)): edge.setdefault(tuple(sorted((WF[k,a],WF[k,b]))),[]).append(k)
adj = {}
for v in edge.values():
    for a in v:
        for b in v:
            if a!=b: adj.setdefault(a,set()).add(b)
def flood(start, ok, nb):
    seen = {start}; st = [start]
    while st:
        for b in nb.get(st.pop(),()):
            if b not in seen and ok[b]: seen.add(b); st.append(b)
    return seen
seed = cand[Ib[700-Y0, 447-X0]]; patch = flood(seed, pick, adj)
sel = np.zeros(len(F),bool); sel[list(patch)] = True
# fill holes: unselected islands fully surrounded by the patch
E2 = {}
for k in range(len(WF)):
    for a,b in ((0,1),(1,2),(2,0)): E2.setdefault(tuple(sorted((WF[k,a],WF[k,b]))),[]).append(k)
adjA = {}
for v in E2.values():
    for a in v:
        for b in v:
            if a!=b: adjA.setdefault(a,set()).add(b)
left = set(np.nonzero(~sel)[0])
while left:
    comp = flood(next(iter(left)), ~sel, adjA); left -= comp
    if len(comp) < 400 and any(sel[b] for a in comp for b in adjA.get(a,())): sel[list(comp)] = True
print('face triangles', sel.sum(), 'rest', (~sel).sum())

# ---- 2. refine the patch where it has to bend; boundary edges stay untouched so there are no cracks ----
FP, FN, FF = VP.copy(), VN.copy(), WF[sel].copy()
def feature(m): x,y = m[:,0],m[:,1]; u = np.where(x>447,894-x,x); return ((u>75)&(u<385)&(y>495)&(y<775)) | ((np.abs(x-447)<95)&(y>755)&(y<878))
for it in range(5):
    e = np.sort(np.concatenate([FF[:,[0,1]],FF[:,[1,2]],FF[:,[2,0]]]),1); ue, ei, cnt = np.unique(e,axis=0,return_inverse=True,return_counts=True); ei = ei.ravel().reshape(3,-1).T
    m = (FP[ue[:,0]]+FP[ue[:,1]])/2; L = np.linalg.norm(FP[ue[:,0]]-FP[ue[:,1]],axis=1)/U
    split = (cnt==2)&feature(units(m))&(L>12)
    if not split.any(): break
    idx = np.full(len(ue),-1); idx[split] = len(FP)+np.arange(split.sum())
    nn = FN[ue[split,0]]+FN[ue[split,1]]; FN = np.vstack([FN, nn/np.linalg.norm(nn,axis=1,keepdims=True)]); FP = np.vstack([FP, m[split]])
    nf = []
    for f, ed in zip(FF, idx[ei]):
        k = [i for i in range(3) if ed[i]>=0]
        if len(k)==0: nf.append(f)
        elif len(k)==3: nf += [(f[0],ed[0],ed[2]),(ed[0],f[1],ed[1]),(ed[2],ed[1],f[2]),(ed[0],ed[1],ed[2])]
        elif len(k)==1: i=k[0]; a,b,c = f[i],f[(i+1)%3],f[(i+2)%3]; nf += [(a,ed[i],c),(ed[i],b,c)]
        else:
            i = [j for j in range(3) if j not in k][0]; a,b,c = f[i],f[(i+1)%3],f[(i+2)%3]; mb,mc = ed[(i+1)%3],ed[(i+2)%3]
            nf += [(mb,c,mc),(a,b,mb),(a,mb,mc)]
    FF = np.array(nf)
used, ff = np.unique(FF, return_inverse=True); FF = ff.reshape(-1,3); FP, FN = FP[used], FN[used]
q = units(FP); print('refined face', len(FP), 'verts', len(FF), 'tris')

# ---- 3. smooth target surfaces (biharmonic fill of the depth map) ----
Z, _ = raster(units(VP), VP[:,2], WF[cand]); valid = np.isfinite(Z)
def fillz(mask, bi=True):
    mask = mask & valid; ys,xs = np.nonzero(mask); y0,y1,x0,x1 = ys.min()-4,ys.max()+5,xs.min()-4,xs.max()+5
    z = np.where(valid,Z,0)[y0:y1,x0:x1]; m = mask[y0:y1,x0:x1]; h,w = m.shape; n = h*w; i = np.arange(n).reshape(h,w)
    r,c = [],[]
    for a,b in ((i[:,1:],i[:,:-1]),(i[1:],i[:-1])): r += [a.ravel(),b.ravel()]; c += [b.ravel(),a.ravel()]
    A = csr_matrix((np.ones(sum(map(len,r))),(np.concatenate(r),np.concatenate(c))),(n,n)); L = A-diags(np.asarray(A.sum(1)).ravel())
    M = (L.T@L) if bi else -L; k = m.ravel(); o = Z.copy(); s = z.ravel().copy()
    s[k] = spsolve(M[k][:,k].tocsc(), -(M[k][:,~k]@s[~k])); o[y0:y1,x0:x1] = np.where(m, s.reshape(h,w), o[y0:y1,x0:x1]); return o
yy,xx = np.mgrid[0:H,0:W]; xx = xx+X0+.5; yy = yy+Y0+.5; uu = np.where(xx>447,894-xx,xx)
from PIL import ImageDraw
sys.path.insert(0, __file__.rsplit('/',1)[0]); from plate import EYE, mx
im = Image.new('L',(W,H)); d = ImageDraw.Draw(im)
for p in (EYE, mx(EYE)): d.polygon([(x-X0,y-Y0) for x,y in p], fill=1)
eyeM = np.asarray(im)>0; mouthM = ((xx-447)/78)**2+((yy-819)/46)**2<1
from scipy.ndimage import binary_dilation
eyeM = binary_dilation(eyeM, iterations=9) & (uu < 392); mouthM = binary_dilation(mouthM, iterations=6) & (yy > 771)
Zeye, Zmouth = fillz(eyeM), .5*fillz(mouthM)+.5*fillz(mouthM, False)
bulge = np.exp(-((uu-240)/85)**2-((yy-655)/70)**2)*3*U        # eyelids swell gently over the eyeball
Zeye = np.where(eyeM, Zeye+bulge*np.clip(gaussian_filter(eyeM.astype(float),14)*2-1,0,1), Zeye)
ss = lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def samp(A, p): A = np.where(np.isfinite(A),A,0); return map_coordinates(A,[p[:,1]-Y0-.5,p[:,0]-X0-.5],order=1,mode='nearest')
Zs = np.where(mouthM, Zmouth, Zeye); eF = gaussian_filter(eyeM.astype(float),1.5); mF = gaussian_filter(mouthM.astype(float),1.5)
x, y = q.T; right = x>447; uF = np.where(right,894-x,x)
# vertices on the patch boundary never move
e = np.sort(np.concatenate([FF[:,[0,1]],FF[:,[1,2]],FF[:,[2,0]]]),1); ue,cnt = np.unique(e,axis=0,return_counts=True); lock = np.zeros(len(FP),bool); lock[ue[cnt==1]] = True

def lidDrop(k):
    D = (16. if k=='sad' else 13+17*ss(120,290,uF))*ss(70,120,uF)*(1-ss(318,385,uF))
    t = np.where((y<480)|(y>742),0,np.where(y<550,ss(480,550,y),np.where(y<572,1,(742-y)/170))); return D*t
def mouthBend(k):
    D = 6 if k=='sad' else 9; u = np.abs(x-447); return D*(ss(12,52,u)*(1-ss(66,135,u))-.25*(1-ss(0,35,u)))*(1-ss(18,48,np.abs(y-819)))
closeZ = (samp(Zeye,q)-FP[:,2])*np.clip(samp(eF,q)*1.5,0,1)
flatZ = (samp(Zmouth,q)-FP[:,2])*np.clip(samp(mF,q)*1.5,0,1)
def ell(cx,cy,a,b,s=.35): return 1-ss(1-s,1+.12,np.sqrt(((x-cx)/a)**2+((y-cy)/b)**2))
half = lambda yl: closeZ*(1-ss(yl-2,yl+10,y))
openMouth = flatZ - 26*U*ell(447,810,66,38)*ss(772,786,y) + 5*U*ell(447,778,60,10)
sm = lambda: 5*U*ell(447,822,52,14)
Mo = {}
def tgt(name, dz, dy=None): v = np.zeros_like(FP); v[:,2] = dz; Mo[name] = v if dy is None else v+dy
def down(dU):                                        # slide along the surface, not just straight down
    v = np.zeros_like(FP); v[:,1] = -dU*U; p = q.copy(); p[:,1] += dU; v[:,2] = samp(gaussian_filter(np.where(valid,Zs,0),1),p)-samp(gaussian_filter(np.where(valid,Zs,0),1),q); return v
tgt('happy', openMouth); tgt('joy', closeZ+openMouth)
tgt('surprised', flatZ + 9*U*ell(447,820,38,46,.6) - 30*U*ell(447,821,26,23))
tgt('sad', 9*U*np.sqrt(np.clip(1-((x-677)/25)**2-((y-782)/35)**2,0,1)), down(lidDrop('sad')+mouthBend('sad')))
tgt('angry', 0*x, down(lidDrop('angry')+mouthBend('angry')))
tgt('wink', np.where(right,closeZ,0)+flatZ+12*U*ell(503,787,34,38,.7)+3*U*ell(447,818,50,12))
tgt('smug', half(642)+flatZ+sm()); tgt('bored', half(645)+flatZ+9*U*ell(488,812,40,24,.7)); tgt('blink', closeZ)
def vn(p):
    f = np.cross(p[FF[:,1]]-p[FF[:,0]],p[FF[:,2]]-p[FF[:,0]]); o = np.zeros_like(p)
    for i in range(3): np.add.at(o,FF[:,i],f)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-15)
ADJ = csr_matrix((np.ones(2*len(ue)),(np.r_[ue[:,0],ue[:,1]],np.r_[ue[:,1],ue[:,0]])),(len(FP),)*2)+eye(len(FP))
n0 = vn(FP); names = list(Mo); mp, mn = [], []
for k in names:
    v = Mo[k]; v[lock] = 0; v[np.linalg.norm(v,axis=1)<1e-7] = 0; n1 = vn(FP+v)
    if k in ('wink','smug','bored'):                 # flattened lips keep folds the painted mouth does not have: relax their normals
        w = np.clip(samp(mF,q)*1.5,0,1)[:,None]
        for _ in range(12): a = ADJ@n1; a /= np.linalg.norm(a,axis=1,keepdims=True)+1e-15; n1 = n1*(1-w)+a*w
    d = n1-n0; d[lock] = 0
    # flattened areas take the new geometric normal outright, elsewhere keep the authored normal
    w = np.clip(np.linalg.norm(v,axis=1)/(2*U),0,1)[:,None]; tot = FN+d; tot = tot*(1-w)+n1*w; tot /= np.linalg.norm(tot,axis=1,keepdims=True)
    moved = np.linalg.norm(d,axis=1)>1e-4; dn = np.where(moved[:,None],tot-FN,0); dn[lock] = 0; mp.append(v); mn.append(dn)
uv = np.stack([(x-X0)/W,(y-Y0)/H],1)

# ---- 4. write the GLB ----
chunks, views, accs = [], [], []; off = 0
def view(b, target=None):
    global off
    v = {'buffer':0,'byteOffset':off,'byteLength':len(b)}; 
    if target: v['target'] = target
    views.append(v); b += b'\0'*(-len(b)%4); chunks.append(b); off += len(b); return len(views)-1
def put(a, typ, target=34962, mm=False):
    a = np.asarray(a); dt = '<f4' if a.dtype.kind=='f' else ('<u2' if a.max()<65535 else '<u4'); a = a.astype(dt)
    c = {'bufferView':view(a.tobytes(),target),'componentType':{'<f4':5126,'<u2':5123,'<u4':5125}[dt],'count':len(a),'type':typ}
    if mm: c['min'],c['max'] = a.min(0).tolist(),a.max(0).tolist()
    accs.append(c); return len(accs)-1
def jpg(img, q): b = io.BytesIO(); img.convert('RGB').save(b,'JPEG',quality=q,subsampling=0,optimize=True); return view(b.getvalue())
im0 = J['images'][J['textures'][J['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; v = J['bufferViews'][im0['bufferView']]
base = Image.open(io.BytesIO(B[v['byteOffset']:v['byteOffset']+v['byteLength']]))
rest = F[~sel]; ub, bi = np.unique(rest, return_inverse=True); bi = bi.reshape(-1)
prim = [{'attributes':{'POSITION':put(P[ub],'VEC3',mm=True),'NORMAL':put(N[ub],'VEC3'),'TEXCOORD_0':put(T[ub],'VEC2')},'indices':put(bi,'SCALAR',34963),'material':0}]
order = ['neutral','happy','joy','surprised','sad','angry','wink','smug','bored','blink']
face = {'attributes':{'POSITION':put(FP,'VEC3',mm=True),'NORMAL':put(FN,'VEC3'),'TEXCOORD_0':put(uv,'VEC2')},'indices':put(FF.reshape(-1),'SCALAR',34963),'material':1,
  'targets':[{'POSITION':put(a,'VEC3',mm=True),'NORMAL':put(b,'VEC3')} for a,b in zip(mp,mn)],
  'extensions':{'KHR_materials_variants':{'mappings':[{'material':1+i,'variants':[i]} for i in range(len(order))]}}}
images = [{'name':'body','mimeType':'image/jpeg','bufferView':jpg(base,95)}]+[{'name':'face_'+k,'mimeType':'image/jpeg','bufferView':jpg(Image.open(f'{texdir}/{k}.png'),93)} for k in order]
mat = lambda n,i: {'name':n,'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':i},'metallicFactor':0,'roughnessFactor':.5}}
G = {'asset':{'version':'2.0','generator':'popup-3d-poc expressions'},'extensionsUsed':['KHR_materials_variants'],'extensions':{'KHR_materials_variants':{'variants':[{'name':k} for k in order]}},
 'scene':0,'scenes':[{'name':'Scene','nodes':[0]}],'nodes':[{'name':'BasicBody','mesh':0,'children':[1]},{'name':'Face','mesh':1}],
 'meshes':[{'name':'Body','primitives':prim},{'name':'Face','primitives':[face],'weights':[0]*len(names),'extras':{'targetNames':names}}],
 'materials':[mat('Body',0)]+[mat('Face_'+k,1+i) for i,k in enumerate(order)],'images':images,'samplers':[{'magFilter':9729,'minFilter':9987},{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],
 'textures':[{'source':i,'sampler':min(i,1)} for i in range(len(images))],'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':off}]}
j = json.dumps(G,separators=(',',':')).encode(); j += b' '*(-len(j)%4); b = b''.join(chunks)
open(out,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(b),0x004E4942)+b); print(out, 28+len(j)+len(b))
