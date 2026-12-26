# every bag lies against every outfit, on a chain that goes over the shoulder, across the back and round the hip
# python3 chains.py old-wear.js new-wear.js   (run last; needs ChBody.json from dump.cjs next to it)
import numpy as np,json,base64,sys,re
from an import L
t=open(sys.argv[1]).read();x=t.index('{',t.index('window.MODELS,'));W,y=json.JSONDecoder().raw_decode(t[x:]);W['BagBunny']=json.load(open('bunny.json'));OLD=set(W);OUT=W;Bq=L('ChBody')
SHD=lambda n:(lambda t:(np.array([.80,.70,.80])+(np.array([1.03]*3)-np.array([.80,.70,.80]))*(t*t*(3-2*t))[:,None]))(np.clip((n@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1))
def add(k,p,n,c,i,bone,tint=None,free=None,uv=None,lit=1.):
    """c 0..1. free: which vertices take the chosen colour; tint: the colour they have by default"""
    n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);c=np.array(c,float);free=np.zeros(len(p),bool) if free is None else free
    if tint is not None:c[free]=np.clip(c[free]/np.array(tint),0,1)
    if lit:c=c*(1-lit+lit*SHD(n))
    a=np.where(free,0,255);C=np.c_[np.clip(c*255,0,255).round(),a].astype('u1') if uv is None else c.astype('u1')
    B=np.broadcast_to(np.asarray(bone),(len(p),));o=dict(p=p.astype('f4'),n=np.c_[(n*127).round(),B].astype('i1'),c=C,i=i.astype('u2'))
    if uv is not None:o['u']=uv.astype('f4')
    OUT[k]={q:base64.b64encode(np.ascontiguousarray(v).tobytes()).decode() for q,v in o.items()};print(k,len(p),len(i),p.min(0).round(2),p.max(0).round(2),'free',int(free.sum()))
D=lambda k,t:(np.frombuffer(base64.b64decode(OUT[k][t]),dict(p='f4',i='u2',c='u1',n='i1')[t]).reshape(-1,dict(p=3,i=3,c=4,n=4)[t]))
from scipy.spatial import ConvexHull
G=240;gx=np.linspace(-.45,.45,G);gy=np.linspace(.35,1.10,G)
def front(ms): # how far forward the clothes reach at each point
    z=np.full((G,G),-9.)
    for p,f in ms:
        for a,b,c_ in p[f]:
            x0,x1=np.searchsorted(gx,[min(a[0],b[0],c_[0]),max(a[0],b[0],c_[0])]);y0,y1=np.searchsorted(gy,[min(a[1],b[1],c_[1]),max(a[1],b[1],c_[1])])
            if x1<=x0 or y1<=y0:continue
            X,Y=np.meshgrid(gx[x0:x1],gy[y0:y1]);d=(b[1]-c_[1])*(a[0]-c_[0])+(c_[0]-b[0])*(a[1]-c_[1])
            if abs(d)<1e-12:continue
            u_=((b[1]-c_[1])*(X-c_[0])+(c_[0]-b[0])*(Y-c_[1]))/d;v_=((c_[1]-a[1])*(X-c_[0])+(a[0]-c_[0])*(Y-c_[1]))/d;m=(u_>=-1e-6)&(v_>=-1e-6)&(u_+v_<=1+1e-6);q_=u_*a[2]+v_*b[2]+(1-u_-v_)*c_[2];s=z[y0:y1,x0:x1];s[m]=np.maximum(s[m],q_[m])
    return z
