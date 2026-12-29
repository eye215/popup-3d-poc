"""Render original / previous / refined weights with matched source-mesh camera."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
import armpit_stage2_preview as r
previous=dict(np.load(sys.argv[1]));updated=dict(np.load(sys.argv[2]))
outdir=Path(sys.argv[3]);outdir.mkdir(parents=True,exist_ok=True)
size=r.size
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
labels=['Original','First correction','Second correction']
variants=[None,previous,updated]
for name,keys in r.groups:
    if len(sys.argv)>4 and name not in sys.argv[4:]:continue
    im=Image.new('RGB',(size*6,size*5+80),'white');d=ImageDraw.Draw(im)
    d.text((12,8),name+' | same pose, same camera',font=font,fill='#373137')
    for j,angle in enumerate([0,.78]):
        for i,v in enumerate(variants):
            d.text(((j*3+i)*size+12,42),labels[i]+(' / front' if j==0 else ' / right'),font=small,fill='#373137')
            if v is not None:r.W=v
            for row,clip in enumerate(['Cheer','Peace','Wave','Walk','Run']):
                im.paste(r.render(keys,clip,v is not None,angle),((j*3+i)*size,75+row*size))
                if i==0 and j==0:d.text((8,78+row*size),clip,font=small,fill='#373137')
    im.save(outdir/(name.replace(' ','_')+'_refine.png'))
