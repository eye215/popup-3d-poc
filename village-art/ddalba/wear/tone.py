# the colour mood of patch_tone.py for the small pattern pictures: python3 village-art/ddalba/wear/tone.py village-art/ddalba/wear/swatch-2.webp   from the top of the repository
# -> public/village-ddalba/cape/swatch-3.webp. Keep it the same as mood1 there
import sys,numpy as np
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGBA');A=np.asarray(im).astype(float)/255;c=A[...,:3]
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))[...,None];mx=lambda a,b,t:a+(b-a)*t
hi=c.max(-1);lo=c.min(-1);d=hi-lo;sa=d/np.maximum(hi,.01);r,g,b=c[...,0],c[...,1],c[...,2];H=hi[...,None]
h=(g-b)/np.maximum(d,.004);dk=1-st(.50,.72,hi)[...,0];up=1.05*H**.52;o=1-st(.48,.64,h);k=sa*.84;t=c/np.maximum(H,.01)
rose=up*np.stack([np.ones_like(k),1-k*(1-h*mx(.35,.55,dk)),1-k*mx(.86,1.04,dk)],-1);milk=1.05*H**.45*mx(t,np.array([1,.965,.935]),.55);butter=up*mx(np.ones(3),t,.62)
w=mx(c,mx(butter,rose,o),st(.16,.32,sa));w=mx(w,milk,(1-st(.14,.30,sa))*st(.02,.07,sa));gr=mx(c,np.array([.64,.90,.81])*H**.26,.9*st(.12,.35,sa)*(1-.5*st(.6,.9,hi)))
warm=(r>=g)&(g>=b)&(d>.004);green=(g>=r)&(g>b*.98)&~warm;o_=np.where(warm[...,None],w,np.where(green[...,None],gr,c))
Image.fromarray((np.dstack([o_.clip(0,1),A[...,3]])*255).round().astype('u1')).convert(Image.open(sys.argv[1]).mode).save('public/village-ddalba/cape/swatch-3.webp',quality=90,method=6)
