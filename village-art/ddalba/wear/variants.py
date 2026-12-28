# more colours and patterns for what came in one only: snow boots, snow jacket, duffle coat, plaid skirt, mint cape and skirt, ear muffs, red bow, flower, cupcake, cherry and snowflake bag.
# python3 village-art/ddalba/wear/variants.py <folder with the shapes> [names]   from the top of the repository
# The shapes are MODELS[...] of the running map as json (p, n, i, u in base64): HanBoot Jeogori Coat Plaid MintCape MintSkirt EarMuff0 BowRed0 BagFlower BagCup BagCherry BagSnow.
# -> public/village-ddalba/more/<name>-<number>.webp (number 0 is the picture that was there) and, when all are made, more/swatch-1.webp (a row for each in PATS, the things that have patterns too; plain colours are round buttons: TONE in dress.js). The names in the dressing room: VAR in dress.js
import sys,os,json,base64,numpy as np
os.environ.setdefault('HANBOK_WORK',sys.argv[1]);sys.path.insert(0,'village-art/ddalba/wear/hanbok')
from kit import *
W=sys.argv[1].rstrip('/')+'/';PUB='public/village-ddalba/';O=PUB+'more/';os.makedirs(O,exist_ok=True)
class V(G):
    def __init__(g,shape,pic):
        o=json.load(open(W+shape+'.json'));D=lambda k,t:np.frombuffer(base64.b64decode(o[k]),t);p=D('p','<f4').reshape(-1,3).astype(float);n=D('n','i1').reshape(-1,4)[:,:3]/127.;u=D('u','<f4').reshape(-1,2).astype(float);f=D('i','<u2').reshape(-1,3).astype(int);f=f[(u[f].min((1,2))>=0)]
        im=Image.open(PUB+pic).convert('RGB');g.w0=im.size;Z=max(im.size);q=Image.new('RGB',(Z,Z));q.paste(im,(0,0));u=u*np.array(im.size)/Z;np.savez(W+shape+'.npz',p=p,n=n,f=f,u=u);q.save(W+shape+'.png');super().__init__(shape+'.npz',shape+'.png');g.f,g.u,g.P=f,u,p
    def save(g,o,name):
        I=np.zeros((g.Z,g.Z,3));I[g.yx]=o;I=I[g.J[0],g.J[1]];im=Image.fromarray(I.clip(0,255).round().astype('u1')).crop((0,0,*g.w0));im.save(O+name+'.webp',quality=84,method=6)
    def look(g,name,at,T=132): # a square piece of the front, as in the pattern row of the others
        X,Y=np.meshgrid(np.linspace(-.5,.5,T)*at[2]+at[0],np.linspace(.5,-.5,T)*at[2]+at[1]);z=np.full((T,T),-9.);C_=np.full((T,T,3),(255.,240.,245.));im=np.asarray(Image.open(name).convert('RGB')).astype(float);H,W_=im.shape[:2];s=T/at[2]
        px=np.c_[(g.P[:,0]-at[0])*s+T/2,(at[1]-g.P[:,1])*s+T/2]
        for t in g.f:
            q=px[t];lo=np.floor(q.min(0)).astype(int).clip(0);hi=(np.ceil(q.max(0)).astype(int)+1).clip(None,T)
            if (hi<=lo).any():continue
            a,b=q[1]-q[0],q[2]-q[0];d=a[0]*b[1]-a[1]*b[0]
            if abs(d)<1e-9:continue
            xs,ys=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));e=np.stack([xs+.5,ys+.5],-1)-q[0];b1=(e[...,0]*b[1]-e[...,1]*b[0])/d;b2=(a[0]*e[...,1]-a[1]*e[...,0])/d;zz=g.P[t[0],2]*(1-b1-b2)+g.P[t[1],2]*b1+g.P[t[2],2]*b2;ok=(b1>=-.01)&(b2>=-.01)&(b1+b2<=1.01);ok&=zz>z[lo[1]:hi[1],lo[0]:hi[0]]
            if not ok.any():continue
            uv=(g.u[t[0]]*(1-b1-b2)[...,None]+g.u[t[1]]*b1[...,None]+g.u[t[2]]*b2[...,None])[ok]*g.Z;N=np.cross(g.P[t[1]]-g.P[t[0]],g.P[t[2]]-g.P[t[0]]);N/=np.linalg.norm(N)+1e-12;y,x=ys[ok],xs[ok];z[y,x]=zz[ok];C_[y,x]=im[uv[:,1].astype(int).clip(0,H-1),uv[:,0].astype(int).clip(0,W_-1)]*(.80+.22*abs(N@np.array([-.2,.35,.91])))
        return Image.fromarray(C_.clip(0,255).astype('u1'))
mix=lambda o,c,m:o+(c-o)*m[:,None]
red=lambda g,s=.4:((g.h>335)|(g.h<14))&(g.s>s)
def parts(g,ms,lo=.60,hi=1.20,k=1.1):
    """soft edges and own light and shade of each part"""
    return [(g.soft(m*1.,.8),g.shade(m*1.,lo,hi,k)) for m in ms]
