# the empty kit: the designer's picture of the clear case, with the things in it taken out, new clear places and our own lip mask
# python3 kit/case.py <the picture> <kitjar.png> <out.png>
import sys,cv2,numpy as np
A=cv2.imread(sys.argv[1])[:,:,::-1].astype(float)/255;H,W=A.shape[:2];y,x=np.mgrid[0:H,0:W].astype(float)
S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));bell=lambda v,m,w:np.exp(-((v-m)/w)**2)
def rr(x0,y0,x1,y1,r):
    qx=abs(x-(x0+x1)/2)-(x1-x0)/2+r;qy=abs(y-(y0+y1)/2)-(y1-y0)/2+r;return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
SLOTS=[(510+c*216,364+r*256,510+c*216+204,364+r*256+242) for r in range(2) for c in range(3)]
doll=smin(rr(98,366,482,930,96),rr(212,700,482,988,60),40);jar=rr(524,892,774,1100,30)
drop=np.minimum(((x-1132)/76)**2+((y-350)/54)**2,((x-1078)/56)**2+((y-326)/46)**2) # the drop on the corner stays
# --- what is painted over: the tray between its outer edges, and the inside of the jar's place
tray=np.minimum(np.minimum(rr(88,354,492,934,96),rr(203,690,492,996,64)),rr(500,352,1156,874,40));cover=S(3,-3,np.minimum(tray,rr(532,897,768,1094,26)))*S(1.0,1.12,drop)
# --- the tray's own colour, read where nothing lies on it
g=cv2.GaussianBlur(A,(0,0),2);gr=np.abs(cv2.Laplacian(cv2.GaussianBlur(A,(0,0),3).mean(2),cv2.CV_64F));inn=(rr(90,356,1150,1110,60)<0)&(gr<.0009);ref=np.array([.755,.50,.58]);inn&=np.linalg.norm(g-ref,axis=2)<.12;u,v=(x-608)/608,(y-730)/400
B=np.stack([u*0+1,u,v,u*v,u*u,v*v],-1);w=np.linalg.lstsq(B[inn],g[inn],rcond=None)[0];floor=np.clip(B@w,.42,.9);floor=floor*.62+np.array([.965,.775,.84])*.38;haze=lambda cx,cy,sx,sy,q:np.exp(-(((x-cx)*np.cos(q)+(y-cy)*np.sin(q))/sx)**2-((-(x-cx)*np.sin(q)+(y-cy)*np.cos(q))/sy)**2)[...,None]
for cx,cy,sx,sy,q,a,c in((190,470,46,250,.42,.42,(1,.93,.97)),(400,760,30,190,.42,.30,(1,.92,.96)),(640,470,40,230,.5,.34,(1,.93,.97)),(900,600,60,300,.5,.30,(1,.90,.95)),(1090,720,34,230,.5,.34,(1,.93,.97)),(300,900,170,70,0,.22,(.93,.80,.93)),(820,380,300,50,0,.22,(.92,.80,.94))):floor=floor*(1-a*haze(cx,cy,sx,sy,q))+np.array(c)*a*haze(cx,cy,sx,sy,q)
print('tray points',inn.sum(),floor[600,300].round(2),floor[600,900].round(2))
floor=floor*(1-S(3,-3,rr(532,897,768,1094,26))[...,None]*.12*np.array([.8,1.2,1.1]))
C=A*(1-cover[...,None])+floor*cover[...,None]
# --- clear plastic places: a bright double rim, soft shade inside, light caught on the corners
def place(C,d,m):
    gy,gx=np.gradient(cv2.GaussianBlur(d,(0,0),2));l=(-gx*.6-gy*.8);lit=.45+.55*np.abs(l)**1.5
    d0=d;db=cv2.GaussianBlur(d,(0,0),14)
    def add(C,a,c):a=np.clip(a*m,0,1)[...,None];return C*(1-a)+np.array(c)*a
    C=add(C,S(1,-8,d)*(.04+.17*np.exp(np.minimum(db,0)/16)),(.58,.27,.40));C=add(C,S(0,-8,d)*np.exp(np.minimum(db,0)/22)*np.clip(-l,0,1)*.42,(1,.90,.95))
    C=add(C,bell(d,-4,4.5)*.16*(1+l),(1,.86,.92));C=add(C,bell(d,0,1.7)*.92*lit,(1,.93,.96));C=add(C,bell(d,-11,1.3)*.42*np.clip(.25+l,0,1),(1,.94,.97));C=add(C,bell(d,-9,3.2)*.34*np.clip(-l-.1,0,1),(1,.80,.88))
    C=add(C,bell(d,5,2.5)*.20*(1-lit),(.50,.22,.34));return add(C,bell(d,-7,3)*S(.90,.99,l)*.9+bell(d,-6,2.4)*S(.86,.99,-l)*.55,(1,1,1))
keep=S(1.0,1.12,drop)
for q in SLOTS:C=place(C,rr(*q,34),keep)
C=place(C,doll,keep);k=S(2,-2,rr(532,897,768,1094,26))
# --- the lip mask
J=cv2.imread(sys.argv[2],-1).astype(float);J[:,:,:3]*=J[:,:,3:]/255;J=cv2.warpAffine(J,np.float32([[.80,0,650-640*.80],[0,.80,1090-1090*.80]]),(W,H),flags=cv2.INTER_AREA).astype(float)/255;a=J[:,:,3:];j=J[:,:,2::-1];sh=cv2.GaussianBlur(np.roll(a[:,:,0],(10,5),(0,1)),(0,0),9)*k*.42;C=C*(1-sh[...,None])+np.array([.48,.18,.30])*sh[...,None];C=C*(1-a)+j
# --- the written name goes; the page writes its own
box=rr(236,1070,428,1131,4)<0;ink=box&(A[:,:,0]-A[:,:,1]>.085)&(y>1072);ink=cv2.dilate(ink.astype('u1'),np.ones((9,9)));T=cv2.inpaint((C.clip(0,1)*255).astype('u1'),ink,7,cv2.INPAINT_TELEA)/255.;T=cv2.GaussianBlur(T,(0,0),5);e=cv2.GaussianBlur(ink.astype(float),(0,0),1.5)[...,None];C=C*(1-e)+T*e
cv2.imwrite(sys.argv[3],(C.clip(0,1)*255).round().astype('u1')[:,:,::-1])
