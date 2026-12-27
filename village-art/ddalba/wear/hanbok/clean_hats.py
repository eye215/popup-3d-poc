"""The winter hat's pictures had a brown shade painted into the fur, the flowers and the cloth. This takes it out: even cream fur, even cloth, only the fine relief stays.
Then it gets a clean shade from its shape (hat_shade.py): rose beige in the fur, the cloth's own deeper colour in the cloth, never brown or grey.
python3 clean_hats.py   reads hat-src/win.webp (as made) and hat-src/win-<n>.webp, writes public/village-ddalba/hairs/win-2.webp and hanbok/win2-<n>.webp"""
from pathlib import Path
import cv2,numpy as np
H=Path(__file__).resolve().parent;OUT=H.parents[3]/'public/village-ddalba'
rd=lambda n:cv2.imread(str(H/f'hat-src/{n}.webp')).astype(np.float32)
o=rd('win');cloth=((o[...,1]-o[...,2])>6).astype(np.float32);cloth=cv2.medianBlur(cloth,5)
W=np.float32([.11,.59,.30])
def even(l,m,s=22): # light of a pixel against its neighbours of the same stuff
    b=cv2.GaussianBlur(l*m,(0,0),s)/np.maximum(cv2.GaussianBlur(m,(0,0),s),1e-3);return l/np.maximum(b,1)
sh=cv2.imread(str(H/'hat-src/shade.webp')).astype(np.float32)/255;near,wide,down=cv2.split(sh);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
DEEP=np.clip(.62*ss(.01,.30,near)+.70*ss(.02,.42,wide)+.62*ss(.32,.90,down),0,1);DEEP=cv2.GaussianBlur(DEEP,(0,0),1.2);LIT=ss(.30,.02,down)*(1-DEEP)
ROSE=np.float32([140,156,212])
def lerp(a,b,t):return a+(b-a)*t[...,None]
CREAM,HOLLOW=np.float32([226,242,255]),np.float32([146,164,216]) # b g r
for n in('win',*(f'win-{i}' for i in range(1,7))):
    v=rd(n);l=v@W;f=1-cloth;soft=cv2.GaussianBlur(cloth,(0,0),.8)[...,None]
    fur=lerp(HOLLOW,CREAM,np.clip(.62*np.clip((even(l,f)-.80)/.26,0,1)+.38*np.clip((l-125)/95,0,1),0,1)) # the curls as they were painted, in clean colours
    c=np.median(v[(cloth>.5)&(l>np.percentile(l[cloth>.5],55))],0);pale=float(np.clip((c@W-120)/90,0,1));c=c+(255-c)*.10*pale # the colour where it is lit
    if pale<.3:c=c*np.float32([1.42,1.34,1.25]) # the dark ones clearer
    hollow=c*(np.float32([.88,.74,.86]) if pale>.3 else .72)
    stuff=lerp(hollow,c,np.clip((even(l,cloth)-.80)/.24,0,1))
    fur=lerp(fur,fur*0+ROSE,.80*DEEP);fur=lerp(fur,fur*0+np.float32([242,250,255]),.55*LIT)
    own=255*(c/255)**(2.5 if pale>.3 else 1.45)*(.93 if pale>.3 else .86);stuff=lerp(stuff,stuff*0+own,.85*DEEP);stuff=lerp(stuff,c+(255-c)*.32,.45*LIT)
    r=fur*(1-soft)+stuff*soft;print(n,'fur',np.median(l[f>.5]).round(),'->',np.median((r@W)[f>.5]).round(),'cloth',np.median(l[cloth>.5]).round(),'->',np.median((r@W)[cloth>.5]).round())
    cv2.imwrite(str(OUT/('hairs/win-2.webp' if n=='win' else f'hanbok/{n.replace("win-","win2-")}.webp')),r.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
