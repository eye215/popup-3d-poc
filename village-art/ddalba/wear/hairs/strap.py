# winter hat: shorter straps, the bow sits right under the chin like the bonnet's
import numpy as np,trimesh,sys
up,back=map(float,sys.argv[1:3])
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
d=dict(np.load('hatS_win0.npz'));p=d['p'].astype(float);q=p.copy()
w=(1-sm(.25,.33,abs(p[:,0])))*(1-sm(.95,1.16,p[:,1]))*sm(.12,.22,p[:,2])
q[:,1]+=up*w;q[:,2]-=back*w
A=lambda v:trimesh.Trimesh(v,d['f'],process=False)
# turn the normals only where the surface moved
u,i=np.unique(p.round(4),axis=0,return_inverse=True);i=i.ravel()
def nrm(v):
    t=A(v);fn=t.face_normals*t.area_faces[:,None];n=np.zeros((len(u),3))
    for k in range(3):np.add.at(n,i[d['f'][:,k]],fn)
    n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;return n[i]
n=d['n'].astype(float);s=np.abs(n).max();n=n/(np.linalg.norm(n,axis=1)[:,None]+1e-9);n=n+nrm(q)-nrm(p);n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
d['p']=q.astype(d['p'].dtype);d['n']=(n*(127 if s>2 else 1)).astype(d['n'].dtype)
np.savez('hatS_win.npz',**d);k=q[abs(q[:,0])<.04];k=k[k[:,1]<1.02];k=k[k[:,2]>.2];print('knot y',k[:,1].min().round(3),k[:,1].max().round(3))
