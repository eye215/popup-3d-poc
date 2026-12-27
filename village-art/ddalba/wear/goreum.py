# The ribbon of every jeogori: one loop, on the wearer's left, and one colour from the knot to the ends.
# python3 village-art/ddalba/wear/goreum.py <folder with snow-1.js, jeo.webp, jeog-*.webp and jeor-*.webp as first made>   from the top of the repository
# -> snow-2.js, hairs/jeo.webp, hanbok/jeog-*.webp, hanbok/jeor-*.webp. Give it the first files, not its own results. Needs opencv
import sys,json,base64,struct,numpy as np,cv2
from PIL import Image
I=sys.argv[1].rstrip('/')+'/';O='public/village-ddalba/'
D=lambda v,t,n:np.frombuffer(base64.b64decode(v),t).reshape(-1,n)
e64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def tris(q,f,W,H): # every triangle with the pixels it covers
    for k,t in enumerate(f):
        a=q[t];x0,y0=np.maximum(np.floor(a[:,:2].min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(a[:,:2].max(0)).astype(int),(W-1,H-1));d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
        if x1<x0 or y1<y0 or abs(d)<1e-9:continue
        X,Y=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));v=((X-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(Y-a[0,1]))/d;w=((a[1,0]-a[0,0])*(Y-a[0,1])-(X-a[0,0])*(a[1,1]-a[0,1]))/d;m=(1-v-w>-.02)&(v>-.02)&(w>-.02)
        if m.any():yield k,t,X[m],Y[m],np.stack([1-v-w,v,w],-1)[m]
def places(p,f,u,W,H): # where on the body each texel is
    P=np.full((H,W,3),np.nan)
    for k,t,X,Y,b in tris(u*[W,H]-.5,f,W,H):P[Y,X]=b@p[t]
    return P
BOX=(-.22,.26,.42,.94);Q=2000
def depth(p,f): # the front of the clothes, seen from the front
    x0,x1,y0,y1=BOX;W,H=int((x1-x0)*Q),int((y1-y0)*Q);Z=np.full((H,W),-9.)
    for k,t,X,Y,b in tris(np.c_[(p[:,0]-x0)*Q,(y1-p[:,1])*Q],f,W,H):Z[Y,X]=np.maximum(Z[Y,X],b@p[t][:,2])
    return Z
pix=lambda x,y:(np.clip(((BOX[3]-y)*Q).round().astype(int),0,int((BOX[3]-BOX[2])*Q)-1),np.clip(((x-BOX[0])*Q).round().astype(int),0,int((BOX[1]-BOX[0])*Q)-1))
def shape(poly): # a drawing on the front, as a mask
    m=np.zeros((int((BOX[3]-BOX[2])*Q),int((BOX[1]-BOX[0])*Q)),'u1');cv2.fillPoly(m,[np.array([((x-BOX[0])*Q,(BOX[3]-y)*Q) for x,y in poly]).round().astype(np.int32)],1);return m>0
def texels(P,Z,poly,deep): # texels of what lies in front there, down to 'deep' behind the front
    ok=~np.isnan(P[...,0]);r=pix(np.where(ok,P[...,0],0),np.where(ok,P[...,1],0));inside=(P[...,0]>BOX[0])&(P[...,0]<BOX[1])&(P[...,1]>BOX[2])&(P[...,1]<BOX[3]);return ok&inside&shape(poly)[r]&(P[...,2]>Z[r]-deep)
def spread(im,m,edge=2): # colours run a little past the edge, for the smaller sizes of the picture
    ok=m.copy();o=im.copy()
    for _ in range(edge):
        k=cv2.dilate(ok.astype('u1'),np.ones((3,3),'u1'))>0;b=cv2.blur(np.where(ok[...,None],o,0),(3,3));w=cv2.blur(ok.astype(float),(3,3));n=k&~ok;yield n,b[n]/w[n][:,None];o[n]=b[n]/w[n][:,None];ok=k
def paint(T,m,c,free): # one colour with the soft folds of the picture kept
    l=T@[.3,.59,.11];near=np.abs(T-c).sum(-1)<90;q=l/np.median(l[m&near]) if (m&near).any() else l*0+1;q=np.where(near,q,1).clip(.90,1.05);T[m]=(c*cv2.GaussianBlur(q,(0,0),1.2)[...,None])[m]
    for n,v in spread(T,m):n&=free;T[n]=c
def save(T,f):Image.fromarray(T.round().clip(0,255).astype('u1')).save(O+f,quality=92,method=6)

# --- the flower and the check jacket: half an end and the underside of the loop had the colour of the cloth
a=open(O+'hanbok/clothes-1.bin','rb').read();n=struct.unpack('<I',a[:4])[0];h=json.loads(a[4:4+n])
def mesh(k):
    m=h[k];cut=lambda r:a[4+n+r[0]:4+n+r[0]+r[1]];b=np.array(m['b']);return np.frombuffer(cut(m['p']),'<u2').reshape(-1,3)/65535*b[3:]+b[:3],np.frombuffer(cut(m['i']),'<u2').reshape(-1,3).astype(int),np.frombuffer(cut(m['u']),'<u2').reshape(-1,2)/65535
KNOT={'Jeog':[[(-.071,.843),(-.0585,.843),(-.0525,.815),(-.0512,.7915),(-.066,.732),(-.088,.624),(-.110,.52),(-.13,.42),(-.21,.42),(-.18,.52),(-.151,.62),(-.1325,.709),(-.111,.780),(-.096,.818)],
  [(-.066,.902),(-.03,.899),(0,.904),(.045,.901),(.069,.890),(.068,.85),(.060,.828),(.03,.829),(0,.836),(-.022,.848),(-.028,.848),(-.062,.840)]]}
SCAR={'Jeog':[(-.105,.892),(-.066,.892),(-.063,.846),(-.080,.846),(-.105,.866)],'Jeor':[(-.125,.900),(-.078,.900),(-.076,.855),(-.125,.855)]}
SPOT={'Jeor':[(-.20,.716),(-.183,.716),(-.183,.692),(-.20,.692)]} # a dark spot on the check
if __name__=='__main__':
  for k in('Jeog','Jeor'):
    p,f,u=mesh(k);P=None
    for v in range(6):
        g=f'{k.lower()}-{v}.webp';T=np.asarray(Image.open(I+g).convert('RGB')).astype(float)
        if P is None:P=places(p,f,u,T.shape[1],T.shape[0]);Z=depth(p,f);free=np.isnan(P[...,0])
        s=texels(P,Z,SCAR[k],.012)|(texels(P,Z,SPOT[k],.012) if k in SPOT else False);r=pix(P[s][:,0],P[s][:,1]) # the seam where the other loop was: seen from the front, filled from beside it
        F=np.zeros((*Z.shape,3),np.float32);W=np.zeros(Z.shape,np.float32);w=texels(P,Z,[(-.15,.92),(-.066,.92),(-.066,.84),(-.15,.84)],.006)|(texels(P,Z,[(-.215,.74),(-.17,.74),(-.17,.67),(-.215,.67)],.006) if k in SPOT else False);q=pix(P[w][:,0],P[w][:,1]);np.add.at(F,q,T[w]);np.add.at(W,q,1);L=(F/np.maximum(W,1)[...,None])@np.float32([.3,.59,.11])
        md=np.median(L[W>0]);W[(L<md*.93)]=0;F[W==0]=0;G=cv2.GaussianBlur(F,(0,0),5)/(cv2.GaussianBlur(W,(0,0),5)[...,None]+1e-6);l=T[s]@[.3,.59,.11];t=np.clip((.985-l/md)/.05,0,1)[:,None] if k=='Jeog' else np.clip((.90-l/md)/.05,0,1)[:,None];T[s]=T[s]*(1-t)+G[r]*t
        if k in KNOT:
            loop=texels(P,Z,KNOT[k][1],.05);c=np.median(T[texels(P,Z,[(0,.89),(.04,.89),(.04,.865),(0,.865)],.004)],0);m=loop|texels(P,Z,KNOT[k][0],.010);paint(T,m,c,free)
        save(T,'hanbok/'+g)
    print(k,'done')

  # --- the snow jacket had two loops: the one on the wearer's right is laid flat into the cloth, and painted as the cloth and the collar band beside it
  t=open(I+'snow-1.js').read();i=t.index('{"');J,e=json.JSONDecoder().raw_decode(t[i:]);T=np.asarray(Image.open(I+'jeo.webp').convert('RGB')).astype(float)
  def field(k,x):
    v=J[k][x]
    while v[0]=='=':v=J[v[1:]][x]
    return v
  LOOP=[(-.018,.835),(-.004,.8625),(.03,.862),(.0835,.8515),(.0835,.806),(.04,.792),(.003,.782),(-.010,.800)]
  for k in('Jeogori','JeoSkirt','JeoBall'):
    b=np.array(J[k]['b']);p=D(field(k,'p'),'<u2',3)/65535*b[3:]+b[:3];f=D(field(k,'i'),'<u2',3).astype(int);u=D(field(k,'u'),'<u2',2)/65000;n=D(field(k,'n'),'i1',3)/127.;Z=depth(p,f)
    # the cloth round the loop says where the cloth under it lies
    X,Y=np.meshgrid(np.linspace(-.05,.075,60),np.linspace(.745,.90,70));X,Y=X.ravel(),Y.ravel();lp=cv2.dilate(shape(LOOP).astype('u1'),np.ones((13,13)))>0;r=pix(X,Y);m=~lp[r]&(Z[r]>.2);A=lambda x,y:np.stack([x*0+1,x,y,x*x,x*y,y*y],-1);C=A(X[m]*10,(Y[m]-.82)*10);z=Z[r][m];w=np.ones(len(z))
    for _ in range(12):q=np.linalg.lstsq(C*w[:,None],z*w,rcond=None)[0];w=1/(1+(abs(C@q-z)/.004)**2)
    under=lambda x,y:A(x*10,(y-.82)*10)@q
    x,y=p[:,0],p[:,1];inn=shape(LOOP)[pix(x,y)]&(p[:,2]>under(x,y)-.004)&(p[:,2]<.40)&(x<.0800);fr=n[:,2]>-.15;print(k,'loop',inn.sum(),'cloth',np.abs(C@q-z).mean().round(4),'was out',(p[inn,2]-under(x,y)[inn]).max().round(3))
    if k=='Jeogori':
        P=places(p,f,u,T.shape[1],T.shape[0]);free=np.isnan(P[...,0]);ok=~free;R_=pix(np.where(ok,P[...,0],0),np.where(ok,P[...,1],0));onloop=np.zeros(free.shape,bool);fi=inn[f].any(1)
        g=places(p,f[fi],u,T.shape[1],T.shape[0]);onloop=~np.isnan(g[...,0]);navy=np.median(T[texels(P,Z,[(.095,.845),(.12,.845),(.12,.82),(.095,.82)],.006)],0)
        clear=texels(P,Z,[(-.05,.79),(.07,.785),(.07,.75),(-.05,.75)],.006);cl=np.median(T[clear&(T.sum(-1)>560)],0)
        band=shape([(-.06,.96),(.02,.92),(.045,.880),(.0835,.8525),(.10,.845),(.10,.80),(.0815,.8055),(.060,.8165),(.034,.832),(.004,.8525),(-.03,.878),(-.10,.94)])
        s=np.where(cv2.GaussianBlur(band.astype(np.float32),(0,0),1.2)[R_][...,None]>.5,navy,cl);T[onloop]=s[onloop]
        # the thin pale edge between the band and the old loop
        fix=texels(P,Z,[(-.018,.868),(.0835,.858),(.0835,.79),(-.018,.775)],.02)&~onloop;s2=band[R_];pale=T.sum(-1)>330;T[fix&s2&pale]=navy;T[fix&~s2&~pale]=cl
        ends=texels(P,Z,[(.0765,.806),(.128,.806),(.1475,.785),(.161,.745),(.176,.72),(.186,.68),(.196,.61),(.204,.57),(.215,.44),(.148,.44),(.1395,.60),(.1335,.70),(.1325,.50),(.066,.49),(.074,.60)],.012);paint(T,ends,navy,free)
        for m_,v_ in spread(T,onloop):T[m_&free]=v_[free[m_]]
        save(T,'hairs/jeo.webp')
    p2=p.copy();p2[inn,2]=under(x,y)[inn]+np.where(fr[inn],.0012,-.006);h_=1e-3;n2=n.copy();gx=(under(x+h_,y)-under(x-h_,y))/2/h_;gy=(under(x,y+h_)-under(x,y-h_))/2/h_;v=np.c_[-gx,-gy,gx*0+1];v/=np.linalg.norm(v,axis=1)[:,None];n2[inn&fr]=v[inn&fr]
    if k=='JeoSkirt':flat=p[:,0].copy()
    if k=='JeoBall':m=(p[:,2]>.22)&(np.abs(p[:,0]-.13)<.10)&(p[:,1]<.80);p2[m,0]=flat[m] # over the wide skirt the cloth came out at the sides of the ends
    J[k]['p']=e64(np.round((p2-b[:3])/b[3:]*65535).clip(0,65535).astype('<u2'));J[k]['n']=e64((n2*127).round().astype('i1'))
  # nothing may still point at a field that has changed
  assert not any(isinstance(v,str) and v[:1]=='=' and v[1:] in('Jeogori','JeoSkirt','JeoBall') and a in'pn' for m in J.values() if isinstance(m,dict) for a,v in m.items())
  open(O+'snow-2.js','w').write(t[:i]+json.dumps(J,separators=(',',':'),ensure_ascii=False)+t[i+e:])