bb=Bq[1][:,3].astype(int);uu=Bq[4];mk=lambda s:(Bq[0].astype(float),Bq[3][s[Bq[3]].all(1)]);knit=mk((uu[:,0]>=.5)&(uu[:,0]<.75)&(abs(bb)<100));
ball_=mk((uu[:,0]<0)&(abs(bb)<30)&(Bq[0][:,1]>.35)&(Bq[0][:,1]<.80)&~((Bq[0][:,1]>.74)&((Bq[0][:,1]>.785)|(Bq[0][:,2]>.36))));o_=lambda k:(D(k,'p').astype(float),D(k,'i').astype(int))
OM=[[knit,ball_],[knit,o_('BotFrill')],[o_('TopHood'),ball_],[o_('TopHood'),o_('BotFrill')],[o_('SetPj')]];OF=[front(m+[o_(a)]) for m,a in zip(OM,('ArmDown','ArmDown','HoodDown','HoodDown','PjDown'))];BAGZ={}
for _k in('BaseTop','BaseBot','BaseTuck'):
    _s=open('public/village-ddalba/base-2.js').read();_i=re.search(r'"?%s"?\s*[:=]\s*(?=\{)'%_k,_s);OUT[_k]=json.JSONDecoder().raw_decode(_s[_i.end():])[0]
OM.append([o_('BaseTop'),o_('BaseBot'),ball_]);OF.append(front([ball_,o_('BaseTop'),o_('BaseBot')])) # with the hanging right sleeve
np.save('fronts.npy',np.stack(OF))
def around(ms,P_,O_,E2): # from the shoulder over the back and round the hip to the other end of the bag: a tight band round the cut through the clothes
    S=P_[0];d=np.array([E2[0]-S[0],E2[1]-S[1],0]);d/=np.linalg.norm(d);nn=np.array([-d[1],d[0],0]);Q=[]
    for mi,(p,f) in enumerate(ms):
        T=p[f];c_=T.mean(1);T=T[~ARM(c_)] if mi==0 else T;h=(T-S)@nn
        for a,b in((0,1),(1,2),(2,0)):
            m=(h[:,a]>0)!=(h[:,b]>0);t=h[m,a]/(h[m,a]-h[m,b]);Q.append(T[m,a]+(T[m,b]-T[m,a])*t[:,None])
    Q=np.concatenate(Q);uv=np.c_[(Q-S)@d,Q[:,2]];uv=uv[uv[:,0]>-.12];ctr=uv.mean(0);uE=np.array([(E2-S)@d,E2[2]]);hu=ConvexHull(np.r_[uv,[uE]]);R=np.r_[uv,[uE]][hu.vertices];v=R-ctr;R=R+v/np.linalg.norm(v,axis=1,keepdims=True)*.009
    R=np.r_[R,R[:1]];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))];t=np.linspace(0,ln[-1],1200,endpoint=False);R=np.c_[np.interp(t,ln,R[:,0]),np.interp(t,ln,R[:,1])]
    a0=np.linalg.norm(R-[0,S[2]],axis=1).argmin();a1=np.linalg.norm(R-uE,axis=1).argmin();w=[R[np.arange(a0,a0+(((a1-a0)*g)%1200)+1)*1%1200] if g>0 else R[(a0-np.arange(((a0-a1)%1200)+1))%1200] for g in(1,-1)];R=min(w,key=lambda r:r[:,1].min())
    st=np.linalg.norm(P_[1]-P_[0]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))];n=int(L[-1]/st);t=np.linspace(0,L[-1],n+1)[1:];r=np.c_[np.interp(t,L,R[:,0]),np.interp(t,L,R[:,1])];tt=np.gradient(r,axis=0);o=np.c_[tt[:,1],-tt[:,0]];o*=np.sign((o*(r-ctr)).sum(1).sum());o/=np.linalg.norm(o,axis=1,keepdims=True)
    B=S*[1,1,0]+r[:,:1]*d+r[:,1:]*[0,0,1];B[-1]=E2;return np.r_[B[::-1],P_],np.r_[(o[:,:1]*d+o[:,1:]*[0,0,1])[::-1],O_]
