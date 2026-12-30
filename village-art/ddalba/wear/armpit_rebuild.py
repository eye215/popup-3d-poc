"""Offline structural cleanup: conservative gap closure, quality edge flips, bounded
posed-surface relaxation. Keeps the original textures, collars/cuffs, rig and body.
Run from repository root; output review NPZs only."""
import sys
import numpy as np
from scipy.sparse import csr_matrix
from PIL import Image
import armpit_stage2 as a
from armpit_mesh_polish import load as load_b,save as save_b
from armpit_mesh_repair import boundaries,loops,triangulate
from armpit_red_coat import load as load_red,save as save_red,H,D,KEYS
def norm(x):return x/np.maximum(np.linalg.norm(x,axis=-1,keepdims=True),1e-10)
def split(m,k):
    if k not in KEYS:return m
    n=H[k]['plain'];return {**m,'p':m['p'][:n],'i':m['i'][(m['i']<n).all(1)],'w':m['w'][:n],'n':m['n'][:n],'c':m['c'][:n],'u':m['u'][:n]}
def metric(k,m):
    t=split(m,k);a.M[k]=(t['p'],t['i'],t['w']);return a.metric(k,t['w'])
def score(metrics):return sum(t[1] for t in metrics),max(t[0] for t in metrics)
def copy(m):return {f:v.copy() for f,v in m.items()}
def quality(p,f):
    t=p[f];e=t-np.roll(t,-1,axis=1);area=np.linalg.norm(np.cross(e[:,0],e[:,1]),axis=1)
    return 2*np.sqrt(3)*area/np.maximum((e*e).sum((1,2)),1e-12)
def welded(m):
    _,ix,iv=np.unique((m['p']*100000).round().astype(int),axis=0,return_inverse=True,return_index=True);return m['p'][ix],iv.ravel()
def cap_plan(ms,kind):
    q,b,raw=boundaries(ms);p=np.concatenate([m['p'] for m in ms]);w=np.concatenate([m['w'] for m in ms]);out=[]
    for lp in loops(q,b):
        ids=raw[lp,0];pt=p[ids];n=len(ids);c=pt.mean(0);span=np.ptp(pt,axis=0)
        if n<3 or n>10 or abs(c[0])<.08 or not .68<c[1]<1.015:continue
        if kind=='hood' and (n>6 or span.max()>.015 or (ids>=len(ms[0]['p'])).any()):continue
        if kind=='pj' and (span.max()>.05 or abs(c[0])<.15 or not .70<c[1]<.83):continue
        if kind=='red':
            if span.max()>.027:continue
            uv=ms[0]['u'][ids]/65535
            if np.ptp(uv,axis=0).max()>.17:continue
        fs=ids[triangulate(pt)];t=p[fs];area=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1)
        if (area<1e-9).any() or area.sum()>.0012:continue
        edge=np.maximum(np.linalg.norm(t-np.roll(t,-1,axis=1),axis=2),.012);uu=np.unique(fs);ff=np.searchsorted(uu,fs)
        peak=max(float((np.linalg.norm((v:=a.skin(p[uu],w[uu],B))[ff]-v[np.roll(ff,-1,axis=1)],axis=2)/edge).max()) for C in a.clips for B in a.P[C])
        if peak>2.5:continue
        if kind=='red':
            # Existing UV charts only; reject caps that sample unrelated coloured regions.
            tex=np.asarray(Image.open(D/'coat.webp').convert('RGB'));uv=ms[0]['u'][fs]/65535
            samples=np.concatenate([uv,uv.mean(1,keepdims=True)],axis=1)
            c=tex[np.clip((samples[:,:,1]*tex.shape[0]).astype(int),0,tex.shape[0]-1),np.clip((samples[:,:,0]*tex.shape[1]).astype(int),0,tex.shape[1]-1)]
            if (np.ptp(c.astype(float),axis=1).max(1)>85).any():continue
        out.extend(fs.tolist());print(' cap',kind,n,'center',pt.mean(0).round(3),'faces',len(fs),'peak',round(peak,2),flush=True)
    return np.array(out,dtype='i4').reshape(-1,3)
