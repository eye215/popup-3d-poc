# python fit.py   (after bake.py for all six, in this folder) : colours, places and bones -> public/village-ddalba/snow-1.js and hairs/{jeo,han-0,han-1,hanb,flo,ear}.webp. han-s.webp, the two small pictures in the row of colours, is cut from screenshots
import sys,json,base64,numpy as np,cv2
sys.path.insert(0,'.')
from ref import *
from scipy.spatial import cKDTree
from PIL import Image
OUTD=V+'hairs/'
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));kl=np.array([-.30,.62,.72]);kl/=np.linalg.norm(kl)
def ramp(l,st):x=[s[0] for s in st];return np.stack([np.interp(l,x,[s[1][i] for s in st]) for i in range(3)],-1)
LIGHT=[(118,(176,148,222)),(152,(206,184,244)),(178,(226,209,250)),(212,(255,249,253))];DARK=[(118,(84,54,146)),(152,(112,80,184)),(178,(142,110,206)),(212,(246,235,251))];VIOLET=DARK # the skirt comes in two colours
def paint(k,c,q):
    L=c@[.3,.59,.11];ch=c/np.maximum(c.max(1),1)[:,None]
    if k=='jeo':return ramp(L,[(30,(58,66,122)),(70,(84,94,158)),(190,(252,220,216)),(222,(255,233,228))])
    if k=='skirt':return ramp(L,VIOLET)
    if k=='boot':
        red=sm(60,100,c[:,0]-c[:,1])[:,None];return ramp(L,[(24,(168,116,96)),(60,(192,138,114)),(110,(214,168,134)),(190,(250,238,222)),(232,(255,248,238))])*(1-red)+np.array([244,98,112.])*np.clip(L/110,.8,1.15)[:,None]*red
    if k=='nori':
        g=sm(60,110,c[:,1])[:,None];return np.array([236,66,82.])*np.clip(L/70,.75,1.12)[:,None]*(1-g)+np.array([255,216,136.])*g
    pink=sm(.80,.70,ch[:,1])
    if k=='ear':a,b=np.array([255,248,242.]),np.array([255,172,196.])
    else:pink=pink*(q[:,1]<.35);a,b=np.array([255,208,221.]),np.array([255,138,168.])
    new=np.zeros_like(c);l=c.mean(1)
    for m,t in((1-pink,a),(pink,b)):new+=m[:,None]*np.clip(t*(np.clip(l/np.median(l[m>.8]),.6,1.25)**.55)[:,None],0,255)
    if k=='bag':m=sm(.33,.36,q[:,1])[:,None];new=new*(1-m)+m*np.array([255,240,226.])*(np.clip(l/np.median(l[q[:,1]>.4]),.6,1.25)**.55)[:,None]
    return new
def pic(k,S):
    d=np.load(k+'.npz');h=d['hit'];c=paint(k,d['c'],d['q']);sh=np.maximum(1+(.22 if k in('skirt','ear') else .32)*((d['fv']-d['nn'])@kl),.90)*(.975+.035*(d['nn']@kl));sh=np.maximum(sh,.97)+.07*np.clip(-d['nn'][:,2],0,1) if k=='jeo' else sh;c=c*sh[:,None]
    im=np.zeros(h.shape+(3,),np.float32);im[h]=c;o=h.copy()
    for _ in range(10):
        e=np.ones((3,3),np.float32);w=cv2.filter2D(o.astype(np.float32),-1,e);a=cv2.filter2D(im*o[...,None],-1,e);n=(~o)&(w>0);im[n]=a[n]/w[n][:,None];o|=n
    im[~o]=im[h].mean(0);return d,Image.fromarray(im.clip(0,255).astype('u1')).resize((S,S),Image.LANCZOS)
def norm(p,f): # smooth normals over split points
    n=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);i=np.unique(p.round(5),axis=0,return_inverse=True)[1].ravel();a=np.zeros((i.max()+1,3))
    for j in range(3):np.add.at(a,i[f[:,j]],n)
    a=a[i];return a/(np.linalg.norm(a,axis=1)[:,None]+1e-9)
