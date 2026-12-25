# the hoodie from village-art/originals/hoodie.glb, and the frilled skirt under it from village-art/characters/purple-character.glb
# python3 hood.py old-wear.js new-wear.js   (run after gen.py and mask.py; replaces TopHood, HoodUp, HoodDown, BotFrill)
import numpy as np,json,base64,os,sys,trimesh
import fast_simplification as fs
from scipy.spatial import cKDTree,ConvexHull
here=os.path.dirname(os.path.abspath(__file__));K=1/.47582;TRIS=7600
def glb(path):
    b=open(path,'rb').read();q=int.from_bytes(b[12:16],'little');J=json.loads(b[20:20+q]);o0=20+q+8
    def acc(k):
        a=J['accessors'][k];v=J['bufferViews'][a['bufferView']];w={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];return np.frombuffer(b,{5126:'f4',5123:'u2',5125:'u4'}[a['componentType']],a['count']*w,o0+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,w)
    return J,acc
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
PAL=np.array([[.80,.67,.93],[.86,.27,.45],[.97,.52,.67],[1,.97,.985]]) # lavender, berry, pink, white
# --- one half of the model, made lighter; the other half is its mirror image
J,acc=glb(here+'/../../originals/hoodie.glb');pr=J['meshes'][0]['primitives'][0];V=acc(pr['attributes']['POSITION']).astype(float);N=acc(pr['attributes']['NORMAL']).astype(float);F=acc(pr['indices']).reshape(-1,3).astype(int)
z0=V[V[:,1]<-.6][:,2];z0=(z0.min()+z0.max())/2;h=(V[F][:,:,0]>-.02).all(1);j=np.unique(F[h]);r=np.full(len(V),-1);r[j]=np.arange(len(j));HV,HN,HF=V[j],N[j],r[F[h]]
m=trimesh.Trimesh(HV,HF,process=False);m.merge_vertices(merge_norm=True,merge_tex=True);v,f=fs.simplify(np.array(m.vertices,'f4'),np.array(m.faces,'i4'),target_count=TRIS,agg=4);T=v.astype(float)[f];lb=np.zeros(len(T),int);KM=cKDTree(HV)
def slice_(T,lb,d,lab=None,w=None): # cut triangles exactly where d is 0; the positive side takes the colour lab
    d=np.where(abs(d)<1e-7,-1e-7,d);w=np.ones(len(T),bool) if w is None else w;cr=w&(d>0).any(1)&(d<0).any(1);l2=lb.copy()
    if lab is not None:l2[w&(d>0).all(1)]=lab
    ex,el=[],[]
    for i in np.where(cr)[0]:
        for sg in(1,-1):
            pp=[]
            for a in range(3):
                b_=(a+1)%3;da,db=d[i,a]*sg,d[i,b_]*sg
                if da>0:pp.append(T[i,a])
                if (da>0)!=(db>0):pp.append(T[i,a]+(T[i,b_]-T[i,a])*da/(da-db))
            for q_ in range(1,len(pp)-1):ex.append((pp[0],pp[q_],pp[q_+1]));el.append(lab if lab is not None and sg>0 else lb[i])
    return (np.concatenate([T[~cr],np.array(ex)]),np.r_[l2[~cr],el].astype(int)) if ex else (T,l2)
def fine(T,lb,fn,near,size): # halve the edges close to a colour border
    s=abs(fn(T.reshape(-1,3)).reshape(-1,3));T2=np.roll(T,-1,1);e=np.linalg.norm(T-T2,axis=2);z=(np.minimum(s,np.roll(s,-1,1))<np.maximum(near,e*.6))&(e>size);M_=(T+T2)/2;nT,nL=[T[~z.any(1)]],[lb[~z.any(1)]]
    for i in np.where(z.any(1))[0]:
        a,q=T[i],M_[i];c_=z[i].sum()
        if c_==3:o=[(a[0],q[0],q[2]),(q[0],a[1],q[1]),(q[2],q[1],a[2]),(q[0],q[1],q[2])]
        elif c_==1:x=int(np.argmax(z[i]));o=[(a[x],q[x],a[(x+2)%3]),(q[x],a[(x+1)%3],a[(x+2)%3])]
        else:x=(int(np.argmin(z[i]))+1)%3;y=(x+1)%3;w=(x+2)%3;o=[(q[x],a[y],q[y]),(a[x],q[x],q[y]),(a[x],q[y],a[w])]
        nT.append(np.array(o));nL.append(np.full(len(o),lb[i]))
    return np.concatenate(nT),np.concatenate(nL)
