"""Wire versioned B fitting overlay into the generated village.
Inputs are checked-in source, not edited output. Existing LOD indices remain valid
because reviewed topology patches retain every original vertex in its old slot.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def r(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a)
 s=s.replace(a,b)
parts=sorted(p.parent.glob('garment-fit-data-1-*.js'),key=lambda x:int(x.stem.rsplit('-',1)[1]))
assert parts
r('<script src="sitting-2.js"></script>','<script src="sitting-2.js"></script>'+''.join(f'<script src="{part.name}"></script>' for part in parts)+'<script src="garment-fit-1.js"></script>')
r('};if(k.startsWith(\'BowRed\'))lower(k,DROP[k[6]]);','};MODELS[k]=GARMENT_FIT.apply(k,MODELS[k]);if(k.startsWith(\'BowRed\'))lower(k,DROP[k[6]]);')
r('const f=LOD.at[m.id];if(!f)return;','const f=LOD.at[m.id]||LOD.at[GARMENT_FIT.lodAliases[m.id]];if(!f)return;')
p.write_text(s)
