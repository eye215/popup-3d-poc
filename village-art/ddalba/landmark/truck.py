# the delivery truck with its parcels, soft toy shapes; side with the name faces +z, cab at -x
# python3 landmark/truck.py <jost files folder>  ->  public/village-ddalba/truck-1.js
from soft import *
P=[];N=[];C=[];F=[];cnt=0
def put(p,n,c,f):
    global cnt
    P.append(p);N.append(n);C.append(np.broadcast_to(np.asarray(c,float),p.shape).copy());F.append(f+cnt);cnt+=len(p)
def rbox(lo,hi,r,c,m=5,ry=0,piv=(0,0,0),ao=0,bend=None):
    lo,hi=np.array(lo,float),np.array(hi,float);ce=(lo+hi)/2;hf=(hi-lo)/2;r=min(r,hf.min()*.999);t=np.concatenate([-1+(1-np.cos(np.linspace(0,np.pi/2,m)))*0+np.linspace(0,1,m)*0,[]]);ps=[];fs=[];k=0
    g=np.r_[np.linspace(-1,-1+1e-9,1),0]*0
    for ax in range(3):
        for s in(-1,1):
            u,v=(ax+1)%3,(ax+2)%3;an=np.linspace(-np.pi/4,0,m)
            def line(h):e_=np.tan(an)*r;return np.r_[-(h-r)+e_,(h-r)-e_[::-1]]
            U,V=np.meshgrid(line(hf[u]),line(hf[v]),indexing='ij');q=np.zeros(U.shape+(3,));q[...,ax]=s*hf[ax];q[...,u]=U;q[...,v]=V;q=q.reshape(-1,3);w=U.shape[1];h_=U.shape[0]
            f=np.array([z for x in range(h_-1) for y in range(w-1) for z in([x*w+y,(x+1)*w+y,x*w+y+1],[x*w+y+1,(x+1)*w+y,(x+1)*w+y+1])]);f=f if s>0 else f[:,::-1];ps.append(q);fs.append(f+k);k+=len(q)
    q=np.concatenate(ps);f=np.concatenate(fs);core=np.clip(q,-(hf-r),hf-r);d=q-core;n=d/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9);p=core+n*r+ce
    if bend:p,n=bend(p,n)
    co=np.tile(np.asarray(c,float),(len(p),1))
    if ao:co*=(1-ao*np.clip(1-(p[:,1]-lo[1])/max(hi[1]-lo[1],.01)*1.6,0,1))[:,None]
    if ry:R_=np.array([[np.cos(ry),0,np.sin(ry)],[0,1,0],[-np.sin(ry),0,np.cos(ry)]]);pv=np.array(piv);p=(p-pv)@R_.T+pv;n=n@R_.T
    put(p,n,co,f)
def cyl(ce,ax,prof,c,m=28): # prof: radius, along the axis
    ax=np.array(ax,float);u=np.cross([0,1,0] if abs(ax[1])<.9 else [1,0,0],ax);u/=np.linalg.norm(u);v=np.cross(ax,u);an=np.arange(m+1)/m*2*np.pi;pr=np.array(prof,float);ps=[];ns=[];fs=[];k=0
    for (r0,h0),(r1,h1) in zip(pr[:-1],pr[1:]):
        nr,nh=h1-h0,-(r1-r0);l=np.hypot(nr,nh);nr/=l;nh/=l;rad=np.outer(np.cos(an),u)+np.outer(np.sin(an),v)
        ps+=[rad*r0+ax*h0,rad*r1+ax*h1];ns+=[rad*nr+ax*nh]*2;fs.append(np.array([z for x in range(m) for z in([x,x+1,m+1+x],[x+1,m+2+x,m+1+x])])+k);k+=2*(m+1)
    put(np.concatenate(ps)+np.array(ce),np.concatenate(ns),c,np.concatenate(fs))
def dome(ce,rad,c,m=30,q=9,wav=0): # snow
    T=np.linspace(0,np.pi/2,q);an=np.arange(m)/m*2*np.pi;tt,aa=np.meshgrid(T,an,indexing='ij');tt,aa=tt.ravel(),aa.ravel();ex=.62;sg=lambda x:np.sign(x)*abs(x)**ex;w=1+wav*np.sin(3*aa+1)+wav*.7*np.sin(5*aa);p=np.c_[np.sin(tt)*sg(np.sin(aa))*rad[0]*w,np.cos(tt)**.75*rad[1],np.sin(tt)*sg(np.cos(aa))*rad[2]*w];n=p/np.array(rad)**2;n/=np.linalg.norm(n,axis=1,keepdims=True)
    f=np.array([z for x in range(q-1) for y in range(m) for z in([x*m+y,(x+1)*m+y,x*m+(y+1)%m],[x*m+(y+1)%m,(x+1)*m+y,(x+1)*m+(y+1)%m])]);put(p+np.array(ce),n,c,f)