T,lb=slice_(T,lb,T[:,:,0]);q_=T.mean(1)[:,0]>0;T,lb=T[q_],lb[q_]
# --- where each colour goes, along the seams sewn into the model
def raglan(q):
    y=q[:,1];fr=np.interp(-y,[-.40,-.29,-.23,-.18,-.10,-.03,.04,.065],[.05,.165,.218,.25,.30,.335,.352,.37]);bk=np.interp(-y,[-.40,-.16,-.08,0,.05,.085],[.05,.20,.25,.30,.36,.38]);lo=np.interp(-y,[.065,.12,.17,.25,.32,.36,.42,.52],[.37,.395,.42,.47,.495,.515,.53,.60]);w=sm((q[:,2]-z0+.08)/.16)
    return q[:,0]-np.where(y<-.085,lo,np.where(y<-.065,np.maximum(lo,bk*(1-w)),fr*w+bk*(1-w)))
def hoodline(q): # above this it is the hood
    x=q[:,0];w=sm((q[:,2]-z0+.02)/.20);return q[:,1]-(np.interp(x,[0,.2,.3,.38,.45],[.25,.285,.322,.355,.37])*w+np.interp(x,[0,.1,.2,.3,.4,.45],[.112,.133,.173,.228,.30,.36])*(1-w))
def star(o):
    from scipy.interpolate import splprep,splev
    o=np.array(o);P_=np.r_[o,o[-2:0:-1]*[-1,1]]
    def sd(q):
        a=P_;b=np.roll(P_,-1,0);x=q[:,None,:2];ab=b-a;t=np.clip(((x-a)*ab).sum(2)/(ab**2).sum(1),0,1);d=np.linalg.norm(x-a-ab*t[...,None],axis=2).min(1);c_=((a[:,1]>q[:,1:2])!=(b[:,1]>q[:,1:2]))&(q[:,:1]<(b-a)[:,0]*(q[:,1:2]-a[:,1])/np.where(abs(ab[:,1])<1e-9,1e-9,ab[:,1])+a[:,0]);return np.where(q[:,2]>z0,np.where(c_.sum(1)%2==1,d,-d),-1)
    return sd
SO=star([(0,-.056),(.022,-.062),(.045,-.10),(.062,-.145),(.078,-.172),(.12,-.176),(.175,-.186),(.202,-.205),(.204,-.225),(.19,-.25),(.155,-.285),(.122,-.318),(.13,-.37),(.14,-.42),(.134,-.447),(.11,-.46),(.085,-.452),(.04,-.423),(0,-.402)])
SI=star([(0,-.08),(.018,-.088),(.035,-.12),(.05,-.158),(.065,-.182),(.10,-.19),(.155,-.2),(.183,-.21),(.183,-.225),(.16,-.25),(.13,-.28),(.104,-.31),(.11,-.37),(.122,-.41),(.118,-.43),(.10,-.434),(.07,-.418),(.03,-.39),(0,-.378)])
q_=(abs(V[:,0]-.127)<.02)&(abs(V[:,1]-.022)<.02);BC=np.array([.127,.022,V[q_,2].max()-.058]);cord=lambda c:(abs(c[:,0]-.127)<.075)&(c[:,1]>-.045)&(c[:,1]<.36)&(c[:,2]>BC[2]-.075)
sl=lambda q:np.minimum(raglan(q),-hoodline(q));L_=lambda fn:fn(T.reshape(-1,3)).reshape(-1,3)
T,lb=fine(T,lb,sl,.0,.035);T,lb=slice_(T,lb,L_(sl),1,~cord(T.mean(1))|(T.mean(1)[:,0]>.21))
for fn in(SO,SI):T,lb=fine(T,lb,fn,.0,.018)
T,lb=slice_(T,lb,L_(SO),2);T,lb=slice_(T,lb,L_(SI),3)
T,lb=slice_(T,lb,L_(lambda q:.0625-np.linalg.norm(q-BC,axis=1)),2);ribf=lambda q:-.577-q[:,1];T,lb=slice_(T,lb,L_(ribf),1,T.mean(1)[:,0]<.53)
c=T.mean(1);nf=HN[KM.query(c)[1]];ax=np.c_[np.zeros(len(c)),np.full(len(c),.40),np.full(len(c),z0-.05)];inn=(lb==0)&(hoodline(c)>.012)&~cord(c)&(((c-ax)*nf).sum(1)<0);lb[inn]=1 # the inside of the hood
# --- colour crumbs left beside a seam take the colour around them
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
def largest(T): # the biggest connected piece of these triangles
    w=np.unique(T.reshape(-1,3).round(5),axis=0,return_inverse=True)[1].reshape(-1,3);e_=np.r_[w[:,[0,1]],w[:,[1,2]]];cp=connected_components(coo_matrix((np.ones(len(e_)),(e_[:,0],e_[:,1])),(w.max()+1,)*2),False)[1][w[:,0]];return cp==np.bincount(cp).argmax()
