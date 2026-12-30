"""Local seam development. Preserve attributes, cup-held knit arm and cuffs.
Uses matched pose evaluation; never changes the rig/animation or unrelated models."""
import sys
import numpy as np
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
import armpit_stage2 as a
from armpit_mesh_polish import load,save
from armpit_all_top_audit import setmetric
from armpit_stage2_refine import score
def normalize(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-8)
def polish(ms,kind,limit):
    # Weld matching physical cloth points, but not the pre-cut knit sleeve/side.
    p=np.vstack([m['p'] for m in ms]);w=np.vstack([m['w'] for m in ms]);n=np.vstack([m['n'] for m in ms]);c=np.vstack([m['c'] for m in ms]);offs=np.r_[0,np.cumsum([len(m['p']) for m in ms])]
    f=np.vstack([m['i']+offs[j] for j,m in enumerate(ms)])
    keys=np.round(p*1e5).astype('i4')
    if kind=='knit':
        b=n[:,3].astype(int);tag=np.where(p[:,1]<.900,np.sign(b)*(1+(abs(b)>64)),0)
        keys=np.c_[keys,tag]
    _,ii,iv=np.unique(keys,axis=0,return_index=True,return_inverse=True);iv=iv.ravel()
    q=p[ii].astype(float);ff=iv[f];_,unique=np.unique(np.sort(ff,axis=1),axis=0,return_index=True);tri=ff[unique];tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
    ed,ivE,ct=np.unique(np.sort(np.r_[tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]],axis=1),axis=0,return_counts=True,return_inverse=True);ivE=ivE.ravel()
    C=csr_matrix((np.ones(len(iv)),(iv,np.arange(len(iv)))),(len(q),len(p)));count=np.asarray(C.sum(1));W=C@a.dense(w)/count
    x,y,z=q.T;region=(np.abs(x)>.15)&(np.abs(x)<.31)&(y>.705)&(y<.953)&(z>.025)&(z<.30)
    if kind=='knit':
        # the cup arm is fixed, the common body/right sleeve rim must stay exact
        region&=(n[ii,3]>=64) if np.mean(x)>-.12 else (n[ii,3]<-64)
        region&=~((n[ii,3]==-64)|(n[ii,3]<-69)&(x>0))
    if kind=='pj':region&=((C@(c[:,3]>0).astype(float))==0)
    # seam, cuffs, hem, trim and open edges remain anchored.
    region[np.unique(ed[ct==1])]=False
    ew=1/np.maximum(np.linalg.norm(q[ed[:,0]]-q[ed[:,1]],axis=1),.005)
    G=csr_matrix((np.tile(ew,2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(len(q),len(q)));deg=np.maximum(np.asarray(G.sum(1)),1.)
    faces=np.tile(np.arange(len(tri)),3);order=np.argsort(ivE,kind='stable');start=np.r_[0,np.cumsum(ct)[:-1]];j=start[ct==2];L,R=faces[order[j]],faces[order[j+1]];e=ed[ct==2]
    def fn(P):return normalize(np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]))
    def angles(P):v=fn(P);return np.arccos(np.clip((v[L]*v[R]).sum(1),-1,1))
    poses=[a.pose(k,t) for k in a.clips for t in (.25,.5,.75)]
    M=np.array([np.einsum('nb,bij->nij',W,B) for B in poses],dtype=np.float32)
    A=M[:,:,:3,:3];Tr=M[:,:,:3,3]
    def deform(Q):return np.einsum('tnij,nj->tni',A,Q)+Tr
    ra=angles(q);pa=np.max([angles(P) for P in deform(q)],axis=0);hot=np.zeros(len(q))
    excess=np.maximum(pa-1.15,0)*np.clip((pa-ra+.28)/.7,.2,1.);np.maximum.at(hot,e[:,0],excess);np.maximum.at(hot,e[:,1],excess)
    focus=np.clip(hot/.8,0,1)
    for _ in range(3):focus=np.maximum(focus,.75*(G@focus)/deg[:,0])
    focus*=region;Q=q.copy();ATA=np.einsum('tnji,tnjk->nik',A,A)+np.eye(3)[None]*3.0
    for _ in range(18):
        tgt=[]
        for P in deform(Q):
            normals=np.zeros_like(Q);cr=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]])
            for k in range(3):np.add.at(normals,tri[:,k],cr)
            normals=normalize(normals);lap=G@P/deg-P;tgt.append(.7*(lap*normals).sum(1,keepdims=True)*normals+.3*lap)
        rhs=np.einsum('tnji,tnj->ni',A,np.asarray(tgt))-3*(Q-q);d=np.linalg.solve(ATA,rhs[...,None])[...,0];Q+=.55*focus[:,None]*d
        d=Q-q;Q=q+d*np.minimum(1,limit*focus[:,None]/np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-9))
    inside=region[e].all(1)
    quality=lambda X:float(np.mean([np.maximum(angles(P)[inside]-1.15,0).sum() for P in deform(X)]))
    N=np.zeros_like(Q);cr=np.cross(Q[tri[:,1]]-Q[tri[:,0]],Q[tri[:,2]]-Q[tri[:,0]])
    for k in range(3):np.add.at(N,tri[:,k],cr)
    N=normalize(N)[iv];N[(N*n[:,:3]).sum(1)<0]*=-1
    movement=np.linalg.norm(Q-q,axis=1)[iv];newn=n.copy();on=movement>.0003
    # blend, not replace, material/source normal.
    newn[on,:3]=np.round(normalize(.35*n[on,:3]/127+.65*N[on])*127).astype('i1')
    out=[]
    for j,m in enumerate(ms):
        s=slice(offs[j],offs[j+1]);u={**m,'p':Q[iv[s]].astype('f4'),'n':newn[s]};out.append(u)
    print(kind,'geometry',int(on.sum()),'max',round(float(movement.max()),4),'crease',round(quality(q),2),'->',round(quality(Q),2),flush=True)
    return out,quality(Q)<quality(q)
def accept(keys,old,new):
    a0=[score(setmetric(k,m)) for k,m in zip(keys,old)];a1=[score(setmetric(k,m)) for k,m in zip(keys,new)]
    print(keys,a0,'->',a1,flush=True)
    return all(v[0]<=u[0]+max(8,u[0]*.15) and v[1]<=u[1]*1.12 for u,v in zip(a0,a1))
if __name__=='__main__':
    b=load(sys.argv[1]);s=dict(np.load(sys.argv[2]))
    groups=[('hood',['TopHood','HoodDown'],.016),('pj',['SetPj'],.014)]
    for typ,keys,lim in groups:
        old=[b[k] for k in keys];new,better=polish(old,typ,lim)
        if typ=='hood':
            # Propagate identical position delta to alternative cup sleeve; preserve its geometry.
            oldup=b['HoodUp'];up={**oldup,'p':oldup['p']+new[1]['p']-old[1]['p']}
            if better and accept(keys+['HoodUp'],old+[oldup],new+[up]):
                for k,m in zip(keys+['HoodUp'],new+[up]):b[k]=m
        elif better and accept(keys,old,new):b[keys[0]]=new[0]
    save(sys.argv[3],b)
    for k in ['ChBody','ArmDown']:
        m={q[len(k)+1:]:s[q] for q in s if q.startswith(k+'_')}
        # Only left cloth on ChBody and its mirrored sleeve on ArmDown. No visible cup binding edits.
        new,better=polish([m],'knit',.012)
        if better and accept([k],[m],new):
            for f in ['p','n']:s[k+'_'+f]=new[0][f]
    np.savez(sys.argv[4],**s)
