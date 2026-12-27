"""Where the rabbit, flower, cupcake and cherry bags hang: in front like the first three bags, not over the hanging arm, and as deep as each outfit is thick.
python3 village-art/ddalba/wear/bag_paths.py meshes.json     meshes.json: {o:{name:{p,n,i,u}}} of the loaded page, base64 (MODELS after the page has opened, see README)
-> public/village-ddalba/bagpaths-1.js: per bag and outfit the depth of the bag and the line of its chain; bagline.js makes the beads and the cord from it."""
import numpy as np,json,base64,sys
from scipy.spatial import ConvexHull
M=json.load(open(sys.argv[1]))['o'];D=lambda k,t:np.frombuffer(base64.b64decode(M[k][t]),dict(p='f4',i='u2',n='i1',u='f4')[t]).reshape(-1,dict(p=3,i=3,n=4,u=2)[t])
G=240;gx=np.linspace(-.45,.45,G);gy=np.linspace(.35,1.10,G);DX=-.115
def front(ms):
    z=np.full((G,G),-9.)
    for p,f in ms:
        for a,b,c in p[f]:
            x0,x1=np.searchsorted(gx,[min(a[0],b[0],c[0]),max(a[0],b[0],c[0])]);y0,y1=np.searchsorted(gy,[min(a[1],b[1],c[1]),max(a[1],b[1],c[1])])
            if x1<=x0 or y1<=y0:continue
            X,Y=np.meshgrid(gx[x0:x1],gy[y0:y1]);d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
            if abs(d)<1e-12:continue
            u=((b[1]-c[1])*(X-c[0])+(c[0]-b[0])*(Y-c[1]))/d;v=((c[1]-a[1])*(X-c[0])+(a[0]-c[0])*(Y-c[1]))/d;m=(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6);q=u*a[2]+v*b[2]+(1-u-v)*c[2];s=z[y0:y1,x0:x1];s[m]=np.maximum(s[m],q[m])
    return z
ARM=lambda c:(abs(c[:,0])>.245-.25*(c[:,1]-.75).clip(0,1))&(c[:,1]>.50)&(c[:,1]<1.02)
def noarm(p,f):return p,f[~ARM(p[f].mean(1))]
o=lambda k:(D(k,'p').astype(float),D(k,'i').astype(int))
B=o('ChBody');bb=D('ChBody','n')[:,3].astype(int);uu=D('ChBody','u');mk=lambda s:(B[0],B[1][s[B[1]].all(1)])
knit=noarm(*mk((uu[:,0]>=.5)&(uu[:,0]<.75)&(abs(bb)<100)));y,z_=B[0][:,1],B[0][:,2]
ball=mk((uu[:,0]<0)&(abs(bb)<30)&(y>.35)&(y<.80)&~((y>.74)&((y>.785)|(z_>.36))))
hood,pj,jeo=noarm(*o('TopHood')),noarm(*o('SetPj')),noarm(*o('Jeogori'))
OUT=[[knit,ball],[knit,o('BotFrill')],[hood,ball],[hood,o('BotFrill')],[pj]];JEO=[[jeo,o('HanSkirt')],[jeo,o('FrillSlim')]]
def around(ms,P,O,E2):
    S=P[0];d=np.array([E2[0]-S[0],E2[1]-S[1],0]);d/=np.linalg.norm(d);nn=np.array([-d[1],d[0],0]);Q=[]
    for p,f in ms:
        T=p[f];h=(T-S)@nn
        for a,b in((0,1),(1,2),(2,0)):
            m=(h[:,a]>0)!=(h[:,b]>0);t=h[m,a]/(h[m,a]-h[m,b]);Q.append(T[m,a]+(T[m,b]-T[m,a])*t[:,None])
    Q=np.concatenate(Q);uv=np.c_[(Q-S)@d,Q[:,2]];uv=uv[uv[:,0]>-.12];ctr=uv.mean(0);uE=np.array([(E2-S)@d,E2[2]]);al=np.r_[uv,[uE]];R=al[ConvexHull(al).vertices];v=R-ctr;R=R+v/np.linalg.norm(v,axis=1,keepdims=True)*.009
    R=np.r_[R,R[:1]];ln=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))];t=np.linspace(0,ln[-1],1200,endpoint=False);R=np.c_[np.interp(t,ln,R[:,0]),np.interp(t,ln,R[:,1])]
    a0=np.linalg.norm(R-[0,S[2]],axis=1).argmin();a1=np.linalg.norm(R-uE,axis=1).argmin();w=[R[np.arange(a0,a0+((a1-a0)%1200)+1)%1200],R[(a0-np.arange(((a0-a1)%1200)+1))%1200]];R=min(w,key=lambda r:r[:,1].min())
    st=np.linalg.norm(P[1]-P[0]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))];n=int(L[-1]/st);t=np.linspace(0,L[-1],n+1)[1:];r=np.c_[np.interp(t,L,R[:,0]),np.interp(t,L,R[:,1])];tt=np.gradient(r,axis=0);q=np.c_[tt[:,1],-tt[:,0]];q*=np.sign((q*(r-ctr)).sum(1).sum());q/=np.linalg.norm(q,axis=1,keepdims=True)
    X=S*[1,1,0]+r[:,:1]*d+r[:,1:]*[0,0,1];X[-1]=E2;return np.r_[X[::-1],P],np.r_[(q[:,:1]*d+q[:,1:]*[0,0,1])[::-1],O]
