# braids: replaces the plugs braidfix.py left under the two upper side bows with one smooth piece that carries on the shape and colour of the hair around it
# python3 braidskin.py old-hair3.js new-hair3.js
import sys,json,base64,numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
s=open(sys.argv[1]).read();a=s.index('{"ChHair3"');z=s.rindex('}')+1;m=json.loads(s[a:z])['ChHair3'];B=lambda k,t,w:np.frombuffer(base64.b64decode(m[k]),t).reshape(-1,w).copy()
p=B('p','f4',3).astype(float);n=B('n','i1',4);c=B('c','u1',4);i=B('i','u2',3).astype(int);u=B('u','f4',2);hair=c[:,3]<100
N0=len(p);plug=np.zeros(N0,bool);plug[int(sys.argv[3]) if len(sys.argv)>3 else N0-399:]=True;keep=~plug[i].any(1);out=[p],[n],[c],[u];new=[];base=N0
for sd in(1,-1):
    q=p[plug&(p[:,0]*sd>0)];ce=(q.min(0)+q.max(0))/2;nm=np.linalg.svd(q-q.mean(0))[2][2];nm*=np.sign(nm[0]*sd);e1=np.cross(nm,[0,1,0]);e1/=np.linalg.norm(e1);e2=np.cross(e1,nm)
    L=lambda x:np.c_[(x-ce)@e1,(x-ce)@e2,(x-ce)@nm];w=L(p);r=np.hypot(w[:,0],w[:,1]);r0=np.hypot(*L(q)[:,:2].T).max()+.012
    d=hair&~plug&(p[:,0]*sd>.1)&(r>r0-.006)&(r<r0+.10)&(n[:,:3]/127.@nm>.25);D=np.where(d)[0];near=cKDTree(w[D][:,:2]).query_ball_point(w[D][:,:2],.02);D=D[[w[D[k],2]>w[D[v],2].max()-.02 for k,v in enumerate(near)]] # only the outermost layer
    D=D[np.unique(w[D].round(4),axis=0,return_index=True)[1]]
    inside=hair[i].all(1)&(r[i]<r0).all(1)&(p[i][:,:,0]*sd>.1).all(1)&(w[i][:,:,2]>-.09).all(1);keep&=~inside
    R,K=18,64;t=np.arange(K)/K*2*np.pi;rr=(r0+.034)*np.arange(1,R+1)/R;xy=np.r_[[[0,0]],np.concatenate([np.c_[x*np.cos(t),x*np.sin(t)] for x in rr])]
    H=RBFInterpolator(w[D][:,:2],w[D][:,2],kernel='thin_plate_spline',smoothing=1e-5,neighbors=None);C=RBFInterpolator(w[D][:,:2],c[D][:,:3].astype(float),kernel='thin_plate_spline',smoothing=3e-4)
    h=H(xy);col=C(xy).clip(c[D][:,:3].min(0),c[D][:,:3].max(0));E=1e-3;g=np.c_[(H(xy+[E,0])-H(xy-[E,0]))/2/E,(H(xy+[0,E])-H(xy-[0,E]))/2/E]
    # the crease between two locks used to end under the bow: let it fade out instead of stopping at the edge, in colour and in depth
    F=np.where(hair&~plug&(p[:,0]*sd>.1)&(r>r0-.02)&(r<r0+.07)&(w[:,2]>H(w[:,:2].clip(-.3,.3))-.05))[0];k=np.clip(1-(r[F]-r0)/.07,0,1)[:,None];k=k*k*(3-2*k);out[2][0]=out[2][0].copy();now=out[2][0][F,:3].astype(float);out[2][0][F,:3]=np.maximum(now,now*(1-k)+C(w[F][:,:2]).clip(c[D][:,:3].min(0),c[D][:,:3].max(0))*k).round()
    lift=(H(w[F][:,:2])-w[F][:,2]).clip(0,.03);out[0][0]=out[0][0].copy();out[0][0][F]+=(lift*k[:,0]*.9)[:,None]*nm
    h=h-.0045*np.clip((np.hypot(*xy.T)-r0)/.034,0,1) # tucked just under the hair around it
    P=ce+xy[:,:1]*e1+xy[:,1:]*e2+h[:,None]*nm;v=nm-g[:,:1]*e1-g[:,1:]*e2;v/=np.linalg.norm(v,axis=1)[:,None]
    Q=[[0,1+k,1+(k+1)%K] for k in range(K)]
    for y in range(R-1):
        for k in range(K):b=(k+1)%K;A=1+y*K;Q+=[[A+k,A+K+k,A+K+b],[A+k,A+K+b,A+b]]
    Q=np.array(Q);Q=Q if np.cross(P[Q[0,1]]-P[0],P[Q[0,2]]-P[0])@nm>0 else Q[:,::-1]
    out[0].append(P);out[1].append(np.c_[(v*127).round(),np.zeros(len(P))].astype('i1'));out[2].append(np.c_[col.round(),np.full(len(P),60)].astype('u1'));out[3].append(np.full((len(P),2),-1.));new.append(Q+base);base+=len(P)
    print('side',sd,'radius',round(r0,3),'from',len(D),'points, removed',inside.sum(),'height',h.min().round(3),h.max().round(3))
p,n,c,u=(np.concatenate(x) for x in out);i=np.r_[i[keep],np.concatenate(new)];used=np.unique(i);M=np.zeros(len(p),int);M[used]=np.arange(len(used));p,n,c,u=p[used],n[used],c[used],u[used];i=M[i]
e=lambda x,t:base64.b64encode(np.ascontiguousarray(x.astype(t)).tobytes()).decode()
open(sys.argv[2],'w').write(s[:a]+json.dumps({'ChHair3':dict(p=e(p,'f4'),n=e(n,'i1'),c=e(c,'u1'),i=e(i,'u2'),u=e(u,'f4'))})+s[z:]);print(len(p),'points')
