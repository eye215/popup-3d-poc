# the pajama's sleeves get more points, so that they bend like cloth instead of tearing; the shape stays. Reads wear-10.js, writes wear-11.js. Run from the repository root, then wear/rig.py
import json,base64,numpy as np
V='public/village-ddalba/';s=open(V+'wear-10.js').read();LONG=.018
R=json.loads('{'+(lambda t:t[t.index('"RigArmL"'):t.index(');MODELS.BaseLegs')-1])(open(V+'rig-2.js').read())+'}') # the bare arms, for the lining
along=lambda q:np.c_[np.abs(q[:,0])-.18,q[:,1]-.925,q[:,2]-.155]@np.array([.617,-.779,.113])
T=dict(p=('<f4',3),n=('i1',4),c=('u1',4),u=('<f4',2))
b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
for k in('SetPj','PjUp','PjDown'):
    a=s.index('{',s.index('"%s"'%k));o,l=json.JSONDecoder().raw_decode(s[a:]);D={x:np.frombuffer(base64.b64decode(o[x]),t).reshape(-1,w).astype(float) for x,(t,w) in T.items() if o.get(x)};F=np.frombuffer(base64.b64decode(o['i']),'<u2').reshape(-1,3).astype(int);n0=len(D['p']),len(F)
    tag=np.abs(D['n'][:,3])>63
    while True:
        q=D['p'];near=lambda i:(np.abs(q[i,0])>.13)&(q[i,1]>.62)&(q[i,1]<1.08)&(np.abs(D['n'][i,3])<125);E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);L=np.linalg.norm(q[E[:,0]]-q[E[:,1]],axis=1)*(near(E[:,0])&near(E[:,1]));L=L.reshape(3,-1)
        key=E[:,0]*100000+E[:,1];U,inv=np.unique(key,return_inverse=True);inv=inv.reshape(3,-1);long=inv[L.argmax(0),np.arange(len(F))];ok=np.zeros(len(U),bool);ok[long[L.max(0)>LONG]]=True
        if not ok.any():break
        # each triangle splits at one edge a round: its longest marked one; an edge splits only if all its triangles agree
        want=np.where(ok[inv],L,-1);pick=inv[want.argmax(0),np.arange(len(F))];has=want.max(0)>0;cnt=np.bincount(inv.ravel(),minlength=len(U));got=np.bincount(pick[has],minlength=len(U));go=ok&(got==cnt)
        ids=np.where(go)[0];assert len(ids),'stuck'
        A,B=U[ids]//100000,U[ids]%100000;new=np.full(len(U),-1);new[ids]=np.arange(len(ids))+len(q)
        for x in D:D[x]=np.r_[D[x],(D[x][A]+D[x][B])/2]
        N=D['n'][-len(ids):,:3];D['n'][-len(ids):,:3]=N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-6)*127
        out=[]
        for e in range(3):
            m=has&(inv[e]==pick)&(new[inv[e]]>=0);f=F[m];v=new[inv[e][m]];i,j,h=e,(e+1)%3,(e+2)%3;out+=[np.stack([f[:,i],v,f[:,h]],1),np.stack([v,f[:,j],f[:,h]],1)]
        F=np.concatenate([F[~(has&(new[pick]>=0))]]+out)
    # below the shoulder a point is either sleeve or body. Where the two are grown together under the armpit the seam opens
    q,w=D['p'],D['n'][:,3];al=along(q);far=al>.10;box=(np.abs(q[:,0])>.13)&(q[:,1]>.62)&(q[:,1]<1.08);on=np.where(far,np.abs(w)>80,np.abs(w)>63.5);sg=np.where(q[:,0]>0,1,-1)
    w=np.where(box,np.where(on,sg*np.where(far,124,np.abs(w)),0),w);D['n'][:,3]=w;F=F[~((on[F].any(1)&~on[F].all(1))&far[F].all(1)&box[F].all(1))]
    # a lining in the cloth's own colour, the arm itself a little thicker, closes what the open seam would show
    side='L' if k=='SetPj' else 'R';g=lambda x,t,n:np.frombuffer(base64.b64decode(R['RigArm'+side][x]),t).reshape(-1,n).astype(float);p,n,f=g('p','<f4',3),g('n','i1',4),g('i','<u2',3).astype(int);b=along(p);m=(b>-.03)&(b<.235)&(np.abs(p[:,0])>.13);f=f[m[f].all(1)];u=np.unique(f);re=np.full(len(p),-1);re[u]=np.arange(len(u))
    c=[255,255,255,0] # plain cloth
    F=np.r_[F,re[f]+len(D['p'])];D['p']=np.r_[D['p'],p[u]+n[u,:3]/127*.016];D['n']=np.r_[D['n'],np.c_[n[u,:3],np.full(len(u),124 if side=='L' else -124)]];D['c']=np.r_[D['c'],np.tile(c,(len(u),1))]
    keep=np.unique(F);re=np.full(len(D['p']),-1);re[keep]=np.arange(len(keep));F=re[F];D={x:v[keep] for x,v in D.items()}
    assert len(D['p'])<65536
    for x in D:o[x]=b64(D[x].astype(T[x][0]) if x in('p','u') else D[x].round().astype(T[x][0]))
    o['i']=b64(F.astype('<u2'));s=s[:a]+json.dumps(o)+s[a+l:];print(k,n0,'->',len(D['p']),len(F))
open(V+'wear-11.js','w').write(s)
