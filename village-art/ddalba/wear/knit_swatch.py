"""The pattern buttons of the first knits and balloon skirts: public/village-ddalba/prints/knit-1.webp, six across, knits above, skirts below.
python3 village-art/ddalba/wear/knit_swatch.py DIR   DIR holds w-top0.png .. w-top4.png, pictures of the knits as worn (1000 x 840, the bow at 520,240).
The skirts are drawn flat here, a picture of the puffs is only folds at this size."""
import sys,math
import numpy as np
from PIL import Image,ImageDraw
D=sys.argv[1];o=Image.new('RGB',(1200,400));N=800
for i in range(5):
    m=Image.open(f'{D}/w-top{i}.png').convert('RGB').crop((417,322,591,438)).resize((200,134),1)
    o.paste(m.crop((0,0,200,1)).resize((200,33)),(i*200,0));o.paste(m,(i*200,33));o.paste(m.crop((0,133,200,134)).resize((200,33)),(i*200,167))
flat=lambda c:Image.new('RGB',(N,N),c)
def dots():
    m=flat('#fff1dc');g=ImageDraw.Draw(m)
    for y in range(-1,6):
        for x in range(-1,5):cx,cy=x*230+(y%2)*115+60,y*150+50;g.ellipse((cx-46,cy-46,cx+46,cy+46),fill='#f8c95a')
    return m
def check(c):
    k=(np.arange(N)//115%2);a=np.array([int(c[i:i+2],16) for i in(1,3,5)]);w=np.array([255,246,238]);m=(k[:,None]+k[None])/2
    return Image.fromarray((w+(a-w)*m[...,None]).astype('u1'))
def marble():
    y,x=np.mgrid[0:N,0:N]/N;v=x*1.1+y*.9+.22*np.sin(y*7+1)+.12*np.sin(x*9+y*4);v=v*2%1
    a,b,w=(np.array(c,float) for c in((247,158,180),(250,208,104),(255,246,236)));s=np.where((v<.5)[...,None],a,b);e=np.minimum(abs(v-.5),np.minimum(v,1-v))<.045
    s[e]=w;return Image.fromarray(s.astype('u1'))
for i,m in enumerate((flat('#f79fb0'),marble(),dots(),flat('#a9d1f2'),check('#b18be4'),check('#f3a0ae'))):o.paste(m.resize((200,200),1),(i*200,200))
o.save(__file__.rsplit('/village-art',1)[0]+'/public/village-ddalba/prints/knit-1.webp',quality=90,method=6)