def bones(k,p,sel=None,K=6):
    q=P(k);w=W(k);
    if sel is not None:q,w=q[sel],w[sel]
    d,i=cKDTree(q).query(p,K);x=1/(d+.004);x/=x.sum(1)[:,None];return (w[i]*x[...,None]).sum(1)
def pack(w):
    j=np.argsort(-w,1)[:,:4];x=np.take_along_axis(w,j,1);x/=x.sum(1,keepdims=True);x=np.floor(x*255+.5);x[:,0]+=255-x.sum(1);return np.c_[np.where(x>0,j,0),x].astype('u1')
e64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
O={}
def add(k,p,f,u,w,pc,n=None):
    n=norm(p,f) if n is None else n;lo,hi=p.min(0),p.max(0);O[k]=dict(b=[round(float(x),5) for x in[*lo,*(hi-lo)]],p=e64(np.round((p-lo)/(hi-lo)*65535).astype('u2')),n=e64((n*127).round().astype('i1')),u=e64(np.round(u.clip(0,1)*65000).astype('u2')),i=e64(f.astype('u2')),w=w if isinstance(w,int) else e64(pack(w)),t=pc);print(k,len(p),len(f),lo.round(3),hi.round(3))
ID={k:i for i,k in enumerate(NAMES)};ID_=ID
# --- skirt: the waist goes inside the jacket, the hem swings round the legs
_q=np.load('skirt.npz')['p'];_t=(.54-_q[:,1])/1.09;_y=np.linspace(0,1,21);_R=np.array([np.hypot(_q[:,0],_q[:,2])[abs(_t-y)<.05].max() for y in _y])
def skirt(p):
    t=np.clip((.54-p[:,1])/1.09,0,1);R=np.interp(t,_y,_R);k=[0,.21,.33,.48,.68,1];return np.c_[p[:,0]/R*np.interp(t,k,[.170,.190,.262,.335,.410,.480]),.80-t*.475,p[:,2]/R*np.interp(t,k,[.140,.164,.238,.312,.385,.450])+.140]
_,im=pic('skirt',1024);im.save(OUTD+'han-1.webp',quality=86,method=6);VIOLET=LIGHT;d,im=pic('skirt',1024);im.save(OUTD+'han-0.webp',quality=86,method=6);sp=skirt(d['p']);add('HanSkirt',sp,d['f'],d['u'],bones('BotFrill',sp),'han')
ST=cKDTree(sp[:,:2]);sf=sp[sp[:,2]>.138]
def front(x,y,r=.03): # how far out the skirt stands there
    m=(abs(sf[:,0]-x)<r)&(abs(sf[:,1]-y)<r);return sf[m,2].max() if m.any() else -9
# --- jacket: body, sleeves turned down onto the arms, ribbon ends and the tassel hanging free
d,im=pic('jeo',1024);dn,im2=pic('nori',512);q=d['p'];sheet=Image.new('RGB',(1536,1024),(236,66,82));sheet.paste(im,(0,0));sheet.paste(im2,(1024,0));sheet.save(OUTD+'jeo.webp',quality=86,method=6)
sc=np.array([.50,.48,.45]);off=np.array([0,.735,.140]);d0f=d['f'];p=q*sc+off;p[:,1]=np.where(p[:,1]<.86,.86-(.86-p[:,1])*(.86-.695)/(.86-.653),p[:,1]);ax=np.abs(q[:,0]);sg=np.sign(q[:,0])
A0,A1=np.array([.48,.115]),np.array([.88,-.155]);B0,B1=np.array([.243,.848]),np.array([.375,.681])
dn_=(A1-A0)*sc[:2];ln=np.linalg.norm(dn_);dn_/=ln;dt=(B1-B0);lt=np.linalg.norm(dt);dt/=lt;r=np.c_[ax,q[:,1]]*sc[:2]-A0*sc[:2];al=r@dn_;pe=r@np.array([-dn_[1],dn_[0]])
arm=B0+al[:,None]*(lt/ln)*dt+pe[:,None]*.80*np.array([-dt[1],dt[0]]);w=sm(.36,.60,ax)
tail=(q[:,0]>.08)&(q[:,0]<.46)&(q[:,1]<.13)&(q[:,2]>.27)&((q[:,1]<-.175)|(d['p'][:,2]>.40));w=np.where(tail,0,w)
p=np.c_[sg*(np.abs(p[:,0])*(1-w)+arm[:,0]*w),p[:,1]*(1-w)+arm[:,1]*w,(p[:,2])*(1-w)+((q[:,2]-.045)*.42+.172)*w]
coat=dec(M['Shearling'],'c','u1',4)[:,3]==150;CP,CW=P('Shearling'),W('Shearling');AR=sum(CW[:,ID_[k+e]] for k in('UpperArm','Forearm','Hand') for e in('.L','.R'))
side=lambda a:np.where(a>0,1,-1);jw=bones('Shearling',p,coat&(AR<.55),8);ar=np.zeros_like(jw)
for g in(1,-1):
    m=sg==g;ar[m]=bones('Shearling',p[m],coat&(AR>.75)&(side(CP[:,0])==g),16)
