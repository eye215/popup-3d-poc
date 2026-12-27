"""The open case the page shows, from the two pictures as they were given (case-open-<kind>.webp: white ground, a sample name on the plate).
The name is wiped off (the page writes the friend's) and the white ground is taken away, so the case floats in the page with nothing behind it.
python3 trays.py   writes arrival-tray-<kind>-6.webp for the page"""
from pathlib import Path
import cv2,numpy as np
from PIL import Image
HERE=Path(__file__).resolve().parent;KIT=HERE.parents[2]/'public/village-ddalba/kit'
for k in('split','set'):
    raw=cv2.imread(str(HERE/f'case-open-{k}.webp'));h,w=raw.shape[:2]
    a,b,c,d=368,922,498,972;box=raw[b:d,a:c].astype(int);ink=((box[...,2]-box[...,1])>62).astype(np.uint8)
    m=np.zeros((h,w),np.uint8);m[b:d,a:c]=cv2.dilate(ink,np.ones((7,7),np.uint8));im=cv2.inpaint(raw,m,9,cv2.INPAINT_TELEA)
    im[b:d,a:c]=np.where(m[b:d,a:c,None]>0,cv2.GaussianBlur(im,(0,0),4)[b:d,a:c],im[b:d,a:c]);im=im.astype(np.float32)
    # the ground: white joined to a corner, and the hole of the handle
    n,l=cv2.connectedComponents((raw.min(2)>236).astype(np.uint8))
    bg=np.isin(l,[q for q in{l[3,3],l[h-4,3],l[3,w-4],l[h-4,w-4],l[112,620]} if q]).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(1-cv2.dilate(bg,np.ones((3,3),np.uint8)));solid=(l==1+st[1:,4].argmax()).astype(np.uint8)
    alpha=np.clip((cv2.GaussianBlur(solid.astype(np.float32),(0,0),1.3)-.5)*2,0,1) # just inside the outline
    # the rim was drawn on white: its colour comes from a little further in
    core=cv2.erode(solid,np.ones((7,7),np.uint8)).astype(np.float32);near=cv2.GaussianBlur(core,(0,0),3)
    fill=cv2.GaussianBlur(im*core[...,None],(0,0),3)/np.maximum(near,1e-3)[...,None];rim=((1-core)*(near>.02))[...,None]*.6
    inner=cv2.erode(solid,np.ones((9,9),np.uint8))[...,None];v=np.where(inner>0,im,im*(1-rim)+fill*rim)
    Image.fromarray(np.dstack([v[...,::-1],alpha*255]).clip(0,255).astype(np.uint8)).save(KIT/f'arrival-tray-{k}-6.webp',quality=93,method=6)
