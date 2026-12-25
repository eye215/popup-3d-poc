# colours for the slippers and the moon bag, one colour per point of the original mesh
import numpy as np,cv2
lin=lambda h:(lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.)
WHITE,SHADE,SOLE,BROWN,CHEEK,PEACH=map(lin,('FFF8F6','F6E2E0','FBEDE8','7A434B','FFB4BF','FFDCD2'))
Z=np.load('model/slip.npz');V=Z['V'].astype(float);d=np.array([0,-1,.55]);d/=np.linalg.norm(d);U=np.array([0,.55,1.]);U/=np.linalg.norm(U)
S=4;br=np.zeros((640*S,1000*S),'u1');ch=br.copy();no=br.copy()
q=lambda P:(np.array([[x/1.5+150,y/1.5+180] for x,y in P])*S).round().astype(int)
def curve(P,w,n=60):
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t/=t[-1];k=min(len(P)-1,4);c=[np.polyfit(t,P[:,i],k) for i in(0,1)];u=np.linspace(0,1,n);cv2.polylines(br,[q(np.stack([np.polyval(c[0],u),np.polyval(c[1],u)],1))],False,255,int(w/1.5*S),cv2.LINE_AA)
curve([(195,140),(204,170),(232,202),(275,221),(320,220),(360,203),(388,174),(398,148)],17)
curve([(626,133),(646,162),(676,184),(716,193),(755,186),(792,165),(815,132),(820,100)],17)
curve([(427,290),(440,322),(470,348),(515,361),(562,353),(596,328),(613,297),(615,280)],18)
for a,b in(((198,186),(176,203)),((232,214),(213,236)),((284,230),(277,256)),((347,222),(360,250)),((682,198),(676,231)),((742,196),(760,229)),((790,178),(815,202)),((822,146),(853,167))):cv2.line(br,tuple(int(v) for v in q([a])[0]),tuple(int(v) for v in q([b])[0]),255,int(17/1.5*S),cv2.LINE_AA)
for H in([(170,407),(128,372),(88,330),(76,290),(88,260),(115,247),(145,252),(168,277),(200,262),(235,264),(262,285),(270,315),(255,350),(215,382)],[(888,371),(835,350),(788,318),(774,285),(782,255),(808,235),(840,234),(868,250),(880,220),(908,203),(940,208),(962,240),(958,285),(925,335)]):cv2.fillPoly(ch,[q(H)],255,cv2.LINE_AA)
cv2.ellipse(no,tuple(int(v) for v in q([(515,288)])[0]),(int(76/1.5*S),int(50/1.5*S)),0,0,360,255,-1)
ch=cv2.dilate(ch,np.ones((9,9)));C=np.tile(WHITE,(len(V),1));DM=[np.load('model/slipD%d.npy'%s) for s in(1,-1)]
r=np.clip((V[:,2]+.262)/.05,0,1);C=SOLE+(WHITE-SOLE)*np.where(V[:,2]<-.185,0,1)[:,None]
for s,D in((1,DM[0]),(-1,DM[1])):
    k=np.where(V[:,0]*s>0)[0];P=V[k]-np.array([.485*s,-.3,0]);x=500+P[:,0]*1000;y=320-P@U*1000;ok=(x>1)&(x<998)&(y>1)&(y<638);k,P,x,y=k[ok],P[ok],x[ok],y[ok]
    vis=P@d>D[y.astype(int),x.astype(int)]-.035;xs=x if s>0 else 1000-x;g=lambda M:cv2.GaussianBlur(M,(5,5),0)[(y*S).astype(int),(xs*S).astype(int)]/255.*vis
    for M,c,a in((no,PEACH,.75),(ch,CHEEK,1),(br,BROWN,1)):m=(g(M)*a)[:,None];C[k]=C[k]*(1-m)+c*m
np.save('model/slipC.npy',C.astype('f4'))
# moon: pearl gold body, gold piping, gold star and chain. x,z in the plane, y is depth
Z=np.load('model/moon.npz');V,F=Z['V'].astype(float),Z['F'];print('moon parts by height');D=np.full((1000,1000),-9.,'f4')
P=V[F].mean(1);np.maximum.at(D.reshape(-1),(((.97-P[:,2])*500).astype(int).clip(0,999)*1000+((P[:,0]+1)*500).astype(int).clip(0,999)),-P[:,1])
D=np.where(D<-1,-.06,D);cv2.imwrite('model/moonrel.png',cv2.resize(np.clip((D+.06)/.12*255,0,255).astype('u1')[620:1000,280:880],None,fx=2,fy=2))
Z=np.load('model/mask.npz');V,F=Z['V'].astype(float),Z['F'];D=np.full((800,2000),-9.,'f4')
for w in([1/3]*3,[1,0,0],[0,1,0],[0,0,1]):
    P=(V[F]*np.array(w)[None,:,None]).sum(1);np.maximum.at(D.reshape(-1),(((.4-P[:,2])*1000).astype(int).clip(0,799)*2000+((P[:,0]+1)*1000).astype(int).clip(0,1999)),-P[:,1])
D=cv2.morphologyEx(D,cv2.MORPH_CLOSE,np.ones((5,5)));np.save('model/maskD.npy',D);D=np.maximum(D,-.2);cv2.imwrite('model/maskrel.png',np.clip(128+(D-cv2.GaussianBlur(D,(0,0),12))*9000,0,255).astype('u1'))
