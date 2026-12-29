"""Matched views of the last weight candidate and the minimal mesh repair."""
import sys,base64
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import armpit_stage2_preview as r
import armpit_stage2 as a
from armpit_mesh_repair import boundaries,mesh
w=dict(np.load(sys.argv[1]));z=np.load(sys.argv[2]);dest=Path(sys.argv[3]);dest.mkdir(parents=True,exist_ok=True)
keys=['TopHood','HoodDown','HoodUp','SetPj'];orig={k:mesh(k,w) for k in keys};fixed={k:{f:z[k+'_'+f] for f in ('p','i','w','c','n')} for k in keys}
def change(states):
    for k,m in states.items():
        a.M[k]=(m['p'],m['i'],m['w'])
        a.models[k]['c']=base64.b64encode(m['c'].tobytes()).decode()
    r.W={**w,**{k:m['w'] for k,m in states.items()}}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
for title,ks in [('Hoodie',['TopHood','HoodDown']),('Pajamas',['SetPj'])]:
    print(title,'open welded edges',len(boundaries([orig[k] for k in ks])[1]),'->',len(boundaries([fixed[k] for k in ks])[1]),flush=True)
    size=r.size;im=Image.new('RGB',(size*6,size*3+65),'white');d=ImageDraw.Draw(im)
    d.text((10,8),title+' | previous weight correction vs mesh repair',font=font,fill='#352d35')
    for row,clip in enumerate(['Cheer','Wave','Run']):
        for j,ang in enumerate([0,-.9,.9]):
            for i,state in enumerate([orig,fixed]):
                col=2*j+i;change(state)
                if row==0:d.text((col*size+8,38),['BEFORE','REPAIRED'][i]+' / '+['front','left','right'][j],font=small,fill='#352d35')
                im.paste(r.render(ks,clip,True,ang,zoom=2.5,center=(0,.87,.15)),(col*size,65+row*size))
        d.text((6,67+row*size),clip,font=small,fill='#352d35')
    im.save(dest/(title+'_mesh_repair.png'))