def tidy(T,lb,small=.003):
    w=np.unique(T.reshape(-1,3).round(5),axis=0,return_inverse=True)[1].reshape(-1,3);ed=np.sort(np.r_[w[:,[0,1]],w[:,[1,2]],w[:,[2,0]]],1);fi=np.tile(np.arange(len(T)),3);o=np.lexsort((ed[:,1],ed[:,0]));e_,fi=ed[o],fi[o];q=(e_[1:]==e_[:-1]).all(1);a,b=fi[1:][q],fi[:-1][q];s=lb[a]==lb[b];cp=connected_components(coo_matrix((np.ones(s.sum()),(a[s],b[s])),(len(T),)*2),False)[1];ar=np.bincount(cp,np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/2);lb=lb.copy();n=0
    for c in np.where(ar<small)[0]:
        q=np.r_[lb[b[(cp[a]==c)&~s]],lb[a[(cp[b]==c)&~s]]]
        if len(q):lb[cp==c]=np.bincount(q).argmax();n+=1
    print('crumbs',n);return lb
lb=tidy(T,lb)
# --- onto the character
SZ=.49;SY=.495;SH=np.array([.18,.925,.155]);AX=unit(np.array([.616,-.779,.113]));WR=np.array([.345,.695,.185]);E1=unit(np.cross(AX,[0,0,1]));E2=np.cross(AX,E1);J0,J1=.05,.18
def body(q):
    y=.548+(q[:,1]+.704)*SY;up=np.maximum(y-1.03,0);return np.c_[q[:,0]*SZ,np.minimum(y,1.03)+up*.45,.155+(q[:,2]-z0)*SZ-.10*up]
M=json.JSONDecoder();tx=open(here+'/../../../public/village/people.js').read();B=M.raw_decode(tx[tx.index('{',tx.index('window.MODELS,')):])[0]['ChBody'];D=lambda q,ty,w:np.frombuffer(base64.b64decode(B[q]),ty).reshape(-1,w);bp,bn,bu=D('p','f4',3),D('n','i1',4),D('u','f4',2);skin=(bu[:,0]>=0)&(bu[:,0]<.5)
# the sleeve's own line: from the shoulder to the end of the cuff
SV=body(HV);sv=raglan(HV)>0;t0=(SV-SH)@AX;ends=SV[sv&(HV[:,0]>.78)&(HV[:,1]<-.28)];CE=ends[((ends-SH)@AX)>((ends-SH)@AX).max()-.02].mean(0);S0=np.array([.19,.945,.155]);DO=unit(CE-S0);LO=np.linalg.norm(CE-S0);print('cuff',CE.round(3),'length',LO.round(3))
G1=unit(np.cross(DO,[0,0,1]));G2=np.cross(DO,G1);CO=CE-DO*.02
def wide(P_,c_,a,b,n_=96): # outline of a hand cut across, seen along the arm: half sizes and middle
    q=np.c_[(P_-c_)@a,(P_-c_)@b];return (q.max(0)-q.min(0))/2,(q.max(0)+q.min(0))/2