def line(ms,z,end,E2,dz):
    E1=end+[0,0,dz];S1=np.array([-.155,.975]);N=44;t=np.linspace(0,1,N);xy=S1+(E1[:2]-S1)*t[:,None];ix=np.searchsorted(gx,xy[:,0]);iy=np.searchsorted(gy,xy[:,1])
    zz=np.array([z[max(b-2,0):b+3,max(a-2,0):a+3].max() for a,b in zip(ix,iy)])+.010;zz[-1]=max(E1[2],zz[-1]);zz[0]=zz[1]-.004;h=[0]
    while h[-1]<N-1:a=h[-1];sl=(zz[a+1:]-zz[a])/(t[a+1:]-t[a]);h.append(a+1+int(np.argmax(sl)))
    return around(ms,np.c_[xy,np.interp(t,t[h],zz[h])],np.tile([0,0,1.],(N,1)),E2+[0,0,dz])
OLD=json.load(open(sys.argv[1]))['z'];Z={};L={}
for bag,ch in(('BagBunny','Chain4'),('BagFlower','Chain5'),('BagCup','ChainCup'),('BagCherry','ChainCup')):
    c=D(ch+'0','p').astype(float);E2,end=c[:6].mean(0),c[-6:].mean(0);z0=OLD[bag][0] if ch!='ChainCup' else OLD['BagCup'][0];s=np.array([DX,0,-z0]);E2,end=E2+s,end+s
    p=D(bag,'p').astype(float)+[DX,0,0];pf=front([(p*[1,1,-1],D(bag,'i').astype(int))]);Z[bag]=[]
    name=ch if ch!='ChainCup' else 'ChainCup'
    for oi,ms in enumerate(OUT+(JEO if ch in('Chain4','Chain5') else [])):
        z=front(ms);m=(pf>-9)&(z>-9);g=np.sort((z+pf)[m]);dz=float(g[int(len(g)*.93)]-.004)
        if oi<5:Z[bag].append(round(dz,4))
        else:dz=Z[bag][oi-5]
        if bag=='BagCup':continue # one chain for the two, by the cherries
        P,O=line(ms,z,end,E2,dz);L[(name if oi<5 else 'ChainJ'+ch[-1])+str(oi if oi<5 else oi-5)]=[np.round(P*1e4).astype(int).ravel().tolist(),np.round(O*100).astype(int).ravel().tolist()]
    print(bag,'was',OLD[bag],'now',Z[bag],'ends',E2.round(3),end.round(3))
Z['BagCup']=[max(a,b) for a,b in zip(Z['BagCup'],Z['BagCherry'])] and Z['BagCup']
open('public/village-ddalba/bagpaths-1.js','w').write('/* made by village-art/ddalba/wear/bag_paths.py */window.BAGLINE='+json.dumps(dict(dx=DX,z=Z,line=L),separators=(',',':'))+';\n')
