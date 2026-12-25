# braids: closes the hair under the two upper side bows and lifts the shadow they left on it, so nothing shows when the bows come off
# python3 braidfix.py old-hair3.js new-hair3.js
import sys,json,base64,numpy as np
from scipy.spatial import cKDTree
from collections import defaultdict
s=open(sys.argv[1]).read();a=s.index('{"ChHair3"');z=s.rindex('}')+1;m=json.loads(s[a:z])['ChHair3'];B=lambda k,t,w:np.frombuffer(base64.b64decode(m[k]),t).reshape(-1,w).copy()
p=B('p','f4',3).astype(float);n=B('n','i1',4);c=B('c','u1',4);i=B('i','u2',3).astype(int);u=B('u','f4',2);hair=c[:,3]<100;bow=~hair&(p[:,1]>1.2)
# --- shadow: hair near the bows takes the colour of the hair around it, by which way it faces
N=n[:,:3]/127.;d=cKDTree(p[bow]).query(p)[0];side=np.abs(p[:,0])>.2;near=hair&(d<.10)&side;src=hair&(d>=.10)&(d<.24)&(N[:,0]*np.sign(p[:,0])>.1)&side
lum=c[:,:3].mean(1);src&=lum>np.quantile(lum[src],.35);t=cKDTree(np.c_[p,N*.12][src]);w,j=t.query(np.c_[p,N*.12][near],24);w=1/(w+.03);good=(c[src][j,:3]*w[...,None]).sum(1)/w.sum(1)[:,None]
k=np.clip((.10-d[near])/.045,0,1)[:,None];k=k*k*(3-2*k);new=c[:,:3].astype(float);new[near]=np.maximum(new[near],new[near]*(1-k)+good*k)
c[:,:3]=new.clip(0,255).round()
# --- holes: open edges of the hair right under a bow
q=np.unique(p.round(4),axis=0,return_inverse=True)[1].ravel();T=q[i[hair[i].all(1)]];first=np.zeros(q.max()+1,int);h=np.where(hair)[0];first[q[h]]=h
E=np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]];S=set(map(tuple,E));adj=defaultdict(set)
for x,y in S:
    if (y,x) not in S and x!=y:adj[x].add(y);adj[y].add(x)
seen=set();ap,an,ac,ai=[],[],[],[];base=len(p)
for x in list(adj):
    g=[];st=[x]
    while st:
        y=st.pop()
        if y not in seen:seen.add(y);g.append(y);st+=adj[y]
    v=first[g] if g else [];P=p[v] if len(g) else None
    if len(g)<10 or abs(P[:,0]).min()<.28 or P[:,1].min()<1.4:continue
    ce=P.mean(0);nm=np.linalg.svd(P-ce)[2][2];nm*=np.sign(nm[0]*ce[0]);e1=np.cross(nm,[0,1,0]);e1/=np.linalg.norm(e1);e2=np.cross(nm,e1);an_=np.arctan2((P-ce)@e2,(P-ce)@e1);o=np.argsort(an_);P=P[o];v=v[o];K=len(P)
    vn=N[v].mean(0);vn/=np.linalg.norm(vn);R=np.linalg.norm(P-ce,axis=1).mean();col=c[v,:3].astype(float).mean(0)
    rings=[P]+[ce+(P-ce)*f+nm*R*.16*(1-f*f) for f in(.66,.33)]+[(ce+nm*R*.16)[None]]
    nn=[N[v]*.5+vn*.5]+[N[v]*.25+vn*.75,np.tile(vn,(K,1)),vn[None]];o0=base+sum(map(len,ap));A=np.concatenate(rings);Q=[]
    for r in(0,1):
        for a_ in range(K):b_=(a_+1)%K;Q+=[[r*K+a_,r*K+b_,(r+1)*K+a_],[r*K+b_,(r+1)*K+b_,(r+1)*K+a_]]
    Q+=[[2*K+a_,2*K+(a_+1)%K,3*K] for a_ in range(K)];Q=np.array(Q);fn=np.cross(A[Q[:,1]]-A[Q[:,0]],A[Q[:,2]]-A[Q[:,0]]);
    if (fn@nm).sum()<0:Q=Q[:,::-1]
    ap.append(A);an.append(np.concatenate(nn));ac.append(np.concatenate([c[v,:3]]+[np.tile(col,(len(x_),1)) for x_ in rings[1:]]));ai.append(Q+o0)
    # a slightly larger sheet just beneath catches the pin-sized gaps along the edge
    G=[[a_,(a_+1)%K,K] for a_ in range(K)];G=np.array(G);G=G if np.cross(P[1]-P[0],ce-P[0])@nm>0 else G[:,::-1];ap.append(np.r_[ce+(P-ce)*1.2-nm*.007,(ce+nm*.004)[None]]);an.append(np.tile(vn,(K+1,1)));ac.append(np.tile(col,(K+1,1)));ai.append(G+o0+len(A));print('closed',K,ce.round(2))
ap,an,ac=map(np.concatenate,(ap,an,ac));an/=np.linalg.norm(an,axis=1)[:,None]
p=np.r_[p,ap];n=np.r_[n,np.c_[(an*127).round(),np.zeros(len(an))].astype('i1')];c=np.r_[c,np.c_[ac.round(),np.full(len(ac),60)].astype('u1')];i=np.r_[i,np.concatenate(ai)];u=np.r_[u,np.full((len(ap),2),-1.)]
e=lambda a,t:base64.b64encode(np.ascontiguousarray(a.astype(t)).tobytes()).decode()
open(sys.argv[2],'w').write(s[:a]+json.dumps({'ChHair3':dict(p=e(p,'f4'),n=e(n,'i1'),c=e(c,'u1'),i=e(i,'u2'),u=e(u,'f4'))})+s[z:]);print(len(p),'points',near.sum(),'recoloured')
