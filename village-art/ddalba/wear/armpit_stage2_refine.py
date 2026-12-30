"""Pose-aware localized refinement of the stage-two preview, no map writes.

Usage (repo root): python village-art/ddalba/wear/armpit_stage2_refine.py in.npz out.npz
"""
import sys
import numpy as np
from scipy.sparse import csr_matrix
import armpit_stage2 as a

GROUPS=[['SetPj'],['Shearling'],['Jeogori'],['Jeog'],['Jeor'],['TopHood','HoodDown','HoodUp'],['BaseTop','BaseSlv','BaseTuck','BaseRUp']]
def project(w,allowed):
    # Euclidean projection on the nonnegative unit simplex, with <=4 bone influences.
    w=np.where(allowed,w,-100.)
    idx=np.argpartition(w,-4,axis=1)[:,-4:]
    v=np.take_along_axis(w,idx,axis=1)
    u=np.sort(v,axis=1)[:,::-1]
    c=(np.cumsum(u,axis=1)-1)/np.arange(1,5)
    rho=np.maximum((u>c).sum(1)-1,0)
    v=np.maximum(v-c[np.arange(len(v)),rho,None],0)
    out=np.zeros_like(w)
    np.put_along_axis(out,idx,v,axis=1)
    return out

def refine(keys,previous,iterations=65,peak_bias=0.,weld_tags=None):
    # Use original coordinates to weld UV splits / detachable sleeve seams.
    points=np.concatenate([a.M[k][0] for k in keys])
    actual=np.concatenate([a.arr(a.override[k],'<f4',3) if k in a.override else a.M[k][0] for k in keys])
    weights=np.concatenate([previous[k] for k in keys])
    coords=(points*4000).round().astype(np.int32)
    if weld_tags is not None:coords=np.c_[coords,np.asarray(weld_tags,dtype=np.int32)]
    _,ix=np.unique(coords,axis=0,return_inverse=True)
    ix=ix.ravel();n=ix.max()+1
    C=csr_matrix((np.ones(len(ix),np.float32),(ix,np.arange(len(ix)))),(n,len(ix)))
    count=np.asarray(C.sum(1))
    q=np.asarray(C@actual/count,dtype=np.float32)
    allW=np.asarray(C@a.dense(weights)/count,dtype=np.float32)
    active=np.flatnonzero(allW.max(0)>.001)
    W0=allW[:,active].copy()
    W0/=W0.sum(1,keepdims=True)
    f=[];offset=0
    for k in keys:
        fk=a.M[k][1].astype(int)+offset
        fk=fk[actual[fk].mean(1)[:,1]>.55]
        f.append(ix[fk]);offset+=len(a.M[k][0])
    f=np.concatenate(f)
    edge=np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),axis=1),axis=0)
    edge=edge[edge[:,0]!=edge[:,1]]
    l,r=edge.T; m=len(edge)
    D=csr_matrix((np.tile(np.array([1.,-1.],np.float32),m),(np.repeat(np.arange(m),2),edge.ravel())),(m,n))
    DT=D.T.tocsr()
    G=csr_matrix((np.ones(2*m,np.float32),(np.r_[l,r],np.r_[r,l])),(n,n))
    rest=np.linalg.norm(D@q,axis=1);den=np.maximum(rest,.012)
    # Select the two highest-strain frames per original animation.
    poses=[]
    for clip in a.clips:
        ranked=[]
        for B in a.P[clip]:
            T=B[active].astype(np.float32)
            V=np.einsum('bcd,nd->nbc',T[:,:3,:3],q)+T[None,:,:3,3]
            s=np.linalg.norm(D@np.einsum('nb,nbc->nc',W0,V),axis=1)/den
            ranked.append((np.sum(np.maximum(s-1.3,0)**2),B))
        chosen=sorted(ranked,key=lambda x:x[0],reverse=True)[:2]
        poses.extend(b for _,b in chosen)
    T=np.array(poses,dtype=np.float32)[:,active]
    V=np.einsum('tbcd,nd->tnbc',T[:,:,:3,:3],q)+T[:,None,:,:3,3]
    # Express transforms relative to a reference bone per vertex (same result with sum=1).
    ref=np.argmax(W0,axis=1)
    V-=V[:,np.arange(n),ref,:][:,:,None,:]
    base=np.einsum('nb,tnbc->tnc',W0,V)
    # Absolute reference positions are added back for edge calculations.
    Tr=T[:,ref];absref=np.einsum('tncd,nd->tnc',Tr[:,:,:3,:3],q)+Tr[:,:,:3,3]
    baseabs=base+absref
    base_delta=(D@baseabs.transpose(1,0,2).reshape(n,-1)).reshape(m,len(T),3)
    max_ratio=np.max(np.linalg.norm(base_delta,axis=2)/den[:,None],axis=1)
    hot=np.zeros(n,np.float32)
    np.maximum.at(hot,l,max_ratio);np.maximum.at(hot,r,max_ratio)
    # Only optimize edges observed to stretch, and two rings around them.
    free=hot>1.55
    for _ in range(2):free|=(G@free.astype(np.float32))>0
    free&=(q[:,1]>.54)&(q[:,1]<1.12)
    # Preserve cuffs/torso and prevent unrelated influences.
    allowed=(W0>.0001)|((G@(W0>.015).astype(np.float32))>0)
    # Ensure anchor weights remain in support.
    W=project(W0,allowed);W[~free]=W0[~free]
    mv=np.zeros_like(W);v2=np.zeros_like(W);deg=np.maximum(np.asarray(G.sum(1)),1)
    # Each edge has a deformation-driven penalty with a moderate lower limit.
    # Use 12 mm floor only for extreme micro-edges; no aggressive compression of regular edges.
    screen=(free[l]|free[r]).astype(np.float32)
    coef=(screen*(1+peak_bias*np.clip(max_ratio-1.8,0,4)))[:,None,None]/den[:,None,None]**2
    for t in range(1,iterations+1):
        pos=np.einsum('nb,tnbc->tnc',W,V)+absref
        delta=(D@pos.transpose(1,0,2).reshape(n,-1)).reshape(m,len(T),3)
        length=np.linalg.norm(delta,axis=2)
        over=np.maximum(length-1.30*den[:,None],0)
        under=np.minimum(length-.60*rest[:,None],0)
        g=coef*(over+.30*under)[:,:,None]*delta/np.maximum(length[:,:,None],1e-7)
        gradpos=(DT@g.reshape(m,-1)).reshape(n,len(T),3).transpose(1,0,2)
        # Keep posed vertices near their first-pass locations, especially the cuff and torso.
        gradpos+=(pos-baseabs)*180
        grad=np.einsum('tnbc,tnc->nb',V,gradpos)/len(T)/deg
        grad+=.08*(W-W0)
        grad=np.where(allowed,grad,0)
        # Remove the common component across allowed bones (simplex tangent).
        grad-=np.where(allowed,grad.sum(1,keepdims=True)/np.maximum(allowed.sum(1,keepdims=True),1),0)
        mv=.9*mv+.1*grad;v2=.99*v2+.01*grad**2
        step=.015*(1-.65*t/iterations)
        W=project(W-step*(mv/(1-.9**t))/(np.sqrt(v2/(1-.99**t))+1e-7),allowed)
        W[~free]=W0[~free]
        if t in [1,iterations//2,iterations]:
            print('  refine',keys[0],t,'loss',float(np.mean(over**2/den[:,None]**2)), 'free',int(free.sum()),flush=True)
    full=np.zeros_like(allW);full[:,active]=W
    packed=a.pack(full[ix]);out={};offset=0
    for k in keys:out[k]=packed[offset:offset+len(a.M[k][0])];offset+=len(out[k])
    return out

def score(m):
    return sum(x[1] for x in m),max(x[0] for x in m)
def run(previous,path,residual=False):
    out=dict(previous)
    for keys in GROUPS:
        if residual and keys[0] not in ('SetPj','Jeogori','Jeog','TopHood'):continue
        old={k:a.metric(k,previous[k]) for k in keys}
        cand=refine(keys,previous,iterations=45 if residual else 65,peak_bias=1.8 if residual else 0.)
        new={k:a.metric(k,cand[k]) for k in keys}
        oldscore=sum(score(x)[0] for x in old.values());newscore=sum(score(x)[0] for x in new.values())
        # Keep seam-sharing groups atomic. Don't accept if a clip has substantially worse peaks.
        accept=newscore<oldscore and all(max(z[0] for z in new[k])<=max(z[0] for z in old[k])*1.12 for k in keys)
        print('GROUP',keys,'accepted',accept,'count',oldscore,'->',newscore,flush=True)
        for k in keys:
            print(k,old[k],'->',new[k],flush=True)
            if accept:out[k]=cand[k]
        np.savez(path,**out)
if __name__=='__main__':run(dict(np.load(sys.argv[1])),sys.argv[2],residual='--residual' in sys.argv[3:])
