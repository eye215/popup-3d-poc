import numpy as np,cv2
lin=lambda h:(lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4))(np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.)
CREAM,PINK,TIE,BROWN=map(lin,('FFF0E6','FFD0C8','FFC5BC','7A434B'));K=1.0943
V=np.load('model/mask.npz')['V'].astype(float);D=np.load('model/maskD.npy');q=lambda P:np.array([[x*K,y*K-1120] for x,y in P]).round().astype(int)
L=[(780,1122),(680,1122),(580,1145),(500,1185),(440,1255),(410,1340),(408,1420),(430,1490),(480,1535),(570,1558),(660,1545),(740,1505),(820,1455)]
def smooth(P,n=12):
    P=np.array(P,float);m=len(P);o=[]
    for i in range(m):
        a,b,c,d=P[i-1],P[i],P[(i+1)%m],P[(i+2)%m]
        for t in np.arange(n)/n:o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o
out=smooth([(916,1131)]+L+[(916,1432)]+[(1832-x,y) for x,y in L[::-1]]);inn=np.zeros((800,2000),'u1');cv2.fillPoly(inn,[q(out)],255,cv2.LINE_AA);inn=cv2.erode(inn,cv2.getStructuringElement(2,(23,23)));inn=cv2.GaussianBlur(inn,(5,5),0)
br=np.zeros((800,2000),'u1');A=[(518,1310),(535,1345),(570,1375),(615,1387),(660,1380),(705,1352),(750,1302)];T=[((530,1343),(495,1358)),((557,1372),(536,1402)),((600,1388),(592,1424)),((641,1388),(648,1422)),((692,1370),(710,1398)),((726,1337),(755,1355))]
for m in(0,1):
    f=lambda p:(1832-p[0],p[1]) if m else p
    P=np.array([f(p) for p in A],float);t=np.linspace(0,1,7);u=np.linspace(0,1,60);cv2.polylines(br,[q(np.stack([np.polyval(np.polyfit(t,P[:,i],4),u) for i in(0,1)],1))],False,255,17,cv2.LINE_AA)
    for a,b in T:cv2.line(br,tuple(map(int,q([f(a)])[0])),tuple(map(int,q([f(b)])[0])),255,17,cv2.LINE_AA)
x=((V[:,0]+1)*1000).astype(int).clip(0,1999);y=((.4-V[:,2])*1000).astype(int).clip(0,799);g=lambda M:M[y,x][:,None]/255.;vis=(-V[:,1]>D[y,x]-.02)[:,None]
C=np.tile(PINK,(len(V),1));C[np.abs(V[:,0])>.655]=TIE;C=C+(CREAM-C)*g(inn);C=C+(BROWN-C)*g(cv2.GaussianBlur(br,(3,3),0))*vis;np.save('model/maskC.npy',C.astype('f4'))
# moon
Z=np.load('model/moon.npz');V,F=Z['V'].astype(float),Z['F'];S=np.zeros((2000,2000),'u1');P=np.stack([(V[:,0]+1)*1000,(.97-V[:,2])*1000],1).astype('i4')
for t in P[F]:cv2.fillConvexPoly(S,t,255)
E=cv2.morphologyEx(S,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(61,61)));n,lab,st,ce=cv2.connectedComponentsWithStats(E);o=np.argsort(-st[1:,4])+1;moon=(lab==o[0]).astype('u1');dt=cv2.distanceTransform(moon,2,5);print('pieces',n-1,st[o[:3],4])
G0,G1,G2,G3,GOLD=map(lin,('FFF3D6','FFDCA0','FFCBA8','F9BE68','F8C880'));x,y=P[:,0].clip(0,1999),P[:,1].clip(0,1999);cx,cy=ce[o[0]];u=(V[:,0]*1000+1000-cx)/310;v=(y-cy)/310
w=.5+.5*np.sin(u*2.6+v*3.4+.6*np.sin(v*5));w2=np.clip(.5+.5*np.sin(u*4.3-v*2.2+1.3),0,1)**2;k=np.clip((v+.75)/1.5,0,1)
B=G0*(1-k)[:,None]+G1*k[:,None];B=B+(G2-B)*(w2*.65)[:,None];B=B+(G3-B)*((1-w)*.45*k)[:,None];B=B+(lin('FFE3EC')-B)*(np.clip(w-.75,0,1)*1.6)[:,None]
m=np.clip((dt[y,x]-17)/5,0,1)[:,None];C=np.tile(GOLD,(len(V),1));C=C+(B-C)*m;np.save('model/moonC.npy',C.astype('f4'))
