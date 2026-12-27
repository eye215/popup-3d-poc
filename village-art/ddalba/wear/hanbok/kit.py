# new cloths and colours for a finished garment: the shape and its picture's corners stay, only the picture changes
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,distance_transform_edt
from scipy.spatial import cKDTree
import os;S=os.environ['HANBOK_WORK'].rstrip('/')+'/' # the work folder, the one pack.py is given
C=lambda x:np.clip(x,0,1);ss=lambda t:(lambda t:t*t*(3-2*t))(C(t));A=lambda *a:np.array(a,float)
class G:
    def __init__(g,npz,pic):
        d=np.load(S+npz);g.im=np.asarray(Image.open(S+pic).convert('RGB')).astype(float);Z=g.Z=g.im.shape[0];p,n,f,u=d['p'].astype(float),d['n'].astype(float),d['f'],d['u']*Z
        H=np.full((Z,Z),-1);B=np.zeros((Z,Z,3))
        for k,t in enumerate(f):
            q=u[t];lo=np.floor(q.min(0)).astype(int).clip(0);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(lo[0],min(hi[0],Z)),np.arange(lo[1],min(hi[1],Z)));w=np.stack([xs+.5,ys+.5],-1)-q[0];a,b=q[1]-q[0],q[2]-q[0];D=a[0]*b[1]-a[1]*b[0]
            if abs(D)<1e-9:continue
            b1=(w[...,0]*b[1]-w[...,1]*b[0])/D;b2=(a[0]*w[...,1]-a[1]*w[...,0])/D;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=k;B[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
        g.M=H>=0;g.yx=np.where(g.M);t=f[H[g.yx]];g.pt=d['pt'][t[:,0]] if 'pt' in d else np.zeros(len(t),bool);w=B[g.yx][...,None];g.p=(p[t]*w).sum(1);g.n=(n[t]*w).sum(1);g.n/=np.linalg.norm(g.n,axis=1)[:,None]+1e-9;g.c=g.im[g.yx];g.v=g.c.max(1);g.s=(g.v-g.c.min(1))/np.maximum(g.v,1)
        r,gg,b=g.c.T;m=g.c.min(1);D=np.maximum(g.v-m,1);g.h=np.where(g.v==r,((gg-b)/D)%6,np.where(g.v==gg,(b-r)/D+2,(r-gg)/D+4))*60;g.J=distance_transform_edt(~g.M,return_distances=False,return_indices=True)
    def ribbon(g,x0,x1,y1,lift=.020):      # what stands proud of the chest: the bow and its tails
        p=g.p;s=(g.n[:,2]>.2)&(p[:,2]>.15)&(abs(p[:,0])<.17);X=lambda p:np.c_[np.ones(len(p)),p[:,0],p[:,1],p[:,0]**2,p[:,1]**2,p[:,0]*p[:,1]];k=np.where(s)[0];w=np.ones(len(k),bool)
        for _ in range(8):c=np.linalg.lstsq(X(p[k[w]]),p[k[w],2],rcond=None)[0];r=p[k,2]-X(p[k])@c;w=(r<.008)&(r>-.03)
        r=p[:,2]-X(p)@c;return ~g.pt&(r>lift)&(p[:,0]>x0)&(p[:,0]<x1)&(p[:,1]<np.where(p[:,0]<-.09,.866,y1))&(p[:,0]>np.where(p[:,1]>.60,-.146,-9))
    def shade(g,m,lo=.72,hi=1.16,k=1.):
        k=k*.62;lo=max(lo,.80);hi=min(hi,1.07) # light and folds of one part, free of its colour
        l=g.c.sum(1);r=np.median(l[m>.5]);return ((l/r)**k).clip(lo,hi)[:,None]
    def soft(g,m,s=.8):
        I=np.zeros((g.Z,g.Z));I[g.yx]=m;w=gaussian_filter(g.M*1.,s);return C(gaussian_filter(I,s)[g.yx]/w[g.yx])
    def save(g,o,name):
        I=np.zeros((g.Z,g.Z,3));I[g.yx]=o;I=I[g.J[0],g.J[1]];Image.fromarray(I.clip(0,255).round().astype('u1')).save(name,quality=82,method=6)
    # points spread evenly over a part of the cloth, each with its way up
    def spots(g,m,gap,seed=1):
        q=np.where(m)[0];rng=np.random.default_rng(seed);q=rng.permutation(q)[:9000];out=[]
        for i in q:
            if all(((g.p[i]-g.p[j])**2).sum()>gap*gap*(1 if g.n[i]@g.n[j]>.0 else .0) for j in out):out.append(i)
        return out
    def stamp(g,o,at,size,draw,seed=2,turn=.6):
        T=getattr(g,'T',None) or cKDTree(g.p);g.T=T;rng=np.random.default_rng(seed)
        for i in at:
            c,n=g.p[i],g.n[i];z=size*rng.uniform(.85,1.15);j=np.array(T.query_ball_point(c,z*1.7));j=j[(g.n[j]@n)>.25];t=np.cross([0,1,0],n);t/=np.linalg.norm(t)+1e-9;up=np.cross(n,t);a=rng.uniform(-turn,turn);d=g.p[j]-c;x,y=d@t,d@up;x,y=(x*np.cos(a)+y*np.sin(a))/z,(y*np.cos(a)-x*np.sin(a))/z
            for col,m in draw(x,y):o[j]+=(col*o_sh(g,j)-o[j])*C(m)[:,None]
        return o
def o_sh(g,j):return g.sh[j] if hasattr(g,'sh') else 1.
def flower(pet,eye,leaf=None):
    def d(x,y):
        r,a=np.hypot(x,y),np.arctan2(y,x);o=[]
        if leaf is not None:
            for t in(.5,2.75,4.4):
                u,w=x*np.cos(t)+y*np.sin(t)-1.02,-x*np.sin(t)+y*np.cos(t);o.append((leaf,(1-np.hypot(u/.46,w/.20))*4+.3))
        q=.55+.42*np.sqrt(abs(np.cos(2.5*a)));o+=[(pet,(q-r)*12+.5),(pet*.84,((q-r)*12+.5).clip(0,1)*C((.24-abs(np.cos(2.5*a)))*7)*C((r-.3)*8)*.8),(eye,(.23-r)*14+.5)];return o
    return d
def flake(col):
    def d(x,y):
        r,a=np.hypot(x,y),np.arctan2(y,x);b=(a+np.pi/6)%(np.pi/3)-np.pi/6;u,w=r*np.cos(b),abs(r*np.sin(b));L=lambda e:(.065-e)*22+.5
        m=np.minimum(L(w),(1-u)*14+.5)
        for c,l in((.42,.26),(.68,.22)):
            k=(u-c)*.62-w*.78;t=(u-c)*.78*.8+w*.62;m=np.maximum(m,np.minimum(L(abs((u-c)*np.sin(.95)-w*np.cos(.95))),np.minimum((l-w)*14+.5,(u-c+.05)*14)))
        return[(col,m)]
    return d
def heart(col):
    def d(x,y):y=y*1.05+.1;return[(col,(.62-np.sqrt(x*x+(y-.55*np.sqrt(abs(x)))**2))*9+.5)]
    return d
def dot(col):return lambda x,y:[(col,(.5-np.hypot(x,y))*8+.5)]
# plaid over (u,v): ground, broad band, thin line; the two directions cross as woven cloth does
def plaid(u,v,ground,broad,thin,rep,bw=.30,tw=.05,aa=.03,second=None):
    def bars(t,c,w):e=abs((t/rep-c+.5)%1-.5);return C((w/2-e)/aa+.5)[:,None]
    o=np.tile(ground,(len(u),1))
    for t in(u,v):o=o+(broad-o)*bars(t,.5,bw)*.55
    for t in(u,v):
        o=o+(thin-o)*bars(t,0,tw)*.85
        if second is not None:o=o+(second-o)*bars(t,.5,tw*.8)*.8
    return o
P=dict(pink=A(252,184,197),rose=A(240,130,150),deep=A(228,100,126),blush=A(255,222,224),cream=A(255,247,236),ivory=A(255,243,228),butter=A(255,229,158),honey=A(250,196,104),brown=A(200,150,112),lilac=A(219,200,244),violet=A(180,152,224),plum=A(204,116,166),silver=A(230,226,240),navy=A(118,142,194),mint=A(196,231,214),sage=A(180,212,190),teal=A(132,192,190),forest=A(122,166,138),cherry=A(228,98,112),wine=A(200,84,104),gold=A(244,206,124),coal=A(190,172,184),beige=A(243,227,205),white=A(255,253,250))

class H(G): # colours only, straight from the picture
    def __init__(g,pic):
        g.im=np.asarray(Image.open(pic).convert('RGB')).astype(float);Z=g.Z=g.im.shape[0];g.M=np.ones((Z,Z),bool);g.yx=np.where(g.M);g.c=g.im[g.yx];g.v=g.c.max(1);m=g.c.min(1);g.s=(g.v-m)/np.maximum(g.v,1);r,q,b=g.c.T;D=np.maximum(g.v-m,1);g.h=np.where(g.v==r,((q-b)/D)%6,np.where(g.v==q,(b-r)/D+2,(r-q)/D+4))*60;g.J=np.indices((Z,Z))
