# the knit's sleeves come off its sides below the armpit, as in pajama_whole.py: the model was one skin from sleeve to side, and that skin stretched like a web when an arm went up.
# ChBody has the left sleeve; ArmDown is the same sleeve mirrored, for the right arm when it holds nothing, so both are cut along the same line.
# From the repository root, always from the uncut models: python village-art/ddalba/wear/knit_arm.py public/village/people.js public/village-ddalba/wear-12.js public/village/people-2.js public/village-ddalba/wear-13.js   (then wear/rig.py). Needs trimesh
import sys,json,re,base64,numpy as np,trimesh
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import dijkstra,maximum_flow,breadth_first_order,connected_components
from scipy.spatial import cKDTree
PIT,ACROSS=.90,5 # the armpit: above it sleeve and side stay one cloth; how many strips close each opening
A_,B_,A2,B2=sys.argv[1:5];ja,jb=(open(x,encoding='utf8').read() for x in(A_,B_))
def find(s,k):a=s.index('{',s.index('"%s"'%k));o,l=json.JSONDecoder().raw_decode(s[a:]);return o,a,a+l
TY=dict(p=('<f4',3),n=('i1',4),c=('u1',4),i=('<u2',3),u=('<f4',2))
def load(s,k):o=find(s,k)[0];return {a:np.frombuffer(base64.b64decode(o[a]),t).reshape(-1,w).astype(float if a!='i' else int) for a,(t,w) in TY.items()}
def save(s,k,m):
    o,a,b=find(s,k);assert len(m['p'])<65536;return s[:a]+json.dumps({**o,**{q:base64.b64encode(np.ascontiguousarray(m[q].astype(t)).tobytes()).decode() for q,(t,w) in TY.items()}})+s[b:]
weld=lambda p:np.unique((p*4000).round().astype(int),axis=0,return_inverse=True)[1].ravel()
knit=lambda m:((m['u'][:,0]>=.5)&(m['u'][:,0]<.75))[m['i']].all(1)
def sleeve(m):
    """which triangles of the knit are the left sleeve: the cheapest line around it, and a fold inwards costs least"""
    f=m['i'][knit(m)];w=weld(m['p']);q=np.zeros((w.max()+1,3));q[w]=m['p'];T=trimesh.Trimesh(q,w[f],process=False);A,E,ang=T.face_adjacency,T.face_adjacency_edges,T.face_adjacency_angles;c=q[w[f]].mean(1);x=c[:,0];mid=q[E].mean(1)
    fold=np.interp(mid[:,1],[.70,.74,.78,.94],[.235,.215,.195,.19]);cost=np.linalg.norm(q[E[:,0]]-q[E[:,1]],axis=1)*np.where(T.face_adjacency_convex,1,np.exp(-ang/.35))*(1+(np.maximum(np.abs(mid[:,0]-fold)-.015,0)/.018)**2)+1e-5
    b=np.abs(m['n'][f][:,:,3]).min(1);arm=np.where((x>.30)&(b>=100))[0];side=np.where((x<.13)|((b<=64)&(x<.17)))[0];N=len(f);C=(cost*1e6).astype(np.int32);big=np.full(len(arm)+len(side),2**29,np.int32)
    G=csr_matrix((np.r_[C,C,big],(np.r_[A[:,0],A[:,1],np.full(len(arm),N),side],np.r_[A[:,1],A[:,0],arm,np.full(len(side),N+1)])),(N+2,)*2);r=G-maximum_flow(G,N,N+1).flow;r.data=np.maximum(r.data,0);r.eliminate_zeros()
    on=np.zeros(N+2,bool);on[breadth_first_order(r,N,return_predecessors=False)]=1;return c[on[:N]],c[~on[:N]]
def chain(e):
    nx={};[(nx.setdefault(a,[]).append(b),nx.setdefault(b,[]).append(a)) for a,b in e];ends=[k for k,v in nx.items() if len(v)==1];assert len(ends)==2 and max(map(len,nx.values()))==2,('one open line expected',ends);L=[ends[0]];was=None
    while True:
        n=[x for x in nx[L[-1]] if x!=was]
        if not n:return L
        was=L[-1];L.append(n[0])
