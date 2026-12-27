# the mint set: snowflake cape (top 18), snowflake skirt (bottom 17) and the round snowflake bag carried in the hand (bag 8), from three Meshy models (about 50 MB each, too big for the repository).
# python3 -I village-art/ddalba/wear/mint/fit.py CAPE.glb SKIRT.glb BAG.glb   from the top of the repository -> public/village-ddalba/mint/: mint-1.bin, cape.webp, skirt.webp, bag.webp
import sys,os;sys.path.insert(0,'village-art/ddalba/wear')
from meshy import *
O=V+'mint/';os.makedirs(O,exist_ok=True);lum=lambda c:c@[.3,.59,.11]
rel=lambda l,k,a,b,e=.8:np.clip(l/np.median(l[k]),a,b)[:,None]**e
# --- the cape. It moves the way the strawberry fur cape does
def capepaint(c,q):
    l=lum(c);g=sm(2,16,c[:,1]-c[:,0]);r=l/np.median(l[g>.9]);r=np.where(r>1.12,1,r) # the thin light lines are not in the drawing
    # a light line inside the cloth is cloth again; the snowflake, the fleece and the cords stay
    flake=(np.hypot(q[:,0]-.45,q[:,1]-.0)<.25)&(q[:,2]>0);f=(abs(q[:,0])<.36)&(q[:,2]>.1);low=cKDTree(q[::7]).query(q,40,workers=-1)[1];near=g[::7][low].mean(1);g=np.where(~flake&~f&(near>.62),1,g)[:,None]
    r=np.where((g[:,0]>.99)&(l>np.median(l[g[:,0]>.9])*1.12),1,r);fl=(flake&(g[:,0]<.5))*1.;return made(A([158,192,174.])*(np.clip(r,.8,1.12)**.9*grain(q,70,.045))[:,None]*g+A([255,246,238.])*rel(l,g[:,0]<.1,.80,1.04,.8)*grain(q,34,.03)[:,None]*(1-g),(fl,PATENT))
p,f,c=glb(sys.argv[1]);m=light(p,f,c,13000);v,vm,ix,uv=picture(m,p,f,c,capepaint,1024,O+'cape-2.webp',.26)
q=v*[.505,.395,.485]+[0,.845,.150]
b=open(V+'cape/cape-1.bin','rb').read();n=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+n])['Cape'];cut=lambda k,t,w:np.frombuffer(b[4+n+h[k][0]:4+n+sum(h[k])],t).reshape(-1,w);k=h['plain'];cp=A(h['b'][:3])+cut('p','<u2',3)/65535*A(h['b'][3:]);cw=cut('w','u1',8);w=np.zeros((len(cw),len(NAMES)))
for j in range(4):np.add.at(w,(np.arange(len(cw)),cw[:,j]),cw[:,4+j]/255)
d,i=cKDTree(cp[:k]).query(q,10);x=1/(d+.01);x/=x.sum(1)[:,None];jw=(w[:k][i]*x[...,None]).sum(1);E=m.edges_unique;dg=np.maximum(np.bincount(E.ravel(),minlength=len(v)),1)[:,None]
for _ in range(10):z=np.zeros_like(jw);np.add.at(z,E[:,0],jw[E[:,1]]);np.add.at(z,E[:,1],jw[E[:,0]]);jw=.4*jw+.6*z/dg
f0=cut('i','<u2',3).astype(int);f0=f0[(f0>=k).all(1)]-k # the white top under it
put('MintCape',np.r_[q[vm],cp[k:]],np.r_[n4(normals(q[vm],ix)),cut('n','i1',4)[k:]],np.r_[uv,np.zeros((len(cp)-k,2))],np.r_[ix,f0+len(vm)],np.r_[pack(jw[vm]),cw[k:]],np.r_[np.tile(A([255,255,255,150],'u1'),(len(vm),1)),cut('c','u1',4)[k:]],len(vm))
# --- the skirt
def caps(m):
    c=m.triangles_center;r=np.hypot(c[:,0],c[:,2]);return(r<.42)&(abs(m.face_normals[:,1])>.6)|(c[:,1]<-.45)&(r<.62)
def skirtpaint(c,q):
    l=lum(c);hem=sm(-.40,-.46,q[:,1]);band=(q[:,1]<-.12)&(q[:,1]>-.47);md=np.median(l[~band]);fl=(band*sm(md*1.10,md*1.22,l)*(1-hem))[:,None];hem=hem[:,None];r=l/md;r=np.where((r>1.05),1,r)
    return made((A([248,238,230.])*(np.clip(r,.75,1)*grain(q,60,.012))[:,None]*(1-fl)+A([222,222,228.])*fl)*(1-hem)+A([255,251,247.])*grain(q,30,.018)[:,None]*hem,(fl[:,0]*(1-hem[:,0]),PATENT))
p,f,c=glb(sys.argv[2]);m=light(p,f,c,11000,caps);v,vm,ix,uv=picture(m,p,f,c,skirtpaint,1024,O+'skirt-2.webp',.24)
y=v[:,1];Y=np.interp(y,[-.683,.683],[.335,.800]);YS_=np.linspace(-.683,.683,24);R=A([np.percentile(np.hypot(v[:,0],v[:,2])[abs(y-t)<.05],90) if (abs(y-t)<.05).sum()>4 else np.nan for t in YS_]);ok=~np.isnan(R);rs=np.interp(y,YS_[ok],R[ok]);YS=[.335,.39,.48,.57,.66,.75,.80]
for k,X,Zr in(('MintSkirt',[.350,.352,.322,.290,.250,.198,.178],[.330,.332,.300,.262,.222,.164,.144]),('MintSkirtU',[.350,.346,.280,.225,.196,.178,.168],[.330,.318,.245,.196,.165,.142,.134])):
    q=np.c_[v[:,0]/rs*np.interp(Y,YS,X),Y,v[:,2]/rs*np.interp(Y,YS,Zr)+.152];put(k,q[vm],n4(normals(q[vm],ix)),uv,ix,pack(bones('BotFrill',q))[vm])
# --- the bag: pearly, paler towards the clear rim, its beads in the left hand
def bagpaint(c,q):
    l=lum(c);bead=sm(5,25,c[:,0]-c[:,2])[:,None];r=np.hypot(q[:,0],q[:,1]+.24);wh=(sm(205,232,c.min(1))*(r<.56))[:,None];t=sm(.10,.66,r)[:,None];o=A([186,180,240.])*(1-t)+A([240,228,248.])*t;o=o*(1-wh)+A([255,255,255.])*wh
    gold=sm(.62,.50,c[:,2]/np.maximum(c[:,0],1))[:,None];return made(o*(1-bead)+bead*(A([255,240,226.])*(1-gold)+A([236,186,104.])*gold),(1-bead[:,0],GLASS),((1-gold[:,0])*bead[:,0],PATENT),(gold[:,0]*bead[:,0],METAL))
p,f,c=glb(sys.argv[3]);m=light(p,f,c,6000);v,vm,ix,uv=picture(m,p,f,c,bagpaint,512,O+'bag-2.webp',.15)
a=.55;R=A([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);q=(v*.185)@R.T;q+=A([.425,.632,.225])-A([0,.93*.185,0]);thing('BagSnow',q,vm,ix,uv,'Hand.L',z=[0]*5)
save(O+'mint-1.bin')