hR=bp[(bn[:,3]==126)&skin&(bp[:,0]>0)].astype(float);tR=(hR-SH)@AX;hs,hm=wide(hR[(tR>.265)&(tR<.315)],WR,E1,E2);hL=bp[(bn[:,3]==-124)&skin].astype(float);CUPZ=.315;hs2,hm2=wide(hL[(hL[:,2]>CUPZ-.05)&(hL[:,2]<CUPZ)],np.array([0,0,0]),np.array([1.,0,0]),np.array([0,1.,0]));hs=np.array([.057,.060]);print('hands',hs.round(3),hm.round(3),hs2.round(3),hm2.round(3))
HOLE=.090*SZ
def line(P_): # along the sleeve 0..1 and across it
    d=P_-S0;t=d@DO/LO;return t,d@G1,d@G2
def hang(q):
    P_=body(q);t,a,b=line(P_);w=av*sm(((P_-SH)@AX-J0)/(J1-J0));c_=sm((t-.74)/.14);g1=1+(np.maximum((hs[0]+.004)/HOLE,1)-1)*c_;g2=1+(np.maximum((hs[1]+.004)/HOLE,1)-1)*c_
    A0=SH+(S0-SH);A1=SH+AX*.314;X=unit(A1-A0);Y=unit(np.cross(X,[0,0,1]));Z=np.cross(X,Y);Q=A0+(A1-A0)*t[:,None]+Y*(a*g1)[:,None]+Z*(b*g2)[:,None];return P_+(Q-P_)*w[:,None]
def bez(t,c):
    t=t[:,None];return (1-t)**3*c[0]+3*t*(1-t)**2*c[1]+3*t*t*(1-t)*c[2]+t**3*c[3]
def cup(q): # the same sleeve bent at the elbow to the hand that holds the cup (built on the right, mirrored later)
    P_=body(q);t,a,b=line(P_);w=av*sm(((P_-SH)@AX-J0)/(.13-J0));E_=np.array([-hm2[0],hm2[1],CUPZ+.012]);c=np.array([S0,S0+np.array([.12,-.13,-.03]),E_+np.array([.03,-.045,-.17]),E_]);g=np.linspace(-.3,1.1,281);C_=bez(np.clip(g,0,1),c)+np.where(g<0,g,0)[:,None]*3*(c[1]-c[0])+np.where(g>1,g-1,0)[:,None]*3*(c[3]-c[2]);tg=unit(np.gradient(C_,axis=0));Y=np.zeros_like(tg);i0=int(np.argmin(abs(g)));y=unit(np.cross(tg[i0],[0,0,1]))
    for i in range(len(g)):y=unit(y-tg[i]*(y@tg[i]));Y[i]=y
    Z=np.cross(tg,Y);s_=np.linalg.norm(np.diff(C_,axis=0),axis=1);s_=np.r_[0,np.cumsum(s_)];s_=(s_-s_[i0])/(np.interp(1,g,s_)-s_[i0]);at=lambda A:np.c_[[np.interp(t,s_,A[:,i]) for i in range(3)]].T
    k_=sm((t-.74)/.14);thin=1-.14*np.sin(np.clip(t,0,1)*np.pi);h_=hs2.max()*.94;g_=thin*(1-k_)+k_*np.maximum(h_/HOLE,1);Q=at(C_)+at(Y)*(a*g_)[:,None]+at(Z)*(b*g_)[:,None];return P_+(Q-P_)*w[:,None]
