import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import numpy as np,bmesh,base64,json,io
from PIL import Image
O=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.open_mainfile(filepath=O+'/fit_p.blend');D=bpy.data.objects
bpy.context.view_layer.update();ms=[o for o in D if o.type=='MESH'];body=D['Base'];hair=D['Hair'];knit=D['Knit'];shoes=[D['ShoeL'],D['ShoeR']];pin=[o for o in ms if o.name.split('.')[0] in('Pin',)];rest=[o for o in ms if o not in[body,hair,knit]+shoes+pin]
bpy.context.view_layer.objects.active=body
for m_ in list(body.modifiers):bpy.ops.object.modifier_apply(modifier=m_.name)
CHIN=1.148*.40339+.045;HK=.92;print('visible body',tris(body))
top=max(v.co.z for v in hair.data.vertices);K=1.8/top;print('height',top)
with bpy.data.libraries.load(O+'/fit_cloud.blend') as(a_,b_):b_.objects=['ShortC','StarA','StarB','StarC']
short=b_.objects[0];stars=b_.objects[1:4];bpy.context.collection.objects.link(short);bpy.context.view_layer.update();print('short',tris(short))
def dec(o,t,filt=None):
    q=o.copy();q.data=o.data.copy();bpy.context.collection.objects.link(q);me=q.data
    if filt:bm=bmesh.new();bm.from_mesh(me);bmesh.ops.delete(bm,geom=[f for f in bm.faces if not filt(f.calc_center_median())],context='FACES');bm.to_mesh(me);bm.free()
    if t and tris(q)>t:m=q.modifiers.new('d','DECIMATE');m.ratio=t/tris(q);bpy.context.view_layer.objects.active=q;bpy.ops.object.modifier_apply(modifier='d')
    if me.has_custom_normals:bpy.context.view_layer.objects.active=q;bpy.ops.mesh.customdata_custom_splitnormals_clear()
    me.shade_smooth();return q
# --- bake the studio light of the approved pictures into the character ---
short.name='Short';ar=studio('#fff4ee',1.5);ar((-2,-3,3),2,70,(0,0,.5));sc=bpy.context.scene;sc.cycles.samples=48;sc.cycles.use_denoising=False
LT={}
def bake(o,col):
    # light and own colour are kept apart, so shadows can be softened without touching the colour
    me=o.data;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;b=sc.render.bake;b.target='VERTEX_COLORS'
    E=np.empty(len(me.edges)*2,int);me.edges.foreach_get('vertices',E);E=E.reshape(-1,2);n=np.bincount(E.ravel(),minlength=len(me.vertices))[:,None]+2;res=[]
    F_=O+'/ltp/'+o.name+'.npz';C_=np.load(F_) if os.path.exists(F_) else None # keep the baked light, the character itself does not change
    if C_ is not None and len(C_['a0'])==len(me.vertices):q=C_['a0'];res=[C_[k] for k in C_.files]
    else:C_=None
    for k in range((2 if col else 1) if C_ is None else 0):
        at=me.color_attributes.new('Bk','FLOAT_COLOR','POINT');me.color_attributes.active_color=at;b.use_pass_direct=b.use_pass_indirect=k==0;b.use_pass_color=k==1;bpy.ops.object.bake(type='DIFFUSE',target='VERTEX_COLORS')
        q=np.empty(len(me.vertices)*4);me.color_attributes['Bk'].data.foreach_get('color',q);q=np.clip(q.reshape(-1,4)[:,:3],0,None);me.color_attributes.remove(me.color_attributes['Bk'])
        for _ in range(3 if k==0 else 1):
            t=q*2;np.add.at(t,E[:,0],q[E[:,1]]);np.add.at(t,E[:,1],q[E[:,0]]);q=t/n
        res.append(q)
    if C_ is None:np.savez(F_,**{'a%d'%i:a for i,a in enumerate(res)})
    kd=KDTree(len(q));V=[o.matrix_world@v.co for v in me.vertices]
    for i,v in enumerate(V):kd.insert(v,i)
    kd.balance();LT[o.name]=(kd,res[0],[v.normal.copy() for v in me.vertices],res[1] if col else None);print('baked',o.name,*[k.mean(0).round(2) for k in res])