aw=np.where((q[:,0]>.08)&(q[:,0]<.46)&(q[:,1]<.13)&(q[:,2]>.27),0,np.minimum(sm(.38,.50,ax),sm(-.35,.25,al/ln)))[:,None];jw=jw*(1-aw)+ar*aw
_,i_=np.unique(q.round(5),axis=0,return_inverse=True);i_=i_.ravel();n_=i_.max()+1;E_=np.unique(np.sort(np.r_[i_[d['f'][:,:2]],i_[d['f'][:,1:]]],1),axis=0);y_=np.zeros((n_,jw.shape[1]));y_[i_]=jw;dg=np.maximum(np.bincount(E_.ravel(),minlength=n_),1)[:,None]
for _ in range(8):z_=np.zeros_like(y_);np.add.at(z_,E_[:,0],y_[E_[:,1]]);np.add.at(z_,E_[:,1],y_[E_[:,0]]);y_=.4*y_+.6*z_/dg
jw=y_[i_]
# the cuff turns as one ring: everything at the same length of the sleeve gets the same bones
t_=np.clip(al/ln,.1,1.3);on_=(aw[:,0]>.5)
for g in(1,-1):
    m=(sg==g)&on_&(al/ln>.1);c_=np.linspace(.1,1.3,25);R_=np.stack([(ar[m]*np.exp(-((t_[m]-x)/.06)**2)[:,None]).sum(0) for x in c_]);R_/=R_.sum(1)[:,None]+1e-9
    k_=(sm(.12,.42,al[m]/ln))[:,None];jw[m]=jw[m]*(1-k_)+np.stack([np.interp(t_[m],c_,R_[:,j]) for j in range(R_.shape[1])],1)*k_
knot=np.array([.13,.755,.33]);kw=bones('Shearling',knot[None],coat,12)[0];rest=sm(-.02,-.20,q[:,1])*(tail);jw=jw*(1-rest[:,None])+kw*rest[:,None];jw[tail&(q[:,1]<.13)]=kw
nk=P('RigNeck');nk=nk[nk[:,2]>.15];G_=np.stack(np.meshgrid(np.linspace(-.16,.16,33),np.linspace(.86,1.09,24)),-1).reshape(-1,2);dzg=np.zeros(len(G_))
for a_,(x,y) in enumerate(G_):
    m=np.hypot(nk[:,0]-x,nk[:,1]-y)<.018;j=(np.hypot(p[:,0]-x,p[:,1]-y)<.022)&(p[:,2]>.19)
    if m.any() and j.any():dzg[a_]=min(.07,max(0,nk[m,2].max()+.016-p[j,2].max()))
