"""Treat only the actual shared right rim as fixed, not the interior cap."""
import json,sys
import numpy as np
from pathlib import Path
from armpit_residual_fit import pick
z=dict(np.load(sys.argv[1]));out={}
for k in ['ChBody','ArmDown']:
 m={q[len(k)+1:]:v for q,v in z.items() if q.startswith(k+'_')}
 new,stats=pick([k],[m],knit_rim=True)
 z[k+'_w']=new[0]['w'];out[k]=stats
Path(sys.argv[3]).write_text(json.dumps(out,indent=2))
np.savez(sys.argv[2],**{k:v for k,v in z.items() if k.startswith(('ChBody_','ArmDown_'))})