def close(P,push,want,pts,nrm,full=False):
    """cloth across the opening whose rim is P, from front to back, a little round; want: which way it faces in x. pts, nrm: the cloth around it, for a light that runs on"""
    low=int(P[:,1].argmin());d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.r_[d[:low+1]/d[low]*.5,.5+(d[low+1:]-d[low])/(d[-1]-d[low])*.5];at=lambda x:np.stack([np.interp(x,t,P[:,j]) for j in range(3)],-1)
    ts=np.unique(np.r_[t[t<=.5],1-t[t>=.5],.5]);ts=ts[np.r_[True,np.diff(ts)>1e-4]];v=np.linspace(0,1,ACROSS+1);g=at(ts)[:,None]*(1-v[None,:,None])+at(1-ts)[:,None]*v[None,:,None];R,C=g.shape[:2]
    for _ in range(150):g[1:-1,1:-1]=.25*(g[:-2,1:-1]+g[2:,1:-1]+g[1:-1,:-2]+g[1:-1,2:]) # stretched evenly over its rim, no ledges
    g[:,:,0]+=push*np.sin(np.pi*np.clip(ts/.5,0,1))[:,None]*np.sin(np.pi*v)[None];
    if full:g[1:-1,1:-1,0]=np.maximum(g[1:-1,1:-1,0],waist(g[1:-1,1:-1]))
    G=np.arange(R*C).reshape(R,C);a,b,c,e=(x.ravel() for x in(G[:-1,:-1],G[:-1,1:],G[1:,1:],G[1:,:-1]));tr=np.r_[np.c_[a,b,c],np.c_[a,c,e]];g=g.reshape(-1,3)
    tr=tr[np.linalg.norm(np.cross(g[tr[:,1]]-g[tr[:,0]],g[tr[:,2]]-g[tr[:,0]]),axis=1)>1e-8];nn=np.array(trimesh.Trimesh(g,tr,process=False).vertex_normals)
    if np.sign(nn[:,0].mean())!=want:tr,nn=tr[:,::-1],-nn
    share=[];T=cKDTree(pts)
    for a in np.r_[G[:,0],G[:,-1]]: # along the rim both cloths share one direction, and the middle eases into it
        h=T.query_ball_point(g[a],1.5e-3)
        if h:x=nrm[h].mean(0)+.8*nn[a];x/=max(np.linalg.norm(x),1e-6);nn[a]=x;share.append((h,x))
    nn=nn.reshape(R,C,3);H=nn.copy()
    for _ in range(12):
        y=nn.copy();y[1:-1,1:-1]=.25*(nn[:-2,1:-1]+nn[2:,1:-1]+nn[1:-1,:-2]+nn[1:-1,2:]);nn=y*.85+H*.15;nn[:,[0,-1]]=H[:,[0,-1]]
    return g,(nn/np.maximum(np.linalg.norm(nn,axis=2,keepdims=True),1e-6)).reshape(-1,3),tr,share