def paint(g,P_,cols,deco=None,on=0):
    """cols: one colour for each part, None leaves it as it is; deco draws on part number on, before the others go over it"""
    o=g.c.copy();order=[on]+[i for i in range(len(P_)) if i!=on]
    for i in order:
        m,l=P_[i]
        if cols[i] is None:
            if deco and i!=on:o=mix(o,g.c,m)
            continue
        q=cols[i]*l
        if deco and i==on:
            g.sh=l.clip(.85,1.08);q=deco(q)
        o=mix(o,q,m)
    return o
P.update(mint=A(168,226,220),sage=A(158,210,204),forest=A(98,160,150)) # the light of the map is warm: with the greens of the hanbok these came out lime
black,camel,mocha,sky=A(24,22,23),A(222,184,146),A(186,146,124),A(184,208,240)
R={};pal={}
def item(name,shape,pic,at,make):R[name]=(shape,pic,at,make)
def boots(g):
    lace=red(g,.42)&(g.v>120);fur=(g.s<.20)&(g.v>175);tan=~lace&~fur&(g.h>21.5);skin=~lace&~fur&~tan;Q=parts(g,[skin,tan,lace,fur]);up=(skin)&(g.p[:,1]>.07)
    sp=g.spots(up,.062);sq=g.spots(up,.040,3)
    for q in((P['pink'],P['blush'],P['white'],None),(P['ivory'],P['beige'],P['rose'],None),(P['lilac'],P['silver'],P['white'],None),(P['mint'],P['cream'],P['white'],None),(P['cherry'],P['cream'],P['cream'],None),(P['blush'],P['pink'],P['deep'],lambda o:g.stamp(o,sp,.019,heart(P['deep']))),(P['butter'],P['cream'],P['white'],lambda o:g.stamp(o,sq,.013,dot(P['white']))),(black,A(30,28,29),A(44,41,42),None),None,(black,A(30,28,29),A(214,44,62),None),(black,A(30,28,29),P['white'],None)):yield q and paint(g,Q,(*q[:3],P['white']),q[3])
def jeo(g):
    band=(g.h>200)&(g.h<265)&(g.s>.30);rb=red(g,.5);cl=~band&~rb&(g.v>150);Q=parts(g,[cl,band,rb],.72,1.08);sp=g.spots(cl&(g.p[:,1]>.55),.085)
    for c,b,r in((P['pink'],P['deep'],P['white']),(P['lilac'],P['violet'],P['rose']),(P['mint'],P['forest'],P['pink']),(sky,P['navy'],P['pink']),(P['butter'],mocha,P['rose'])):yield paint(g,Q,(c,b,r))
def arms(p): # round the body and up on it; round the sleeve and along it on the sleeves
    sx=np.where(p[:,0]<0,-1.,1.);sh=A(.18,.925,.155);w=A(.333,.732,.183);U=(w-sh)/np.linalg.norm(w-sh);q=p*np.c_[sx,1+0*sx,1+0*sx]-sh;al=q@U;ot=q-al[:,None]*U;arm=(al>.035)&(np.linalg.norm(ot,axis=1)<.13)&(p[:,1]>.6);e=np.cross(U,[0,0,1]);return np.where(arm,np.arctan2(ot[:,2],ot@e)*.085,np.arctan2(p[:,0],p[:,2]-.155)*.24),np.where(arm,al,p[:,1])
def coat(g):
    cl=red(g,.55);Q=parts(g,[cl],.62,1.12);u,v=arms(g.p)
    for c in(P['pink'],camel,P['ivory'],P['lilac'],P['navy']):yield paint(g,Q,(c,))
    for a,b,t,s in((A(255,228,231),A(250,178,192),P['white'],P['deep']),(A(255,240,220),A(232,204,170),P['white'],P['rose'])):yield paint(g,Q,(a,),lambda o:plaid(u,v,a,b,t,.115,.40,.042,.03,s)*Q[0][1])
def pleats(g):
    l=g.c.sum(1);I=np.zeros((g.Z,g.Z));I[g.yx]=l;b=(gaussian_filter(I,10)/(gaussian_filter(g.M*1.,10)+1e-9))[g.yx];pale=C((g.c[:,1]-g.c[:,0]*.30)/70.) # how much of the pale lines there is
    base=(b/np.median(b)).clip(.80,1.10)[:,None]
    for c,d,t in((P['pink'],P['rose'],P['white']),(A(240,214,182),A(206,164,128),P['white']),(P['navy'],A(88,110,164),P['cream']),(P['sage'],P['forest'],P['cream']),(P['lilac'],P['violet'],P['white'])):
        k=C((g.v-95)/80.);o=(d+(c-d)*k[:,None])*base;yield mix(o,t*base.clip(.88,1.05),pale)
def mcape(g):
    cl=(g.h>110)&(g.h<175)&(g.s>.085);Q=parts(g,[cl],.70,1.12);sp=g.spots(cl,.075)
    for c in(P['pink'],P['lilac'],sky,P['cherry'],camel):yield paint(g,Q,(c,))
