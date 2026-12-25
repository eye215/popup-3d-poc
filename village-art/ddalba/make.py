# Small models for the strawberry-banana village: smoothie cups, bananas, snow banks. Run by build.sh
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *;import json,base64,time
from multiprocessing import Pool
sin,cos=np.sin,np.cos;Z=lambda p:np.zeros(len(p));P_=lambda f,c,lo,hi,h,t,**k:Part(f,c,lo,hi,h,t,bone=Z,**k)
SNOW=(250,248,255);RED=(236,52,72);YEL=(255,212,84);PINK=(247,150,178)
def berry(s=1,j=True):
    b=loft([(-.50,.05,-.05,.05),(-.40,.20,-.20,.20),(-.18,.36,-.36,.36),(.06,.43,-.43,.43),(.26,.38,-.38,.38),(.38,.22,-.22,.22)],rnd=.08)
    seeds=[];
    for k in range(46):
        y=-.40+.70*(k/45);r=np.interp(y,[-.5,-.4,-.18,.06,.26,.38],[.05,.20,.36,.43,.38,.22]);a=k*2.39996;seeds.append(ell((r*1.0*sin(a),y,r*1.0*cos(a)),(.026,.038,.026)))
    lf=U(*[chain([(0,.37,0),(.17*sin(a),.43,.17*cos(a)),(.34*sin(a),.36,.34*cos(a))],[.07,.065,.02]) for a in np.arange(7)*2*np.pi/7],chain([(0,.38,0),(.02,.50,0),(.07,.60,.02)],[.045,.04,.045]))
    return b,U(*seeds),lf
def banana():
    a=np.linspace(-1.05,1.05,17);pts=[(.62*sin(t),.62-.62*cos(t),0) for t in a];r=[.035,.05,.085,.115,.135,.15,.155,.158,.158,.158,.155,.15,.135,.115,.085,.055,.04]
    return chain(pts,r),U(sph(pts[0],.045),cap(pts[-1],(.60,.40,0),.045,.05))
def drink(): # smoothie cup: marble drink, pink and yellow cream, strawberry, banana. unit: 1 = cup height
    cup=loft([(0,.30,-.30,.30),(.03,.315,-.315,.315),(.97,.445,-.445,.445),(1.0,.445,-.445,.445)],rnd=.03);lip=lambda p:np.sqrt((np.hypot(p[...,0],p[...,2])-.455)**2+(p[...,1]-.99)**2)-.035
    n=44;t=np.linspace(0,1,n);an=t*2*np.pi*2.6+2.2;R=.33*(1-t)**.85;y=1.09+.46*t;r=.155*(1-t)**.62+.03;sw=SU(.03,chain([(R[i]*sin(an[i]),y[i],R[i]*cos(an[i])) for i in range(n)],list(r)),loft([(1.0,.37,-.37,.37),(1.25,.25,-.25,.25),(1.45,.08,-.08,.08)],rnd=.05))
    b,sd,lf=berry();ba,tip=banana();R1=rot('z',.45)@rot('x',.3);bp=(-.17,1.42,.27);k=.40;R2=rot('y',.45)@rot('z',.45)@rot('x',-.2);a=(.21,1.15,.36);q=.30;B=((-.7,-.02,-.7),(.8,2.1,.75))
    return cup,lip,sw,b,sd,lf,ba,tip,R1,bp,k,R2,a,q,B
def bigcup():
    cup,lip,sw,b,sd,lf,ba,tip,R1,bp,k,R2,a,q,B=drink()
    return build([P_(cup,(255,)*3,*B,.03,300,code=2),P_(lip,(255,250,246),*B,.018,300),P_(sw,(255,)*3,*B,.018,1100,code=3),P_(at(b,bp,R1,k),RED,*B,.014,320),P_(at(sd,bp,R1,k),YEL,(-.5,1.1,-.05),(.15,1.8,.6),.007,300),P_(at(lf,bp,R1,k),(112,178,84),*B,.012,160),P_(at(ba,a,R2,q),YEL,*B,.014,340),P_(at(tip,a,R2,q),(150,112,60),*B,.010,60),P_(cap((.18,1.2,-.14),(.38,1.98,-.22),.05),PINK,*B,.02,120)],lit=False)
def smallcup():
    cup,lip,sw,b,sd,lf,ba,tip,R1,bp,k,R2,a,q,B=drink()
    return build([P_(cup,(255,)*3,*B,.05,60,code=8),P_(sw,(255,)*3,*B,.03,170,code=8),P_(at(b,bp,R1,k),RED,*B,.025,46),P_(at(ba,a,R2,q),YEL,*B,.022,56),P_(cap((.18,1.2,-.14),(.38,1.98,-.22),.05),PINK,*B,.025,24)],lit=False)
def mixin():
    return build([P_(loft([(.41,.155,-.155,.155),(.80,.192,-.192,.192)],rnd=.02),(255,)*3,(-.3,.3,-.3),(.3,.9,.3),.02,90,code=8)],lit=False)
def jban():
    ba,tip=banana();ps=[];ts=[]
    for a in(-.55,0,.55):
        R=rot('z',.25+a*.75);ps.append(at(ba,(0,-.35,a*.30),R));ts.append(at(tip,(0,-.35,a*.30),R))
    f,g=U(*ps),U(*ts);return build([P_(f,YEL,(-1.2,-.9,-1.2),(1.2,1.2,1.2),.035,1500,gloss=1),P_(g,(140,104,56),(-1.2,-.9,-1.2),(1.2,1.2,1.2),.025,260)],lit=False,cut=False)
def bank():
    f=SU(.12,ell((-.55,0,.05),(.55,.30,.42)),ell((.15,0,-.10),(.62,.40,.46)),ell((.75,0,.10),(.45,.25,.36)),ell((-.95,0,-.05),(.32,.17,.28)));g=lambda p:np.maximum(f(p),-.06-p[...,1])
    return build([P_(g,SNOW,(-1.5,-.1,-.8),(1.5,.6,.8),.04,360)],lit=False)
JOBS=dict(RoofCup=(bigcup,1.42,0),CupIn2=(smallcup,.235,0),MixIn=(mixin,1.,0),JellyBanana=(jban,1.0,0),Bank=(bank,1.,0))
def go(k):
    t=time.time();f,s,_=JOBS[k];m=f();w=m['r']>0;m['c'][w,:3]=np.maximum(m['c'][w,:3],236);
    m['p']=m['p']*s;return k,m,time.time()-t
if __name__=='__main__':
    ks=list(JOBS)
    A={}
    with Pool(4) as p:
        for k,m,t in p.imap_unordered(go,ks):A[k]=m;print(k,len(m['p']),len(m['i']),m['p'].min(0).round(2),m['p'].max(0).round(2),round(t,1))
    e=lambda a:base64.b64encode(a.tobytes()).decode();O={}
    for k,m in((k,A[k]) for k in JOBS):O[k]=dict(p=e(m['p'].astype('f4')),n=e(m['n']),c=e(m['c']),i=e(m['i'].astype('u2')),u=e(np.c_[np.full(len(m['p']),-1),m['r']].astype('f4')))
    s='// Village set: smoothie cups, bananas, snow banks. Same format as models.js\nObject.assign(window.MODELS,'+json.dumps(O)+');\n';open(sys.argv[1],'w').write(s);print(len(s)//1024,'KB')
