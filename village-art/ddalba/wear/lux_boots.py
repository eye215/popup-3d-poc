# gives the heart boots their materials: python3 village-art/ddalba/wear/lux_boots.py from the top of the repository. hairs/boot.webp and hanbok/heart-1..5.webp -> hairs/boot-2.webp and hanbok/patent-1..5.webp: the same pictures, their alpha says patent leather, gold or fleece (see wear/meshy.py). The cherry one (4) gets a deeper red
import numpy as np;from PIL import Image;from scipy.ndimage import gaussian_filter as G
V='public/village-ddalba/';rd=lambda f:np.array(Image.open(V+f).convert('RGB')).astype(float)
c=rd('hairs/boot.webp');hi,lo=c.max(2),c.min(2);sa=(hi-lo)/np.maximum(hi,1);gold=(c[...,1]-c[...,2]>35)&(sa>.3);pink=(sa>.25)&~gold;p=np.clip(G(pink*1.,1),0,1);a=(1-.22*p-.32*np.clip(G(gold*1.,.8),0,1)).clip(.6,1)
for f,o in[('hairs/boot.webp','hairs/boot-2.webp')]+[(f'hanbok/heart-{i}.webp',f'hanbok/patent-{i}.webp') for i in range(1,6)]:
    c=rd(f)
    if o.endswith('patent-4.webp'):c=c*(1+p[...,None]*(np.array([.90,.50,.56])-1))
    assert c.shape[:2]==a.shape;Image.fromarray(np.dstack([c,a*255]).round().clip(0,255).astype('u1')).save(V+o,quality=88,method=6,exact=True)
