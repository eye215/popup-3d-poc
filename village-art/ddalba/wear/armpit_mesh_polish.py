"""Further localized seam and side-fold polish. Writes only a candidate NPZ.
Run at repository root: python .../armpit_mesh_polish.py mesh-final.npz polished.npz
"""
import sys
from collections import defaultdict
import numpy as np
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
import armpit_stage2 as a
import armpit_stage2_refine as opt
from armpit_mesh_repair import boundaries

KEYS=['TopHood','HoodDown','HoodUp','SetPj']
FIELDS=['p','i','n','c','w']
def load(path):
    z=np.load(path);return {k:{f:z[k+'_'+f].copy() for f in FIELDS} for k in KEYS}
def save(path,ms):
    np.savez(path,**{k+'_'+f:m[f] for k,m in ms.items() for f in FIELDS})

def split_t_junctions(ms):
    # Both swappable sleeves yield the same 12 exact T junctions, all in the common body.
    def detect(sleeve):
        top=ms['TopHood'];n=len(top['p']);p=np.r_[top['p'],ms[sleeve]['p']];f=np.r_[top['i'],ms[sleeve]['i']+n]
        _,ix,iv=np.unique((p*100000).round().astype(int),axis=0,return_index=True,return_inverse=True);iv=iv.ravel();q=p[ix];ff=iv[f]
        e=np.r_[ff[:,[0,1]],ff[:,[1,2]],ff[:,[2,0]]];raw=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]
        u,ii,c=np.unique(np.sort(e,axis=1),axis=0,return_index=True,return_counts=True);idx=ii[(c==1)&(u[:,0]!=u[:,1])];b=e[idx];bv=np.unique(b);tree=cKDTree(q[bv]);out=[]
        for j,(x,y) in enumerate(b):
            s=q[x];v=q[y]-s;L=np.linalg.norm(v)
            cand=bv[tree.query_ball_point(s+v/2,L*.5+.00002)]
            t=(q[cand]-s)@v/(L*L);dist=np.linalg.norm(q[cand]-s-t[:,None]*v,axis=1)
            for m in np.flatnonzero((t>.015)&(t<.985)&(dist<.00002)):
                face=int(idx[j]%len(f));u,v=raw[idx[j]];w=ix[cand[m]]
                if face<len(top['i']) and max(u,v,w)<n:out.append((face,int(u),int(v),int(w)))
        return sorted(out)
    both=[detect(k) for k in ('HoodDown','HoodUp')]
    common=sorted(set(both[0])&set(both[1]));print('exact common T junctions',len(common),flush=True)
    top=ms['TopHood'];p=top['p'];faces=top['i'].tolist();add=defaultdict(list);groups=defaultdict(list);N=len(p);newfaces=[]
    for fi,u,v,w in common:groups[fi].append((u,v,w))
    for fi,items in groups.items():
        cur=[faces[fi]]
        for u,v,w in items:
            for k,t in enumerate(cur):
                if u not in t or v not in t:continue
                j=t.index(u)
                if t[(j+1)%3]!=v:u,v=v,u;j=t.index(u)
                o=t[(j+2)%3];assert t[(j+1)%3]==v
                L=p[v]-p[u];s=float(np.clip(np.dot(p[w]-p[u],L)/np.dot(L,L),0,1))
                # A duplicate is needed because separate cloth colours have separate vertex attributes.
                # Copy the intersecting point's exact position and rig weights; interpolate this face's colour and normal.
                index=N+len(add['p']);add['p'].append(p[w]);add['w'].append(top['w'][w])
                for f in ('n','c'):
                    vv=np.rint((1-s)*top[f][u].astype(float)+s*top[f][v].astype(float)).astype(top[f].dtype)
                    if f=='c':vv[3]=top[f][u if s<.5 else v,3]
                    add[f].append(vv)
                cur[k]=[u,index,o];cur.append([index,v,o]);break
        faces[fi]=cur[0];newfaces.extend(cur[1:])
    for f,items in add.items():
        if items:top[f]=np.r_[top[f],np.asarray(items,dtype=top[f].dtype)]
    top['i']=np.asarray(faces+newfaces,np.int32)
    print('T split vertices/faces',len(add['p']),len(newfaces),flush=True)
    return len(common)

def actual_metric(k,m):
    prev=a.M[k];a.M[k]=(m['p'],m['i'],m['w'])
    try:return a.metric(k,m['w'])
    finally:a.M[k]=prev