# rings round the top of the sleeve so it folds smoothly, and one clean cut where the other arm is swapped
for x0 in np.linspace(J0,.21,11):T,lb=slice_(T,lb,(body(T.reshape(-1,3)).reshape(-1,3,3)-SH)@AX-x0,None,(raglan(T.mean(1))>0)&(hoodline(T.mean(1))<0))
c=T.mean(1);arm=(lb==1)&(raglan(c)>0)&(hoodline(c)<0)&(((body(c)-SH)@AX)>J0);q_=np.ones(len(T),bool);q_[np.where(arm)[0][~largest(T[arm])]]=False;T,lb,arm=T[q_],lb[q_],arm[q_] # loose crumbs by the armpit go
q_=arm.copy();q_[np.where(~arm)[0][largest(T[~arm])]]=True;c=T.mean(1);q_|=cord(c)|(c[:,1]>.1)|(abs(c[:,2]-z0)>.36);print('loose',(~q_).sum());T,lb,arm=T[q_],lb[q_],arm[q_]
fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(fn,axis=1)>1e-10;T,lb,arm=T[l],lb[l],arm[l]
P=T.reshape(-1,3);_,ix,f=np.unique(np.c_[P.round(5),np.repeat(lb+4*arm,3)],axis=0,return_index=True,return_inverse=True);f=f.reshape(-1,3);g_=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2]);f,arm=f[g_],arm[g_];p=P[ix];k=np.repeat(lb,3)[ix]
A=np.zeros((len(p),3));fw=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);[np.add.at(A,f[:,a],fw) for a in range(3)];A=unit(A);j=KM.query(p,8)[1];a=HN[j];a=(a*((a*A[:,None]).sum(-1)>.1)[...,None]).sum(1);n=unit(np.where(np.linalg.norm(a,axis=1,keepdims=True)<1e-6,A,a))
j=KM.query(p,50)[1];cav=np.clip(((p-HV[j].mean(1))*n).sum(1)/.010,-1,1);H2=HV[::12];j=cKDTree(H2).query(p,70)[1];big=np.clip(((p-H2[j].mean(1))*n).sum(1)/.022,-1,1);C=PAL[k]*(1+.13*np.minimum(cav,0)+.02*np.maximum(cav,0)+np.where(k==1,.26,.12)*np.minimum(big-.25,0)*.8+np.where(k==1,.07,.0)*np.maximum(big,0))[:,None]
bo=np.zeros(len(p));av=np.zeros(len(p),bool);av[f[arm]]=True;pb=body(p);bo[av]=64+60*sm((((pb-SH)@AX)[av]-J0)/.05);bo[av&(line(pb)[0]>.6)]=124;bc=np.zeros(len(p));bc[av]=64+60*sm((((pb-SH)@AX)[av]-J0)/.21)
def shape(fn): # moved points and their turned normals
    e=2e-4;t1=unit(np.cross(n,np.where(abs(n[:,:1])<.8,[[1.,0,0]],[[0,1.,0]])));t2=np.cross(n,t1);return fn(p),unit(np.cross(fn(p+t1*e)-fn(p-t1*e),fn(p+t2*e)-fn(p-t2*e)))
