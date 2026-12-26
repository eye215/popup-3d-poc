# cuts the fruit, crown and snowflake out of originals/fireworks.webp. Run from the repository root; writes public/village-ddalba/fireworks-1.webp (1024 x 1024, places as in fireworks.js)
import numpy as np,cv2
from PIL import Image
im=np.array(Image.open('village-art/originals/fireworks.webp').convert('RGB'));BG=np.array([121.,80,121]);OUT='public/village-ddalba/'
def solid(box,poly=None,glow=5,grow=0): # a thing with a clear edge: grabCut inside a rough outline
    x0,y0,x1,y1=box;c=im[y0:y1,x0:x1].copy();h,w=c.shape[:2];m=np.full((h,w),cv2.GC_BGD,np.uint8);p=np.array(poly or [(2,2),(w-3,2),(w-3,h-3),(2,h-3)],np.int32);cv2.fillPoly(m,[p],cv2.GC_PR_FGD)
    k=np.zeros((h,w),np.uint8);cv2.fillPoly(k,[p],1);core=cv2.erode(k,np.ones((3,3),np.uint8),iterations=max(2,int(min(h,w)*(.10 if poly else .3))));m[core>0]=cv2.GC_FGD
    if not poly:m[core>0]=cv2.GC_PR_FGD;d=np.abs(c.astype(float)-BG).sum(2);m[(d<45)]=cv2.GC_BGD;m[(d>190)]=cv2.GC_FGD
    cv2.grabCut(c[:,:,::-1].copy(),m,None,np.zeros((1,65)),np.zeros((1,65)),5,cv2.GC_INIT_WITH_MASK);a=((m==1)|(m==3)).astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(a);a=(l==1+st[1:,4].argmax()).astype(np.uint8);a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));f=a.copy();cs,_=cv2.findContours(a,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(f,cs,-1,1,-1)
    A=cv2.GaussianBlur(f.astype(np.float32),(0,0),.8);return np.dstack([c.astype(float)*A[:,:,None],A*255])
def traced(x0,y0,n,p): # an outline followed by hand, for things that lie on top of bright rays
    k=8;m=np.zeros((n*k,n*k),np.uint8);p=np.array(p,float);cv2.fillPoly(m,[(p*k).astype(np.int32)],1);A=cv2.GaussianBlur(cv2.resize(cv2.GaussianBlur(m.astype(np.float32),(0,0),k*.9),(n,n),interpolation=cv2.INTER_AREA),(0,0),.4)
    c=im[y0:y0+n,x0:x0+n].astype(float);b=np.array([p.min(0)-3,p.max(0)+3]).clip(0,n).astype(int);return np.dstack([c*A[:,:,None],A*255])[b[0,1]:b[1,1],b[0,0]:b[1,0]]
def light(box,keep=None): # glowing lines: what is brighter than the purple behind them
    x0,y0,x1,y1=box;c=im[y0:y1,x0:x1].astype(float);d=np.clip(c-BG,0,None);a=np.clip((d.max(1 if 0 else 2)-14)/110,0,1);
    if keep is not None:a=a*keep(*np.meshgrid(np.arange(x1-x0),np.arange(y1-y0)))
    # colour that, laid over the purple, gives the picture again
    F=np.clip(BG+(c-BG)/np.maximum(a,.12)[:,:,None],0,255);return np.dstack([F*a[:,:,None],a*255])
def over(b,t,x,y):h,w=t.shape[:2];r=b[y:y+h,x:x+w];r[:]=t+r*(1-t[:,:,3:]/255)
S={}
S['berry']=traced(505,30,212,[(12,61),(30,47),(24,40),(40,37),(56,31),(76,36),(91,44),(94,24),(104,8),(114,12),(104,30),(101,45),(118,35),(134,30),(144,37),(160,38),(162,47),(178,59),(158,61),(170,82),(172,100),(166,122),(152,144),(134,170),(112,192),(100,204),(88,194),(66,172),(44,150),(26,126),(17,104),(19,82),(30,64)])
S['moon']=solid((862,30,1055,228),[(146,2),(166,2),(174,30),(188,70),(186,112),(160,155),(115,184),(70,186),(30,172),(4,144),(10,136),(60,146),(110,124),(138,86),(150,40),(142,20)])
fruit=solid((526,408,640,505),[(4,30),(28,10),(48,14),(60,24),(66,44),(74,62),(92,46),(90,14),(98,6),(108,20),(112,50),(98,78),(70,92),(44,90),(34,80),(14,68),(8,50)])
c=im[345:530,495:670].astype(float);yy,xx=np.mgrid[:185,:175];line=np.clip((c[:,:,1]-150)/62,0,1);gem=np.maximum(np.hypot(xx-88,yy-20)<13,np.hypot(xx-88,yy-51)<6);inside=np.clip((91-np.hypot(xx-88,(yy-92)*.98))/6,0,1)*(1-np.clip((yy-160)/14,0,1)) # the crown's pale lines and its gems, not the rays behind
line=np.maximum(line,gem)*inside;soft=cv2.GaussianBlur(line,(0,0),3)*.55;a=np.maximum(line,soft);crown=np.dstack([(c*line[:,:,None]+np.array([255.,120,170])*(a-line)[:,:,None]),a*255]);over(crown,fruit,31,63);S['royal']=crown
flake=light((188,625,508,920),lambda x,y:1.*(np.hypot(x-161,y-147)<160)*np.prod([np.hypot(x-a,y-b)>r for a,b,r in((79,38,19),(299,155,19),(69,254,18),(242,45,17),(17,138,16),(248,251,16),(46,70,7),(98,45,6))],0))
for b in((325,668,378,730),(258,695,312,752),(390,700,442,754),(258,786,316,852),(386,786,440,848),(316,818,370,878)):over(flake,solid(b),b[0]-188,b[1]-625)
S['flake']=flake
S['gemberry']=traced(138,464,90,[(34,15),(41,18),(44,22),(47,12),(53,19),(54,25),(61,14),(61,22),(69,22),(67,28),(78,33),(70,36),(72,46),(66,59),(52,71),(38,78),(29,82),(24,74),(20,62),(18,48),(20,36),(26,27),(38,23)])
S['gembanana']=traced(222,470,90,[(50,16),(54,11),(59,13),(60,20),(68,29),(73,42),(70,56),(60,69),(46,78),(33,81),(20,77),(11,70),(12,65),(17,64),(30,58),(42,51),(50,42),(54,30),(54,21)])
S['strawberry']=traced(1100,705,100,[(11,40),(17,33),(28,31),(23,20),(36,25),(43,12),(48,24),(63,16),(58,28),(69,31),(76,39),(79,52),(76,68),(70,82),(63,88),(54,85),(38,76),(27,66),(21,54),(22,45),(26,41)])
S['banana']=traced(1170,700,100,[(58,15),(63,11),(68,13),(69,20),(77,29),(82,42),(80,58),(71,73),(57,84),(40,89),(24,87),(14,81),(12,76),(16,73),(30,68),(44,61),(54,52),(61,40),(63,28),(62,20)])
PLACE=dict(flake=(0,0,512,512),royal=(512,0,512,512),berry=(0,512,384,384),moon=(384,512,384,384),strawberry=(768,512,256,256),banana=(768,768,256,256),gemberry=(0,896,128,128),gembanana=(128,896,128,128))
atlas=np.zeros((1024,1024,4),np.float32)
for k,(x,y,w,h) in PLACE.items():
    t=S[k];s=min((w-8)/t.shape[1],(h-8)/t.shape[0]);t=np.clip(cv2.resize(t.astype(np.float32),(int(t.shape[1]*s),int(t.shape[0]*s)),interpolation=cv2.INTER_CUBIC),0,255);a,b=x+(w-t.shape[1])//2,y+(h-t.shape[0])//2;atlas[b:b+t.shape[0],a:a+t.shape[1]]=t
A=atlas[:,:,3:];o=np.dstack([np.where(A>0,atlas[:,:,:3]*255/np.maximum(A,1),0),A]).clip(0,255).round().astype('u1');Image.fromarray(o).save(OUT+'fireworks-1.webp',quality=88,method=6)
