"""Preserve the held sleeve's original chest binding; synchronize the standing right sleeve and body seam."""
import sys,json
import numpy as np
from scipy.spatial import cKDTree
import armpit_stage2 as a
import armpit_all_top_audit as au
z=dict(np.load(sys.argv[1]))
def old(k):return au.knit(k)
def get(k):return {q[len(k)+1:]:z[q] for q in z if q.startswith(k+'_')}
B=old('ChBody');A=old('ArmDown');b=get('ChBody');d=get('ArmDown')
# Fixed cup-holding arm is not animated with the hanging sleeve. Keep its old binding.
held=B['n'][:,3]<-69.5
b['w'][held]=B['w'][held]
# The duplicated right shoulder rim must follow body coordinates exactly.
r=np.flatnonzero(B['n'][:,3]==-64);s=np.flatnonzero(A['n'][:,3]==-64)
dist,idx=cKDTree(B['p'][r]).query(A['p'][s]);good=dist<.0002
d['w'][s[good]]=b['w'][r[idx[good]]]
# Identical mirrored surface points should follow the corrected left sleeve.
key=lambda m,sgn:np.c_[m['p']*[sgn,1,1],m['n'][:,3].astype(float)*sgn*.0005]
left=np.flatnonzero(B['n'][:,3]>64);right=np.flatnonzero(A['n'][:,3]<-64)
dist,idx=cKDTree(key(B,1)[left]).query(key(A,-1)[right]);ok=dist<.001
sw=np.array([a.N.index(k[:-1]+'R') if k.endswith('.L') else a.N.index(k[:-1]+'L') if k.endswith('.R') else i for i,k in enumerate(a.N)])
m=b['w'][left[idx[ok]]].copy();m[:,:4]=np.where(m[:,4:]>0,sw[m[:,:4]],0)
trial=d['w'].copy();trial[right[ok]]=m
print('synchronized shoulder rim',int(good.sum()),'matched sleeve',int(ok.sum()),flush=True)
a.M['ArmDown']=(d['p'],d['i'],A['w']);prior=a.metric('ArmDown',d['w']);new=a.metric('ArmDown',trial)
if sum(x[1] for x in new)<=sum(x[1] for x in prior)+10 and max(x[0] for x in new)<=max(x[0] for x in prior)*1.10:d['w']=trial
# Metric for the visible standing ChBody, without hidden held sleeve.
for k,o,v in [('ChBody',B,b),('ArmDown',A,d)]:
 f=o['i']
 if k=='ChBody':f=f[(o['n'][f,3]>=-69.5).all(1)]
 a.M[k]=(o['p'],f,o['w']);print(k,'visible',a.metric(k,o['w']),'->',a.metric(k,v['w']),flush=True);z[k+'_w']=v['w']
np.savez(sys.argv[2],**z)
