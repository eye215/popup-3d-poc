"""Soft toy shapes from distance fields -> small meshes with baked light and the character's own bone weights."""
import numpy as np, fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
V=lambda *a:np.array(a,float)
L=lambda q:np.sqrt((q*q).sum(-1))
def smin(a,b,k=.02):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k=.02):return -smin(-a,-b,k)
U=lambda *f:lambda p:np.minimum.reduce([g(p) for g in f])
SU=lambda k,*f:lambda p:__import__('functools').reduce(lambda a,b:smin(a,b,k),[g(p) for g in f])
CUT=lambda a,b,k=.012:lambda p:smax(a(p),-b(p),k)
AND=lambda a,b,k=.012:lambda p:smax(a(p),b(p),k)
OFF=lambda a,r:lambda p:a(p)-r
sph=lambda c,r:lambda p:L(p-V(*c))-r
def ell(c,r):
    r=V(*r)
    def f(p):
        q=(p-V(*c));k0=L(q/r);k1=L(q/(r*r))+1e-9;return k0*(k0-1)/k1
    return f
def cap(a,b,ra,rb=None):
    a,b=V(*a),V(*b);rb=ra if rb is None else rb;d=b-a;dd=d@d
    def f(p):
        h=np.clip(((p-a)@d)/dd,0,1);return L(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
    return f
def chain(pts,r,closed=False):
    pts=list(pts);r=r if isinstance(r,(list,tuple,np.ndarray)) else [r]*len(pts)
    if closed:pts=pts+pts[:1];r=list(r)+[r[0]]
    return U(*[cap(pts[i],pts[i+1],r[i],r[i+1]) for i in range(len(pts)-1)])
def box(c,h,r=.01,R=None):
    h=V(*h)-r
    def f(p):
        q=p-V(*c)
        if R is not None:q=q@R
        q=abs(q)-h;return L(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
    return f
def loft(rows,cy=None,rnd=.03,wob=None,pw=2.):
    """rows: y, half width, z back, z front. wob(angle,y)-> radius change"""
    R=np.array(rows,float);R=R[R[:,0].argsort()];from scipy.interpolate import PchipInterpolator as P
    f=[P(R[:,0],R[:,i]) for i in(1,2,3)];y0,y1=R[0,0],R[-1,0]
    def g(p):
        y=np.clip(p[...,1],y0,y1);a,b,c=(h(y) for h in f);cz=(b+c)/2;rz=(c-b)/2;x=p[...,0];z=p[...,2]-cz
        if wob is not None:
            w=wob(np.arctan2(x/a,z/rz),y);a=a+w;rz=rz+w
        k=((abs(x/a))**pw+(abs(z/rz))**pw)**(1/pw)
        l=np.sqrt(x*x+z*z)+1e-9;rad=l/np.maximum(k,1e-6);d=(l-rad)*np.where(k>.02,1,1);d=np.where(k<.02,-np.minimum(a,rz),d)*.92
        return smax(d,abs(p[...,1]-(y0+y1)/2)-(y1-y0)/2,rnd)
    return g
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax],float)
def at(f,pos,R=None,s=1.):
    pos=V(*pos)
    def g(p):
        q=p-pos
        if R is not None:q=q@R
        return f(q/s)*s
    return g
def flat2(d2,t,r=.004):
    """2-D shape (x,y) -> cushion of half thickness t"""
    def f(p):
        a=d2(p[...,0],p[...,1])+r;b=abs(p[...,2])-t+r;return np.minimum(np.maximum(a,b),0)+np.sqrt(np.maximum(a,0)**2+np.maximum(b,0)**2)-r
    return f
def puff(d2,t,w):
    """2-D shape inflated like a balloon"""
    def f(p):
        a=d2(p[...,0],p[...,1]);h=t*np.sqrt(np.clip(-a/w,0,1)*(2-np.clip(-a/w,0,1)));return np.maximum(a,(abs(p[...,2])-h)*.6)
    return f
