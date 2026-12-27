# the pajamas in one piece: originals/pajama.glb is never cut into body and sleeves, so nothing can tear. Its trims (from pajama.py) are painted by
# cutting triangles along their borders. Reads wear-10.js, writes wear-12.js. Run from the repository root, then wear/rig.py
import json,base64,re,numpy as np,trimesh,fast_simplification as fs
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
V_='public/village-ddalba/';here='village-art/ddalba/wear/';src=open(here+'pajama.py').read()
part=lambda a,b:src[src.index(a):src.index(b,src.index(a))]
exec(part('def line(','# make triangles'));exec(part('S0,W=','LOW,UP=')) # trims(p); the fit onto the character
def weld(v,f):
    v,i=np.unique(v.round(5),axis=0,return_inverse=True);f=i.reshape(-1)[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    l=connected_components(coo_matrix((np.ones(len(f)),(f[:,0],f[:,1])),(len(v),)*2),directed=False)[1];f=f[l[f[:,0]]==np.bincount(l).argmax()];u,i=np.unique(f,return_inverse=True);return v[u],i.reshape(-1,3)
g=list(trimesh.load('village-art/originals/pajama.glb',process=False).geometry.values())[0];v0,f0=weld(np.array(g.vertices),np.array(g.faces));h=lambda f:np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]])
v0,f0=fs.simplify(v0.astype('f4'),f0.astype('i4'),target_count=90000,agg=2);v0,f0=weld(v0.astype(float),f0);u,n=np.unique(np.sort(h(f0),1),axis=0,return_counts=True);b=v0[u[n==1]].mean(1);print('model',len(v0),len(f0),'open edges',len(b),b.min(0).round(2) if len(b) else '',b.max(0).round(2) if len(b) else '')
# --- below the armpit the sleeves only touch the body: take that contact apart and close both sides
PIT=.425;gap=lambda y:np.interp(y,[.03,.08,.15,.22,.28,.32,.36,.42],[.545,.515,.468,.436,.412,.400,.386,.371])
off=lambda p:np.abs(p[:,0])-gap(p[:,1]);ss=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))
edges=lambda f:np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1),axis=0)
s_=off(v0)>0;m=v0[f0].mean(1);cut=(s_[f0].any(1)&~s_[f0].all(1))&(m[:,1]<PIT)&(m[:,1]>-.12)&(np.abs(m[:,0])>.33)
half=lambda f:np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);ck=lambda h:h[:,0]*10**6+h[:,1];gone,kept=half(f0[cut]),half(f0[~cut]);rim=kept[np.isin(ck(kept[:,::-1]),ck(gone))];nx={}
for a_,b_ in rim:nx.setdefault(b_,[]).append(a_)
new=[];pts=[];caps=0
while nx:
    st=c=next(iter(nx));L=[c]
    while c in nx:
        d=nx[c].pop()
        if not nx[c]:del nx[c]
        c=d
        if c==st:break
        L.append(c)
    if len(L)>2:
        z=len(v0)+len(pts);pts.append(v0[L].mean(0));new+=[[L[i],L[(i+1)%len(L)],z] for i in range(len(L))];caps+=1
print('contact triangles',int(cut.sum()),'closed',caps);v0,f0=np.r_[v0,pts],np.r_[f0[~cut],new]
def sleeve_part(v,f): # 1 on the sleeves, 0 on the body, turning over softly along the cloth above the armpit
    o=off(v);y=v[:,1];low=y<PIT;E=edges(f);n=len(v);on=np.where(low,(o>0)*1.,ss((np.abs(v[:,0])-(.371-(y-PIT)*.10))/.10+.5));on[(y<-.12)|(np.abs(v[:,0])<.30)]=0
    clear=~low|(np.abs(o)>.03)|(np.abs(v[:,0])<.30)|(y<-.12);A_=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();x=np.where(clear,on,0);k=clear*1. # points right at the contact ask their neighbours
    for _ in range(40):
        q=A_@k;w=~clear&(q>0);x[w]=(A_@(x*k))[w]/q[w];k[w]=1
    on=np.where(clear,on,(x>.5)*1.);soft=(np.abs(v[:,0])>.27)&(np.abs(v[:,0])<.50)&(y>.27)&(y<.62);dg=np.asarray(A_.sum(1)).ravel()
    for _ in range(max(6,int((n/9000)*6))):on=np.where(soft,.5*on+.5*(A_@on)/np.maximum(dg,1),on)
    return on
