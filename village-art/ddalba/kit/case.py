# the empty kit: the designer's picture of the clear case, with the things in it taken out, new clear places and our own lip mask
# python3 kit/case.py <the picture> <kitjar.png> <out.png> [set]
import sys,cv2,numpy as np
A=cv2.imread(sys.argv[1])[:,:,::-1].astype(float)/255;H,W=A.shape[:2];y,x=np.mgrid[0:H,0:W].astype(float)
S=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1));bell=lambda v,m,w:np.exp(-((v-m)/w)**2)
def rr(x0,y0,x1,y1,r):
    qx=abs(x-(x0+x1)/2)-(x1-x0)/2+r;qy=abs(y-(y0+y1)/2)-(y1-y0)/2+r;return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
SLOTS=[(510+c*216,364+r*256,510+c*216+204,364+r*256+242) for r in range(2) for c in range(3)]
if len(sys.argv)>4:SLOTS=[(510,364,770,862)]+[(782+c*188,364+r*256,958+c*188,364+r*256+242) for r in range(2) for c in range(2)] # 'set': one big place for a set of clothes; only this part of the picture is kept
doll=smin(rr(98,366,482,930,96),rr(212,700,482,988,60),40);jar=rr(524,892,774,1100,30)
drop=np.minimum(((x-1132)/76)**2+((y-350)/54)**2,((x-1078)/56)**2+((y-326)/46)**2) # the drop on the corner stays
spoon=rr(787,892,855,1100,33)
# --- the spoon, the mirror and the sparkles are cut out of the picture and stay
def cut():
    x0,y0,x1,y1=770,870,1170,1130;c=(A[y0:y1,x0:x1,::-1]*255).round().astype('u1');m=np.full(c.shape[:2],cv2.GC_BGD,np.uint8);P=lambda p,v:cv2.fillPoly(m,[np.int32(p)-[x0,y0]],v);E=lambda cx,cy,a,b,v:cv2.ellipse(m,(cx-x0,cy-y0),(a,b),0,0,360,v,-1);L=lambda a,b,w:cv2.line(m,(a[0]-x0,a[1]-y0),(b[0]-x0,b[1]-y0),cv2.GC_FGD,w)
    E(820,935,24,38,cv2.GC_PR_FGD);P([(808,965),(832,965),(840,1085),(800,1085)],cv2.GC_PR_FGD);P([(912,930),(930,898),(970,888),(1012,905),(1060,895),(1098,920),(1100,965),(1060,1020),(1000,1042),(978,1105),(936,1105),(930,1070),(950,1020),(925,985)],cv2.GC_PR_FGD)
    E(820,933,13,24,cv2.GC_FGD);L((820,960),(819,1075),8);P([(930,940),(945,912),(975,906),(1010,925),(1060,912),(1086,935),(1080,970),(1050,1005),(985,1020),(945,985)],cv2.GC_FGD);L((972,1025),(955,1085),20)
    cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);f=np.zeros((H,W));f[y0:y1,x0:x1]=(m==1)|(m==3);f=cv2.GaussianBlur(cv2.GaussianBlur(cv2.erode(f,np.ones((3,3))),(0,0),2),(0,0),.8);return S(.35,.75,f)
things=cut()
# --- the mirror's place stays as drawn; everything else behind the glass takes its pink
mir=rr(864,885,1156,1112,44);own=S(3,-3,mir);inside=(rr(884,906,1136,1096,30)<0)&(cv2.dilate(things,np.ones((41,41)))<.01)&(A.min(2)<.62);PINK=np.median(A[inside],0);print('mirror pink',(PINK*255).round(),inside.sum())
low=cv2.GaussianBlur(A.mean(2)*inside,(0,0),22)/(cv2.GaussianBlur(inside.astype(float),(0,0),22)+1e-6);print('its light, dark to bright',np.percentile(low[inside],[5,50,95]).round(3))
tray=np.minimum(np.minimum(rr(88,354,492,934,96),rr(203,690,492,996,64)),rr(500,352,1156,1106,46));drops=S(1.0,1.12,drop);cover=S(3,-3,tray)*drops*(1-own)
win=np.zeros((H,W));cv2.fillPoly(win,[np.int32([(84,940),(80,440),(92,392),(130,358),(430,354),(500,338),(580,322),(700,320),(1020,324),(1168,400),(1176,1040),(1150,1080),(1080,1112),(960,1128),(800,1128),(640,1116),(505,1086),(490,1010),(440,1000),(230,996),(190,950)])],1);win=cv2.GaussianBlur(win,(0,0),3)*drops;floor=np.maximum(win,own*drops);win=win*(1-own)
q=(win*(1-things))[...,None]+1e-4;low=cv2.GaussianBlur(A*q,(0,0),16)/cv2.GaussianBlur(q[:,:,0],(0,0),16)[...,None];C=A*(1-win[...,None])+np.clip(A*PINK/low,0,1)*win[...,None] # the narrow strips round the places keep their own light, in the same pink
C=C*(1-cover[...,None])+PINK*cover[...,None]
# --- clear plastic places: a bright double rim, soft shade inside, light caught on the corners
def place(C,d,m):
    gy,gx=np.gradient(cv2.GaussianBlur(d,(0,0),2));l=(-gx*.6-gy*.8);lit=.45+.55*np.abs(l)**1.5
    d0=d;db=cv2.GaussianBlur(d,(0,0),14)
    def add(C,a,c):a=np.clip(a*m,0,1)[...,None];return C*(1-a)+np.array(c)*a
    C=add(C,S(1,-8,d)*(.26*np.exp(np.minimum(db,0)/18)),(.70,.27,.38));C=add(C,S(0,-8,d)*np.exp(np.minimum(db,0)/22)*np.clip(-l,0,1)*.16,(1,.82,.87))
    C=add(C,bell(d,-4,4.5)*.15*(1+l),(1,.84,.90));C=add(C,bell(d,0,1.5)*.95*lit,(1,.93,.95));C=add(C,bell(d,-11,1.2)*.42*np.clip(.25+l,0,1),(1,.94,.97));C=add(C,bell(d,-9,3.4)*.36*np.clip(-l-.1,0,1),(1,.80,.88))
    C=add(C,bell(d,5,2.5)*.20*(1-lit),(.50,.22,.34));return add(C,bell(d,-7,3)*S(.88,.99,l)*.95+bell(d,-6,2.4)*S(.86,.99,-l)*.8,(1,1,1))