def edge_flip_plan(m,other=None,k=''):
    # Only same-index pairs (not across UV or attribute seams). The new diagonal
    # must improve rest triangle shape in both variants, preserve face orientation
    # and reasonable deformation at their sampled poses.
    p=m['p'];f=m['i'];q,iv=welded(m);n=len(f)
    raw=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];u,inv,counts=np.unique(np.sort(raw,axis=1),axis=0,return_inverse=True,return_counts=True);inv=inv.ravel()
    order=np.argsort(inv,kind='stable');start=np.r_[0,np.cumsum(counts)[:-1]];ii=start[counts==2];e1=order[ii];e2=order[ii+1]
    x,y=raw[e1].T;yy,xx=raw[e2].T
    F=e1%n;G=e2%n
    w=f[F,(e1//n+2)%3];z=f[G,(e2//n+2)%3]
    keep=(x==xx)&(y==yy)&(iv[w]!=iv[z])&(F!=G)
    x,y,w,z,F,G=[v[keep] for v in (x,y,w,z,F,G)]
    old1=f[F];old2=f[G];new1=np.c_[w,x,z];new2=np.c_[z,y,w]
    # Respect sculpted creases and material boundaries, as well as central decoration.
    pts=p[np.c_[x,y,w,z]];center=pts.mean(1)
    tags=m['c'][np.c_[x,y,w,z],3]
    # Across texture seams a different interpolation would paint the wrong area.
    ok=(np.ptp(tags,axis=1)==0)
    if k=='SetPj':ok&=(tags[:,0]==0)
    colors=m['c'][np.c_[x,y,w,z],:3].astype(float)
    if k not in KEYS:ok&=np.ptp(colors,axis=1).max(1)<110
    if k in KEYS:ok&=(abs(center[:,0])>.075)&(center[:,1]>.64)&(center[:,1]<1.045)
    if k=='SetPj':ok&=(center[:,1]>.60)&(center[:,1]<1.04)
    if k.startswith('Hood') or k=='TopHood':ok&=(center[:,1]>.60)&(center[:,1]<1.03)
    def face_n(p,f):return norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]))
    def conditions(m):
        p=m['p'];n1,n2=face_n(p,old1),face_n(p,old2);ref=norm(n1+n2)
        old=np.minimum(quality(p,old1),quality(p,old2));new=np.minimum(quality(p,new1),quality(p,new2))
        cond=(old<.52)&(new>np.maximum(old*1.20,old+.06))&((n1*n2).sum(1)>.72)&((face_n(p,new1)*ref).sum(1)>.88)&((face_n(p,new2)*ref).sum(1)>.88)
        if 'u'in m:
            uv=m['u'].astype(float)/65535
            uv=np.c_[uv,np.zeros(len(uv))]
            o1,o2=face_n(uv,old1),face_n(uv,old2)
            cond&=((o1*o2).sum(1)>.9)&((face_n(uv,new1)*o1).sum(1)>.9)&((face_n(uv,new2)*o2).sum(1)>.9)
        # reject flips worsening posed local shape or creating long strained diagonals.
        for clip in ('Cheer','Wave','Run'):
            P=a.skin(p,m['w'],a.pose(clip,.5))
            qq0=np.minimum(quality(P,old1),quality(P,old2));qq1=np.minimum(quality(P,new1),quality(P,new2))
            cond&=(qq1>=np.minimum(.35,qq0*.85))
            oldStretch=np.maximum(np.linalg.norm(P[x]-P[y],axis=1)/np.maximum(np.linalg.norm(p[x]-p[y],axis=1),.012),2)
            newStretch=np.linalg.norm(P[w]-P[z],axis=1)/np.maximum(np.linalg.norm(p[w]-p[z],axis=1),.012)
            cond&=newStretch<=oldStretch*1.05
        return cond,new-old
    ok1,gain=conditions(m);ok&=ok1
    if other is not None:
        ok2,gain2=conditions(other);ok&=ok2;gain=np.minimum(gain,gain2)
    # New diagonal cannot already exist elsewhere in the physical topology.
    Fw=iv[f];edges=set(map(tuple,np.sort(np.r_[Fw[:,[0,1]],Fw[:,[1,2]],Fw[:,[2,0]]],axis=1)))
    used=set();new_edges=set();out=[]
    for i in np.argsort(-gain):
        if not ok[i] or F[i] in used or G[i] in used:continue
        ed=tuple(sorted((iv[w[i]],iv[z[i]])))
        if ed in edges or ed in new_edges:continue
        out.append((int(F[i]),new1[i],int(G[i]),new2[i]));used.update([F[i],G[i]]);new_edges.add(ed)
    return out