# --- fewer triangles, then exact borders
v,f=fs.simplify(v0.astype('f4'),f0.astype('i4'),target_count=11000,agg=3);v,f=weld(v.astype(float),f);print('base',len(f))
def split(v,f,go): # every edge that is marked gets a middle point, in all its triangles
    E=np.sort(np.stack([f,np.roll(f,-1,1)],2),2);key=E[:,:,0]*10**6+E[:,:,1];u=np.unique(key[go]);mid=(v[u//10**6]+v[u%10**6])/2;w=np.searchsorted(u,key);w=np.minimum(w,len(u)-1);has=u[w]==key;m=w+len(v);out=[]
    for t,h,n in zip(f,has,m):
        s=h.sum()
        if s==0:out.append(t)
        elif s==3:out+=[[t[0],n[0],n[2]],[n[0],t[1],n[1]],[n[2],n[1],t[2]],[n[0],n[1],n[2]]]
        elif s==1:a=int(h.argmax());b,c=(a+1)%3,(a+2)%3;out+=[[t[a],n[a],t[c]],[n[a],t[b],t[c]]]
        else:a=(int((~h).argmax())+1)%3;b,c=(a+1)%3,(a+2)%3;out+=[[n[a],t[b],n[b]],[t[a],n[a],n[b]],[t[a],n[b],t[c]]]
    return np.r_[v,mid],np.array(out)
for _ in range(5):
    e=np.linalg.norm(v[f]-v[np.roll(f,-1,1)],axis=2);d=np.abs(trims(v))[f];mm=np.abs(trims(v[f].mean(1)));near=((d.min(1)<e.max(1)[:,None]*.7)|(mm<e.max(1)[:,None]*.7)).any(1)
    # around the shoulder and armpit the cloth bends the most
    c=v[f].mean(1);bend=(np.abs(c[:,0])>.30)&(c[:,1]>.0)&(c[:,1]<.8);go=((near&(e.max(1)>.060))[:,None]&(e>.05))|(bend&(e.max(1)>.10))[:,None]&(e>.09)
    if not go.any():break
    v,f=split(v,f,go);print('split',len(f))
lab=np.zeros(len(f),int)
for k in range(3): # cut along one trim at a time; a point is added once per crossed edge, so neighbours keep matching
    s=trims(v)[:,k];s[np.abs(s)<.0012]=0;P=list(v);mem={};nf,nl=[],[]
    def at(a,b):
        q=(min(a,b),max(a,b))
        if q not in mem:mem[q]=len(P);P.append(v[q[0]]+(v[q[1]]-v[q[0]])*s[q[0]]/(s[q[0]]-s[q[1]]))
        return mem[q]
    for t,l in zip(f,lab):
        z=s[t]
        if (z>=0).all():nf.append(t);nl.append(l);continue
        if (z<=0).all():nf.append(t);nl.append(k+1);continue
        for sg,kk in((-1,k+1),(1,l)):
            q=[]
            for a in range(3):
                b=(a+1)%3
                if z[a]*sg>=0:q.append(t[a])
                if z[a]*z[b]<0:q.append(at(t[a],t[b]))
            for m in range(1,len(q)-1):nf.append([q[0],q[m],q[m+1]]);nl.append(kk)
    v,f,lab=np.array(P),np.array(nf),np.array(nl)
print('points',len(v),'triangles',len(f),np.bincount(lab))
# the inside of a sleeve: no trim on it, and nothing at all where nobody can look; and the hem's trim stays off the trousers
on=sleeve_part(v,f);c=v[f].mean(1);nn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-12);sg=np.where(c[:,:1]<0,[-1,1,1],1);a0,b0=np.array([.42,.54,-.01]),np.array([.75,.032,-.01]);d0=(b0-a0)/np.linalg.norm(b0-a0);q=c*sg-a0;h=q@d0;rr=q-h[:,None]*d0
inner=(on[f].min(1)>.9)&(((nn*sg)*rr).sum(1)/np.maximum(np.linalg.norm(rr,axis=1),1e-9)<-.2);lab[inner]=0
ang=np.arctan2(c[:,2],c[:,0]);hl=-.010+.044*(c[:,0]/.47)**2;band=(np.abs(c[:,1]-hl-.012)<.024)&(on[f].max(1)<.5);bin_=((ang+np.pi)/(2*np.pi)*48).astype(int)%48;R_=np.hypot(c[:,0],c[:,2]);top=np.zeros(48);np.maximum.at(top,bin_[band],R_[band])
lab[band&(lab==1)&(R_<.94*top[bin_])&~((np.abs(c[:,0])<.2)&(c[:,2]>.15))]=0
gone=inner&(h<.36);f,lab=f[~gone],lab[~gone];u,i=np.unique(f,return_inverse=True);v,f=v[u],i.reshape(-1,3);print('unseen lining',int(gone.sum()))
# --- onto the character. Both sleeves follow the hanging arm; the bones do the rest
def fit(u,on):
    w=W(u);sg=np.where(u[:,:1]<0,[-1,1,1],1);q=w*sg;K0,K1,K2,K3=[np.array(c,float) for c in(A,A+D*.10,[.315,.79,.172],[.336,.738,.182])];ts=np.linspace(0,1,60)[:,None];c=(1-ts)**3*K0+3*(1-ts)**2*ts*K1+3*(1-ts)*ts**2*K2+ts**3*K3;tg=np.gradient(c,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True)
    r=q-A;t=r@D/L0;a,b=r@e1,r@e2;N1=[e1]
    for k in range(1,60):n=N1[-1]-tg[k]*(N1[-1]@tg[k]);N1.append(n/np.linalg.norm(n))
    N1=np.array(N1);N2=np.cross(tg,N1);k=np.clip(t,0,1)*59;j=np.minimum(k.astype(int),58);h=(k-j)[:,None];g_=lambda M:M[j]*(1-h)+M[j+1]*h
    z=g_(c)+a[:,None]*g_(N1)+b[:,None]*g_(N2)+(np.maximum(t-1,0)*L0)[:,None]*tg[-1]+(np.minimum(t,0)*L0)[:,None]*tg[0];o=(q+(z-q)*on[:,None])*sg
    lo=np.clip((.42-w[:,1])/.16,0,1)[:,None]*(u[:,1:2]<-.2);return o+((o-[0,0,.125])*[0,0,.22]+[0,0,-.012])*lo,np.clip(t/.55,0,1)*on
on=sleeve_part(v,f);p,wt=fit(v,on);w=W(v)
bone=np.where(on>.02,64+60*wt,np.clip((.47-w[:,1])/.12,0,1)*60)*np.sign(v[:,0]);
n=np.array(trimesh.Trimesh(p,f,process=False).vertex_normals);E=edges(f)
for _ in range(3): # calm shading: a normal listens to its neighbours that face the same way
    m=n.copy();w=((n[E[:,0]]*n[E[:,1]]).sum(1)>.5)[:,None];np.add.at(m,E[:,0],n[E[:,1]]*w*.5);np.add.at(m,E[:,1],n[E[:,0]]*w*.5);n=m/np.maximum(np.linalg.norm(m,axis=1,keepdims=True),1e-9)
# one point per colour: shades as in gen.py
key,ix,iv=np.unique(np.c_[f.reshape(-1),np.repeat(lab,3)],axis=0,return_index=True,return_inverse=True);j,k=key.T;F=iv.reshape(-1,3)
CR=np.array([1,.955,.925]);PJ=np.array([[1,1,1],[.97,.56,.62],[.96,.40,.48],[.55,.72,.50]]);t=np.clip((n@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1);shd=np.array([.80,.70,.80])+(1.03-np.array([.80,.70,.80]))*(t*t*(3-2*t))[:,None]
c=np.c_[np.clip(PJ[k]*(.8+.2*shd[j])*255,0,255).round(),np.where(k==0,0,255)].astype('u1');assert len(j)<65536
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
o=dict(p=b64(p[j].astype('f4')),n=b64(np.c_[(n[j]*127).round(),bone[j].round()].astype('i1')),c=b64(c),i=b64(F.astype('u2')))
none=dict(p=b64(np.zeros((3,3),'f4')),n=b64(np.tile(np.array([0,127,0,0],'i1'),(3,1))),c=b64(np.zeros((3,4),'u1')),i=b64(np.array([0,1,2],'u2'))) # the page still asks for a separate right sleeve
s=open(V_+'wear-10.js').read()
for nm,d in(('SetPj',o),('PjUp',none),('PjDown',none)):a=s.index('{',s.index('"%s"'%nm));_,l=json.JSONDecoder().raw_decode(s[a:]);s=s[:a]+json.dumps(d)+s[a+l:]
open(V_+'wear-12.js','w').write(s);print('SetPj',len(j),len(F),p.min(0).round(2),p.max(0).round(2),len(json.dumps(o))//1024,'KB')
