"""Reduce residual pajama strains without moving the newly polished geometry."""
import sys
import armpit_stage2 as a
import armpit_stage2_refine as opt
from armpit_mesh_polish import load,save
ms=load(sys.argv[1]);m=ms['SetPj'];a.M['SetPj']=(m['p'],m['i'],m['w'])
old=a.metric('SetPj',m['w'])
w=opt.refine(['SetPj'],{'SetPj':m['w']},iterations=55,peak_bias=1.8)['SetPj']
new=a.metric('SetPj',w)
use=sum(x[1] for x in new)<sum(x[1] for x in old) and max(x[0] for x in new)<=max(x[0] for x in old)*1.015
print('pajama final refine accepted',use,old,'->',new,flush=True)
if use:m['w']=w
save(sys.argv[2],ms)