ARM=lambda c:(c[:,0]>.245-.25*(c[:,1]-.75).clip(0,1))&(c[:,1]>.50)&(c[:,1]<1.02)
for bi,bk in enumerate(('BagLips','BagHeart','BagMoon','BagBunny')):
    if bi<3:continue
    p=D(bk,'p').astype(float);pf=front([(p*[1,1,-1],D(bk,'i').astype(int))]);BAGZ[bk]=[]
    left=p[p[:,0]<(p[:,0].min()+p[:,0].max())/2+(.03 if bi==2 else 0)];end=left[left[:,1].argmax()]
    rt=p[p[:,0]>p[:,0].min()+(p[:,0].max()-p[:,0].min())*(.72 if bi==0 else .55)];E2=rt[rt[:,1].argmax()]
    end,E2=np.array([.2060,.690,.397]),np.array([.3535,.690,.397]) # the tops of its two knots
    for oi,z in enumerate(OF):
        m=(pf>-9)&(z>-9);gap=np.sort((z+pf)[m]);dz=float(gap[int(len(gap)*.985)]-.004)-(.022 if oi==5 else 0);BAGZ[bk].append(round(dz,4));E1=end+[0,-.012,dz];S1=np.array([-.155,.975]);N=44;t_=np.linspace(0,1,N);xy=S1+(E1[:2]-S1)*t_[:,None]
        ix=np.searchsorted(gx,xy[:,0]);iy=np.searchsorted(gy,xy[:,1]);zz=np.array([z[max(b-2,0):b+3,max(a-2,0):a+3].max() for a,b in zip(ix,iy)])+.010;zz[-1]=max(E1[2],zz[-1]);zz[0]=zz[1]-.004
        h_=[0] # pulled tight: straight between the points it touches
        while h_[-1]<N-1:
            a=h_[-1];sl=(zz[a+1:]-zz[a])/(t_[a+1:]-t_[a]);h_.append(a+1+int(np.argmax(sl)))
        zz=np.interp(t_,t_[h_],zz[h_]);P_=np.c_[xy,zz];O_=np.tile([0,0,1.],(N,1));P_,O_=around(OM[oi],P_,O_,E2+[0,-.012,dz]);N=len(P_);
        # a rope of three strands: six lines wind round the path, three on the strands and three in the grooves between
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P_,axis=0),axis=1))];M=int(l[-1]/.0105);s_=np.linspace(0,l[-1],M);ip=lambda a:np.stack([np.interp(s_,l,a[:,k]) for k in range(3)],1);Q=ip(P_);O2=ip(O_)
        for _ in range(3):Q[1:-1]=.5*Q[1:-1]+.25*(Q[:-2]+Q[2:])
        tg=np.gradient(Q,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);O2-=(O2*tg).sum(1,keepdims=True)*tg;O2/=np.linalg.norm(O2,axis=1,keepdims=True);S2=np.cross(tg,O2);V_,N_,C_=[],[],[]
        for r_ in range(6):
            a=r_*np.pi/3+s_/.062*2*np.pi;d_=O2*np.cos(a)[:,None]+S2*np.sin(a)[:,None];up_=r_%2==0;V_.append(Q+O2*.002+d_*(.0092 if up_ else .0062));N_.append(d_);C_.append(np.tile(np.array([1.,.93,.80])*(np.array([1.,1.,1.]) if up_ else np.array([.88,.80,.72])),(M,1)))
        V_,N_,C_=[np.stack(a,1).reshape(-1,3) for a in(V_,N_,C_)];F_=[[k*6+r_,k*6+(r_+1)%6,k*6+6+r_] for k in range(M-1) for r_ in range(6)]+[[k*6+(r_+1)%6,k*6+6+(r_+1)%6,k*6+6+r_] for k in range(M-1) for r_ in range(6)]
        add('Chain%d%d'%(bi+1,oi),V_,N_,C_,np.array(F_),62,lit=.6)
print('bag shift',BAGZ)
json.dump(dict(M={a:W[a] for a in W if a=='BagBunny' or a.startswith('Chain4')},Z=BAGZ['BagBunny']),open('bunny_out.json','w'))
