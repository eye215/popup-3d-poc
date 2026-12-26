# the real lip sleeping mask jar for the fountain: frosted glass with the cream showing through, clear thick base, white lettering, coral pink lid
# python3 landmark/jar.py <jost files folder>  ->  public/village-ddalba/jar-1.js
from soft import *
CORAL,YEL,MILK=np.array([.94,.40,.455]),np.array([.99,.78,.38]),np.array([.985,.80,.775])
rs=np.random.default_rng(4);PH=rs.uniform(0,6.28,(6,));wob=lambda a,y:.16*np.sin(2*a+PH[0]+y*1.3)+.10*np.sin(3*a+PH[1]-y*1.9)
def bands(a,y): # soft upright ribbons, as poured: yellow, wide coral, a milk streak, yellow
    x=(a+wob(a,y)+.10*y+np.pi)%(2*np.pi)-np.pi;w=.20;c=np.tile(CORAL,(len(a),1))
    for x0,x1,col in((-1.35,-.62,YEL),(.50,.74,MILK),(.80,1.55,YEL),(2.45,2.75,MILK),(-3.0,-2.35,YEL)):
        t=sm(x0-w,x0+w*.6,x)*(1-sm(x1-w*.6,x1+w,x));c=mix(c,col,t*(.80 if col is MILK else 1))
    return c
def lathe(prof,m,col,cap=None): # prof: r,y ; hard corners where a point is given twice
    pr=np.array(prof);an=np.arange(m+1)/m*2*np.pi;P=[];N=[];F=[];R=len(pr)
    d=np.gradient(pr,axis=0)
    for q in range(R):
        a=pr[q-1] if q and not np.allclose(pr[q-1],pr[q]) else pr[q];b=pr[q+1] if q<R-1 and not np.allclose(pr[q+1],pr[q]) else pr[q];t=b-a;nr,ny=t[1],-t[0]
        P.append(np.c_[np.sin(an)*pr[q,0],np.full(m+1,pr[q,1]),np.cos(an)*pr[q,0]]);N.append(np.c_[np.sin(an)*nr,np.full(m+1,ny),np.cos(an)*nr])
    for q in range(R-1):
        if np.allclose(pr[q],pr[q+1]):continue
        for x in range(m):A=q*(m+1)+x;B=A+1;C=A+m+1;D=C+1;F+=[[A,B,C],[B,D,C]]
    return np.concatenate(P),np.concatenate(N),np.array(F),np.tile(an,R),np.repeat(np.arange(R),m+1)