def apply_flips(m,plan):
    f=m['i'].copy()
    for a,ta,b,tb in plan:f[a]=ta;f[b]=tb
    m['i']=f
def relax(ms,kind,limit=.010):
    # Joint relaxation of the welded surface; duplicate attribute vertices share
    # one offset. Keep openings and adjacent texture/pattern landmarks anchored.
    p=np.concatenate([m['p'] for m in ms]);w=np.concatenate([m['w'] for m in ms]);cs=np.concatenate([m['c'] for m in ms]);offset=np.r_[0,np.cumsum([len(m['p']) for m in ms])]
    f=np.concatenate([m['i']+offset[i] for i,m in enumerate(ms)]);q,iv=welded({'p':p});q=q.astype(float);n=len(q);ff=iv[f]
    _,ids=np.unique(np.sort(ff,axis=1),axis=0,return_index=True);tri=ff[ids];tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
    edges=np.sort(np.r_[tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]],axis=1)
    E,ei,ec=np.unique(edges,axis=0,return_inverse=True,return_counts=True);ei=ei.ravel()
    fi=np.tile(np.arange(len(tri)),3);order=np.argsort(ei,kind='stable');start=np.r_[0,np.cumsum(ec)[:-1]];j=start[ec==2];L=fi[order[j]];R=fi[order[j+1]];ed=E[ec==2]
    C=csr_matrix((np.ones(len(iv)),(iv,np.arange(len(iv)))),(n,len(iv)));count=np.asarray(C.sum(1));W=C@a.dense(w)/count;W/=W.sum(1,keepdims=True)
    x,y,z=q.T;region=(abs(x)>.105)&(y>.67)&(y<1.025)&(abs(x)<.36)
    if kind=='pj':region&=((C@(cs[:,3]>0).astype(float))==0)
    if kind=='red':region&=~((z>.28)&(abs(x)<.18))
    # Avoid disturbing the ribbing/edge of openings or conflicting colours at a UV seam.
    region[np.unique(E[ec==1])]=False
    color=C@cs[:,:3]/count;cd=np.linalg.norm(cs[:,:3]-color[iv],axis=1);region&=(C@(cd>45).astype(float))==0
    def fn(P):return norm(np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]]))
    def angle(P):
        v=fn(P);return np.arccos(np.clip((v[L]*v[R]).sum(1),-1,1))
    # All major clips, at the frames used for matched preview.
    poses=[a.pose(k,t) for k in a.clips for t in (.25,.5,.75)]
    A=np.array([np.einsum('nb,bij->nij',W,B) for B in poses],dtype=np.float32)
    def deform(P):return np.einsum('tncd,nd->tnc',A[:,:,:3,:3],P)+A[:,:,:3,3]
    ra=angle(q);pa=np.max([angle(P) for P in deform(q)],axis=0)
    hot=np.zeros(n);bad=np.maximum(pa-1.,0)*np.clip((pa-ra+.2)/.65,.15,1)
    np.maximum.at(hot,ed[:,0],bad);np.maximum.at(hot,ed[:,1],bad)
    length=np.linalg.norm(q[E[:,0]]-q[E[:,1]],axis=1);ew=1/np.maximum(length,.004)
    G=csr_matrix((np.tile(ew,2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n));degree=np.maximum(np.asarray(G.sum(1)),1.)
    focus=np.clip(hot/1.,0,1)
    for _ in range(2):focus=np.maximum(focus,.72*(G@focus)/degree[:,0])
    focus=np.where(region,focus,0);free=(focus>.10)&region
    M=A[:,:,:3,:3];ATA=np.einsum('tnji,tnjk->nik',M,M)+np.eye(3)[None]*6
    P=q.copy()
    for _ in range(12):
        target=[]
        for pp in deform(P):
            nn=np.zeros_like(P);cr=np.cross(pp[tri[:,1]]-pp[tri[:,0]],pp[tri[:,2]]-pp[tri[:,0]])
            for j in range(3):np.add.at(nn,tri[:,j],cr)
            nn=norm(nn);lap=G@pp/degree-pp;proj=(lap*nn).sum(1,keepdims=True)*nn
            target.append(.6*proj+.4*lap)
        rhs=np.einsum('tnji,tnj->ni',M,np.array(target))-6*(P-q)
        delta=np.linalg.solve(ATA,rhs[...,None])[...,0]
        P+=.43*focus[:,None]*delta;diff=P-q
        P=q+diff*np.minimum(1,limit*focus[:,None]/np.maximum(np.linalg.norm(diff,axis=1,keepdims=True),1e-9));P[~free]=q[~free]
    move=np.linalg.norm(P-q,axis=1)
    def rough(P):return float(np.mean([np.maximum(angle(pp)[region[ed].all(1)]-1.2,0).sum() for pp in deform(P)]))
    print(' relax',kind,'vertices',int((move>1e-6).sum()),'max',round(float(move.max()),5),'sharpness',round(rough(q),2),'->',round(rough(P),2),flush=True)
    # Recalculate smooth vertex normals locally. Use coincident copies for seam consistency.
    nn=np.zeros_like(P);cr=np.cross(P[tri[:,1]]-P[tri[:,0]],P[tri[:,2]]-P[tri[:,0]])
    for j in range(3):np.add.at(nn,tri[:,j],cr)
    nn=norm(nn)[iv];mask=move[iv]>1e-6
    for i,m in enumerate(ms):
        ss=slice(offset[i],offset[i+1]);m['p']=P[iv[ss]].astype('f4')
        on=mask[ss];ns=nn[ss].copy();ns[(ns*m['n'][:,:3]).sum(1)<0]*=-1
        m['n'][on,:3]=np.clip((ns[on]*127).round(),-127,127).astype('i1')
    return rough(q),rough(P)
def run(bsrc,rsrc,bout,rout):
    b=load_b(bsrc);red=load_red(rsrc)
    # Small actual gaps, not intentional neck/cuff apertures. TopHood cap must
    # be common to both sleeve options.
    for kind,keys in [('hood',['TopHood','HoodDown','HoodUp']),('pj',['SetPj'])]:
        old={k:metric(k,b[k]) for k in keys};print(kind,'before',old,flush=True)
        if kind=='hood':
            p1=cap_plan([b['TopHood'],b['HoodDown']],'hood');p2=cap_plan([b['TopHood'],b['HoodUp']],'hood')
            fs=np.array(sorted(set(map(tuple,p1))&set(map(tuple,p2))),dtype='i4').reshape(-1,3)
            if len(fs):b['TopHood']['i']=np.r_[b['TopHood']['i'],fs]
            print('hood caps',len(fs),flush=True)
        else:
            fs=cap_plan([b['SetPj']],'pj');b['SetPj']['i']=np.r_[b['SetPj']['i'],fs];print('pj caps',len(fs),flush=True)
        for k in keys:
            if k=='HoodUp':continue
            another=b['HoodUp'] if k=='HoodDown' else None
            plan=edge_flip_plan(b[k],another,k);apply_flips(b[k],plan)
            if another is not None:apply_flips(another,plan)
            print(' flips',k,len(plan),flush=True)
        # Use same repaired positions at the hood sleeve junction. Relax common
        # body with Down, then transfer exact same shared displacement to Up;
        # avoid relocating the detached arm shape independently.
        prev={k:copy(b[k]) for k in keys}
        if kind=='hood':
            r0,r1=relax([b['TopHood'],b['HoodDown']],kind,.013)
            d=b['HoodDown']['p']-prev['HoodDown']['p']
            b['HoodUp']['p']+=d
            # update its normals from its actual pose-specific rest shape
            p=b['HoodUp']['p'];f=b['HoodUp']['i'];q,iv=welded(b['HoodUp']);nn=np.zeros_like(q);cr=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
            for j in range(3):np.add.at(nn,iv[f[:,j]],cr)
            nn=norm(nn)[iv];nn[(nn*b['HoodUp']['n'][:,:3]).sum(1)<0]*=-1;on=np.linalg.norm(d,axis=1)>1e-6;b['HoodUp']['n'][on,:3]=(nn[on]*127).round().astype('i1')
        else:r0,r1=relax([b['SetPj']],kind,.012)
        new={k:metric(k,b[k]) for k in keys};pre={k:metric(k,prev[k]) for k in keys}
        ok=r1<r0 and all(score(new[k])[1]<=max(score(pre[k])[1]*1.10,2.2) and score(new[k])[0]<=score(pre[k])[0]+max(8,score(pre[k])[0]*.25) for k in keys)
        print(' geometry accept',kind,ok,'before',old,'after',new,flush=True)
        if not ok:
            for k in keys:b[k]=prev[k]
        print(' final',kind,{k:metric(k,b[k]) for k in keys},flush=True)
        save_b(bout,b)
    # Red coat: shell topology is shared. Keep undergarment and texture arrays unmodified.
    shell={k:split(red[k],k) for k in KEYS};ns=H['Coat']['plain']
    # Remove one exact redundant physical face when its UV and orientation match.
    # Do not collapse texture seams; those are intentional attribute copies.
    q,iv=welded(shell['Coat']);f=shell['Coat']['i'];_,inv,cnt=np.unique(np.sort(iv[f],axis=1),axis=0,return_inverse=True,return_counts=True);inv=inv.ravel();drop=[]
    for g in np.flatnonzero(cnt>1):
        ids=np.flatnonzero(inv==g);f0,f1=f[ids[:2]]
        m0={x:i for x,i in zip(iv[f0],f0)};f2=np.array([m0[x] for x in iv[f1]])
        if np.max(np.abs(shell['Coat']['u'][f2].astype(int)-shell['Coat']['u'][f1].astype(int)))<64:drop.append(ids[1])
    if drop:
        for k in KEYS:shell[k]['i']=np.delete(shell[k]['i'],drop,0)
    print('coat exact duplicates removed',len(drop),flush=True)
    fa=cap_plan([shell['Coat']],'red');fb=cap_plan([shell['CoatWide']],'red');fc=np.array(sorted(set(map(tuple,fa))&set(map(tuple,fb))),dtype='i4').reshape(-1,3)
    for k in KEYS:shell[k]['i']=np.r_[shell[k]['i'],fc]
    print('coat small cap faces',len(fc),flush=True)
    plan=edge_flip_plan(shell['Coat'],shell['CoatWide'],'Coat')
    for k in KEYS:apply_flips(shell[k],plan)
    print('coat paired flips',len(plan),flush=True)
    for k in KEYS:
        m=shell[k];old=copy(m);r0,r1=relax([m],'red',.015)
        # compare strain on shell only, before copying back.
        a.M[k]=(old['p'],old['i'],old['w']);s0=score(a.metric(k,old['w']))
        a.M[k]=(m['p'],m['i'],m['w']);s1=score(a.metric(k,m['w']))
        print('coat geometry',k,s0,'->',s1,flush=True)
        if r1>=r0 or s1[1]>s0[1]*1.10 or s1[0]>s0[0]*1.15:shell[k]=old
        m=shell[k];o=red[k];o['p'][:ns]=m['p'];o['n'][:ns]=m['n'];o['i']=np.r_[m['i'],o['i'][~(o['i']<ns).all(1)]]
        print(' final',k,metric(k,o),flush=True)
    save_red(rout,red)
if __name__=='__main__':run(*sys.argv[1:5])
