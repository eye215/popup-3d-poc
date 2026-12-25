import numpy as np,cv2
Z=np.load('model/slip.npz');V,F=Z['V'],Z['F'];d=np.array([0,-1,.55]);d/=np.linalg.norm(d);U=np.array([0,.55,1.]);U/=np.linalg.norm(U)
def depth(sx,W=1000,H=640):
    c=np.array([.485*sx,-.3,0]);D=np.full(W*H,-9.)
    for w in([1,0,0],[0,1,0],[0,0,1],[1/3]*3,[.5,.5,0],[0,.5,.5],[.5,0,.5]):
        P=(V[F]*np.array(w)[None,:,None]).sum(1)-c;x=(W/2+P[:,0]*W).round().astype(int);y=(H/2-P@U*W).round().astype(int);k=(x>=0)&(x<W)&(y>=0)&(y<H);np.maximum.at(D,y[k]*W+x[k],(P@d)[k])
    D=D.reshape(H,W);return cv2.morphologyEx(D.astype('f4'),cv2.MORPH_CLOSE,np.ones((5,5)))
out=[]
for s in(1,-1):
    D=depth(s);np.save('model/slipD%d.npy'%s,D);D=np.maximum(D,-.6);r=D-cv2.GaussianBlur(D,(0,0),9);out.append(np.clip(128+r*14000,0,255).astype('u1'))
A=np.hstack([o[180:470,150:850] for o in out]);cv2.imwrite('model/look.png',cv2.resize(A,None,fx=1.5,fy=1.5,interpolation=3))