DY=.16;Y0,Y1=4.72+DY,7.16+DY;RB=1.80;M=96
RY=lambda y:RB-.035*(y-Y0)/(Y1-Y0) # a touch wider at the foot
ys=np.linspace(Y0+.16,Y1-.10,20);body=[(1.55,Y0),(1.70,Y0+.03),(1.785,Y0+.09)]+[(RY(y),y) for y in ys]+[(1.735,Y1-.04),(1.68,Y1-.005),(1.60,Y1),(1.60,Y1)]
neck=[(1.535,Y1),(1.535,Y1+.09),(1.585,Y1+.13),(1.585,Y1+.17),(1.535,Y1+.21),(1.535,Y1+.27),(1.585,Y1+.31),(1.585,Y1+.35),(1.535,Y1+.39),(1.535,Y1+.50),(1.51,Y1+.54),(1.45,Y1+.55),(1.40,Y1+.53),(1.385,Y1+.44)]
p,n,f,a,r=lathe(body+neck,M,None);y=p[:,1];h=(y-Y0)/(Y1-Y0)
c=bands((a+np.pi)%(2*np.pi)-np.pi,y-6-DY)
frost=np.array([1.,.945,.955]);c=mix(c,frost,np.full(len(c),.05)) # frosted: a little white over the cream
az=(a+np.pi)%(2*np.pi)-np.pi;gl=np.array([.86,.63,.68]) # clear glass: rosy, with the cream and the water showing through
foot=mix(np.tile(gl,(len(c),1)),bands(az,0*y),np.full(len(c),.34));foot=mix(foot,np.array([.78,.52,.60]),(1-sm(.0,.05,abs(h-.035)))*.55);foot=mix(foot,np.array([.97,.84,.86]),(1-sm(.0,.028,abs(h-.105)))*.55)
c=mix(foot,c,sm(.175,.215,h));c=mix(c,np.array([.80,.40,.45]),(1-sm(.0,.02,abs(h-.20)))*.18) # the cream ends in a soft line above the thick foot
c=mix(c,np.array([.95,.74,.77]),sm(.965,1.0,h)*.45)
nk=y>Y1+.001;hn=(y[nk]-Y1);t=mix(np.tile(gl*[1.06,1.10,1.10],(nk.sum(),1)),bands(az[nk],0*hn),np.full(nk.sum(),.50));ridge=np.exp(-((hn-.15)/.03)**2)+np.exp(-((hn-.33)/.03)**2);t=mix(t,np.array([.99,.86,.87]),np.clip(ridge,0,1)*.55);t=t*(1-.14*(np.exp(-((hn-.24)/.035)**2)+np.exp(-((hn-.03)/.03)**2)).clip(0,1))[:,None];c[nk]=t
top=y>Y1+.49;c[top]=mix(c[top],np.array([.97,.82,.84]),np.full(top.sum(),.7))
add('Jar',p,n,c,f)
# --- the cream: flat, wedges of coral, yellow and milk meeting in the middle, with a small soft peak
R=1.40;nr_=26;rr=np.linspace(0,1,nr_)**.9*R;an=np.arange(M)/M*2*np.pi;rg,ag=np.meshgrid(rr,an,indexing='ij');rg=rg.ravel();ag=ag.ravel();YC=Y1+.46
H=lambda rg,ag:.62*np.exp(-(rg/.20)**1.25)+.17*np.exp(-(rg/.62)**2)+.035*np.sin(ag+rg*4.2)*sm(.1,.5,rg)*(1-sm(1.0,1.35,rg))
hh=H(rg,ag);bend=.14*sm(.25,.8,hh);P=np.c_[np.sin(ag)*rg+bend,YC+hh,np.cos(ag)*rg+bend*.4]
F=np.array([g for q in range(nr_-1) for x in range(M) for g in([q*M+x,(q+1)*M+x,q*M+(x+1)%M],[q*M+(x+1)%M,(q+1)*M+x,(q+1)*M+(x+1)%M])]);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);N=np.zeros_like(P);[np.add.at(N,F[:,k],fn) for k in range(3)];N[:M]=[0,1,0]
if N[:,1].mean()<0:N=-N;F=F[:,::-1]
q=rg/R;w=(ag+1.1*q-.9*(1-q)+.20*np.sin(3*ag+1.)+np.pi)%(2*np.pi)-np.pi;c=np.tile(CORAL,(len(P),1))
for x0,x1,col,g in((.55,1.75,YEL,.30),(2.55,3.6,YEL,.32),(-2.0,-1.25,YEL,.42),(1.85,2.35,MILK,.35),(-1.15,-.55,MILK,.40),(-2.75,-2.25,MILK,.42)):
    ww=(w-(x0+x1)/2+np.pi)%(2*np.pi)-np.pi;hw=(x1-x0)/2*sm(g-.18,1.05,q)**.7;t=(1-sm(-.16,.13,abs(ww)-hw))*sm(g-.10,g+.12,q);c=mix(c,col,t*.95)