def star2(R,k=.46,n=5,r=.0):
    def f(x,y):
        a=np.arctan2(x,y);m=np.pi/n;a=abs((a+m)%(2*m)-m);l=np.sqrt(x*x+y*y);qx,qy=l*np.sin(a),l*np.cos(a)
        ax,ay=0,R;bx,by=R*k*np.sin(m),R*k*np.cos(m);ex,ey=bx-ax,by-ay;wx,wy=qx-ax,qy-ay;h=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1)
        d=np.sqrt((wx-ex*h)**2+(wy-ey*h)**2);return np.where(wx*ey-wy*ex<0,d,-d)*np.sign(1)*-1*np.sign(-1)-r
    return f
def heart2(s):
    def f(x,y):
        x=abs(x)/s;y=y/s+.5;a=np.sqrt((x-.25)**2+(y-.75)**2)-np.sqrt(2)/4
        t=np.maximum(x+y,0)*.5;b=np.sqrt(np.minimum(x**2+(y-1)**2,(x-t)**2+(y-t)**2))*np.sign(x-y);return np.where(x+y>1,a,b)*s
    return f
def flake(R,w,arms=6):
    segs=[((0,0,0),(0,R,0))]+[((0,R*t,0),(s*R*l,R*(t+l*.8),0)) for t,l in((.38,.26),(.64,.22)) for s in(-1,1)]
    g=U(*[cap(a,b,w) for a,b in segs])
    def f(p):
        a=np.arctan2(p[...,0],p[...,1]);m=np.pi/arms;b=(a+m)%(2*m)-m;l=np.sqrt(p[...,0]**2+p[...,1]**2);return g(np.stack([l*np.sin(b),l*np.cos(b),p[...,2]],-1))
    return f
def bow(s=1.,tails=True,t=.32):
    """ribbon bow about 2 wide, facing z"""
    f=[SU(.08,ell((.52*k,.10,0),(.46,.34,t)),ell((.72*k,-.02,0),(.30,.40,t))) for k in(-1,1)]
    f=[CUT(g,ell((.60*k,.05,t*1.25),(.26,.17,t*.75)),.08) for g,k in zip(f,(-1,1))]
    if tails:f+=[chain([(0,-.05,0),(.22*k,-.45,.03),(.40*k,-.92,0)],[.09,.15,.17]) for k in(-1,1)]
    g=U(SU(.05,*f),ell((0,.02,.06),(.20,.24,t*1.05)));return lambda p:g(p/s)*s
def loopbow(s,r,drop=1.):
    """thin cord bow"""
    w=[]
    for k in(-1,1):
        a=np.linspace(0,2*np.pi,15);w.append(chain([(k*(.42-.42*np.cos(q))*1.0,.05+.26*np.sin(q)-.12*(1-np.cos(q))/2,0) for q in a],r/s));w.append(chain([(0,0,0),(.12*k,-.35*drop,.02),(.20*k,-.8*drop,0)],r/s))
    g=U(*w,sph((0,0,0),1.7*r/s));return lambda p:g(p/s)*s
def fluff(f,amp=.007,fr=95,seed=0):
    def g(p):
        q=p*fr+seed;n=np.sin(q[...,0]+1.3*np.sin(q[...,1]*.7))*np.sin(q[...,1]+1.1*np.sin(q[...,2]*.8))*np.sin(q[...,2]+np.sin(q[...,0]*.9));return f(p)-amp*n
    return g
# --- bones
def b_torso(p):return np.where(p[:,1]>.74,np.where(p[:,0]<0,-64,64),0)
def b_skirt(p,k=18.):return np.clip(p[:,0]/.10,-1,1)*k*np.clip((.70-p[:,1])/.21,0,1.3)
def b_legs(p):t=np.clip((.66-p[:,1])/.20,0,1);return np.clip(p[:,0]/.05,-1,1)*60*t*t*(3-2*t)
def b_foot(p):return np.where(p[:,0]<0,-60,60)
def b_bag(p):return np.full(len(p),62)
def b_head(p):return np.zeros(len(p))
def b_sleeve(s):
    def f(p):
        d,i=SL[s][0].query(p,8);w=1/(d+.004);a=(SL[s][1][i]*w).sum(1)/w.sum(1)
        if s>0:t=np.clip(((p-V(.18,.925,.155))@V(.616,-.779,.113))/.17,0,1);a=64+60*t*t*(3-2*t)
        else:t=np.clip(L(p-V(-.17,.93,.155))/.17,0,1);a=64+60*t*t*(3-2*t)
        return s*np.clip(a,64,124)
    return f
