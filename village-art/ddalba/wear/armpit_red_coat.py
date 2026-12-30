"""Review-only red duffle coat audit and mesh candidate; never modifies shipped art."""
import json,struct,sys
from pathlib import Path
from collections import defaultdict
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
import armpit_stage2 as a
import armpit_stage2_refine as opt
D=Path('public/village-ddalba/red')
B=(D/'red-2.bin').read_bytes();n=struct.unpack_from('<I',B)[0];H=json.loads(B[4:4+n]);blob=B[4+n:]
KEYS=['Coat','CoatWide']
def read(k):
    h=H[k]
    def get(f,d,c):
        x,s=h[f];return np.frombuffer(blob[x:x+s],d).reshape(-1,c).copy()
    p=get('p','<u2',3)/65535*np.array(h['b'][3:])+h['b'][:3]
    out=dict(p=p.astype('f4'),i=get('i','<u2',3).astype('i4'),n=get('n','i1',4),u=get('u','<u2',2),w=get('w','u1',8))
    out['c']=get('c','u1',4) if 'c'in h else np.tile([255,255,255,150],(len(p),1)).astype('u1')
    return out
def weld(m):
    p,f=m['p'],m['i']
    # Exact quantized position clusters; texture seams stay separate attribute vertices.
    _,ix,iv=np.unique((p*100000).round().astype(int),axis=0,return_index=True,return_inverse=True);iv=iv.ravel()
    q=p[ix];ff=iv[f];valid=((ff[:,0]!=ff[:,1])&(ff[:,1]!=ff[:,2])&(ff[:,0]!=ff[:,2]))
    tri=ff[valid];E=np.sort(np.r_[tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]],axis=1)
    e,ec=np.unique(E,axis=0,return_counts=True)
    G=csr_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(len(q),len(q)))
    nc,lab=connected_components(G,directed=False);cnt=np.bincount(lab)
    return q,iv,ff,valid,e,ec,lab,cnt
def audit(k,m):
    p,f=m['p'],m['i'];shell=H[k]['plain']
    m={**m,'p':p[:shell],'i':f[(f<shell).all(1)]}
    q,iv,ff,valid,e,ec,lab,cnt=weld(m)
    t=ff[valid];_,counts=np.unique(np.sort(t,axis=1),axis=0,return_counts=True)
    print(k,'shell vertex',len(p[:shell]),'physical',len(q),'faces',len(t),'degenerate',int((~valid).sum()),'duplicate',int((counts-1).sum()),'boundary',int((ec==1).sum()),'nonmanifold',int((ec>2).sum()),'components',sorted(cnt,reverse=True)[:18],flush=True)
    for j in np.argsort(cnt)[-8:][::-1]:
        x=q[lab==j];edge=(ec==1)&(lab[e[:,0]]==j)
        if len(x)>2:print('  component',len(x),'boundary',int(edge.sum()),'bounds',x.min(0).round(3),x.max(0).round(3),flush=True)
    a.M[k]=(p[:shell],f[(f<shell).all(1)],m['w'][:shell])
    val=a.metric(k,m['w'][:shell]);print('  strain',val,flush=True)
    return val
def save(path,ms):
    np.savez(path,**{k+'_'+f:v for k,m in ms.items() for f,v in m.items()})
def load(path):
    z=np.load(path);return {k:{f:z[k+'_'+f] for f in ('p','i','n','u','w','c')} for k in KEYS}
if __name__=='__main__':
    ms={k:read(k) for k in KEYS}
    for k,m in ms.items():audit(k,m)
    save(sys.argv[1],ms)