for x0,g in((1.8,.30),(-1.2,.35),(-2.3,.4)):ww=(w-x0+np.pi)%(2*np.pi)-np.pi;c=mix(c,MILK,(1-sm(.0,.07,abs(ww)))*sm(g-.1,g+.1,q)*.55) # fine milky lines between wedges
add('Cream',P,N,c,F)
# --- lid, leaning where the old one leaned
ax=np.array([.533,.5,-.682]);ax/=np.linalg.norm(ax);o=np.array([-1.37912298,3.92883361,1.80104171]);s0=5.10;LH=1.34;LR=1.80
prof=[(1.64,.20),(1.64,.0),(1.64,.0),(LR-.02,0),(LR,.03),(LR,.03)]+[(LR,z) for z in np.linspace(.3,LH-.07,4)]+[(LR-.02,LH-.02),(LR-.07,LH),(LR-.07,LH)]+[(r_,LH) for r_ in(1.2,.6,.001)]
inn=[(.001,LH-.10),(1.2,LH-.10),(1.64,LH-.10),(1.64,LH-.10),(1.64,.20)]
p,n,f,a,r=lathe(inn+prof,72,None);LID=np.array([1.,.535,.605]);inner=r<len(inn)+2;c=np.tile(LID,(len(p),1));c[inner]=[.98,.66,.70]
u=np.cross([0,1,0],ax);u/=np.linalg.norm(u);v=np.cross(u,ax);Rm=np.c_[u,ax,v];p=p@Rm.T+o+ax*s0;n=n@Rm.T;add('Lid',p,n,c,f)
# --- lettering, raised a hair off the glass and bent round it
TP,TF=[],[];cnt=0
def line(txt,yc,width,wt=400,track=0.,n_=5):
    global cnt
    ft=FT[wt];gs=ft.getGlyphSet();cm=ft.getBestCmap();x=0;G=[]
    for ch in txt:
        if ch=='Λ':
            H_=700;st=72;G.append((x,[np.array([(0,0),(st*1.06,0),(290,H_-120),(580-st*1.06,0),(580,0),(290+st*.55,H_),(290-st*.55,H_)],float)]));x+=580+track;continue
        g=cm[ord(ch)];pen=DecomposingRecordingPen(gs);gs[g].draw(pen);G.append((x,flat(pen.value,n_)));x+=ft['hmtx'][g][0]+track
    x-=track;k=width/x
    for x0,cs in G:
        if not cs:continue
        cs=[(Polygon(q).buffer(0),q) for q in cs];cs.sort(key=lambda t:-t[0].area);used=[]
        for pg,q in cs:
            sg=np.sign((q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)).sum());s1=s1 if used else sg;host=next((u_ for u_ in used if u_[0].contains(pg.representative_point())),None) if sg!=s1 else None
            if host:host[1].append(q)
            else:used.append((pg,[q]))
        for _,rings in used:
            V=np.concatenate(rings);T=ec.triangulate_float64(V,np.cumsum([len(q) for q in rings]).astype('u4')).reshape(-1,3).astype(int)
            X=(V[:,0]+x0)*k-width/2;Yv=yc+DY+.03+V[:,1]*k;an_=X/1.80;rad=RY(Yv)+.012;TP.append(np.c_[np.sin(an_)*rad,Yv,np.cos(an_)*rad]);TF.append(T+cnt);cnt+=len(V)
line('LΛNEIGE',6.44,1.92,500,150)
line('LIP SLEEPING MASK',6.10,1.62,500,25,3);line('MASQUE DE NUIT POUR LES LÈVRES',5.89,2.42,500,25,3);line('STRAWBERRY SHORTCAKE',5.63,1.98,500,25,3);line('GÂTEAU À LA FRAISE',5.42,1.56,500,25,3)
P=np.concatenate(TP);F=np.concatenate(TF);N=P*[1,0,1];fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);fl=(fn*N[F[:,0]]).sum(1)<0;F[fl]=F[fl][:,::-1];add('JarText',P,N,np.ones((len(P),3)),F)
import os
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/village-ddalba/jar-1.js')
open(out,'w').write('/* The lip sleeping mask jar on the fountain, same format as models.js. Built by village-art/ddalba/jar.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\n');import os;print(os.path.getsize(out)//1024,'KB')