def border(t):e,c=np.unique(np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1),axis=0,return_counts=True);return e[c==1]
def over(q,e,L):
    """the rest of the rim whose lower part is L: from its front end over the shoulder to its back end"""
    T=cKDTree(q);a,b=(T.query_ball_point(x,1e-3) for x in(L[0],L[-1]));low=cKDTree(L[1:-1]).query(q)[0]<1e-3;e=e[~low[e].any(1)];d=np.linalg.norm(q[e[:,0]]-q[e[:,1]],axis=1)+1e-6
    G=csr_matrix((np.r_[d,d],(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(q),)*2);D,pr=dijkstra(G,indices=a,return_predecessors=True);i,j=min(((i,j) for i in range(len(a)) for j in b),key=lambda z:D[z]);assert np.isfinite(D[i,j]),'the rim is broken above the armpit';x=[j]
    while x[-1]!=a[i]:x.append(pr[i,x[-1]])
    return q[x[::-1]]
def zipped(A,B):
    """triangles between two lines that run the same way; B is numbered after A"""
    t=[np.r_[0,np.cumsum(np.linalg.norm(np.diff(x,axis=0),axis=1))] for x in(A,B)];t=[x/x[-1] for x in t];i=j=0;o=[];n=len(A)
    while i<len(A)-1 or j<len(B)-1:
        if j==len(B)-1 or(i<len(A)-1 and t[0][i+1]<=t[1][j+1]):o.append((i,i+1,n+j));i+=1
        else:o.append((i,n+j+1,n+j));j+=1
    return np.array(o)
def right_rim(m):
    """the rim that is left on the right of the body when the arm around the cup is folded away (the page does that to every point with n.w below -69.5), mirrored to the left"""
    p=m['p']*[-1,1,1];f=m['i'][knit(m)];w=weld(p);q=np.zeros((w.max()+1,3));q[w]=p;away=(m['n'][:,3]<-69.5)[f].any(1);T=trimesh.Trimesh(q,w[f],process=False);A,E=T.face_adjacency,T.face_adjacency_edges;e=E[away[A[:,0]]!=away[A[:,1]]];y=q[e][:,:,1];every=border(w[f[~away]])
    e=e[y.min(1)<PIT+.01];l=connected_components(csr_matrix((np.ones(len(e)),e.T),(len(q),)*2),directed=False)[1][e[:,0]];print('right rim',np.unique(l,return_counts=True)[1]);e=e[l==np.bincount(l).argmax()];L=q[chain(e)];L=L if L[0,2]>L[-1,2] else L[::-1];x=np.unique(f[~away]);return L,(p[x],m['n'][x,:3]*[-1,1,1]/127,over(q,every,L))
def cut(m,arm,side,s,P=None,S=None):
    """s: 1 left, -1 mirrored; P: the line under the arm and S: how the side is ironed, both found on the body. New points are only added at the end"""
    p=m['p']*[s,1,1];k=knit(m);f=m['i'];w=weld(p);c=p[f].mean(1);on=np.zeros(len(f),bool);on[k]=cKDTree(arm).query(c[k])[0]<cKDTree(side).query(c[k])[0]
    if P is None:
        q=np.zeros((w.max()+1,3));q[w]=p;T=trimesh.Trimesh(q,w[f[k]],process=False);A,E=T.face_adjacency,T.face_adjacency_edges;o=on[k];e=E[o[A[:,0]]!=o[A[:,1]]];P=q[chain(e[q[e][:,:,1].min(1)<PIT])]
        if P[0,2]<P[-1,2]:P=P[::-1] # from the front, under the arm, to the back
    # the line is evened out, and the points on it move along
    Q=P.copy()
    for _ in range(4):Q[1:-1]=.5*Q[1:-1]+.25*(Q[:-2]+Q[2:])
    Q=P+(Q-P)*np.clip((PIT-.01-P[:,1:2])/.06,0,1)
    d_,j_=cKDTree(P).query(p);hit=(d_<1e-3)&k_pts(m);p=p.copy();p[hit]=Q[j_[hit]];m={**m,'p':p*[s,1,1]};P0,P=P,Q
    M={a:[x for x in m[a]] for a in 'pncu'};out=f.copy()
    b=np.abs(m['n'][:,3]);low=p[:,1]<PIT;ease=np.clip((PIT-p[:,1])/.07,0,1);ease=ease*ease*(3-2*ease);full=66+58*ease
    # a point of the line is there twice now: once on the sleeve, once on the side; which bone each follows is written in n.w (64 chest .. 124 arm)
    rim=cKDTree(P[1:-1]).query(p)[0]<1e-3;arms=np.zeros(len(p),bool);arms[f[on]]=1;sides=np.zeros(len(p),bool);sides[f[k&~on]]=1;ren={}
    for i in np.where(arms&sides&rim)[0]:
        ren[i]=len(M['p']);[M[a].append(m[a][i].copy()) for a in 'pncu'];M['n'][-1][3]=s*max(b[i],full[i])
    for t in np.where(on)[0]:out[t]=[ren.get(i,i) for i in out[t]]
    for i in np.where(k_pts(m)&low&(p[:,0]>.10))[0]:
        if sides[i]:M['n'][i][3]=s*64
        elif arms[i]:M['n'][i][3]=s*max(b[i],full[i])
    # the side is ironed first, and its opening closed along where the line is then
    T1={**{a:np.array(M[a]) for a in 'pncu'},'i':out}
    if S is None:S=settle(T1,P)
    place(T1,s,S);M={a:list(T1[a]) for a in 'pncu'};d_,j_=cKDTree(S[0]).query(P);PS=np.where((d_<1e-3)[:,None],S[1][j_],P);PS[[0,-1]]=P[[0,-1]]
    tone=np.median(m['c'][k_pts(m)&(b>=100)&(b<=124)&(p[:,0]>.2)],0);new=[];side_line=PS
    if s<0: # the right half of the body is wider than the left one: its side is closed along its own rim, and the turned-over strip of the left side goes
        side_line,at_rim=RIGHT;pp=T1['p']*[s,1,1];w1=weld(pp);q=np.zeros((w1.max()+1,3));q[w1]=pp;up=over(q,border(w1[out[on]]),P);out=out[~(k&~on)]
        # over the shoulder the two rims are sewn together, and under the arm the two closings are
        N_=T1['n'][:,:3]*[s,1,1]/127;near=lambda x,pts,nr:nr[cKDTree(pts).query(x)[1]];sl=np.unique(out[k[~(k&~on)]]);v=np.linspace(0,1,ACROSS+1)[:,None]
        for A,B in((at_rim[2],up),(side_line[0]*(1-v)+side_line[-1]*v,P[0]*(1-v)+P[-1]*v)):
            g=np.r_[A,B];tr=zipped(A,B);nn=np.r_[near(A,*at_rim[:2]),near(B,pp[sl],N_[sl])];fn=np.cross(g[tr[:,1]]-g[tr[:,0]],g[tr[:,2]]-g[tr[:,0]]);ok=np.linalg.norm(fn,axis=1)>1e-9;tr,fn=tr[ok],fn[ok]
            if A is not at_rim[2]:nn=nn*.5+[0,-.5,0];nn/=np.linalg.norm(nn,axis=1,keepdims=True)
            if (fn*nn[tr].mean(1)).sum()<0:tr=tr[:,::-1]
            uv=np.c_[g[:,2]-.165,g[:,1],np.ones(len(g))]@PIC;own=np.abs(T1['n'][sl[cKDTree(pp[sl]).query(B)[1]],3]);base=len(M['p']);M['p']+=list(g*[s,1,1]);M['n']+=list(np.c_[(nn*[s,1,1]*127).round(),s*np.r_[np.full(len(A),64.),own]]);M['c']+=[tone]*len(g);M['u']+=list(uv);new.append(tr[:,::-1]+base)
            print('sewn',len(A),'to',len(B),'points, widest',np.linalg.norm(g[tr[:,0]]-g[tr[:,2]],axis=1).max().round(3))
    for part,L in((0,side_line),(1,P)):
        pp=T1['p']*[s,1,1];bb=np.abs(T1['n'][:,3]);ix=np.where(k_pts(T1)&((bb>64) if part else (bb==64)))[0];N_=T1['n'][:,:3]*[s,1,1]/127
        if s<0 and part==0:g,nn,tr,_=close(L,.03,1,*at_rim[:2])
        else:
            g,nn,tr,share=close(L,(.022,-.045)[part],(1,-1)[part],pp[ix],N_[ix],part==0)
            for h,x in share:
                for i in ix[h]:M['n'][i][:3]=(x*[s,1,1]*127).round()
        if part:t_=.9*np.clip((g[:,1:2]-.86)/.05,0,1);nn=nn*(1-t_)+np.c_[0*g[:,0],0*g[:,0]-.35,np.where(g[:,2]>.15,.94,-.94)]*t_;nn/=np.linalg.norm(nn,axis=1,keepdims=True) # deep under the arm it is lit like the front beside it; an arm turns about that direction, so raising it changes nothing
        e_=np.clip((PIT-g[:,1])/.07,0,1);bn=np.where(g[:,1]>L[[0,-1],1].min()-1e-4,64,66)+58*e_*e_*(3-2*e_) if part else np.full(len(g),64.);uv=np.c_[g[:,2]-.165,g[:,1],np.ones(len(g))]@PIC;base=len(M['p'])
        M['p']+=list(g*[s,1,1]);M['n']+=list(np.c_[(nn*[s,1,1]*127).round(),s*bn.round()]);M['c']+=[tone]*len(g);M['u']+=list(uv);new.append((tr if s>0 else tr[:,::-1])+base)
    n=len(P)
    print('line',n,'points','sleeve',int(on.sum()),'triangles, added',sum(map(len,new)));return {**{a:np.array(M[a]) for a in 'pncu'},'i':np.r_[out,*new]},P0,S
def k_pts(m):return (m['u'][:,0]>=.5)&(m['u'][:,0]<.75)
def picture(m):
    """where on the picture the plain knit of the back is: u,v from x,y, taken from its largest unbroken piece"""
    f=m['i'][knit(m)];c=m['p'][f].mean(1);nz=np.cross(m['p'][f[:,1]]-m['p'][f[:,0]],m['p'][f[:,2]]-m['p'][f[:,0]]);f=f[(c[:,2]<.08)&(np.abs(c[:,0])<.17)&(c[:,1]>.72)&(c[:,1]<.95)&(np.abs(nz[:,2])>.7*np.linalg.norm(nz,axis=1))]
    w=np.unique(np.c_[(m['p']*4000).round(),(m['u']*4000).round()].astype(int),axis=0,return_inverse=True)[1].ravel();e=np.r_[w[f][:,[0,1]],w[f][:,[1,2]]];l=connected_components(csr_matrix((np.ones(len(e)),e.T),(w.max()+1,)*2),directed=False)[1][w[f[:,0]]];a=np.unique(f[l==np.bincount(l).argmax()]);H=np.c_[m['p'][a][:,:2],np.ones(len(a))];X=np.linalg.lstsq(H,m['u'][a],rcond=None)[0];print('knit picture',len(a),'points, off by',np.abs(H@X-m['u'][a]).max(0).round(3),m['p'][a].min(0).round(2),m['p'][a].max(0).round(2));return X
def waist(q):
    """how far out the side has to stand at a height and depth: the round of the trunk, or a skirt's waistband would come through"""
    return np.interp(q[...,1],[.70,.76,.82,.90],[.236,.228,.208,.180])*np.sqrt(np.clip(1-((q[...,2]-.165)/.215)**2,0,1))
def settle(m,P):
    """the side used to be tucked into the sleeve in small folds. Now that it can be seen they are ironed out, only where the sleeve covered it. Gives old place -> new place and direction"""
    p=m['p'].copy();f=m['i'][knit(m)];f=f[(m['n'][f][:,:,3]==64).all(1)];w=weld(p);u,g=np.unique(w[f],return_inverse=True);g=g.reshape(-1,3);q=np.zeros((w.max()+1,3));q[w]=p;q=q[u];old=q.copy();T=trimesh.Trimesh(q,g,process=False);n0=np.array(T.vertex_normals);E=T.edges_unique
    k=np.clip((.080-cKDTree(P).query(q)[0])/.035,0,1)*np.clip((.86-q[:,1])/.05,0,1)*np.clip((q[:,0]-.13)/.03,0,1)*np.clip((q[:,1]-.712)/.035,0,1);A=csr_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(len(q),)*2);d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    for i in range(40):q=q+(A@q/d-q)*k[:,None]*.6
    q[:,0]+=np.maximum(waist(q)-q[:,0],0)*np.minimum(k*2,1)
    n1=np.array(trimesh.Trimesh(q,g,process=False).vertex_normals);print('ironed',int((k>0).sum()),'points, at most',np.linalg.norm(q-old,axis=1).max().round(3));h=k>0;return old[h],q[h],n1[h],np.minimum(k[h]*2,1)[:,None]
