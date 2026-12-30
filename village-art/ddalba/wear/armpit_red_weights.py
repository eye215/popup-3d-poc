"""Create an offline weight candidate on the coat's textured outer shell."""
import sys
from armpit_red_coat import *
ms={k:read(k) for k in KEYS}
k=KEYS[0];m=ms[k];n=H[k]['plain'];f=m['i'][(m['i']<n).all(1)];base=m['w'][:n]
for k in KEYS:
    m=ms[k];a.M[k]=(m['p'][:n],f,base)
def check(w):
    mm={k:a.metric(k,w) for k in KEYS};print('audit',mm,flush=True)
    return (sum(x[1] for v in mm.values() for x in v),max(x[0] for v in mm.values() for x in v))
best=base;score=check(base)
for it in (35,100):
    w=a.smooth(['Coat'],it,hem=True,wide=True)['Coat']
    s=check(w);print('smooth',it,s,flush=True)
    if s<score:best=w;score=s
# Use pose-aware weights only near strained rings. CoatWide shares the original outer
# topology, so audit both variants before accepting the same weights.
w=opt.refine(['Coat'],{'Coat':best},iterations=65,peak_bias=2.)['Coat']
s=check(w)
if s<score and s[1]<=score[1]*1.12:best=w;score=s
print('selected',score,flush=True)
for k in KEYS:ms[k]['w'][:n]=best
save(sys.argv[1],ms)