def mskirt(g):
    cloth=(g.h>14)&(g.h<36)&(g.s>.052)&(g.p[:,1]>.415) # the fur at the hem and the silver flakes stay
    for c in(P['pink'],P['lilac'],P['mint'],sky,P['butter']):
        yield mix(g.c,g.c*(c/255.)*1.03,g.soft(cloth*.95+(~cloth)*.10,1.3))
def ear(g):
    cl=(g.s>.16)&((g.h>300)|(g.h<20));Q=parts(g,[cl],.70,1.12)
    for c in(P['lilac'],P['mint'],sky,P['cherry'],mocha,P['ivory']):yield paint(g,Q,(c,))
def bow(g):
    cl=np.ones(len(g.c),bool);Q=parts(g,[cl],.62,1.12);u,v=g.p[:,0],g.p[:,1];sq=g.spots(cl,.030)
    for c in(P['pink'],P['ivory'],P['lilac'],P['sage'],mocha):yield paint(g,Q,(c,))
    yield plaid(u,v,A(255,232,216),A(250,178,192),P['white'],.055,.42,.06,.05,P['deep'])*Q[0][1];yield paint(g,Q,(P['rose'],),lambda o:g.stamp(o,sq,.011,dot(P['white'])))
def flo(g):
    pet=((g.h>320)|(g.h<14))&(g.s>.10)&(g.s<.42);knot=red(g,.42);Q=parts(g,[pet,knot],.70,1.12)
    for c,k in((P['lilac'],P['violet']),(P['butter'],P['honey']),(sky,P['navy']),(P['ivory'],P['pink'])):yield paint(g,Q,(c,k))
def cup(g):
    cream=(g.h>=8)&(g.h<70)&(g.s<.37)&(g.v>170)&(g.p[:,1]>.625);Q=parts(g,[cream],.78,1.08)
    for c in(P['pink'],mocha,P['mint'],P['lilac']):yield paint(g,Q,(c,))
def cherry(g):
    cl=red(g,.45);Q=parts(g,[cl],.60,1.25)
    for c in(P['pink'],P['honey'],P['violet']):yield paint(g,Q,(c,))
def snow(g):
    cl=(g.h>215)&(g.h<300)&(g.s>.05);l=g.c.sum(1)/3;deep=g.soft(C((g.s-.10)/.16)*cl,1.);m=g.soft(cl*1.,.8);sh=(l/np.median(l[cl])).clip(.80,1.10)[:,None]
    for c,d in((P['blush'],P['rose']),(A(222,242,232),P['teal']),(A(220,234,250),P['navy']),(P['cream'],P['honey'])):yield mix(g.c,(c+(d-c)*deep[:,None]*.75)*sh,m)
item('hanb','HanBoot','hairs/hanb.webp',(.14,.17,.34),boots);item('jeo','Jeogori','hairs/jeo.webp',(.05,.80,.36),jeo);item('coat','Coat','red/coat-2.webp',(.06,.80,.36),coat);item('plaid','Plaid','red/plaid-2.webp',(0,.55,.30),pleats);item('mcape','MintCape','mint/cape-2.webp',(.12,.82,.40),mcape);item('mskirt','MintSkirt','mint/skirt-2.webp',(0,.55,.36),mskirt)
item('ear','EarMuff0','hairs/ear.webp',(-.44,1.24,.36),ear);item('bow','BowRed0','red/bow-2.webp',(.16,1.58,.27),bow);item('flo','BagFlower','hairs/flo.webp',(.285,.60,.33),flo);item('cup','BagCup','bags/cup-1.webp',(.285,.665,.25),cup);item('cherry','BagCherry','red/cherry-2.webp',(.285,.68,.25),cherry);item('snow','BagSnow','mint/bag-2.webp',(.425,.41,.27),snow)
ALL=list(R);PATS=['hanb','coat','bow']
if __name__=='__main__':
    todo=sys.argv[2:] or ALL
    for k in todo:
        shape,pic,at,make=R[k];g=V(shape,pic);row=[g.look(PUB+pic,at)];n=0
        for v,o in enumerate(make(g),1):
            if o is None:row.append(row[0]);continue # a number that is not used
            g.save(o,f'{k}-{v}');row.append(g.look(f'{O}{k}-{v}.webp',at));n+=os.path.getsize(f'{O}{k}-{v}.webp')
        s=Image.new('RGB',(132*12,132),(255,240,245));[s.paste(x,(i*132,0)) for i,x in enumerate(row)];s.save(f'{W}row-{k}.png');print(k,len(row),n//1024,'KB',flush=True)
    if all(os.path.exists(f'{W}row-{k}.png') for k in PATS):
        s=Image.new('RGB',(132*12,132*len(PATS)));[s.paste(Image.open(f'{W}row-{k}.png'),(0,i*132)) for i,k in enumerate(PATS)];s.save(O+'swatch-1.webp',quality=86,method=6);print('swatches',os.path.getsize(O+'swatch-1.webp')//1024,'KB')