g_=cv2.GaussianBlur(cv2.dilate(dzg.reshape(24,33).astype(np.float32),np.ones((5,5))),(0,0),1.6);print('collar out by',g_.max().round(3))
xi=np.clip((p[:,0]+.16)/.01,0,31.99);yi=np.clip((p[:,1]-.86)/.01,0,22.99);x0,y0=xi.astype(int),yi.astype(int);fx,fy=xi-x0,yi-y0;dz_=(g_[y0,x0]*(1-fx)+g_[y0,x0+1]*fx)*(1-fy)+(g_[y0+1,x0]*(1-fx)+g_[y0+1,x0+1]*fx)*fy
p[:,2]+=dz_*sm(.05,.16,p[:,2])*sm(.20,.14,np.abs(p[:,0]))*sm(.84,.88,p[:,1])
low=np.clip((-.17-q[:,1])/.54,0,1)*tail;p[:,1]=np.where(tail&(q[:,1]<-.17),.695+(q[:,1]+.17)*.48*.98,p[:,1])
# tassel, on the other side of the opening
nq=dn['p'];ns=.165;np_=nq*[ns*1.05,ns,ns*.9]+[-.055,.80-.95*ns,.36]
F_=np.r_[d['f'],dn['f']+len(p)];U_=np.r_[d['u']*[2/3,1],dn['u']*[1/3,.5]+[2/3,0]];N0=len(p);A=np.r_[p,np_];wt=np.r_[jw,np.tile(kw,(len(np_),1))];hg=np.r_[tail,np.ones(len(np_),bool)]*sm(.70,.58,A[:,1]);wt=wt*(1-hg[:,None])+bones('BotFrill',A)*hg[:,None] # the ends follow the skirt they lie on
_b=P('ChBody');_u=dec(M['ChBody'],'u','<f4',2);_b=_b[(_u[:,0]<0)&(_b[:,1]>.35)&(_b[:,1]<.80)&(_b[:,2]>.2)]
def ball(x,y):m=(abs(_b[:,0]-x)<.04)&(abs(_b[:,1]-y)<.03);return _b[m,2].max() if m.any() else .30
def hang(A,out): # what hangs lies on the cloth below it
    A=A.copy();
    if out is ball:
        n_=norm(p,d['f']);k_=sm(.80,.74,p[:,1])*(~tail)*(1-w);A[:N0]+=n_*[1,0,1]*(.022*k_)[:,None]
    hem=p[~tail&(np.abs(p[:,0])<.2)&(p[:,1]<.72)][:,2].max()
    for sel,x0,th in((np.r_[tail,np.zeros(len(np_),bool)],None,.0),(np.r_[np.zeros(N0,bool),np.ones(len(np_),bool)],-.055,.030)):
        i=np.where(sel)[0];ys=np.linspace(A[i,1].min(),A[i,1].max(),24);xm=A[i,0].mean() if x0 is None else x0
        jf=np.array([max([p[~tail&(abs(p[:,0]-xm)<.05)&(abs(p[:,1]-y)<.03),2].max(initial=-9),*[out(xm+o_,y) for o_ in((-.05,0,.05) if x0 is None else (-.02,.02))]]) for y in ys]);z0=np.array([np.percentile(A[i][abs(A[i,1]-y)<.02][:,2],8) if (abs(A[i,1]-y)<.02).any() else np.nan for y in ys]);z0=np.interp(ys,ys[~np.isnan(z0)],z0[~np.isnan(z0)]);dz=jf+.012-z0
        if x0 is None:dz=np.where(ys>.70,np.minimum(np.maximum(dz,0),.01),dz)
        dz=np.convolve(np.pad(dz,2,mode='edge'),np.ones(5)/5,'valid');A[i,2]+=np.interp(A[i,1],ys,dz)
    return A
