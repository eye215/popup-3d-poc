"""Connect the long hoodie seam only if the new edges survive the motion audit."""
import sys,numpy as np
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
import armpit_stage2 as a
import armpit_stage2_refine as opt
from armpit_mesh_repair import repair,mesh
w=dict(np.load(sys.argv[1]))
small=repair(w);trial=repair(w,trial_seam=True)
keys=['TopHood','HoodDown','HoodUp']
# Smooth only the new seam near-neighbor links before running pose-aware refinement.
def prepare(ms):
    p=np.concatenate([ms[k]['p'] for k in keys]);w0=np.concatenate([ms[k]['w'] for k in keys]);f=[];start=0;seam=[]
    for k in keys:
        m=ms[k];f.append(m['i']+start)
        nold=len(a.M[k][1]);seam.extend(np.unique(m['i'][nold:])+start);start+=len(m['p'])
    f=np.concatenate(f);_,ix,inv=np.unique((p*4000).round().astype(int),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();q=p[ix];n=len(q)
    C=csr_matrix((np.ones(len(inv)),(inv,np.arange(len(inv)))),(n,len(inv)));y=C@a.dense(w0)/np.asarray(C.sum(1))
    ee=inv[f];ee=np.unique(np.sort(np.r_[ee[:,[0,1]],ee[:,[1,2]],ee[:,[2,0]]],1),axis=0);ee=ee[ee[:,0]!=ee[:,1]]
    # Add spatial links within the repaired seam where two edges meet in rest pose.
    s=np.unique(inv[np.array(seam)]);tree=cKDTree(q[s]);pairs=tree.query_pairs(.008,output_type='ndarray')
    ee=np.unique(np.sort(np.r_[ee,s[pairs]],axis=1),axis=0)
    edge_len=np.linalg.norm(q[ee[:,0]]-q[ee[:,1]],axis=1);g=1/np.maximum(edge_len,.002)
    G=csr_matrix((np.tile(g,2),(np.r_[ee[:,0],ee[:,1]],np.r_[ee[:,1],ee[:,0]])),(n,n));degree=np.maximum(np.asarray(G.sum(1)),1)
    free=np.zeros(n,bool);free[s]=True
    for _ in range(2):free|=(G@free.astype(float))>0
    free&=(abs(q[:,0])>.12)&(q[:,1]>.70)&(q[:,1]<.96)
    for _ in range(45):y=np.where(free[:,None],.4*y+.6*(G@y)/degree,y)
    packed=a.pack(y[inv]);i=0;out={}
    for k in keys:out[k]=packed[i:i+len(ms[k]['p'])];i+=len(out[k])
    return out
prev={k:a.metric(k,w[k]) for k in keys}
packed=prepare(trial)
orig={k:a.M[k] for k in keys}
for k in keys:
    m=trial[k];a.M[k]=(m['p'],m['i'],m['w'])
new=opt.refine(keys,packed,iterations=80,peak_bias=1.)
new=opt.refine(keys,new,iterations=65,peak_bias=2.5)
# Full clip metrics for all mesh faces; plus direct max of newly inserted seam triangles.
accept=True
for k in keys:
    m=trial[k];wnew=new[k];metric=a.metric(k,wnew)
    p=m['p'];f=m['i'][len(orig[k][1]):]
    e=np.maximum(np.linalg.norm(p[f]-p[np.roll(f,-1,1)],axis=2),.012)
    worst=max(float((np.linalg.norm((s:=a.skin(p,wnew,B))[f]-s[np.roll(f,-1,1)],axis=2)/e).max()) for c in a.clips for B in a.P[c]) if len(f) else 0
    print(k,'previous',prev[k],'new',metric,'cap worst',worst,flush=True)
    if worst>3.0 or sum(x[1] for x in metric)>max(35,sum(x[1] for x in prev[k])+15):accept=False
    m['w']=wnew
print('LONG SEAM ACCEPTED',accept,flush=True)
np.savez(sys.argv[2]+'.trial.npz',**{k+'_'+field:v for k,m in trial.items() for field,v in m.items()})
out=trial if accept else small
np.savez(sys.argv[2],**{k+'_'+field:v for k,m in out.items() for field,v in m.items()})
