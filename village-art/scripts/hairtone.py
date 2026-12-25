# depth for the cloud hair: deep folds, pale crests, every puff its own shade, darker toward the ends
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import numpy as np
O=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.open_mainfile(filepath=O+'/fit_new.blend');o=bpy.data.objects['Hair'];me=o.data;n=len(me.vertices)
P=np.empty(n*3,'f4');me.vertices.foreach_get('co',P);P=P.reshape(-1,3).astype(float);N=np.array([v.normal[:] for v in me.vertices]);E=np.empty(len(me.edges)*2,int);me.edges.foreach_get('vertices',E);E=E.reshape(-1,2);A,B=np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]];dg=np.maximum(np.bincount(A,minlength=n),1)
def sm(v,k):
    v=v.reshape(n,-1).astype(float)
    for _ in range(k):v=(v+np.stack([np.bincount(A,c[B],n) for c in v.T],1)/dg[:,None])/2
    return v
q1=sm(P,40);q2=sm(q1,320);H1=((P-q1)*N).sum(1);H2=((P-q2)*N).sum(1);nm=lambda h:np.clip(h/np.percentile(np.abs(h),88),-1.4,1.4)
H=sm(.45*nm(H1)+.75*nm(H2),6)[:,0]
# one label per puff: walk uphill to the top of the bulge, then join tops that no real fold separates
G=sm(H,14)[:,0];up=np.arange(n);best=G.copy()
o_=np.argsort(G[B]);up[A[o_]]=np.where(G[B[o_]]>G[A[o_]],B[o_],up[A[o_]]);bad=G[up]<G;up[bad]=np.nonzero(bad)[0]
for _ in range(40):
    u=up[up]
    if (u==up).all():break
    up=u
lab=up.copy();par={r:r for r in np.unique(lab)}
def find(a):
    while par[a]!=a:a=par[a]
    return a
la,lb=lab[A],lab[B];m=la<lb;pas={}
for a,b,h in zip(la[m],lb[m],np.minimum(G[A[m]],G[B[m]])):
    if h>pas.get((a,b),-9):pas[(a,b)]=h
for (a,b),h in sorted(pas.items(),key=lambda t:-t[1]):
    x,y=find(a),find(b)
    if x!=y and min(G[x],G[y])-h<.20:
        if G[x]<G[y]:x,y=y,x
        par[y]=x
lab=np.array([find(a) for a in lab]);ids,cnt=np.unique(lab,return_counts=True);print('puffs',len(ids),np.sort(cnt)[-12:])
# thin slivers join the puff beside them
for i in ids[np.argsort(cnt)]:
    m_=lab==i;Q=P[m_]-P[m_].mean(0);ev=np.sqrt(np.sort(np.linalg.eigvalsh(Q.T@Q/len(Q)))[::-1])
    if len(Q)<250 or (ev[1]/ev[0]<.42 and len(Q)<1800):
        e_=m_[A]&~m_[B];nb,nc=np.unique(lab[B[e_]],return_counts=True)
        if len(nb):lab[m_]=nb[nc.argmax()]
ids,cnt=np.unique(lab,return_counts=True);print('puffs after',len(ids))
adj={i:set() for i in ids}
for a,b in np.unique(np.c_[lab[A],lab[B]],axis=0):
    if a!=b:adj[a].add(b)
C=lambda h:np.array(lin(h)[:3])
shades=[C('#E9B4E8'),C('#D3A2E8'),C('#E2ABE2'),C('#C89AE6'),C('#EDBCE6'),C('#D8A0DE')];rng=np.random.default_rng(5);col=np.zeros((n,3));use={}
for i in ids[np.argsort(-cnt)]: # neighbours never share a shade
    free=[k for k in range(6) if k not in [use.get(j) for j in adj.get(i,())]] or list(range(6));use[i]=free[rng.integers(len(free))]
for i in ids:col[lab==i]=shades[use[i]]
col=sm(col,10);t=np.clip((P[:,2].max()-P[:,2])/np.ptp(P[:,2]),0,1)[:,None]
val=np.clip(-H,0,1.2)[:,None]/1.2;cre=np.clip(H-.15,0,1)[:,None]
deep=C('#7E3FAA');end=C('#A566CE');lite=C('#FBE3F8')
col=col*(1-.60*t**1.6)+end*.60*t**1.6;# every puff has its own light: upper side of one flank bright, the other flank in shade
Ns=sm(N,10);Ns/=np.linalg.norm(Ns,axis=1)[:,None];lit=np.zeros(n);shd=np.zeros(n);up_=np.array([0,0,1.])
for i in ids:
    m_=lab==i;nc=N[m_].mean(0);nc/=np.linalg.norm(nc)+1e-9;sd=np.cross(up_,nc);k=np.linalg.norm(sd);sd=sd/k if k>.25 else np.array([1.,0,0]);v_=np.cross(nc,sd);L=nc*.80+v_*.50-sd*.44;L/=np.linalg.norm(L);d=Ns[m_]@L
    out=(P[m_]-np.array([0,-.02,.65]));out/=np.linalg.norm(out,axis=1)[:,None];vis=(Ns[m_]*out).sum(1)>.25;dv=d[vis] if vis.sum()>40 else d
    a_,b_=np.percentile(dv,[62,97]);lit[m_]=np.clip((d-a_)/max(b_-a_,.02),0,1)*np.clip((out@nc-.0)*4,0,1);a_,b_=np.percentile(dv,[42,3]);shd[m_]=np.clip((a_-d)/max(a_-b_,.05),0,1)