def place(m,s,S):
    old,new,n1,k=S;x=np.where(k_pts(m)&(m['n'][:,3]*s==64))[0];d,i=cKDTree(old).query(m['p'][x]*[s,1,1]);x,i=x[d<1e-3],i[d<1e-3];m['p'][x]=new[i]*[s,1,1];n=m['n'][x,:3]/127*(1-k[i])+n1[i]*[s,1,1]*k[i];m['n'][x,:3]=(n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)*127).round()
body,down=load(ja,'ChBody'),load(jb,'ArmDown');arm,side=sleeve(body);PIC=picture(body)
def calm(m):
    """one soft light over the side that can now be seen"""
    f=m['i'][knit(m)];f=f[(m['n'][f][:,:,3]==64).all(1)];w=weld(m['p']);N=w.max()+1;p=np.zeros((N,3));p[w]=m['p'];T=trimesh.Trimesh(p,w[f],process=False);n=np.array(T.vertex_normals);E=T.edges_unique;A=csr_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(N,N));d=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None]
    for _ in range(14):n=.4*n+.6*(A@n)/d;n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
    x=np.unique(f);q=m['p'][x];k=(np.clip((q[:,0]-.15)/.04,0,1)*np.clip((.90-q[:,1])/.04,0,1)*np.clip((q[:,1]-.70)/.03,0,1))[:,None];v=m['n'][x,:3]/127*(1-k)+n[w[x]]*k;m['n'][x,:3]=(v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-6)*127).round()
RIGHT=right_rim(body);body,LINE,S=cut(body,arm,side,1);down=cut(down,arm,side,-1,LINE,S)[0];calm(body)
open(A2,'w',encoding='utf8',newline='\n').write(save(ja,'ChBody',body));open(B2,'w',encoding='utf8',newline='\n').write(save(jb,'ArmDown',down))