from mathutils.kdtree import KDTree
import time;t0=time.time()
short.hide_render=True
for o,col in[(body,0),(knit,0),(shoes[0],0),(shoes[1],0),(pin[0],0),(D['Bag'],0),(D['Skirt'],1),(D['Cup'],0),(D['Chain'],1),(hair,1)]:hair.hide_render=o.name=='Skirt';bake(o,bool(col))
hair.hide_render=True;short.hide_render=False;
for _p in pin:_p.hide_render=True
short.data.materials.clear();short.data.materials.append(mat('ShortBk','#ffffff',.5));bake(short,False);hair.hide_render=False;print('bake-s',time.time()-t0)
# the bob wears the same pink ombre as the long hair (other hair colours are made from it in the map)
_o=np.array([a.value for a in hair.data.attributes['Ombre'].data]);_c=LT['Hair'][3];_r,_m,_t=[np.median(_c[(_o>=x)&(_o<=y)],0) for x,y in((0,.06),(.42,.58),(.96,1))];print('ombre',_r.round(2),_m.round(2),_t.round(2))
_s=np.array([a.value for a in short.data.attributes['Ombre'].data]);_q=np.array([[np.interp(v,(0,.5,1),(_r[k],_m[k],_t[k])) for k in range(3)] for v in _s]);_p=np.array([a.value for a in short.data.attributes['Pale'].data])[:,None];_q=_q*(1+_p*np.array([.05,.20,.05]));LT['Short']=(*LT['Short'][:3],_q)
def light(name,P,n):
    if name[:4]=='Star':return np.ones(3),None
    kd,q,N,col=LT[name];b=max(kd.find_n(P,5),key=lambda h:N[h[1]].dot(n)-h[2]*60);return q[b[1]],(None if col is None else col[b[1]])
G8=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
PINK=np.array([1,.52,.585])
def SH(q,n):
    # keep only a soft, pink shadow; the village itself is very bright
    g=np.clip(G8(q),0,1.05);k={'Knit':.22,'ShoeL':.26,'ShoeR':.26,'Pin':.18,'Bag':.36,'Cup':.24}.get(n,.36);return np.clip(1.05-np.clip(1.0-g,0,1)**1.1*.42*np.array([.45,.98,.96]),0,1.06) if n=='Knit' else np.clip(1.02-(1-g)*k*np.array([.62,1.08,1.0]),0,1.06)
def rosy(t,target):
    # move only the pink pixels of a texture to the target pink, keep their light and dark
    mx=t.max(2);S=(mx-t.min(2))/(mx+1e-6);w=np.clip((S-.18)/.14,0,1)*(t[...,0]>t[...,1]*1.12);k=w>.9;md=np.median(t[k],0);print('pink',md.round(),'->',target);return np.clip(t*(1+(np.array(target)/md-1)*w[...,None]),0,255)
def LIT(bc,q):return np.clip(G8(bc*q),0,1)**np.array([.62,.80,.82])*np.array([1.03,1.04,1.04])
def srgb(c):c=np.clip(np.array(c[:3]),0,1);return np.where(c<=.0031308,c*12.92,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)*255
def SLOT(t,u,v):
    # atlas 4096x2048: left half = body, right half = knit, shoes / pin, bag
    if t==1:return(u*.5,v)
    cx,cy={2:(0,1),3:(1,1),4:(0,0),5:(1,0)}[t];return(.5+.25*(cx+min(max(u,.002),.998)),.5*(cy+min(max(v,.002),.998)))
def ss(a,b,x):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def bone(nm,p,part):
    # which limb a point follows: +-(1..60) legs, +-(64..124) arms, sign = side
    s=1 if p.x>0 else -1
    if part=='armfar':return s*124
    if part=='arm':return 126 if s>0 else -124 # 126: free hand, opens when waving
    if part=='leg' or nm in('ShoeL','ShoeR'):return s*round(60*(1 if part!='leg' else 1-ss(.215,.275,p.z)))
    if nm=='Skirt':return s*round(60*.30*(1-ss(.235,.33,p.z))*ss(0,.05,abs(p.x)))
    if nm=='Bag':return 62 # hangs straight down while the body bows
    if nm=='Cup':return -124
    if nm=='Knit':
        return (1 if p.x>0 else -1)*(64+round(60*min(1,abs(part or 0))))
    return 0