lit=sm(lit*lit*(3-2*lit),8);shd=sm(shd,8);glow=C('#FFDCF3');side=C('#A468CC')
col=col*(1-.52*shd)+side*.52*shd;col=col*(1-.88*lit)+glow*.88*lit;w=np.clip(1.08*val**.72,0,.95);col=col*(1-w)+deep*w
MODE=sys.argv[1] if len(sys.argv)>1 else ''
if MODE:
    fold=np.clip(1.0*val**.75,0,.9);spot=np.zeros(n);cres=np.zeros(n);grad=np.zeros(n);var=np.zeros((n,3))
    for i in ids:
        m_=lab==i;nc=N[m_].mean(0);nc/=np.linalg.norm(nc)+1e-9;sd=np.cross(up_,nc);k=np.linalg.norm(sd);sd=sd/k if k>.25 else np.array([1.,0,0]);v_=np.cross(nc,sd);Q=P[m_];out=Q-np.array([0,-.02,.65]);out/=np.linalg.norm(out,axis=1)[:,None];vis=(Ns[m_]*out).sum(1)>.35
        if vis.sum()<30:continue
        X=(Q-Q[vis].mean(0));a_=X@sd;b_=X@v_;ra=max(np.percentile(np.abs(a_[vis]),92),.01);rb=max(np.percentile(np.abs(b_[vis]),92),.01);a_,b_=a_/ra,b_/rb;f=np.clip((Ns[m_]@nc)*2.2,0,1)
        spot[m_]=np.exp(-(((a_+.36)/.30)**2+((b_-.40)/.24)**2))*f;rr=np.hypot(a_,b_);an=(-a_*.75+b_*.66)/np.maximum(rr,1e-3);cres[m_]=np.exp(-((rr-.80)/.17)**2)*np.clip((an-.25)/.55,0,1)*f;grad[m_]=np.clip(.5+.5*b_,0,1);var[m_]=shades[use[i]]
    spot,cres,grad=(sm(q,4) for q in(spot,cres,grad));var=sm(var,10);base_=C('#E5B4EA');T=t
    if MODE=='A':col=base_*.75+var*.25;col=col*(1-.30*T)+C('#C58FDD')*.30*T;col=col*(1-.75*fold)+C('#A060C4')*.75*fold;col=col*(1-.95*spot)+C('#FFF3FB')*.95*spot
    if MODE=='B':col=C('#F6D3F3')*grad+C('#B983DA')*(1-grad);T2=np.clip((t-.15)/.85,0,1);col=col*(1-.50*T2)+C('#9A5BC8')*.50*T2;col=col*(1-fold)+C('#6F339E')*fold
    if MODE=='M':
        g_=grad**.9;col=(C('#F6D0F1')*.68+var*.32)*g_+(C('#BC86DC')*.72+var*.28)*(1-g_);T2=np.clip((t-.2)/.8,0,1);col=col*(1-.36*T2)+C('#A468CE')*.36*T2;col=col*(1-.95*fold)+C('#7A3DA8')*.95*fold
        col=col*(1-.55*cres)+C('#FFD6EF')*.55*cres;col=col*(1-.40*spot)+C('#FFE6F6')*.40*spot
    if MODE=='C':col=var*.55+C('#CF9BE6')*.45;col=col*(1-.8*fold)+C('#8145B0')*.8*fold;col=col*(1-cres)+C('#FFD9F0')*cres
dp=sm(np.clip(-H-.1,0,1.1),3);P2=P-N*dp*.0045;me.vertices.foreach_set('co',P2.astype('f4').ravel());me.update() # folds a touch deeper too
c4=np.c_[col,np.ones(n)].astype('f4')
if 'HairCol' in me.color_attributes:me.color_attributes.remove(me.color_attributes['HairCol'])
me.color_attributes.new('HairCol','FLOAT_COLOR','POINT').data.foreach_set('color',c4.ravel())
w_=mat('HairTone','#FFFFFF',.62);nt=w_.node_tree;a=nt.nodes.new('ShaderNodeVertexColor');a.layer_name='HairCol';nt.links.new(a.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);me.materials.clear();me.materials.append(w_);bpy.ops.wm.save_as_mainfile(filepath=O+'/fit_tone%s.blend'%MODE);print('SAVED')
