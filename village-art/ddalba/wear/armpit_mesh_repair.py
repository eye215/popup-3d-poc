"""Offline minimal armpit hole patch; does not edit checked-in asset blobs.
Usage: python .../armpit_mesh_repair.py weights.npz output.npz
"""
import sys
import numpy as np
from scipy.spatial import cKDTree
import armpit_stage2 as a

def mesh(k,w):
    p,f,_=a.M[k];m=a.models[k]
    return dict(p=p.copy(),i=f.astype(np.int32).copy(),n=a.arr(m['n'],'i1',4).copy(),c=a.arr(m['c'],'u1',4).copy(),w=w[k].copy())

def boundaries(ms):
    p=np.concatenate([m['p'] for m in ms]);f=[];offset=0
    for m in ms:f.append(m['i']+offset);offset+=len(m['p'])
    f=np.concatenate(f);_,ix,inv=np.unique((p*100000).round().astype(int),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();q=p[ix];ff=inv[f]
    fe=np.concatenate([ff[:,[0,1]],ff[:,[1,2]],ff[:,[2,0]]]);raw=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);e=np.sort(fe,axis=1)
    u,uu,c=np.unique(e,axis=0,return_index=True,return_counts=True);sel=uu[(c==1)&(u[:,0]!=u[:,1])]
    return q,fe[sel],raw[sel]

def loops(q,b):
    nxt={}
    for i,(x,y) in enumerate(b):nxt.setdefault(x,[]).append(i)
    active=set(range(len(b)));out=[]
    while active:
        j=min(active);path=[];seen={}
        while j in active:
            x,y=b[j];seen[x]=len(path);path.append(j);active.remove(j)
            if y in seen:out.append(path[seen[y]:]);break
            cs=[k for k in nxt.get(y,[]) if k in active]
            if not cs:break
            v=q[y]-q[x];v/=max(np.linalg.norm(v),1e-9)
            j=max(cs,key=lambda z:np.dot(v,(q[b[z,1]]-q[y])/max(np.linalg.norm(q[b[z,1]]-q[y]),1e-9)))
    return out

def triangulate(p):
    """Minimum squared-diagonal triangulation: zipper thin cracks without long fan spokes."""
    n=len(p);ds=((p[:,None]-p[None,:])**2).sum(2);cost=np.full((n,n),np.inf);cut=np.full((n,n),-1)
    for i in range(n-1):cost[i,i+1]=0
    for span in range(2,n):
        for i in range(n-span):
            j=i+span;k=np.arange(i+1,j)
            # penalize near-degenerate triangles only weakly; these are skinny seam polygons.
            z=cost[i,k]+cost[k,j]+ds[i,k]+ds[k,j]+ds[i,j]
            b=np.argmin(z);cut[i,j]=k[b];cost[i,j]=z[b]
    faces=[]
    def visit(i,j):
        if j<=i+1:return
        k=cut[i,j];faces.append([i,j,k]);visit(i,k);visit(k,j)
    visit(0,n-1)
    return np.array(faces,dtype=int)

def cap_data(ms,wanted,trial_seam=False):
    q,b,raw=boundaries(ms);out=[]
    p=np.concatenate([m['p'] for m in ms]);w=np.concatenate([m['w'] for m in ms])
    for path in loops(q,b):
        ids=raw[path,0];pt=p[ids];n=len(ids)
        if n<3 or not wanted(pt):continue
        # All loops were traversed on the exposed boundary; reverse winding in the patch.
        faces=ids[triangulate(pt)]
        tri=p[faces];length=np.linalg.norm(tri-np.roll(tri,-1,axis=1),axis=2)
        area=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)*.5
        # Zero-area T-junction cycles need subdivision rather than an invented surface.
        keep=area>1e-10
        faces=faces[keep];area=area[keep];length=length[keep]
        if not len(faces):continue
        if length.max()>.037 or area.sum()>.002:
            print('skip wide patch',n,pt.mean(0).round(4),'edge',float(length.max()),'area',float(area.sum()),flush=True);continue
        # Require actual pose stability; reject a patch with an oversized bridge.
        e=np.maximum(length,.012)
        ratio=0.
        for clip in a.clips:
            for B in a.P[clip]:
                pos=a.skin(p[np.unique(faces)],w[np.unique(faces)],B)
                # use the face-local array to avoid full model skinning.
                fi=np.searchsorted(np.unique(faces),faces);tri2=pos[fi]
                ratio=max(ratio,float((np.linalg.norm(tri2-np.roll(tri2,-1,axis=1),axis=2)/e).max()))
        print('cap candidate',n,'faces',len(faces),'center',pt.mean(0).round(4),'maxedge',round(float(length.max()),4),'ratio',round(ratio,2),flush=True)
        if ratio>3.0 and not (trial_seam and n>30):continue
        out.append(faces)
    return out