FIX,MAIN,SKIN,PLAID,PEARL=0,1,2,3,4
class Part:
    def __init__(s,f,col,lo,hi,h=.006,tris=1200,code=FIX,bone=b_torso,gloss=0,name=''):s.__dict__.update(locals())
def build(parts,clip=None,ao=None,lit=True,cut=True):
    """returns dict p,n,c,i,r for one item"""
    P,N,C,I,Rr=[],[],[],[],[];o=0
    fs_=[q.f for q in parts]
    for k,q in enumerate(parts):
        lo,hi=V(*q.lo),V(*q.hi);m=np.ceil((hi-lo)/q.h).astype(int)+1
        g=np.stack(np.meshgrid(*[lo[i]+np.arange(m[i])*q.h for i in range(3)],indexing='ij'),-1);d=q.f(g).astype('f4')
        e=[d[0].min(),d[-1].min(),d[:,0].min(),d[:,-1].min(),d[:,:,0].min(),d[:,:,-1].min()]
        if min(e)<0:print('   ! clipped by box',q.name or k,[round(float(x),3) for x in e])
        v,t,_,_=marching_cubes(d,0,spacing=(q.h,)*3);v=v+lo;t=t[:,::-1]
        ins=np.full(len(v),9.)
        for j,f in enumerate(fs_):
            if j!=k:ins=np.minimum(ins,f(v))
        if clip is not None:ins=np.minimum(ins,clip(v)+.012)
        keep=~(ins[t]<-.012).all(1)|(not cut);t=t[keep]
        if len(t)>q.tris:
            uu,inv=np.unique(t,return_inverse=True);v2,t=fs.simplify(v[uu].astype('f4'),inv.reshape(-1,3).astype('i4'),target_count=q.tris,agg=4);v=v2.astype(float)
        uu,inv=np.unique(t,return_inverse=True);v=v[uu];t=inv.reshape(-1,3)
        e=.0025;E=np.eye(3)*e;n=np.stack([q.f(v+E[i])-q.f(v-E[i]) for i in range(3)],-1);n/=L(n)[:,None]+1e-9
        fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        if (fn*n[t].mean(1)).sum()<0:t=t[:,::-1]
        occ=np.ones(len(v))
        for dd,w in((.012,.55),(.03,.5),(.07,.45)):
            x=v+n*dd;m_=np.minimum.reduce([f(x) for f in fs_])
            if ao is not None:m_=np.minimum(m_,ao(x))
            occ*=1-w*np.clip((dd-m_)/dd,0,1)
        lt=np.clip((n@(V(-.35,.75,.55)/L(V(-.35,.75,.55))))*.5+.5,0,1);sh=(np.clip(.30+.74*occ,0,1)*(.80+.24*lt)) if lit else np.clip((.42+.62*occ) if not getattr(q,'soft',0) else (.68+.36*occ),0,1)
        sh=np.clip(sh,.25,1.04)[:,None];tint=np.power(sh,V(.80,1.12,1.0)) # shadows drift to rose like the baked body
        col=q.col(v) if callable(q.col) else np.tile(V(*q.col),(len(v),1));cc=np.clip(col*tint,0,255)
        b=np.clip(np.round(q.bone(v)),-127,127)
        P.append(v);N.append(np.c_[np.round(n*127),b]);C.append(np.c_[cc,np.full(len(v),160 if q.gloss else 255)]);I.append(t+o);Rr.append(np.full(len(v),q.code));o+=len(v)
    return dict(p=np.concatenate(P),n=np.concatenate(N).astype('i1'),c=np.concatenate(C).astype('u1'),i=np.concatenate(I),r=np.concatenate(Rr).astype('u1'))