OUT={};e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def put(nm,pp,nn_,bb,cc,fr,tint,g):
    cc[fr]=np.clip(cc[fr]/tint,0,1)
    a=np.clip((nn_@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1);cc=cc*(np.array([.80,.70,.80])+(1.03-np.array([.80,.70,.80]))*(a*a*(3-2*a))[:,None])
    OUT[nm]=dict(p=e(pp.astype('f4')),n=e(np.c_[(nn_*127).round(),bb].astype('i1')),c=e(np.c_[(cc*255).clip(0,255).round(),np.where(fr,0,255)].astype('u1')),i=e(g.astype('u2')));print(nm,len(pp),len(g),pp.min(0).round(3),pp.max(0).round(3))
def part(sh,q_,mir,bo=bo):
    j=np.unique(f[q_]);r=np.full(len(p),-1);r[j]=np.arange(len(j));g=r[f[q_]];s_=np.array([-1.,1,1]) if mir else 1;return sh[0][j]*s_,sh[1][j]*s_,(-bo[j] if mir else bo[j]),C[j].copy(),k[j]==0,g[:,::-1] if mir else g
def piece(nm,L):
    o=0;G=[]
    for a in L:G.append(a[5]+o);o+=len(a[0])
    put(nm,*[np.concatenate([a[i] for a in L]) for i in range(5)],PAL[0],np.concatenate(G))
R=shape(hang);piece('TopHood',[part(R,arm|~arm,False),part(R,~arm,True)]);piece('HoodDown',[part(R,arm,True)]);piece('HoodUp',[part(shape(cup),arm,True,np.where(bo>0,np.maximum(bc,64),0))])
def normal(p,fn):
    j=KM.query(p,6)[1];a=mn[j];a=a*((a*fn[:,None]).sum(-1)>.1)[...,None];a=a.sum(1);l=np.linalg.norm(a,axis=1);a[l<1e-6]=fn[l<1e-6];return a/np.maximum(np.linalg.norm(a,axis=1),1e-6)[:,None]
# --- the skirt, longer than in the model like before, with its pleats kept, on a plain waist that stays under the top
J,acc=glb(here+'/../../characters/purple-character.glb');pr=next(x for x in J['meshes'] if x['name']=='Skirt')['primitives'][0];V=acc(pr['attributes']['POSITION']).astype(float)*K;F=acc(pr['indices']).reshape(-1,3).astype(int);m=trimesh.Trimesh(V,F,process=False);m.merge_vertices(merge_tex=True,merge_norm=True)
mv=np.array(m.vertices);top=mv[:,1].max();mv[:,1]=top-(top-mv[:,1])*1.45;mv[:,[0,2]]=(mv[:,[0,2]]-[0,.15])*(1+.05*((top-mv[:,1:2])/.2))+[0,.15];m=trimesh.Trimesh(mv,m.faces,process=False)
v,g=fs.simplify(mv.astype('f4'),np.array(m.faces,'i4'),target_count=5000,agg=3);v=v.astype(float);mn=np.array(m.vertex_normals);KM=cKDTree(mv);n1=normal(v,np.array(trimesh.Trimesh(v,g,process=False).vertex_normals));j=KM.query(v,40)[1];cav=np.clip(((v-mv[j].mean(1))*n1).sum(1)/.005,-1,1);sh=1+.16*np.minimum(cav,0)+.03*np.maximum(cav,0)
sk=(D('c','u1',4)[:,3]==200)&(abs(bn[:,3].astype(int))<30)&(bu[:,0]<0);b1=np.where(v[:,1]>.6,0,bn[:,3].astype(float)[np.where(sk)[0][cKDTree(bp[sk]).query(v)[1]]])
w_=40;an=np.arange(w_)/w_*2*np.pi;R0=.9*np.array([np.ptp(v[:,0])/2,np.ptp(v[:,2])/2]);ys=((.60,1.),(.68,.90),(.76,.84),(.81,.80));wp=np.array([[np.sin(a)*R0[0]*s_,y_,.15+np.cos(a)*R0[1]*s_] for y_,s_ in ys for a in an]);wn=np.array([[np.sin(a),.1,np.cos(a)] for _ in ys for a in an]);wf=np.array([q_ for r in range(3) for x in range(w_) for q_ in([r*w_+x,r*w_+(x+1)%w_,(r+1)*w_+x],[r*w_+(x+1)%w_,(r+1)*w_+(x+1)%w_,(r+1)*w_+x])])
put('BotFrill',np.r_[v,wp],np.r_[n1,wn],np.r_[b1,np.zeros(len(wp))],PAL[1]*np.r_[sh,np.ones(len(wp))][:,None],np.ones(len(v)+len(wp),bool),PAL[1],np.r_[g,wf+len(v)])
t=open(sys.argv[1]).read();x=t.index('{',t.index('window.MODELS,'));W,y=M.raw_decode(t[x:]);W.update(OUT);
# the hanging arm gets an open hand too, for cheering: the body's own, mirrored
A=W['ArmDown'];an_=np.frombuffer(base64.b64decode(A['n']),'i1').reshape(-1,4)
if not (an_[:,3]==-127).any():
    q_=D('n','i1',4)[:,3]==127;r=np.full(len(q_),-1);g=lambda a,ty,w:np.frombuffer(base64.b64decode(A[a]),ty).reshape(-1,w);r[q_]=np.arange(q_.sum())+len(an_);F=D('i','u2',3);F=r[F[q_[F].all(1)]][:,::-1];P=D('p','f4',3)[q_]*np.array([-1,1,1],'f4');N=D('n','i1',4)[q_].copy();N[:,0]*=-1;N[:,3]=-127
    A.update(p=e(np.r_[g('p','f4',3),P].astype('f4')),n=e(np.r_[an_,N].astype('i1')),c=e(np.r_[g('c','u1',4),D('c','u1',4)[q_]]),u=e(np.r_[g('u','f4',2),D('u','f4',2)[q_]].astype('f4')),i=e(np.r_[g('i','u2',3),F].astype('u2')))
open(sys.argv[2],'w').write(t[:x]+json.dumps(W)+t[x+y:]);print((os.path.getsize(sys.argv[2])-len(t))//1024,'KB more')