def add(ms,faces,target):
    """Store cross-piece bridge in the sleeve variant, preserving all copied attributes."""
    offsets=np.r_[0,np.cumsum([len(m['p']) for m in ms])]
    target_m=ms[target];oldcount=len(target_m['p'])
    mapping={};new={k:[] for k in ('p','n','c','w')};out=[]
    for face in faces:
        t=[]
        for idx in face:
            s=np.searchsorted(offsets[1:],idx,side='right');local=idx-offsets[s]
            if s==target:t.append(local);continue
            if idx not in mapping:
                mapping[idx]=oldcount+len(new['p'])
                for k in new:new[k].append(ms[s][k][local])
            t.append(mapping[idx])
        out.append(t)
    for k,v in new.items():
        if v:target_m[k]=np.concatenate([target_m[k],np.asarray(v,dtype=target_m[k].dtype)])
    if out:target_m['i']=np.concatenate([target_m['i'],np.array(out,dtype=np.int32)])

def repair(w,trial_seam=False):
    top=mesh('TopHood',w);down=mesh('HoodDown',w);up=mesh('HoodUp',w);pj=mesh('SetPj',w)
    assert len(down['p'])==len(up['p']) and np.array_equal(down['i'],up['i'])
    base=[top,down];original_top_count=len(top['p'])
    wanted=lambda pt: pt.mean(0)[0]>.1 and .70<pt.mean(0)[1]<.93 and np.ptp(pt,axis=0).max()<.14
    caps=cap_data(base,wanted,trial_seam=trial_seam)
    # Reflect the positive-side repair into the hanging arm's negative geometry.
    # Exact corresponding vertices are present in the mirrored original.
    origpos=np.concatenate([m['p'] for m in base]);mirror=origpos*np.array([-1,1,1],np.float32)
    tree=cKDTree(origpos);negative=[]
    for faces in caps:
        dist,ids=tree.query(mirror[faces].reshape(-1,3));ids=ids.reshape(-1,3)
        if dist.max()>2e-5:
            print('skip mirror mismatch',float(dist.max()),flush=True);continue
        negative.append(ids[:,::-1])
    # All positive faces use TopHood, no shared count change.
    for faces in caps:
        assert (faces<original_top_count).all()
        add(base,faces,0)
    # Group the mirrored repair. All-top faces only once; mixed faces live in swappable sleeve.
    for fs in negative:
        on_top=(fs<original_top_count).all(1)
        if on_top.any():add([top,down],fs[on_top],0)
        if (~on_top).any():
            # Both variants share sleeve indices. The duplicated top edge follows the same bones.
            # Execute before adding anything else to down/up; indices refer to original counts.
            add([top,down],fs[~on_top],1);add([top,up],fs[~on_top],1)
    # Small isolated pajama holes only, not the wide intentional neck, cuff or inner lining opening.
    caps2=cap_data([pj],lambda pt:.65<pt.mean(0)[1]<.90 and abs(pt.mean(0)[0])>.08 and np.ptp(pt,axis=0).max()<.027)
    for faces in caps2:add([pj],faces,0)
    return {'TopHood':top,'HoodDown':down,'HoodUp':up,'SetPj':pj}

if __name__=='__main__':
    w=dict(np.load(sys.argv[1]));out=repair(w,trial_seam='--trial-seam' in sys.argv[3:]);flat={}
    for k,m in out.items():
        p,f,_=a.M[k];print(k,'added vertices',len(m['p'])-len(p),'added triangles',len(m['i'])-len(f),flush=True)
        assert len(m['p'])==len(m['w'])==len(m['n'])==len(m['c']) and len(m['p'])<65536
        assert (m['w'][:,4:].sum(1)==255).all()
        for key,v in m.items():flat[k+'_'+key]=v
    np.savez(sys.argv[2],**flat)