def geo(o,tint=False,tex=False,flat=None,al=None,part=None):
    me=o.data;me.calc_loop_triangles();M=o.matrix_world;N3=M.to_3x3().inverted().transposed();u=me.uv_layers.active.data if tex else None;R=[]
    p=next(x for x in me.materials[0].node_tree.nodes if x.type=='BSDF_PRINCIPLED');col=(255,255,255) if tint or tex else srgb(p.inputs['Base Color'].default_value)
    cols=[(np.array([252,158,174]) if m.name.startswith('CupPink') else 1)*np.ones(3) if m.name.startswith('CupPink') else srgb(next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED').inputs['Base Color'].default_value) for m in me.materials]
    for t in me.loop_triangles:
        if not(tint or tex):col=cols[min(t.material_index,len(cols)-1)]
        if flat:col=flat
        for l,vi in zip(t.loops,t.vertices):
            P=M@me.vertices[vi].co;bn_=bone(o.name.split('.')[0],P,me.attributes['Arm'].data[vi].value if o.name[:4]=='Knit' else part);n=(N3@me.corner_normals[l].vector).normalized();q,bc=light(o.name.split('.')[0],P,n);P=P*K
            nm_=o.name.split('.')[0]
            if tint:q=np.maximum(q,.30)
            if tex:
                _s=SH(q,nm_)
                if nm_=='Knit':_s=_s+(np.array([1.03,1.0,.985])-_s)*.85*min(1,3*abs(me.attributes['Arm'].data[vi].value)) # sleeves swing into the light, so they carry little fixed shade
                col=np.clip(_s*127.5,0,255)
            elif tint:col=np.clip((LIT(bc,q)/PINK if bc is not None else SH(q,nm_))*127.5,0,255)
            elif flat:col=np.clip(np.array(flat)*SH(q,nm_),0,255)
            elif bc is None:col=np.clip(cols[min(t.material_index,len(cols)-1)]*SH(q,nm_),0,255)
            elif nm_=='Skirt':col=np.clip(LIT(bc,q)*255*np.array([1.,.99,1.06])*np.clip(1.10-np.clip(.93-G8(q),0,1)*np.array([.22,.95,.80]),.4,1.12),0,255) # deeper folds between the petals
            else:col=np.clip(LIT(bc,q)*255,0,255)
            w=SLOT(tex,u[l].uv[0]%1,u[l].uv[1]%1) if tex else (-1,-1);R.append((P.x,P.z,-P.y,n.x,n.z,-n.y,*col,al if al else 60 if tint else 255,w[0],w[1],bn_))
    return np.array(R,float)
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
TK=KDTree(len(hair.data.vertices))
for v in hair.data.vertices:TK.insert(hair.matrix_world@v.co,v.index)
TK.balance();A_=lambda k:np.array([a.value for a in hair.data.attributes[k].data])
om,st,gv=A_('Ombre'),A_('Streak'),A_('Strand');GV=np.clip(gv/3.8,0,1);TV=np.clip(.66*(1-om)**1.1+.50*st*(1-.3*om),0,1);OM=om;SV=gv
def ao(R,o): # strand number for the fine hair lines, kept in the unused uv
    for r in R:r[10]=-1-max(0,SV[TK.find(Vector((r[0],-r[2],r[1]))/K)[1]])
    return R
def pack(R,uv):
    ix=np.unique(np.round(R*np.array([2000]*3+[20]*3+[1]*4+[4000]*2+[1])).astype('i8'),axis=0,return_index=True,return_inverse=True);inv=ix[2].ravel();ix=ix[1];T=inv.reshape(-1,3);T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];Q=R[ix];b=lambda a:base64.b64encode(a.tobytes()).decode()
    d=dict(p=b(Q[:,:3].astype('<f4')),n=b(np.c_[np.round(Q[:,3:6]*127),Q[:,12]].astype('i1')),c=b(np.round(Q[:,6:10]).astype('u1')),i=b(T.astype('<u2')))
    if uv:d['u']=b(Q[:,10:12].astype('<f4'))
    print(len(T),len(Q));return d
coat=lambda o:o.data.materials[0].name.startswith('Coat')
arm=lambda c:c.z<.47 and c.z>.25 and(abs(c.x)>.105 or c.y<-.135)
Z_=CHIN-.075
hd=dec(body,4200,lambda c:c.z>Z_ and not arm(c));lb=dec(body,300,lambda c:c.z<.29 and not arm(c));ha=dec(body,1800,arm)
bpy.context.view_layer.update()
for q in(hd,lb,ha):print(q.name,tris(q))
def soft(R):
    # smooth, evenly lit face: lean the normals towards the front and slightly up
    w=np.clip((R[:,5]+.45)/.6,0,1)[:,None]*.78;n=R[:,3:6]*(1-w)+np.array([0,.50,.86])*w+np.c_[R[:,0]*.5,R[:,0]*0,R[:,0]*0]*w;R[:,3:6]=n/np.linalg.norm(n,axis=1)[:,None];return R
G=[soft(geo(hd,tex=1)),geo(lb,tex=1,part='leg'),geo(ha,tex=1,part='arm'),geo(dec(knit,4000),tex=2)]+[geo(dec(o,1300),tex=3,al=200) for o in shoes]+[geo(dec(D['Skirt'],3000),al=200),geo(dec(D['Bag'],700),tex=5,al=200),geo(dec(D['Cup'],800)),geo(dec(D['Chain'],400))]
import openhand
_a=G[2][G[2][:,12]==126];_t=np.array(Image.open(O+'/base_tex_q.png').convert('RGB')).astype(float);_h,_w=_t.shape[:2]
_c=np.array([_t[min(_h-1,int((1-v)*_h)),min(_w-1,int(u*2*_w))] for u,v in _a[:,10:12]])*_a[:,6:9]/127.5;_c=_c[_c.max(1)>150];SK=np.array([253,222,209.]);print('hand skin',SK.round())
_o=openhand.open_hand();_m=_o.data;_m.calc_loop_triangles();H=[]
from mathutils.bvhtree import BVHTree
_bv=BVHTree.FromObject(_o,bpy.context.evaluated_depsgraph_get());_r=np.random.default_rng(1).normal(size=(160,3));_r/=np.linalg.norm(_r,axis=1)[:,None]
def _occ(v):
    # how much of the surroundings each point sees: gives the soft creases between fingers
    n=np.array(v.normal);d=_r*np.where(_r@n<0,-1,1)[:,None];w=d@n;p=v.co+v.normal*.0015;return sum(a for a,b in zip(w,d) if _bv.ray_cast(p,Vector(b),.075)[0] is None)/w.sum()
_ao=[_occ(v) for v in _m.vertices];print('ao',min(_ao),max(_ao))
for t in _m.loop_triangles:
    for l,vi in zip(t.loops,t.vertices):
        p=_m.vertices[vi].co;n=_m.corner_normals[l].vector;tip=ss(.15,.23,p.y);a=1-_ao[vi];sd_=a*.75+max(0,.5-.35*n.z-.3*n.y)*.16;cc=np.clip(SK*np.array([1-.10*sd_,1-.52*sd_,1-.50*sd_])*np.array([1,1-.05*tip,1-.04*tip]),0,255);H.append((*p,*n,*cc,255,-1,-1,127))
G.append(np.array(H,float));near=np.concatenate(G);OUT={'ChBody':pack(near,True)}
sk=(250,224,214);far=np.concatenate([geo(dec(body,140,lambda c:c.z>Z_ and not arm(c)),flat=sk),geo(dec(body,40,lambda c:c.z<.29 and not arm(c)),flat=sk,part='leg'),geo(dec(body,60,arm),flat=sk,part='armfar'),geo(dec(knit,110),flat=(250,236,224))]+[geo(dec(o,60),flat=(246,160,178)) for o in shoes]+[geo(dec(o,110 if 'Skirt' in o.name else 60 if 'Cup' in o.name else 28)) for o in rest if o.name.split('.')[0] in('Skirt','Cup')])
_im=np.array(Image.open(O+'/base_tex_q.png').convert('RGB')).astype(int);_h,_w=_im.shape[:2];_me=body.data;_uv=_me.uv_layers.active.data;_e={1:[],-1:[]}
for l in _me.loops:
    p=_me.vertices[l.vertex_index].co
    if p.z>CHIN+.03 and p.y<-.08 and .03<abs(p.x)<.14:
        t=_im[min(_h-1,int((1-_uv[l.index].uv[1]%1)*_h)),min(_w-1,int(_uv[l.index].uv[0]%1*_w))]
        if t.max()-t.min()>105:_e[1 if p.x>0 else -1].append(tuple(p))
for s in(1,-1):
    q=np.median(np.array(_e[s]),0);print('eye',s,len(_e[s]),q.round(3));f=q[1]-.012
    P=[(q[0]+a*.021,f+.006*(a*s>0),q[2]+b*.028) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]
    far=np.concatenate([far,np.array([(P[i][0]*K,P[i][2]*K,-P[i][1]*K,0,.3,.95,196,58,98,255,-1,-1,0) for i in(0,1,2,0,2,3)],float)])
OUT['ChFar']=pack(far,False);
def normal_of(o):
    nt=o.data.materials[0].node_tree
    for n in nt.nodes:
        if n.type=='NORMAL_MAP' and n.inputs['Color'].links:
            q=n.inputs['Color'].links[0].from_node
            while q.type!='TEX_IMAGE':q=[l.from_node for i in q.inputs for l in i.links][0]
            i=q.image;w,h=i.size;a=np.array(i.pixels[:]).reshape(h,w,-1)[::-1,:,:3];return np.array(Image.fromarray((a*255).clip(0,255).astype('u1')).resize((1024,1024),1))/127.5-1
def T(p,s=1024):
    # fill the empty black gaps between texture pieces with the nearest real colour, so no dark seams show
    a=np.array(Image.open(O+'/'+p).convert('RGB').resize((s,s),0)).astype(float);ok=a.max(2)>26
    for _ in range(3):ok&=np.roll(ok,1,0)&np.roll(ok,-1,0)&np.roll(ok,1,1)&np.roll(ok,-1,1)
    for _ in range(40):
        if ok.all():break
        n=np.zeros((s,s));q=np.zeros_like(a)
        for ax,d in((0,1),(0,-1),(1,1),(1,-1)):m=np.roll(ok,d,ax);n+=m;q+=np.roll(a,d,ax)*m[...,None]
        f=(~ok)&(n>0);a[f]=q[f]/n[f][:,None];ok|=f
    if not ok.all():a[~ok]=np.median(a[ok],0)
    print(p,'gaps left',(~ok).sum());return a
def relief(t,o,k):
    n=normal_of(o)
    if n is None:print('no normal',o.name);return t
    sh=1-k*(1-np.clip(n[...,2],0,1))+k*.35*n[...,1];return np.clip(t*np.clip(sh,.45,1.12)[...,None],0,255)
def knit_relief(t):
    # bring the cable pattern back: shade its grooves from the normal map, in peach
    n=normal_of(knit);s=.30*np.tanh((1-n[...,2])*1.6-.18*n[...,1]);print('knit relief',np.percentile(s,[5,50,95]).round(3));s=s-np.percentile(s,35);return np.clip(t*(1.03-s[...,None]*np.array([.34,.72,.76])),0,255)
A_=np.zeros((2048,4096,3))+[246,190,196];A_[:,:2048]=T('base_tex_q.png',2048);A_[:1024,2048:3072]=knit_relief(T('knit_tex.png'));A_[:1024,3072:]=rosy(T('shoe_tex.png'),[250,138,158]);A_[1024:,2048:3072]=T('pin_tex.png');A_[1024:,3072:]=rosy(relief(T('lips_tex.png'),D['Bag'],.4),[246,116,139])
B_=A_.clip(0,255).astype('u1');hl=B_[:,:2048];hl[hl.max(2)<14]=(252,222,210);bio=io.BytesIO();Image.fromarray(B_).save(bio,'JPEG',quality=86);Image.fromarray(B_).resize((1024,512)).save(O+'/atlas_view.png');print('tex',len(bio.getvalue()))
open(O+'/people.js','w').write('// Character: near body with a face texture, hair, and light far versions. Vertex alpha 0 takes the coat or hair tint.\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\nwindow.CH_TEX="data:image/jpeg;base64,'+base64.b64encode(bio.getvalue()).decode()+'";\n')

def blob(o,t):
    # far version: a skin laid over the outside of the wig, open only where the face looks out
    dg=bpy.context.evaluated_depsgraph_get();H=BVHTree.FromObject(o,dg);B=BVHTree.FromObject(body,dg);ce=Vector((0,.01,.57));nu=26;nv=14;P={};F=[]
    for a in range(nu):
        for b in range(nv+1):
            u=2*np.pi*a/nu;v=np.pi*(.02+.93*b/nv);d=Vector((np.sin(v)*np.sin(u),-np.sin(v)*np.cos(u),np.cos(v)));s=ce+d*1.2;h=H.ray_cast(s,-d,1.2);k=B.ray_cast(s,-d,1.2)
            if h[0] is not None and not(k[0] is not None and k[3]<h[3]):P[a,b]=h[0]
    ix={k:n for n,k in enumerate(P)}
    for a in range(nu):
        for b in range(nv):
            q=[ix.get(k) for k in((a,b),(a,b+1),((a+1)%nu,b+1),((a+1)%nu,b))];q=[x for x in q if x is not None]
            if len(q)>2:F.append(q)
    me=bpy.data.meshes.new('HairFar');me.from_pydata([tuple(p) for p in P.values()],[],F);me.materials.append(o.data.materials[0]);me.shade_smooth()
    q=bpy.data.objects.new('Hair.far',me);bpy.context.collection.objects.link(q);bpy.context.view_layer.update()
    bm=bmesh.new();bm.from_mesh(me);n=sum((f.normal.dot(f.calc_center_median()-ce)>0) for f in bm.faces)
    if n<len(bm.faces)/2:bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.to_mesh(me);bm.free();print('blob',tris(q),'points',len(P));return q
SC=((214,56,108),(240,232,252),(240,232,252));[bpy.context.collection.objects.link(o) for o in stars];bpy.context.view_layer.update()
def stargeo(o,c,k=None):
    # little toy shine: each side of a star catches the light differently, the pale ones like mother of pearl
    R=geo(dec(o,k) if k else o,flat=c);n=R[:,3:6];l=np.clip(n@np.array([-.45,.62,.64]),-.3,1)[:,None];C=R[:,6:9]*(.80+.26*l)
    if c[1]>200:C=C*(1+.07*np.sin(n[:,:1]*5+n[:,1:2]*4+np.array([0,2.1,4.2])))
    R[:,6:9]=np.clip(C,0,255);return R
def curlgeo():
    curls.name='Short.curls';bpy.context.collection.objects.link(curls);bpy.context.view_layer.update();R=geo(curls,tint=True,al=60);me=curls.data;q=[np.array([a.value for a in me.attributes[k].data]) for k in('q0','q1')]
    ix=np.array([v for t in me.loop_triangles for v in t.vertices]);R[:,10]=q[0][ix]-10;R[:,11]=q[1][ix]-10;return R
def baseonly():
    o=short.copy();o.data=short.data.copy();bpy.context.collection.objects.link(o);c=np.array([a.value for a in o.data.attributes['IsC'].data]);bm=bmesh.new();bm.from_mesh(o.data);bm.verts.ensure_lookup_table();bmesh.ops.delete(bm,geom=[v for v in bm.verts if c[v.index]>.5],context='VERTS');bm.to_mesh(o.data);bm.free();bpy.context.view_layer.update();return o
L={'ChHair':pack(np.concatenate([geo(dec(short,14000),tint=True,al=60)]+[stargeo(o,c) for o,c in zip(stars,SC)]),True),'ChHairFar':pack(np.concatenate([geo(blob(short,520),tint=True,al=60)]+[stargeo(o,c,20) for o,c in zip(stars,SC)]),False),'ChHair2':pack(np.concatenate([ao(geo(dec(hair,10000),tint=True,al=60),hair)]+[geo(o,tex=4,al=200) for o in pin]),True),'ChHair2Far':pack(ao(geo(blob(hair,520),tint=True,al=60),hair),False)}
open(O+'/hair2.js','w').write('// Long wavy hair, same format as people.js\nObject.assign(window.MODELS,'+json.dumps(L)+');\n')

print('ALLDONE',flush=True)