LIME,DK,CR,SNOW=np.array([.66,.80,.34]),np.array([.36,.24,.30]),np.array([1.,.95,.905]),np.array([.97,.94,.985]);GLASS=np.array([.72,.85,.95])
# cab, with a gently sloping front
def slope(p,n):
    q=p.copy();k=np.clip((p[:,1]-1.75)/1.3,0,1)*np.clip((-1.5-p[:,0])/1.4,0,1);q[:,0]+=k*.42;m_=n.copy();m_[:,1]+=np.clip(-n[:,0],0,1)*.30*(p[:,1]>1.75);return q,m_/np.linalg.norm(m_,axis=1,keepdims=True)
rbox((-3.2,.70,-1.18),(-1.28,3.02,1.18),.34,LIME,7,ao=.14,bend=slope)
rbox((-3.25,1.86,-.92),(-3.02,2.74,.92),.11,GLASS,4,bend=slope)
for s in(-1,1):
    z=1.17*s;rbox((-2.55,1.86,z-.04),(-1.62,2.66,z+.04),.038,GLASS,3);rbox((-1.95,1.52,z-.05),(-1.68,1.60,z+.06),.04,CR,3)
    rbox((-3.02,1.95,1.22*s-.09),(-2.86,2.40,1.22*s+.16*s+.09),.07,DK,3)
    cyl((-3.17,1.22,.74*s),(-1,0,0),[(.23,-.05),(.23,.05),(.17,.10),(.001,.11)],[1.,.93,.66],20);cyl((-3.16,1.22,.74*s),(-1,0,0),[(.29,-.05),(.29,.03),(.22,.045)],CR,20)
rbox((-3.30,1.13,-.30),(-3.14,1.31,.30),.07,CR,3)
rbox((-3.38,.52,-1.16),(-3.05,.86,1.16),.13,CR,4) # bumper
# body of the truck
rbox((-1.20,.80,-1.30),(3.20,3.42,1.30),.20,CR,6,ao=.10);rbox((-1.215,.92,-1.315),(3.215,1.20,1.315),.13,LIME,4)
rbox((-3.05,.46,-1.02),(3.15,.84,1.02),.10,DK,4)
for s in(-.62,.62):rbox((3.17,1.30,s-.56),(3.25,3.20,s+.56),.035,CR*.965,3);rbox((3.22,1.95,s-.30*np.sign(s)-.04),(3.30,2.45,s-.30*np.sign(s)+.04),.03,DK,3)
rbox((3.10,.48,-1.2),(3.34,.72,1.2),.09,DK,3)
for s in(-1,1):rbox((3.18,.98,1.02*s-.10),(3.27,1.14,1.02*s+.10),.04,[.96,.42,.46],3)
for x in(-2.18,1.95):
    for s in(-1,1):
        cyl((x,.55,1.02*s),(0,0,s),[(.001,-.2),(.55,-.2),(.55,.16),(.50,.25),(.34,.27)],DK*.92);cyl((x,.55,1.02*s),(0,0,s),[(.34,.25),(.34,.30),(.26,.33),(.001,.34)],CR);cyl((x,.55,1.02*s),(0,0,s),[(.11,.32),(.11,.38),(.001,.39)],LIME,14)
dome((1.0,3.36,0),(2.16,.44,1.30),SNOW,36,10,.025);dome((-2.02,2.97,0),(.80,.24,1.05),SNOW,26,8,.03)
# the name on both sides
def text(txt,xc,yc,width,z,s,col,wt=600,tr=30):
    ft=FT[wt];gs=ft.getGlyphSet();cm=ft.getBestCmap();x=0;G=[]
    for ch in txt:pen=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(pen);G.append((x,flat(pen.value,6)));x+=ft['hmtx'][cm[ord(ch)]][0]+tr
    k=width/(x-tr)
    for x0,cs in G:
        if not cs:continue
        sg=lambda q:np.sign((q[:,0]*np.roll(q[:,1],-1)-q[:,1]*np.roll(q[:,0],-1)).sum());cs.sort(key=lambda q:-Polygon(q).buffer(0).area);s0=sg(cs[0]);outs=[[q] for q in cs if sg(q)==s0]
        for q in cs:
            if sg(q)!=s0:next(o for o in outs if Polygon(o[0]).buffer(0).contains(Polygon(q).buffer(0).representative_point())).append(q)
        for R_ in outs:
            V=np.concatenate(R_);T=ec.triangulate_float64(V,np.cumsum([len(q) for q in R_]).astype('u4')).reshape(-1,3).astype(int);p=np.c_[xc+s*((V[:,0]+x0)*k-width/2),yc+V[:,1]*k,np.full(len(V),z)];fn=np.cross(p[T[:,1]]-p[T[:,0]],p[T[:,2]]-p[T[:,0]])[:,2]*s;T[fn<0]=T[fn<0][:,::-1];put(p,np.tile([0,0,float(s)],(len(p),1)),col,T)
