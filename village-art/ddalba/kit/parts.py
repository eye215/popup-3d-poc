# The jar, spoon, mirror and name plate of the filled-kit design picture, cut out to lie on the empty tray point for point.
# python3 parts.py <filled kit picture 1306x1204> <arrival-parts.webp>   needs numpy, pillow, opencv-python-headless
import sys,cv2,numpy as np
from PIL import Image
t=cv2.imread(sys.argv[1])[:,:,:3]
B={'jar':(590,765,205,205),'spoon':(828,775,75,180),'mirror':(950,755,185,200),'tag':(212,860,345,155)}
A=np.zeros(t.shape[:2],np.float32)
for k,(x,y,w,h) in B.items():
    m=np.full(t.shape[:2],2,np.uint8);m[:]=0;m[y:y+h,x:x+w]=3
    b=np.zeros((1,65));f=np.zeros((1,65))
    s=t[y-10:y+h+10,x-10:x+w+10].copy();q=np.zeros(s.shape[:2],np.uint8)
    cv2.grabCut(s,q,(10,10,w,h),b,f,8,cv2.GC_INIT_WITH_RECT)
    g=((q==1)|(q==3)).astype(np.uint8);g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    n,l,st,_=cv2.connectedComponentsWithStats(g);keep=[i for i in range(1,n) if st[i,4]>400];g=np.isin(l,keep).astype(np.uint8)
    c,_=cv2.findContours(g,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);g[:]=0;cv2.drawContours(g,c,-1,1,-1)
    A[y-10:y+h+10,x-10:x+w+10]=np.maximum(A[y-10:y+h+10,x-10:x+w+10],g)
b,g,r=[t[:,:,i].astype(int) for i in range(3)]
z=np.zeros_like(A,bool);z[765:970,815:912]=1;A[z&~((r>190)&(r-g>75))]=0
A=cv2.morphologyEx(A,cv2.MORPH_OPEN,np.ones((3,3)))
# the plate without the name: its own smooth colour, fitted from what lies around the letters
x0,x1,y0,y1=372,520,931,975
f=t.astype(np.float32);Y,X=np.mgrid[y0:y1,x0:x1];sub=f[y0:y1,x0:x1];ink=cv2.dilate(((sub[:,:,1]<185)).astype(np.uint8),np.ones((7,7)))>0
P=lambda x,y:np.stack([np.ones_like(x),x,y,x*y,x*x,y*y],-1)
u=(X-446)/75;v=(Y-953)/22;M=P(u,v)
w=cv2.GaussianBlur(ink.astype(np.float32),(0,0),1.6)[...,None];w=np.clip(w*1.6,0,1)
for c in range(3):
    k=np.linalg.lstsq(M[~ink],sub[:,:,c][~ink],rcond=None)[0];sub[:,:,c]=sub[:,:,c]*(1-w[...,0])+(M@k)*w[...,0]
d=cv2.distanceTransform((A<.5).astype(np.uint8),cv2.DIST_L2,5)
soft=np.clip(1-(d-4)/14,0,1);soft=soft*soft*(3-2*soft)
out=np.dstack([f[:,:,::-1],soft*255]).clip(0,255).astype(np.uint8);out[soft==0]=0
Image.fromarray(out).save(sys.argv[2],quality=90,method=6)