def local_pajama_polish(m,limit=.006,iterations=14,return_mask=False):
    """Bounded bilateral posed-space feature smoothing on unprinted armpit fabric.
    All duplicated material/UV vertices share the same displacement."""
    p,f,w=m['p'],m['i'],m['w']
    _,ix,inv=np.unique((p*100000).round().astype(int),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();q=p[ix].astype(np.float64);n=len(q);ff=inv[f]
    # Use one orientation per coincident physical triangle; duplicated opposing faces
    # are excluded from the normal diagnostic but remain in the original mesh.
    _,ids=np.unique(np.sort(ff,axis=1),axis=0,return_index=True)
    tr=ff[ids];tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])]
    edges=np.sort(np.r_[tr[:,[0,1]],tr[:,[1,2]],tr[:,[2,0]]],axis=1)
    E,ei,ec=np.unique(edges,axis=0,return_inverse=True,return_counts=True);ei=ei.ravel()
    fi=np.tile(np.arange(len(tr)),3);order=np.argsort(ei,kind='stable');starts=np.r_[0,np.cumsum(ec)[:-1]];links=starts[ec==2]
    faceL=fi[order[links]];faceR=fi[order[links+1]];edgem=E[ec==2]
    C=csr_matrix((np.ones(len(inv)),(inv,np.arange(len(inv)))),(n,len(inv)));ct=np.asarray(C.sum(1))
    W=C@a.dense(w)/ct;W/=W.sum(1,keepdims=True)
    # Any printed/trim vertex anchors its shared point; this preserves buttons and contrasting borders.
    printed=(C@(m['c'][:,3]>0).astype(float))>0
    x,y,z=q.T
    region=(np.abs(x)>.13)&(np.abs(x)<.33)&(y>.695)&(y<.935)&(z>.035)&(z<.28)&(~printed)
    # Also protect sleeve opening, neck opening and hem; do not smooth their vertices into body.
    border=np.unique(E[ec==1]);region[border]=False
    def norm(v):
        return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
    def facesn(P):
        return norm(np.cross(P[tr[:,1]]-P[tr[:,0]],P[tr[:,2]]-P[tr[:,0]]))
    restN=facesn(q);restangle=np.arccos(np.clip((restN[faceL]*restN[faceR]).sum(1),-1,1))
    # Find sharp creases exacerbated by pose; compare every sampled frame without generating new motion.
    poses=[B for c in a.clips for B in a.P[c][::4]]
    mats=np.array([np.einsum('nb,bij->nij',W,B) for B in poses])
    def deform(P):return np.einsum('tncd,nd->tnc',mats[:,:,:3,:3],P)+mats[:,:,:3,3]
    pos=deform(q);hot=np.zeros(n);angmax=np.zeros(len(edgem))
    for P in pos:
        pn=facesn(P);angle=np.arccos(np.clip((pn[faceL]*pn[faceR]).sum(1),-1,1));angmax=np.maximum(angmax,angle)
    # Do not smooth normal creases unless they are abnormally sharp or become sharper during animation.
    excess=np.maximum(angmax-1.05,0)*np.clip((angmax-restangle+.20)/.65,.30,1.)
    np.maximum.at(hot,edgem[:,0],excess);np.maximum.at(hot,edgem[:,1],excess)
    length=np.linalg.norm(q[E[:,0]]-q[E[:,1]],axis=1)
    ge=1/np.maximum(length,.003)
    G=csr_matrix((np.tile(ge,2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n));degree=np.maximum(np.asarray(G.sum(1)),1)
    focus=np.clip(hot/.9,0,1)
    for _ in range(2):focus=np.maximum(focus,.70*(G@focus)/degree[:,0])
    focus=np.where(region,focus,0)
    free=(focus>.12)&region
    # Use inverse skinning of the pose-space Laplacian; bounded offset avoids broad
    # shape changes. Normal-only relaxation acts on sharp scraps, not tangential texture landmarks.
    ref=q.copy();P=q.copy();A=mats[:,:,:3,:3];ATA=np.einsum('tnji,tnjk->nik',A,A)+np.eye(3)[None]*4.
    for it in range(iterations):
        pp=deform(P);target=[]
        for pp0 in pp:
            nrm0=np.zeros_like(P)
            fn=np.cross(pp0[tr[:,1]]-pp0[tr[:,0]],pp0[tr[:,2]]-pp0[tr[:,0]])
            for j in range(3):np.add.at(nrm0,tr[:,j],fn)
            nv=norm(nrm0);lap=G@pp0/degree-pp0
            proj=(lap*nv).sum(1,keepdims=True)*nv
            target.append(.82*proj+.18*lap)
        rhs=np.einsum('tnji,tnj->ni',A,np.array(target))-4.*(P-ref)
        delta=np.linalg.solve(ATA,rhs[...,None])[...,0]
        P+=.40*focus[:,None]*delta
        diff=P-ref;maxoff=limit*focus[:,None]
        P=ref+diff*np.minimum(1,maxoff/np.maximum(np.linalg.norm(diff,axis=1,keepdims=True),1e-10))
        P[~free]=ref[~free]
    movement=np.linalg.norm(P-ref,axis=1)
    def rough(P):
        res=[]
        edge_mask=region[edgem].all(1)
        for pp0 in deform(P):
            nv=facesn(pp0);ang=np.arccos(np.clip((nv[faceL]*nv[faceR]).sum(1),-1,1))
            res.append(np.maximum(ang[edge_mask]-1.20,0).sum())
        return float(np.mean(res))
    print('pajama bound',limit,'moved physical vertices',int((movement>1e-6).sum()),'max move',float(movement.max()),'sharpness score',round(rough(ref),3),'->',round(rough(P),3),flush=True)
    out={**m,'p':P[inv].astype(np.float32)}
    # Recompute normals only at moved vertices, area-weighted on the cleaned physical surface.
    nn=np.zeros_like(P);fn=np.cross(P[tr[:,1]]-P[tr[:,0]],P[tr[:,2]]-P[tr[:,0]])
    for j in range(3):np.add.at(nn,tr[:,j],fn)
    nn=norm(nn)[inv];old=m['n'].copy();valid=(movement[inv]>1e-6)&(np.linalg.norm(nn,axis=1)>.1)
    # Preserve old winding convention for lighting.
    flip=(nn*old[:,:3]).sum(1)<0;nn[flip]*=-1
    old[valid,:3]=np.clip(np.rint(nn[valid]*127),-127,127).astype('i1')
    out['n']=old
    return out,rough(ref),rough(P)

def run(src,dst):
    ms=load(src);prior={k:actual_metric(k,m) for k,m in ms.items()}
    old={k:{f:v.copy() for f,v in m.items()} for k,m in ms.items()}
    split_t_junctions(ms)
    print('hood boundaries',len(boundaries([old['TopHood'],old['HoodDown']])[1]),'->',len(boundaries([ms['TopHood'],ms['HoodDown']])[1]),flush=True)
    # A residual weighted pass on the connected hood, keeping the shared mesh atomic.
    hood=['TopHood','HoodDown','HoodUp'];orig={k:a.M[k] for k in hood}
    for k in hood:
        m=ms[k];a.M[k]=(m['p'],m['i'],m['w'])
    cand=opt.refine(hood,{k:ms[k]['w'] for k in hood},iterations=55,peak_bias=2.)
    after={k:a.metric(k,cand[k]) for k in hood}
    for k in hood:a.M[k]=orig[k]
    splitmetrics={k:actual_metric(k,ms[k]) for k in hood}
    def severe(d):return sum(x[1] for m in d.values() for x in m)
    use=severe(after)<severe(splitmetrics) and all(max(x[0] for x in after[k])<=max(x[0] for x in splitmetrics[k])*1.08 for k in hood)
    print('hood refine accepted',use,'severe',severe(splitmetrics),'->',severe(after),flush=True)
    if use:
        for k in hood:ms[k]['w']=cand[k]
    for k in hood:print(k,prior[k],'->',actual_metric(k,ms[k]),flush=True)
    # Save an interim checkpoint; the pajama candidate is accepted only if both roughness and strain stay controlled.
    save(dst,ms)
    m=ms['SetPj'];best=m;best_score=float('inf')
    for limit in [.004,.008,.012]:
        test,oldrough,newrough=local_pajama_polish(m,limit)
        mm=actual_metric('SetPj',test);print('pajama',limit,prior['SetPj'],'->',mm,flush=True)
        # Restrict new large strains and preserve amount of deformation.
        acceptable=max(x[0] for x in mm)<=max(x[0] for x in prior['SetPj'])*1.10 and sum(x[1] for x in mm)<=sum(x[1] for x in prior['SetPj'])+8
        if acceptable and newrough<oldrough and newrough<best_score:best=test;best_score=newrough
    ms['SetPj']=best
    print('pajama selected',best is not m,actual_metric('SetPj',best),flush=True)
    for k,m in ms.items():
        assert len(m['p'])==len(m['w'])==len(m['n'])==len(m['c']) and len(m['p'])<=65535
        assert np.all(m['w'][:,4:].sum(1)==255)
        assert m['i'].min()>=0 and m['i'].max()<len(m['p'])
    save(dst,ms)
if __name__=='__main__':run(sys.argv[1],sys.argv[2])
