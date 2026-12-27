# the hidden outfit ("오로라"): the shapes and their stitches stay, the cloth goes pink to lavender to mint, with small stars. From the top of the repository: python3 -I village-art/ddalba/wear/aurora.py . -> cape/cape-6, hanbok/pleat-8, hanbok/fur-6
import json,struct,sys,numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree
V=sys.argv[1]+'/public/village-ddalba/';ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def shape(f,k):
    b=open(V+f,'rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n])[k];g=lambda q,t,c:np.frombuffer(b[4+n+q[0]:4+n+q[0]+q[1]],t).reshape(-1,c);B=np.array(h['b'])
    return B[:3]+g(h['p'],'<u2',3)/65535*B[3:],g(h['u'],'<u2',2)/65535,g(h['i'],'<u2',3).astype(int),h.get('plain')
def place(p,uv,ix,Z):
    H=np.zeros((Z,Z,3));M=np.zeros((Z,Z),bool)
    for t in ix:
        q=uv[t]*Z;lo=np.floor(q.min(0)).astype(int).clip(0);hi=(np.ceil(q.max(0)).astype(int)+1).clip(0,Z);xs,ys=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));gx,gy=xs+.5-q[0,0],ys+.5-q[0,1];e1,e2=q[1]-q[0],q[2]-q[0];d=e1[0]*e2[1]-e1[1]*e2[0]
        if abs(d)<1e-9:continue
        b1=(gx*e2[1]-gy*e2[0])/d;b2=(e1[0]*gy-e1[1]*gx)/d;o=(b1>=-.03)&(b2>=-.03)&(b1+b2<=1.03);H[ys[o],xs[o]]=p[t[0]]+b1[o][:,None]*(p[t[1]]-p[t[0]])+b2[o][:,None]*(p[t[2]]-p[t[0]]);M[ys[o],xs[o]]=True
    j=distance_transform_edt(~M,return_distances=False,return_indices=True);return H[j[0],j[1]]
STOPS=[(0,(122,214,206)),(.30,(150,176,240)),(.58,(188,146,240)),(1,(255,132,186))]
def ramp(t):return np.stack([np.interp(t,[a for a,_ in STOPS],[c[i] for _,c in STOPS]) for i in range(3)],-1)
def paint(src,out,P,lo,hi,mask,stars,plain=(255,247,252)):
    I=np.asarray(Image.open(V+src).convert('RGB')).astype(float);lum=I@[.3,.59,.11];m=mask(I,lum)
    w=.05*np.sin(P[...,0]*17+P[...,2]*9)+.03*np.sin(P[...,0]*41);t=np.clip((P[...,1]-lo)/(hi-lo)+w,0,1);c=ramp(t)
    mid=np.median(lum[m>.8]);a=np.clip(lum/mid,.55,1.22)[...,None]**.9
    q=np.median(lum[m<.2]) if (m<.2).sum()>99 else 1;b=np.array(plain)*np.clip(lum/q,.6,1.04)[...,None]
    o=np.minimum(c*a,255)*m[...,None]+np.minimum(b,255)*(1-m[...,None])
    if stars:
        rng=np.random.default_rng(5);y,x=np.where(m>.8);k=rng.integers(0,len(y),4000);pts=P[y[k],x[k]];keep=[]
        for z in pts:
            if all(np.sum((z-u)**2)>.036**2 for u in keep):keep.append(z)
        keep=np.array(keep);r=rng.choice([.0036,.0052,.0075],len(keep),p=[.5,.35,.15]);d,i=cKDTree(keep).query(P.reshape(-1,3),workers=-1);d=d.reshape(m.shape);r=r[i].reshape(m.shape);gold=(i.reshape(m.shape)%4==0)[...,None]
        s=(ss(1.15,.8,d/r)*m)[...,None];g=(.35*np.exp(-(d/r/1.6)**2)*m)[...,None];o=o*(1-g)+255*g;o=o*(1-s)+np.where(gold,[255,226,140],[255,252,255])*s
    Image.fromarray(o.clip(0,255).astype('u1')).save(V+out,quality=86,method=5);print(out,len(I),m.mean().round(2))
red=lambda I,l:ss(26,60,I[...,0]-I[...,1])
p,u,i,n=shape('../../village-art/ddalba/wear/cape-1.bin','Cape');i=i[(i<n).all(1)];paint('cape/cape-0.webp','cape/cape-6.webp',place(p,u,i,1024),.70,1.02,red,True)
p,u,i,_=shape('hanbok/clothes-1.bin','Pleat');paint('hanbok/pleat-0.webp','hanbok/pleat-8.webp',place(p,u,i,1536),.33,.78,lambda I,l:np.ones(l.shape),True)
p,u,i,_=shape('hanbok/clothes-1.bin','Fur');P=place(p,u,i,1024);paint('hanbok/fur-0.webp','hanbok/fur-6.webp',P,-.25,.42,red,False)
