# the skeleton: bones, motions, hands and bare arms from originals/body-rigged.glb, and which bones every piece of the character follows
# Run from the repository root, after anything that changes a character model; writes public/village-ddalba/rig-6.js
import json,struct,io,re,base64,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
K=1/.47582;V='public/village-ddalba/';FPS=20
b=open('village-art/originals/body-rigged.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
CT={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'};W=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];w=W[a['type']];d=np.dtype(CT[a['componentType']])
    return np.ndarray((a['count'],w),d,B,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',w*d.itemsize),d.itemsize)).copy()
p=g['meshes'][0]['primitives'][0];A=p['attributes'];P=acc(A['POSITION']).astype(float)*K;N=acc(A['NORMAL']).astype(float);UV=acc(A['TEXCOORD_0']);J0=acc(A['JOINTS_0']);W0=acc(A['WEIGHTS_0']).astype(float);F=acc(p['indices']).reshape(-1,3).astype(int)
im=g['images'][g['textures'][g['materials'][0]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=g['bufferViews'][im['bufferView']];T=np.array(Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB').resize((1024,1024),Image.BOX)).astype(float)
C=T[(UV[:,1]%1*1023).astype(int),(UV[:,0]%1*1023).astype(int)]
# --- bones, parents first. Names keep the file's
ND=g['nodes'];sk=g['skins'][0];par={c:i for i,x in enumerate(ND) for c in x.get('children',[])};JS=set(sk['joints']);order=[]
def walk(i):
    if i in JS:order.append(i)
    [walk(c) for c in ND[i].get('children',[])]
[walk(r) for r in g['scenes'][0]['nodes']];at={j:i for i,j in enumerate(order)};NM=[ND[j]['name'] for j in order];ID={k:i for i,k in enumerate(NM)};nb=len(order)
IB=np.zeros((nb,4,4));raw=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
for a,j in enumerate(sk['joints']):IB[at[j]]=raw[a]
IB[:,:3,3]*=K;PAR=[at.get(par.get(j),-1) for j in order];RT=np.array([ND[j].get('translation',[0,0,0]) for j in order])*K;RQ=np.array([ND[j].get('rotation',[0,0,0,1]) for j in order],float)
J=np.array([at[j] for j in sk['joints']])[J0];WT=np.zeros((len(P),nb));[np.add.at(WT,(np.arange(len(P)),J[:,k]),W0[:,k]) for k in range(4)];WT/=WT.sum(1,keepdims=True)
# --- motions, sampled evenly; only the bones that move
MO={}
for a in g['animations']:
    ch={(at[c['target']['node']],c['target']['path']):a['samplers'][c['sampler']] for c in a['channels'] if c['target']['node'] in at};end=max(acc(s['input'])[-1,0] for s in ch.values());m=int(round(end*FPS))+1;ts=np.linspace(0,end,m);R={};X={}
    for (j,k),s in ch.items():
        t,o=acc(s['input'])[:,0],acc(s['output']).astype(float)
        if k=='scale':assert np.abs(o-1).max()<.02,(a['name'],NM[j],o.min(),o.max());continue
        if k=='rotation':
            for i in range(1,len(o)):
                if o[i]@o[i-1]<0:o[i]*=-1
        y=np.stack([np.interp(ts,t,o[:,c]) for c in range(o.shape[1])],1)
        if k=='rotation':
            y/=np.linalg.norm(y,axis=1,keepdims=True)
            if (1-np.abs(y@RQ[j])).max()>1e-6:R[j]=y
        elif np.abs(y*K-RT[j]).max()>1e-3:X[j]=y*K-RT[j]
    MO[a['name']]=dict(t=round(float(end),4),n=m,j=list(R),q=np.stack([R[j] for j in R],1),x=list(X),m=np.stack([X[j] for j in X],1) if X else np.zeros((m,0,3)));print(a['name'],end,m,'turning',len(R),'moving',[NM[j] for j in X])
# --- the pieces and their bones
MOD={}
for f in ['../village/people-2','../village/hair2','hair3-4','wear-13','legs-2','base-2','suit-1']:
    s=open(V+f+'.js').read()
    for m in re.finditer(r'"?(\w+)"?\s*:\s*(?=\{"?p"?:)|MODELS\.(\w+)\s*=\s*(?=\{)',s):
        try:MOD[m[1] or m[2]]=json.JSONDecoder().raw_decode(s[m.end():])[0]
        except ValueError:pass
get=lambda o,a,t,w:np.frombuffer(base64.b64decode(o[a]),t).reshape(-1,w)
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
arm=lambda s:[i for i,k in enumerate(NM) if k.endswith(s) and re.match('Clav|Upper|Fore|Hand|Index|Middle|Ring|Pinky|Thumb',k)];leg=lambda s:[ID[k+s] for k in('Thigh','Shin','Foot','Toe')]
core=[ID[k] for k in('Root','Pelvis','Spine','Chest','Neck','Head')];SHO=[ID['Clavicle.L'],ID['Clavicle.R']]
def sub(js):m=WT[:,js].sum(1)>.6;w=np.zeros_like(WT[m]);w[:,js]=WT[m][:,js];return cKDTree(P[m]),w/w.sum(1,keepdims=True)
Z={'L':sub(arm('.L')+core),'R':sub(arm('.R')+core),'l':sub(leg('.L')+core),'r':sub(leg('.R')+core),'c':sub(leg('.L')+leg('.R')+core+SHO)}
def spread(q,z,w0=.012):
    T_,w=Z[z];d,i=T_.query(q,k=40);h=np.maximum(w0,d[:,:1]*.5);a=np.exp(-((d-d[:,:1])/h)**2);return np.einsum('ij,ijk->ik',a/a.sum(1,keepdims=True),w[i])
# a sleeve goes by how far down the arm it is, so that its rim stays round whatever hangs next to it
sh=np.array([.18,.925,.155]);U=np.array([.333,.732,.183])-sh;U/=np.linalg.norm(U);along=lambda q:(q-sh)@U
_w=WT.copy();fi=[i for i in arm('.L') if not re.match('Clav|Upper|Fore',NM[i])];_w[:,ID['Forearm.L']]+=_w[:,fi].sum(1);_w[:,fi]=0;_m=(WT[:,arm('.L')].sum(1)>.5)
_t=np.linspace(-.05,.30,36);_a=along(P[_m]);_pr=np.stack([(np.exp(-((_a-t)/.014)**2)[:,None]*_w[_m]).sum(0) for t in _t]);_pr/=_pr.sum(1,keepdims=True)
def sleeve(q,s):
    t=along(q*[1 if s=='L' else -1,1,1]);w=np.stack([np.interp(t,_t,_pr[:,j]) for j in range(nb)],1)
    if s=='R':
        v=np.zeros_like(w)
        for j in range(nb):v[:,ID[NM[j][:-1]+'R'] if NM[j].endswith('.L') else j]+=w[:,j]
        w=v
    n=spread(q,s);k=np.clip((t-.0)/.09,0,1)[:,None];k=k*k*(3-2*k);n[:,ID['Forearm.'+s]]+=n[:,[ID[NM[i][:-1]+s] for i in fi]].sum(1);n[:,[ID[NM[i][:-1]+s] for i in fi]]=0
    return n*(1-k)+w*k
CUFF,SOFTEN=.10,140
def pack(w,m=3):
    j=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,j,1);x/=x.sum(1,keepdims=True);x=np.floor(x*255+.5);x[:,0]+=255-x.sum(1);j=np.where(x>0,j,0);return np.c_[j,x].astype('u1')
def bones(k):
    o=MOD[k];q=get(o,'p','<f4',3).astype(float);bn=get(o,'n','i1',4)[:,3].astype(int);ab=np.abs(bn);w=np.zeros((len(q),nb))
    up=(ab>63);ls=(ab>20)&(ab<62)
    for z,m in(('L',up&(bn>0)),('R',up&(bn<0)),('l',ls&(bn>0)),('r',ls&(bn<0)),('c',~up&~ls)):
        if m.any():w[m]=sleeve(q[m],z) if z in'LR' else spread(q[m],z)
    # 64 is where the arm only just begins: the front of the knit stays on the chest
    m=up&(ab<125);v=np.clip((ab[m]-64)/14,0,1)[:,None];v=v*v*(3-2*v);w[m]=w[m]*v+spread(q[m],'c')*(1-v)
    if k in('ChBody','ChFar'):w[~up&~ls&(q[:,1]>1.10)]=np.eye(nb)[ID['Head']]
    for m,z in((bn>125,'.L'),(bn<-125,'.R')):w[m]=np.eye(nb)[ID['Hand'+z]] # the old hands, tucked away
    if k in('ChBody','ChFar'):w[bn<-63]=np.eye(nb)[ID['Chest']] # the arm around the cup, folded away when nothing is held
    # a skirt hangs from the hips and only gives a little to the knees
    if k in('ChBody','ChFar','BotFrill'):
        u=get(o,'u','<f4',2)[:,0] if o.get('u') else np.full(len(q),-1.);m=(ab<30)&(q[:,1]>.30)&(q[:,1]<.83)&(u<0);w[m]*=.30;w[m,ID['Pelvis']]+=.70
    if k!='BaseLegs':
        for s in('.L','.R'):w[:,ID['Foot'+s]]+=w[:,ID['Toe'+s]];w[:,ID['Toe'+s]]=0 # a shoe does not bend at the toes
    if k in('SetPj','BaseTop+','ChBody'):
        # around the armpit the cloth gives gradually, point by point along its surface
        f=get(o,'i','<u2',3).astype(int);_,at_=np.unique(np.c_[(q*4000).round().astype(int),(k=='ChBody')&(bn>64)&(q[:,1]<.8995)],axis=0,return_inverse=True);at_=at_.ravel();m=at_.max()+1;e=at_[f];e=np.concatenate([e[:,[0,1]],e[:,[1,2]],e[:,[2,0]]]);e=np.unique(np.sort(e[e[:,0]!=e[:,1]],1),axis=0)
        mean=lambda i,v:(lambda a:(np.add.at(a,i,v),a)[1])(np.zeros((m,)+v.shape[1:]));c=np.maximum(mean(at_,np.ones(len(q))),1);y=mean(at_,w)/c[:,None];h=mean(at_,q)/c[:,None];a=along(np.c_[np.abs(h[:,0]),h[:,1:]])
        free=(np.abs(h[:,0])>.12)&(h[:,1]>.60)&(h[:,1]<1.07)&(a<(.10 if k[:4]!='Base' else CUFF));d=np.maximum(np.bincount(e.ravel(),minlength=m),1)[:,None]
        if k=='ChBody':u=get(o,'u','<f4',2)[:,0];ok=np.zeros(m,bool);ok[at_[(u>=.5)&(u<.75)&(bn>=64)]]=1;free&=ok # the knit of the left arm only; the right one is the arm around the cup
        for _ in range(30 if k=='ChBody' else 70 if k=='SetPj' else SOFTEN):z=np.zeros_like(y);np.add.at(z,e[:,0],y[e[:,1]]);np.add.at(z,e[:,1],y[e[:,0]]);y=np.where(free[:,None],.4*y+.6*z/d,y)
        w=y[at_]
    return pack(w)
def mirrored():
    # the hanging right sleeve is the left one turned over, so it bends exactly like it. n.w tells apart the two edges of the opening under the arm
    B,A=MOD['ChBody'],MOD['ArmDown'];key=lambda o,s:np.c_[get(o,'p','<f4',3)*[s,1,1],get(o,'n','i1',4)[:,3]*s*.0005];knit=lambda o:(lambda u:(u>=.5)&(u<.75))(get(o,'u','<f4',2)[:,0]);w=bones('ArmDown').copy();b=np.where(knit(B))[0];a=np.where(knit(A))[0];d,i=cKDTree(key(B,1)[b]).query(key(A,-1)[a])
    sw=np.array([ID[k[:-1]+'R'] if k.endswith('.L') else ID[k[:-1]+'L'] if k.endswith('.R') else ID[k] for k in NM]);v=bones('ChBody')[b[i]].copy();v[:,:4]=np.where(v[:,4:]>0,sw[v[:,:4]],0);m=d<2e-3;print('mirrored sleeve',int(m.sum()),'of',len(a));w[a[m]]=v[m]
    r=b[get(B,'n','i1',4)[b,3]==-64];d,i=cKDTree(get(B,'p','<f4',3)[r]).query(get(A,'p','<f4',3)[a]);m=(d<1e-4)&(get(A,'n','i1',4)[a,3]==-64);w[a[m]]=bones('ChBody')[r[i[m]]];return w # and its seam moves with the body it is sewn to
RIGID={k:'Head' if re.match('ChHair|Pin|Mask|JarLid',k) else 'Spine' if k=='JarSuit' else 'Chest' for k in MOD if re.match('ChHair|Pin|Mask|JarLid|JarSuit|Bag|Chain|Hand',k)}
# the frill top is one cloth in two pieces: its weights are found on the whole, so that the seam at the shoulder never opens
_T,_L=MOD['BaseTop'],MOD['BaseSlv'];nt=len(get(_T,'p','<f4',3));MOD['BaseTop+']={**{a:b64(np.r_[get(_T,a,t,w),get(_L,a,t,w)]) for a,t,w in(('p','<f4',3),('n','i1',4))},'i':b64(np.r_[get(_T,'i','<u2',3),get(_L,'i','<u2',3)+nt].astype('u2'))}
whole=bones('BaseTop+');_q=cKDTree(get(MOD['BaseTop+'],'p','<f4',3)*[1,1,1])
def part(k):
    if k=='BaseTop':return whole[:nt]
    if k=='BaseSlv':return whole[nt:]
    q=get(MOD[k],'p','<f4',3).astype(float);d,i=_q.query(q);w=bones(k).copy();m=d<1e-3;w[m]=whole[i[m]];return w # tucked in: the same sleeves, a narrower waist
SOFT=[k for k in MOD if k in('ChBody','ChFar','ShoeCloud','ShoeBoots','BootsLow','TopHood','HoodUp','HoodDown','ArmDown','BotFrill','SetPj','PjUp','PjDown','Neck','LegBare','BaseRUp','BaseLegs','BaseTop','BaseSlv','BaseTuck','BaseBot','BareL','BareR')]
WE={**{k:ID[b] for k,b in RIGID.items()},**{k:b64(part(k) if k in('BaseTop','BaseSlv','BaseTuck') else mirrored() if k=='ArmDown' else bones(k)) for k in SOFT}}
# --- hands and whole bare arms of this body, in the colours of its own picture
o=MOD['LegBare'];skin=(np.median(get(o,'c','u1',4)[get(o,'p','<f4',3)[:,1]>.36],0)*1.08).clip(0,255)[:3];uv=get(o,'u','<f4',2)[0]
sat=(C.max(1)-C.min(1))/np.maximum(C.max(1),1);pale=np.median(C[(sat>.12)&(P[:,1]<1)],0);tint=np.where((sat>.10)[:,None],(C/pale).clip(.55,1.06),1)
M={};SLIM=(.45,.11)
# the frill sleeve is twice as wide as the arm: with the arm to the front one would look into it like into a ring. It is taken in, the more the wider
SNUG=.9;M_p={}
for k in('BaseTop','BaseSlv','BaseTuck'):
    q=get(MOD[k],'p','<f4',3).astype(float);v=part(k);A=[ID[a+b] for a in('UpperArm','Forearm') for b in('.L','.R')];t=np.clip(((np.isin(v[:,:4],A)*v[:,4:]).sum(1)/255-.35)/.45,0,1);t=t*t*(3-2*t);x=np.where(q[:,:1]<0,-1,1)*[1,0,0]+[0,1,1]
    u=q*x;d=u-(sh+along(u)[:,None]*U);l=np.linalg.norm(d,axis=1);M_p[k]=b64(((u-d*(np.maximum(l-.055,0)/np.maximum(l,1e-6)*SNUG*t)[:,None])*x).astype('<f4'))
def piece(k,keep,thin,move=0):
    f=F[keep[F].all(1)];a=np.unique(f);r=np.full(len(P),-1);r[a]=np.arange(len(a));q=(P+move)[a]-N[a]*thin
    c=np.c_[(skin*tint[a]*(1-.08*np.clip(-N[a,1:2],0,1))).clip(0,255).round(),np.full(len(a),255)];M[k]=dict(p=b64(q.astype('f4')),n=b64(np.c_[(N[a]*127).round(),np.zeros(len(a))].astype('i1')),c=b64(c.astype('u1')),i=b64(r[f].astype('u2')),u=b64(np.tile(uv,(len(a),1)).astype('f4')));WE[k]=b64(pack(WT[a]));print(k,len(a),len(f),q.min(0).round(2),q.max(0).round(2))
for s,x in(('L',1),('R',-1)):
    al=along(P*[x,1,1]);own=WT[:,arm('.'+s)].sum(1)
    piece('RigHand'+s,(own>.5)&(al>.205),.001)
    # under the frill sleeve the arm is thinner, or it would come through the cloth when it goes up
    mid=(sh+al[:,None]*U)*[x,1,1];k=np.clip((SLIM[1]-al)/.05,0,1)*np.clip((np.abs(P[:,0])-.125)/.03,0,1)*np.clip(own/.5,0,1);k=k*k*(3-2*k)
    piece('RigArm'+s,((own>.02)&(P[:,1]>.6)|(P[:,1]>.86)&(P[:,1]<1.075)&(np.abs(P[:,0])<.2)&(P[:,0]*x>-.012))&(P[:,1]<1.075),.003,(mid-P)*(SLIM[0]*k)[:,None])
piece('RigNeck',(P[:,1]>.94)&(P[:,1]<1.075)&(np.abs(P[:,0])<.125),.003) # what shows in the open jacket
# the soles, toes and nails keep the picture's pink
o=MOD['BaseLegs'];q=get(o,'p','<f4',3);c=get(o,'c','u1',4).copy().astype(float);i=cKDTree(P).query(q)[1];c[:,:3]*=tint[i];M_legs=b64(c.clip(0,255).round().astype('u1'))
cl={k:dict(t=m['t'],n=m['n'],j=m['j'],q=b64((m['q']*32767).round().astype('<i2')),x=m['x'],m=b64(m['m'].astype('<f4'))) for k,m in MO.items()}
R=dict(names=NM,par=PAR,t=RT.round(6).tolist(),q=RQ.round(7).tolist(),ib=b64(IB[:,:3].astype('<f4')),clips=cl,w=WE)
s='/* The skeleton and motions from originals/body-rigged.glb. Built by village-art/ddalba/wear/rig.py */\nObject.assign(window.MODELS,'+json.dumps(M)+');MODELS.BaseLegs.c='+json.dumps(M_legs)+';'+''.join(f'MODELS.{k}.p={json.dumps(v)};' for k,v in M_p.items())+'\nwindow.RIG='+json.dumps(R,separators=(',',':'))+';\n';open(V+'rig-6.js','w').write(s)
import gzip;print(len(s)//1024,'KB',len(gzip.compress(s.encode()))//1024,'KB sent',sorted(WE))
