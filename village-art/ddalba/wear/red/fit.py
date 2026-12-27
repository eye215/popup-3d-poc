# the red duffle coat (top 17), its plaid skirt (bottom 16), the cherry bag (bag 7) and the red bow (head 8), from four Meshy models (30-60 MB each, too big for the repository).
# python3 -I village-art/ddalba/wear/red/fit.py COAT.glb SKIRT.glb CHERRY.glb BOW.glb   from the top of the repository -> public/village-ddalba/red/: red-1.bin (same layout as hanbok/clothes-1.bin), coat.webp, plaid.webp, cherry.webp, bow.webp.
import sys,os;sys.path.insert(0,'village-art/ddalba/wear')
from meshy import *
O=V+'red/';os.makedirs(O,exist_ok=True)
# --- the coat: its size is the file's; only the sleeves turn out onto the arms and are a little shorter
def coatpaint(c,q):
    l=c@[.3,.59,.11];ty=np.min([abs(q[:,1]-y) for y in(.285,-.02,-.345)],0);near=(q[:,2]>.18)&(abs(q[:,0])<.31)&(ty<.115)
    cream=near*sm(105,150,c[:,1]);wood=near*(abs(q[:,0])<.09)*sm(95,75,c[:,0]-c[:,1])*(1-cream);md=np.median(l[~near]);r=np.where(l>md*1.18,1,l/md).clip(.80,1.10)
    o=A([190,24,42.])*(r**1.1*grain(q,70,.055))[:,None];o=o*(1-cream[:,None])+np.minimum(c*A([1.04,1.04,1.02]),255)*cream[:,None];return made(o*(1-wood[:,None])+A([176,112,58.])*np.clip(l/70,.7,1.3)[:,None]*wood[:,None],(cream,SATIN),(wood,PATENT))
p,f,c=glb(sys.argv[1]);m=light(p,f,c,13000);v,vm,ix,uv=picture(m,p,f,c,coatpaint,1024,O+'coat-2.webp',.30)
S=A([.45,.45,.475]);off=A([0,.79,.165]);ax=abs(v[:,0]);sg=np.where(v[:,0]>0,1,-1);A0,A1=A([.47,.34]),A([.81,-.36]);B0,B1=A([.208,.930]),A([.366,.708]);dn=(A1-A0)*S[:2];ln=L(dn);dn/=ln;dt=B1-B0;lt=L(dt);dt/=lt;r=np.c_[ax,v[:,1]]*S[:2]-A0*S[:2];al=r@dn;pe=r@A([-dn[1],dn[0]])
q=v*S+off;arm=B0+al[:,None]*(lt/ln)*dt+pe[:,None]*.92*A([-dt[1],dt[0]]);w=sm(-.105,-.055,pe)*sm(-.10,.16,al)
q=np.c_[sg*(abs(q[:,0])*(1-w)+arm[:,0]*w),q[:,1]*(1-w)+arm[:,1]*w,q[:,2]]
coat=dec('Shearling','c','u1',4)[:,3]==150;CP,CW=P('Shearling'),W('Shearling');AR=sum(CW[:,ID[k+e]] for k in('UpperArm','Forearm','Hand') for e in('.L','.R'))
bw=bones('Shearling',q,coat&(AR<.55),8);ar=np.zeros_like(bw)
for g in(1,-1):
    k=sg==g;side=coat&(AR>.75)&(np.sign(CP[:,0])==g);t_=(al/ln).clip(0,1.1);T=P('Shearling')[side];TW=CW[side];ta=(np.c_[abs(T[:,0]),T[:,1]]-B0)@dt/lt;x_=np.linspace(0,1.1,23);R=np.stack([(TW*np.exp(-((ta-x)/.07)**2)[:,None]).sum(0) for x in x_]);R/=R.sum(1)[:,None]+1e-12;ar[k]=np.stack([np.interp(t_[k],x_,R[:,j]) for j in range(R.shape[1])],1) # everything at one length of the sleeve turns together
aw=(w*sm(-.02,.30,al/ln))[:,None];jw=bw*(1-aw)+ar*aw;E=m.edges_unique;dg=np.maximum(np.bincount(E.ravel(),minlength=len(v)),1)[:,None]
for _ in range(8):z=np.zeros_like(jw);np.add.at(z,E[:,0],jw[E[:,1]]);np.add.at(z,E[:,1],jw[E[:,0]]);jw=.4*jw+.6*z/dg
# under it, the top the shearling jacket has under it, in the brown of the skirt
u=dec('Shearling','u','<f4',2)[:,0]<0;ren=np.cumsum(u)-1;sf=dec('Shearling','i','<u2',3).astype(int);sf=ren[sf[u[sf].all(1)]];sp=P('Shearling')[u];sn=dec('Shearling','n','i1',4)[u];sc=dec('Shearling','c','u1',4)[u].copy();sc[:,:3]=(sc[:,:3]/255*A([128,70,58])).round()
def coatout(k,q):
    n=normals(q[vm],ix);pp=np.r_[q[vm],sp];put(k,pp,np.r_[n4(n),sn],np.r_[uv,np.zeros((len(sp),2))],np.r_[ix,sf+len(vm)],np.r_[pack(jw[vm]),dec('Shearling','w','u1',8)[u]],np.r_[np.tile(A([255,255,255,150],'u1'),(len(vm),1)),sc],len(vm))