for s in(1,-1):text('OLIVE YOUNG',1.0,2.05,3.55,1.312*s,s,[.24,.30,.16])
def flush(k):
    global P,N,C,F,cnt
    add(k,np.concatenate(P),np.concatenate(N),np.concatenate(C).clip(0,1),np.concatenate(F));P,N,C,F,cnt=[],[],[],[],0
flush('OyTruck')
# parcels
PK,CO,YE,LI,WH=[1.,.66,.75],[.95,.40,.47],[1.,.85,.48],LIME,CR
def gift(x,z,w,h,d,c,rb,ry,y0=0):
    pv=(x,0,z);rbox((x-w/2,y0,z-d/2),(x+w/2,y0+h,z+d/2),.055,c,3,ry,pv,ao=.12);t=.06*max(w,.6)/.7;e_=.016
    rbox((x-t,y0-.0,z-d/2-e_),(x+t,y0+h+e_,z+d/2+e_),.03,rb,2,ry,pv);rbox((x-w/2-e_,y0,z-t),(x+w/2+e_,y0+h+e_,z+t),.03,rb,2,ry,pv)
    for s in(-1,1):
        an=np.arange(15)/14*2*np.pi;R1=.13*max(w,.6)/.7;ce=np.c_[s*(R1*1.05+R1*np.cos(an)*1.05),h+y0+.03+R1*.62+R1*.62*np.sin(an),0*an];tg=np.gradient(ce,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);sd=np.array([0,0,1.]);ps=[];ns=[]
        for a_ in np.arange(6)/6*2*np.pi:nn=np.cos(a_)*np.cross(tg,sd)+np.sin(a_)*sd;ps.append(ce+nn*[.028,.028,.05]);ns.append(nn)
        p=np.stack(ps,1).reshape(-1,3);n=np.stack(ns,1).reshape(-1,3);f=np.array([g for q in range(14) for r in range(6) for g in([q*6+r,(q+1)*6+r,q*6+(r+1)%6],[q*6+(r+1)%6,(q+1)*6+r,(q+1)*6+(r+1)%6])]);fn=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);fl=(fn*n[f[:,0]]).sum(1)<0;f[fl]=f[fl][:,::-1]
        Ry=np.array([[np.cos(ry+.5),0,np.sin(ry+.5)],[0,1,0],[-np.sin(ry+.5),0,np.cos(ry+.5)]]);put(p@Ry.T+[x,0,z],n@Ry.T,rb,f)
for g in((-3.1,2.2,.82,.78,.82,PK,CR,.2),(-2.1,2.75,1.0,.95,1.0,LI,CR,-.15),(-1.0,2.35,.95,1.1,.95,CO,YE,.1),(-1.55,3.55,.62,.6,.62,YE,CO,.4),(-2.9,3.35,.55,.62,.55,CO,CR,-.2),(1.5,2.35,.9,.85,.9,YE,CO,.15),(2.55,2.6,1.0,.95,1.0,PK,CO,-.25),(1.85,3.4,.8,.78,.8,WH,CO,.2),(3.35,3.3,.6,.6,.6,LI,CR,.35),(-1.0,2.35,.55,.42,.55,PK,CR,.6,1.12)):gift(*g)
def jar(x,z,k,y0=0): # the lip mask as a parcel
    pr=lambda *q:[(r*k,h*k) for r,h in q]
    m=28;cyl((x,y0,z),(0,1,0),pr((.001,0),(.46,0),(.50,.04),(.50,.13)),[.90,.68,.73],m);b=cnt;n0=len(P);cyl((x,y0,z),(0,1,0),pr((.50,.13),(.50,.60)),CO,m);an=np.arctan2(P[-1][:,0]-x,P[-1][:,2]-z);w=np.sin(an*2+.9);t=np.clip((w+.05)/.35,0,1)[:,None];C[-1]=C[-1]*(1-t)+np.array([.99,.80,.42])*t
    cyl((x,y0,z),(0,1,0),pr((.50,.60),(.47,.64),(.47,.66)),[.97,.80,.83],m);cyl((x,y0,z),(0,1,0),pr((.47,.66),(.50,.66),(.50,1.0),(.47,1.03),(.001,1.03)),[1.,.55,.62],m)
jar(.55,2.75,.85);jar(1.05,3.75,.62);jar(-2.1,2.75,.55,.97)
flush('OyGifts')
import os
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../public/village-ddalba/truck-1.js')
open(out,'w').write('Object.assign(window.MODELS,'+json.dumps(OUT)+');\n');import os;print(os.path.getsize(out)//1024,'KB')
