"""Reduce residual pajama strains without moving the newly polished geometry."""
import sys
import armpit_stage2 as a
import armpit_stage2_refine as opt
from armpit_mesh_polish import load,save
ms=load(sys.argv[1]);m=ms['SetPj'];a.M['SetPj']=(m['p'],m['i'],m['w'])
old=a.metric('SetPj',m['w'])
w=opt.refine(['SetPj'],{'SetPj':m['w']},iterations=55,peak_bias=1.8)['SetPj']
W=a.dense(m['w']);R=a.dense(w)
ref=sum(x[1] for x in old);best=(ref,max(x[0] for x in old));chosen=m['w'];best_mix=0
for mix in [.25,.5,.75,1]:
    test=a.pack(W*(1-mix)+R*mix);new=a.metric('SetPj',test);s=opt.score(new)
    print('pajama weight blend',mix,old,'->',new,flush=True)
    if s<best and s[1]<=max(x[0] for x in old)*1.04:
        best=s;chosen=test;best_mix=mix
print('pajama selected blend',best_mix,best,flush=True)
m['w']=chosen
save(sys.argv[2],ms)