plain=lambda x,y:.345 if y<.70 else -9
for k,o in(('Jeogori',plain),('JeoSkirt',lambda x,y:max(front(x,y),.33)),('JeoBall',ball)):add(k,hang(A,o),F_,U_,wt,'jeo')
# --- boots: a pair out of the one, toes to the front
d,im=pic('boot',1024);im.save(OUTD+'hanb.webp',quality=86,method=6);q=d['p'];b=np.c_[q[:,2]*.232+.143,(q[:,1]+.80)*.248,-q[:,0]*.240+.205];f=d['f'];b2=np.r_[b,b*[-1,1,1]];f2=np.r_[f,f[:,::-1]+len(b)];u2=np.r_[d['u'],d['u']]
sb=P('ShoeBoots');bw=np.r_[bones('ShoeBoots',b,sb[:,0]>0),bones('ShoeBoots',b*[-1,1,1],sb[:,0]<0)];add('HanBoot',b2,f2,u2,bw,'hanb')
t=sm(.10,.22,b2[:,1])*.30;l=b2.copy();l[:,0]+=(np.sign(l[:,0])*.135-l[:,0])*t;l[:,2]+=(.10-l[:,2])*t;add('HanLow',l,f2[(l[f2][:,:,1]<.30).all(1)],u2,bw,'hanb')
# --- flower bag where the rabbit hangs, its chains brought together at the bow
t=open(V+'hairs-1.js').read();HJ=json.JSONDecoder().raw_decode(t[t.index('M={"')+2:])[0]
HP=lambda k:dec(HJ[k],'p','<u2',3)/65535*np.array(HJ[k]['b'][3:])+HJ[k]['b'][:3]
d,im=pic('bag',640);im.save(OUTD+'flo.webp',quality=86,method=6);s=.178;q=d['p'];cx=.285;fl=q*s+[cx,.765-.95*s,.350+.33*s];add('BagFlower',fl,d['f'],d['u'],ID['Chest'],'flo')
CT=HP('Chain40');CT=CT[(CT[:,1]>.80)];import trimesh
JM=trimesh.Trimesh(p,d0f,process=False);_l=np.unique((CT/.03).round(),axis=0)*.03;_c=np.array([CT[np.linalg.norm(CT-x,axis=1)<.03].mean(0) for x in _l if (np.linalg.norm(CT-x,axis=1)<.03).any()])
near,dist,_=trimesh.proximity.closest_point(JM,_c);sd=trimesh.proximity.signed_distance(JM,_c) if JM.is_watertight else -dist;dr=(_c-near)/(dist[:,None]+1e-9);mv=np.where((dist>.018)[:,None],near+dr*.018-_c,0)
t_=cKDTree(_c);
for _ in range(3):mv=np.array([mv[t_.query_ball_point(c,.06)].mean(0) for c in _c])
CTRL=np.c_[_c,mv].round(4);print('chain points',len(_c),'most',np.linalg.norm(mv,axis=1).max().round(3))
# --- ear muffs on every hair: cups at its sides, the band over its top
d,im=pic('ear',640);im.save(OUTD+'ear.webp',quality=86,method=6);q=d['p'];EM=[]
for n in('ChHair2','ChHair','ChHair3','ChHair4','ChHair5','ChHair6','ChHair7','ChHair8'):
    h=HP(n);m=(abs(h[:,2]-.06)<.09);side=[np.percentile(np.abs(h[m&(np.sign(h[:,0])==g)&(abs(h[:,1]-1.30)<.10)][:,0]),92) for g in(1,-1)];mid=max(side);tp=np.percentile(h[m&(abs(h[:,0])<.10)&(h[:,1]>1.5)][:,1],97)
    sh=np.percentile(np.abs(h[m&(abs(h[:,1]-1.55)<.06)][:,0]),92);EM.append([round(float(x),4) for x in(mid,sh,tp)]);print(n,'side',np.round(side,3),'shoulder',sh.round(3),'top',tp.round(3))
json.dump(dict(EM=EM),open('em.json','w'))
def muff(mid,sh,tp):
    a=np.abs(q[:,0]);g=np.sign(q[:,0]);cup=sm(.44,.37,np.hypot(a-.64,q[:,1]+.30));s=.40;cx=min(mid-.04,.52);x1=cx+(a-.64)*s;y1=1.30+(q[:,1]+.30)*s
    yb=1.30+.20*s;t=np.clip((q[:,1])/.68,0,1);th=np.arctan2(np.maximum(q[:,1]+.0,0)/.68,a/.76);x2=a/.76*(cx+.02);y2=yb+.0+np.maximum(q[:,1],-.2)/.68*(tp+.012-yb)
    return np.c_[g*(x1*cup+x2*(1-cup)),y1*cup+y2*(1-cup),q[:,2]*s+.10*cup+.05*(1-cup)]