coatout('Coat',q)
# over the wide skirts the lower half opens like an umbrella
k=(sm(.80,.60,q[:,1])*(1-w))[:,None];wide=q.copy();wide[:,[0,2]]=(q[:,[0,2]]-[0,.155])*(1+k*A([.36,.60]))+[0,.155];wide[:,0]+=sg*w*.06*sm(0,1,al/ln);coatout('CoatWide',wide)
# --- the skirt: the closed top and bottom go, the waist gets as narrow as the character's
def caps(m):
    c=m.triangles_center;r=np.hypot(c[:,0],c[:,2]);return(r<.44)&(abs(m.face_normals[:,1])>.6)|(c[:,1]<-.45)&(r<.72)
p,f,c=glb(sys.argv[2]);m=light(p,f,c,11000,caps);v,vm,ix,uv=picture(m,p,f,c,lambda c,q:np.clip(c*A([1.10,.90,.92])*grain(q,60,.05)[:,None],0,255),1024,O+'plaid-2.webp',.22)
y=v[:,1];Y=np.interp(y,[-.65,.65],[.300,.800]);rs=np.interp(y,[-.65,-.42,-.18,.06,.30,.53,.65],[.93,.945,.82,.735,.635,.52,.51]);full=lambda X,Zr:np.c_[v[:,0]/rs*np.interp(Y,*X),Y,v[:,2]/rs*np.interp(Y,*Zr)+.152]
YS=[.30,.39,.48,.57,.66,.75,.80]
for k,X,Zr in(('Plaid',[.385,.385,.345,.300,.250,.192,.176],[.365,.365,.325,.275,.225,.160,.142]),('PlaidU',[.385,.372,.285,.225,.196,.178,.168],[.360,.335,.245,.196,.165,.142,.134])):
    q=full((YS,X),(YS,Zr));put(k,q[vm],n4(normals(q[vm],ix)),uv,ix,pack(bones('BotFrill',q))[vm])
# --- the cherries hang where the cupcake bag hangs, on its chains; z: how far they move for each outfit
def cherrypaint(c,q):
    l=c@[.3,.59,.11];g=sm(-10,15,c[:,1]-c[:,0])[:,None];return made(A([196,16,38.])*(1-g)*np.clip(l/np.median(l[g[:,0]<.1]),.85,1.15)[:,None]+g*A([112,142,82.])*np.clip(l/np.median(l[g[:,0]>.9]),.8,1.2)[:,None],(1-g[:,0],PATENT),(g[:,0],SATIN))
p,f,c=glb(sys.argv[3]);m=light(p,f,c,5000);v,vm,ix,uv=picture(m,p,f,c,cherrypaint,512,O+'cherry-2.webp',.18)
t=open(V+'bags/cup-1.bin','rb').read();n=struct.unpack('<I',t[:4])[0];z=json.loads(t[4:4+n])['BagCup']['z'];q=v*.132+[.285,.681,.420]
thing('BagCherry',q,vm,ix,uv,'Chest',z=z)
# --- the bow: on every hair where the ribbon pin sits, on the side ponytail (3) at the tie
def pin(h):
    for w_ in('hairs-1.js','wear-12.js'):
        t=open(V+w_).read();i=t.find(f'"PinBow{h}"')
        if i<0:continue
        o=json.JSONDecoder().raw_decode(t[t.index('{',i):])[0];r=base64.b64decode(o['p']);return A(o['b'][:3])+np.frombuffer(r,'<u2').reshape(-1,3)/65535*A(o['b'][3:]) if 'b' in o else np.frombuffer(r,'<f4').reshape(-1,3).astype(float)
unit=lambda a:a/L(a)
p,f,c=glb(sys.argv[4]);m=light(p,f,c,3000);v,vm,ix,uv=picture(m,p,f,c,lambda c,q:made(np.tile(A([204,24,44.]),(len(c),1))*np.clip((c@[.3,.59,.11])/np.median(c@[.3,.59,.11]),.85,1.12)[:,None],(np.ones(len(c)),SATIN)),512,O+'bow-2.webp',.25)
for h in range(8):
    b=pin(h);hi=b[b[:,1]>np.percentile(b[:,1],45)];at=hi.mean(0);spots=[(at,(at-[0,1.22,.05])*[1,.75,1],[.93,-.32,0],.155)]
    if h==3:spots=[(A([.350,1.212,.175]),[.42,.05,.90],[.90,.22,-.40],.150),(A([.277,1.230,-.235]),[.25,.05,-.96],[-.80,-.45,-.2],.155)] # the tie has one in front and one behind
    q=[]
    for at,nn,x,k in spots:nn=unit(A(nn,float));x=A(x,float);x=unit(x-nn*(x@nn));q.append(v@np.stack([x,np.cross(nn,x),nn])*k+at)
    n_=range(len(spots));thing(f'BowRed{h}',np.concatenate(q),np.concatenate([vm+len(v)*i for i in n_]),np.concatenate([ix+len(vm)*i for i in n_]),np.tile(uv,(len(n_),1)),'Head')
save(O+'red-1.bin')