def glow(C,d,box,m): # the same light in every place: in from the top left, a slanted shine on the glass, a warm bounce at the bottom right
    x0,y0,x1,y1=box;u,v=(x-x0)/(x1-x0),(y-y0)/(y1-y0);q=(x-x0+(y-y0)*.62)/((x1-x0)+(y1-y0)*.62);g=S(0,-12,d)*m
    for a,c in((.13*S(.25,1,v)*S(1.1,.2,u),(.74,.28,.40)),(.50*np.exp(-(u/.62)**2-(v/.50)**2),(1,.82,.88)),(.38*np.exp(-((1-u)/.55)**2-((1-v)/.42)**2),(1,.78,.83)),(.34*S(.27,.33,q)*S(.52,.44,q)*S(1.05,.2,v),(1,.93,.96)),(.24*S(.555,.575,q)*S(.615,.60,q)*S(1.05,.2,v),(1,.93,.96))):a=(a*g)[...,None];C=C*(1-a)+np.array(c)*a
    return C
keep=S(1.0,1.12,drop)*(1-own)
for q in SLOTS:C=place(glow(C,rr(*q,34),q,keep),rr(*q,34),keep)
for d,q in((doll,(96,366,484,988)),(jar,(524,892,774,1100)),(spoon,(787,892,855,1100))):C=place(glow(C,d,q,keep),d,keep)
# --- a clear strawberry milk pink: every place is lifted by the same amount, so they stay one colour and the shines stay white
MILK=np.array([1.,.775,.835]);C=C*(1-floor[...,None])+(1-(1-C.clip(0,1))*((1-MILK)/(1-PINK)).clip(.12,1))*floor[...,None]
k=S(2,-2,jar)
sh=cv2.GaussianBlur(np.roll(things,(9,5),(0,1)),(0,0),7)*S(2,-2,spoon)*.34;C=C*(1-sh[...,None])+np.array([.55,.20,.29])*sh[...,None];C=C*(1-things[...,None])+A*things[...,None]
# --- the lip mask
J=cv2.imread(sys.argv[2],-1).astype(float);J[:,:,:3]*=J[:,:,3:]/255;J=cv2.warpAffine(J,np.float32([[.80,0,650-640*.80],[0,.80,1090-1090*.80]]),(W,H),flags=cv2.INTER_AREA).astype(float)/255;a=J[:,:,3:];j=J[:,:,2::-1];sh=cv2.GaussianBlur(np.roll(a[:,:,0],(10,5),(0,1)),(0,0),9)*k*.42;C=C*(1-sh[...,None])+np.array([.55,.20,.29])*sh[...,None];C=C*(1-a)+j
# --- the written name goes; the page writes its own
box=rr(236,1070,428,1131,4)<0;ink=box&(A[:,:,0]-A[:,:,1]>.085)&(y>1072);ink=cv2.dilate(ink.astype('u1'),np.ones((9,9)));T=cv2.inpaint((C.clip(0,1)*255).astype('u1'),ink,7,cv2.INPAINT_TELEA)/255.;T=cv2.GaussianBlur(T,(0,0),5);e=cv2.GaussianBlur(ink.astype(float),(0,0),1.5)[...,None];C=C*(1-e)+T*e
if len(sys.argv)>4:C=C[340:880,490:1170]
cv2.imwrite(sys.argv[3],(C.clip(0,1)*255).round().astype('u1')[:,:,::-1])
