"""Give the empty trays the deep rose wells of the filled design picture. The two pictures match point for point, so the
tone is carried over as one curve, measured where nothing lies in a well.
python3 wells.py <filled kit picture>   reads arrival-tray-<kind>.webp, writes arrival-tray-<kind>-3.webp"""
import sys
from pathlib import Path
import cv2,numpy as np
HERE=Path(__file__).resolve().parent;KIT=HERE.parents[2]/'public/village-ddalba/kit'
full=cv2.imread(sys.argv[1])[:,:,:3].astype(np.float32)
tray={k:cv2.imread(str(HERE/f'arrival-tray-{k}.webp')).astype(np.float32) for k in('split','set')}
h,w=full.shape[:2]
# the things in the picture: boxes x,y,w,h in it
BOX=[(170,445,320,415),(505,425,190,120),(740,412,120,130),(912,420,140,112),(540,628,185,96),(775,602,155,122),(985,580,105,142),(590,768,200,200),(828,775,75,185),(948,755,185,200),(212,860,345,155)]
things=np.zeros((h,w),np.uint8)
for x,y,bw,bh in BOX:
    q=np.zeros((bh+20,bw+20),np.uint8);b,f=np.zeros((1,65)),np.zeros((1,65))
    cv2.grabCut(full[y-10:y+bh+10,x-10:x+bw+10].astype(np.uint8),q,(10,10,bw,bh),b,f,6,cv2.GC_INIT_WITH_RECT)
    things[y-10:y+bh+10,x-10:x+bw+10]|=((q==1)|(q==3)).astype(np.uint8)
# with the shadow they throw to the lower right
near=cv2.dilate(things,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17)))
cast=np.zeros_like(near)
for t in range(0,17,4):cast|=cv2.warpAffine(near,np.float32([[1,0,t*.6],[0,1,t]]),(w,h))
free=(cast==0).astype(np.float32)
# one tone curve for the whole tray, read off where nothing lies: how light the empty tray is -> the colour in the picture.
# (Filling in place by place left blotches on the smooth floors.)
inner=np.zeros((h,w),np.uint8);cv2.fillPoly(inner,[np.int32([[120,415],[190,398],[980,350],[1050,380],[1085,440],[1215,905],[1200,955],[1130,985],[300,1022],[215,985],[185,930],[95,500]])],1)
light=lambda im:im@np.float32([.11,.59,.30])
use=(free>0)&(cv2.erode(inner,np.ones((15,15)))>0);L=cv2.GaussianBlur(light(tray['split']),(0,0),1.5)
at=np.arange(100,250,6);curve=[]
for a in at:
    m=use&(np.abs(L-a)<5);curve.append(np.median(full[m],0) if m.sum()>300 else [np.nan]*3)
curve=np.array(curve);ok=~np.isnan(curve[:,0]);curve=np.stack([np.interp(at,at[ok],curve[ok,c]) for c in range(3)],-1)
curve=np.stack([np.convolve(np.pad(curve[:,c],2,'edge'),[.1,.2,.4,.2,.1],'valid') for c in range(3)],-1)
curve=np.maximum.accumulate(curve,0);print(np.c_[at,curve[:,::-1]].round())
soft=cv2.GaussianBlur(inner.astype(np.float32),(0,0),6)[...,None]
# the wall between shoes and drink moves to the right: a pair is wide, a cup is tall. The floors beside it stretch and shrink,
# the rails above and below stay. Measured on the plane of the tray (390 x 250, as in gift.js), for the picture and the depths alike.
WALL=10
def moved(X,Y):
    ease=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
    return WALL*np.interp(X,[258,304+WALL,331+WALL,376],[0,1,1,0])*ease(74.3,77.3,Y)*(1-ease(150,152.6,Y))
art=np.float32([[34.8,155.1],[375.6,134],[451.2,374.8],[75.6,402.1]])*np.float32([w/480,h/458])
TO=cv2.getPerspectiveTransform(art,np.float32([[0,0],[390,0],[390,250],[0,250]]));BACK=np.linalg.inv(TO)
gy,gx=np.mgrid[0:h,0:w].astype(np.float64)
plane=cv2.perspectiveTransform(np.stack([gx,gy],-1),TO);plane[...,0]-=moved(plane[...,0],plane[...,1])
FROM=cv2.perspectiveTransform(plane,BACK).astype(np.float32);FROM=np.where((np.abs(FROM-np.stack([gx,gy],-1)).max(-1)<.02)[...,None],np.stack([gx,gy],-1),FROM).astype(np.float32)
for k in tray:
    z=cv2.imread(str(HERE/f'tray-depth-{k}.png'),0);H,W=z.shape;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);u=390/W
    cv2.imwrite(str(KIT/f'tray-depth-{k}-2.png'),cv2.remap(z,(xx-moved((xx+.5)*u,(yy+.5)*u)/u).astype(np.float32),yy,cv2.INTER_LINEAR))
for k,im in tray.items():
    l=light(im);new=np.stack([np.interp(l,at,curve[:,c]) for c in range(3)],-1)
    new=np.where((l>232)[...,None],np.maximum(new,im*.97),new)
    new=new*(1-.055*np.exp(-((l-182)/26)**4))[...,None] # the floors a touch deeper still; the bright rims stay
    new=new*(1-.10*np.clip((166-l)/30,0,1))[...,None] # the wall under the upper rim
    # milkier: the deep rose of the wells takes a little cream
    new=new+(np.float32([228,208,255])-new)*(.30*np.clip((236-l)/40,0,1)*np.clip((l-135)/60,.12,1))[...,None]
    v=im*(1-soft)+new*soft
    # calmer glass: what flashes white over its surroundings on the case and the lid keeps about three quarters of its height
    calm=v
    for r in(5,16):
        base=cv2.GaussianBlur(calm,(0,0),r);over=np.clip(light(calm-base),0,None)
        calm=calm-np.clip(calm-base,0,None)*(.19*np.clip(over/8,0,1))[...,None]
    v=calm
    v=cv2.remap(v.astype(np.float32),FROM[...,0],FROM[...,1],cv2.INTER_CUBIC)
    # a very fine matt grain on the floors and walls of the wells, none on the bright rims
    g=np.random.default_rng(3).normal(size=(h,w)).astype(np.float32);g=cv2.GaussianBlur(g,(0,0),.65);g/=g.std()
    v=v*(1+.012*g*soft[...,0]*(1-np.clip((l-196)/24,0,1)))[...,None]
    cv2.imwrite(str(KIT/f'arrival-tray-{k}-3.webp'),v.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93])