E8=[muff(*e) for e in EM];add('EarMuff0',E8[0],d['f'],d['u'],ID['Head'],'ear')
MU=[]
for e in E8[1:]:
    lo,hi=e.min(0),e.max(0);MU.append(dict(b=[round(float(x),5) for x in[*lo,*(hi-lo)]],p=e64(np.round((e-lo)/(hi-lo)*65535).astype('u2')),n=e64((norm(e,d['f'])*127).round().astype('i1'))))
_s={} # what two shapes have in common is written once: '=Name'
for k,v in O.items():
    for a in 'niuw':
        if isinstance(v[a],str):
            if (a,v[a]) in _s:v[a]='='+_s[a,v[a]]
            else:_s[a,v[a]]=k
js='''/* Snow hanbok: jacket with its tassel, skirt, boots, flower bag, ear muffs. Built by village-art/ddalba/wear/snow/fit.py; the pictures are in hairs/ */
{const B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,M='''+json.dumps(O,separators=(',',':'))+''',E='''+json.dumps(MU,separators=(',',':'))+''',
P=m=>{const b=m.b,q=new Uint16Array(B(m.p));return Float32Array.from(q,(v,i)=>b[i%3]+v/65535*b[3+i%3]).buffer},N=m=>{const n=new Int8Array(B(m.n)),o=new Int8Array(n.length/3*4);for(let i=0;i<n.length;i++)o[(i/3|0)*4+i%3]=n[i];return o.buffer};
for(const k in M){const m=M[k];for(const a of['n','i','u','w'])if(m[a][0]==='=')m[a]=M[m[a].slice(1)][a];const p=P(m),l=p.byteLength/12,c=new Uint8Array(l*4).fill(255);for(let i=3;i<l*4;i+=4)c[i]=150;MODELS[k]={p,n:N(m),c:c.buffer,i:B(m.i),u:Float32Array.from(new Uint16Array(B(m.u)),x=>x/65000).buffer,w:typeof m.w==='number'?m.w:B(m.w)}}
E.forEach((m,i)=>MODELS['EarMuff'+(i+1)]={...MODELS.EarMuff0,p:P(m),n:N(m)});
/* the rabbit's chains, both ends brought to the flower's bow */
for(let o=0;o<5;o++){const m=MODELS['Chain4'+o],p=new Float32Array(m.p.slice(0));const C=p.map((v,i)=>{const b=i-i%3,k=i%3;let s=0,n=0;for(let j=0;j<p.length;j+=3)if((p[j]-p[b])**2+(p[j+1]-p[b+1])**2+(p[j+2]-p[b+2])**2<.0005){s+=p[j+k];n++}return s/n});for(let i=0;i<p.length;i+=3){let t=Math.min(1,Math.max(0,(.86-C[i+1])/.17))*(C[i+2]>.1&&C[i]>.05?1:0);t=t*t*(3-2*t);p[i]+=(.285-C[i])*t*.95;p[i+1]+=(.752-C[i+1])*t*.95}MODELS['Chain5'+o]={...m,p:p.buffer}}
MODELS.HanDark=MODELS.HanSkirt;BAGZ.BagFlower=BAGZ.BagBunny;
/* the jacket's shoulders are lower than the other tops': every chain comes down onto them */
const T='''+json.dumps(CTRL.ravel().tolist(),separators=(',',':'))+''';for(let b=1;b<6;b++)for(let o=0;o<2;o++){const m=MODELS['Chain'+b+o],p=new Float32Array(typeof m.p==='string'?B(m.p):m.p.slice(0));for(let i=0;i<p.length;i+=3){let W=0,d=[0,0,0];for(let j=0;j<T.length;j+=6){const w=Math.exp(-((p[i]-T[j])**2+(p[i+1]-T[j+1])**2+(p[i+2]-T[j+2])**2)/.0016);W+=w;for(let k=0;k<3;k++)d[k]+=w*T[j+3+k]}for(let k=0;k<3;k++)p[i+k]+=d[k]/(W+.02)}MODELS['ChainJ'+b+o]={...m,p:p.buffer}}}
''';open(V+'snow-1.js','w').write(js);print(len(js)//1024,'KB')
