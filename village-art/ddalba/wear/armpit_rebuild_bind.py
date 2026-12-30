"""Rebind after geometry changes; retain only tested candidates."""
import sys
from armpit_rebuild import *
import armpit_stage2_refine as opt
b=load_b(sys.argv[1]);old=load_b(sys.argv[2])
for kind,keys in [('hood',['TopHood','HoodDown','HoodUp']),('pj',['SetPj'])]:
    prior={k:metric(k,old[k]) for k in keys}
    pre={k:copy(b[k]) for k in keys}
    if kind=='hood':
        r0,r1=relax([b['TopHood'],b['HoodDown']],kind,.008)
        d=b['HoodDown']['p']-pre['HoodDown']['p'];m=b['HoodUp'];m['p']+=d
        p=m['p'];f=m['i'];q,iv=welded(m);nn=np.zeros_like(q);cr=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
        for j in range(3):np.add.at(nn,iv[f[:,j]],cr)
        nn=norm(nn)[iv];nn[(nn*m['n'][:,:3]).sum(1)<0]*=-1;on=np.linalg.norm(d,axis=1)>1e-6;m['n'][on,:3]=(nn[on]*127).round().astype('i1')
    else:r0,r1=relax([b['SetPj']],kind,.006)
    for k in keys:a.M[k]=(b[k]['p'],b[k]['i'],b[k]['w'])
    W={k:b[k]['w'].copy() for k in keys};cand=opt.refine(keys,W,iterations=65,peak_bias=2.5)
    base={k:a.dense(W[k]) for k in keys};d={k:a.dense(cand[k]) for k in keys}
    def combined(m):return sum(score(x)[0] for x in m.values()),max(score(x)[1] for x in m.values())
    best=None;bestscore=(1e9,1e9)
    for mix in (.25,.5,.75,1):
        w={k:a.pack(base[k]*(1-mix)+d[k]*mix) for k in keys};mm={k:a.metric(k,w[k]) for k in keys};s=combined(mm)
        print('rebind',kind,mix,mm,'total',s,flush=True)
        if s<bestscore and s[1]<=max(2.5,combined(prior)[1]*1.08):best=w;bestscore=s
    print('rebind chosen',kind,bestscore,'vs prior',combined(prior),'crease',r0,r1,flush=True)
    # Keep the actual geometry if the pose test returns to the prior risk level.
    if best is not None and bestscore[0]<=combined(prior)[0]+8 and r1<r0:
        for k in keys:b[k]['w']=best[k]
    else:
        # Retain repaired topology but not the more aggressive surface candidate.
        for k in keys:b[k]=pre[k]
    print('rebind final',kind,{k:metric(k,b[k]) for k in keys},flush=True)
    save_b(sys.argv[3],b)
