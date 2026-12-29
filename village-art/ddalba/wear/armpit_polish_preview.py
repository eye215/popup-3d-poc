"""Same-camera diagnostic before/after images of the two full mesh candidates."""
import sys,base64
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import armpit_stage2_preview as r
import armpit_stage2 as a
from armpit_mesh_polish import load
old=load(sys.argv[2]);new=load(sys.argv[3]);dest=Path(sys.argv[4]);dest.mkdir(parents=True,exist_ok=True)
w=dict(np.load(sys.argv[1]))
def change(states):
    for k,m in states.items():
        a.M[k]=(m['p'],m['i'],m['w'])
        a.models[k]['c']=base64.b64encode(m['c'].tobytes()).decode()
    r.W={**w,**{k:m['w'] for k,m in states.items()}}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
for title,keys in [('Hoodie',['TopHood','HoodDown']),('Pajamas',['SetPj'])]:
    size=r.size;im=Image.new('RGB',(size*6,size*4+65),'white');d=ImageDraw.Draw(im)
    d.text((10,8),title+' | previous mesh repair vs local polish',font=font,fill='#352d35')
    for row,clip in enumerate(['Rest','Cheer','Wave','Run']):
        for j,ang in enumerate([0,-.90,.90]):
            for i,state in enumerate([old,new]):
                col=2*j+i;change(state)
                if row==0:d.text((col*size+8,38),['BEFORE','POLISHED'][i]+' / '+['front','left','right'][j],font=small,fill='#352d35')
                im.paste(r.render(keys,clip,True,ang,zoom=2.8,center=(0,.86,.15)),(col*size,65+row*size))
        d.text((6,67+row*size),clip,font=small,fill='#352d35')
    im.save(dest/(title+'_polish.png'))
