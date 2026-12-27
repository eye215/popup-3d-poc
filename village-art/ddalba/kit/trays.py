"""The open case the page shows, from the two pictures as they were given (case-open-<kind>.webp: white ground, a sample name on the plate).
The name is wiped off (the page writes the friend's), and the white ground becomes the soft pink floor of arrival-tray-split.webp, which has the same case at the same spot.
python3 trays.py   writes arrival-tray-<kind>-5.webp for the page"""
from pathlib import Path
import cv2,numpy as np
HERE=Path(__file__).resolve().parent;KIT=HERE.parents[2]/'public/village-ddalba/kit'
old=cv2.imread(str(HERE/'arrival-tray-split.webp'))
for k in('split','set'):
    im=cv2.imread(str(HERE/f'case-open-{k}.webp'));h,w=im.shape[:2]
    a,b,c,d=368,922,498,972;box=im[b:d,a:c].astype(int);ink=((box[...,2]-box[...,1])>62).astype(np.uint8)
    m=np.zeros((h,w),np.uint8);m[b:d,a:c]=cv2.dilate(ink,np.ones((7,7),np.uint8));im=cv2.inpaint(im,m,9,cv2.INPAINT_TELEA)
    im[b:d,a:c]=np.where(m[b:d,a:c,None]>0,cv2.GaussianBlur(im,(0,0),4)[b:d,a:c],im[b:d,a:c])
    white=((im.min(2)>243)).astype(np.uint8);n,l=cv2.connectedComponents(white);out=np.isin(l,[q for q in{l[3,3],l[h-4,3],l[3,w-4],l[h-4,w-4],l[112,620]} if q]).astype(np.uint8)
    out=cv2.dilate(out,np.ones((5,5),np.uint8));al=cv2.GaussianBlur(out.astype(np.float32),(0,0),1.1)[...,None]
    v=im*(1-al)+old*al
    cv2.imwrite(str(KIT/f'arrival-tray-{k}-5.webp'),v.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,93])
