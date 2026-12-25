# puts every accessory on the character and writes wear-1.js in the same format as people.js
import numpy as np,json,base64,trimesh,sys
from an import L,comps
K=1/.47582;OUT={}
SHD=lambda n:(lambda t:(np.array([.80,.70,.80])+(np.array([1.03]*3)-np.array([.80,.70,.80]))*(t*t*(3-2*t))[:,None]))(np.clip((n@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1))
def add(k,p,n,c,i,bone,tint=None,free=None,uv=None,lit=True):
    """c 0..1. free: which vertices take the chosen colour; tint: the colour they have by default"""
    n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);c=np.array(c,float);free=np.zeros(len(p),bool) if free is None else free
    if tint is not None:c[free]=np.clip(c[free]/np.array(tint),0,1)
    if lit:c=c*SHD(n)
    a=np.where(free,0,255);C=np.c_[np.clip(c*255,0,255).round(),a].astype('u1') if uv is None else c.astype('u1')
    B=np.broadcast_to(np.asarray(bone),(len(p),));o=dict(p=p.astype('f4'),n=np.c_[(n*127).round(),B].astype('i1'),c=C,i=i.astype('u2'))
    if uv is not None:o['u']=uv.astype('f4')
    OUT[k]={q:base64.b64encode(np.ascontiguousarray(v).tobytes()).decode() for q,v in o.items()};print(k,len(p),len(i),p.min(0).round(2),p.max(0).round(2),'free',int(free.sum()))
def sub(m,s):
    j=np.full(len(m[0]),-1);j[s]=np.arange(s.sum());f=m[3][s[m[3]].all(1)];return[None if a is None else a[s] for a in(m[0],m[1],m[2])]+[j[f],None if m[4] is None else m[4][s]]
P=lambda k:np.load(k+'.npz')
# --- bags: hung where the lips hang, bone 62 like them
def bag(k,parts,at,s,rot=0,tint=None,free=lambda c:np.ones(len(c),bool)):
    p=np.concatenate([q['p'] for q in parts]);n=np.concatenate([q['n'] for q in parts]);c=np.concatenate([q['c'] for q in parts]);o=0;I=[]
    for q in parts:I.append(q['i']+o);o+=len(q['p'])
    f=np.zeros(len(p),bool);f[:len(parts[0]['p'])]=free(parts[0]['c']);m=(p.min(0)+p.max(0))/2;a,b=np.cos(rot),np.sin(rot);R=np.array([[a,-b,0],[b,a,0],[0,0,1]]);add(k,(p-m)@R.T*s+np.array(at),n@R.T,c,np.concatenate(I),62,tint,f)
bag('BagHeart',[P('heart'),P('ring0'),P('ring1')],(.165,.615,.535),K*.88,tint=(1,.84,.97))
m=P('moon');l=comps(m['p'],m['i']);ids,cn=np.unique(l[m['i'][:,0]],return_counts=True)
print(cn);bag('BagMoon',[m],(.175,.60,.53),.37,0,(1,.86,.64))
# --- shoes
q=P('slip');s=.305;p=q['p']*s;p[:,1]-=p[:,1].min();p[:,2]+=.150;sd=np.sign(p[:,0]);p[:,0]-=sd*.005;c=q['c'];add('ShoeCloud',p,q['n'],c,q['i'],sd*60,(1,1,1),(c.min(1)>.8))
q=P('boots');p=q['p']*K;c=q['c'];pur=(c[:,2]-c[:,1])>.1;add('ShoeBoots',p,q['n'],c,q['i'],np.sign(p[:,0])*60,np.median(c[pur],0),pur);print('boot tint',np.median(c[pur],0).round(3))
# --- things for the hair, one set per hair style
H=[L('ChHair2'),L('ChHair'),L('ChHair3')];cen=np.array([0,1.28,.08])
def body(h):
    s=(h[2][:,3]<90) if h is not H[2] else np.ones(len(h[0]),bool);w=sub(h,s);return trimesh.Trimesh(w[0],w[3],process=True)
T=[body(h) for h in H]
def surf(t,d,o=cen):
    a,b,c=(t.vertices[t.faces[:,k]] for k in range(3));e,f=b-a,c-a;h_=np.cross(d,f);z=(e*h_).sum(1);z=np.where(abs(z)<1e-9,1e-9,z);q=o-a;u=(q*h_).sum(1)/z;r=np.cross(q,e);v=(r@d)/z;x=(f*r).sum(1)/z;k=(u>=0)&(v>=0)&(u+v<=1)&(x>0);return x[k].max() if k.any() else None
def onto(k,p,own,mk,extra=0):
    m=(p.min(0)+p.max(0))/2;d=m-cen;r=np.linalg.norm(d);d/=r;b=surf(T[own],d)
    for j,t in enumerate(T):
        r2=surf(t,d);off=d*(0 if j==own else (r2 or b)-b);mk('%s%d'%(k,j),p+off+d*extra)
a=sub(H[0],H[0][2][:,3]>90);onto('PinBerry',a[0],0,lambda k,p:add(k,p,a[1][:,:3]/127.,a[2],a[3],0,uv=a[4],lit=False))
import fast_simplification as fs
h=H[1];l=comps(h[0],h[3]);st=[]
for i in np.unique(l):
    s=(l==i)&(h[2][:,3]>200)
    if s.sum()>50:
        w=sub(h,s);t=trimesh.Trimesh(w[0],w[3],process=True);v,f=fs.simplify(t.vertices.astype('f4'),t.faces,target_count=260);t2=trimesh.Trimesh(v,f,process=False);st.append((v,np.array(t2.vertex_normals),w[2][:,:3].mean(0)/255,f))
P3=[[],[],[]]
for v,n,c,f in st:onto('',v,1,lambda k,p,c=c,n=n,f=f:P3[int(k)].append((p,n,c,f)))
for j,g in enumerate(P3):
    p=np.concatenate([x[0] for x in g]);n=np.concatenate([x[1] for x in g]);c=np.concatenate([np.tile(x[2]/max(x[2].max()/.98,1e-3) if x[2][1]>.5 else [.83,.24,.42],(len(x[0]),1)) for x in g]);o=0;I=[]
    for x in g:I.append(x[3]+o);o+=len(x[0])
    fr=np.concatenate([np.full(len(x[0]),x[2][1]<.5) for x in g]);add('PinStar%d'%j,p,n,c,np.concatenate(I),0,(.83,.24,.42),fr)
h=H[2];s=(h[2][:,3]>150)&(h[0][:,0]>.3)&(h[0][:,1]<.9);w=sub(h,s);p=w[0];m=(p.min(0)+p.max(0))/2;p=(p-m)*1.55;a=-.30;R=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);y=.35;Y=np.array([[np.cos(y),0,np.sin(y)],[0,1,0],[-np.sin(y),0,np.cos(y)]]);R=Y@R
d=np.array([.25,.36,.27]);d/=np.linalg.norm(d);n=w[1][:,:3]/127.@R.T
for j,t in enumerate(T):add('PinBow%d'%j,p@R.T+cen+d*(surf(t,d)+.02),n,np.clip(w[2][:,:3]/255*1.04,0,1),w[3],0,(1,.96,.92),np.ones(len(p),bool),lit=False)
# sleep mask: pushed up onto the hair above the forehead, its band bent back around the head
q=P('mask');c=q['c'];pk=(c[:,0]-c[:,1])>.13
for j,(s_,y_,z_,tl) in enumerate([(.50,1.56,.355,-.50),(.50,1.57,.335,-.50),(.49,1.53,.31,-.48)]):
    p=q['p']*s_;ca,sa=np.cos(tl),np.sin(tl);R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]]);p=p.copy();bz=np.abs(p[:,0])/s_;p[:,2]-=.24*np.clip(bz,0,1)**2;add('Mask%d'%j,p@R.T+np.array([0,y_,z_]),q['n']@R.T,c,q['i'],0,np.median(c[pk],0),pk)
print('mask tint',np.median(c[pk],0).round(3))
# --- things to hold, where the cup was
C0=np.array([-.215,.90,.35]);w=a_=sub(H[0],H[0][2][:,3]>90);p=w[0];m=(p.min(0)+p.max(0))/2;add('HandBerry',(p-m)*1.25+C0+np.array([0,.02,.02]),w[1][:,:3]/127.,w[2],w[3],-124,uv=w[4],lit=False)
V,F,Cc=[],[],[]
for ang in(-.95,0,.95): # three bananas from one stem, bulging outward
    o=sum(map(len,V));vv=[];ff=[];U=11
    for i in range(U+1):
        t_=i/U;a1=-.15+2.05*t_;ce=np.array([.17*np.sin(a1)**1 if a1>0 else 0,.17-.17*(1-np.cos(a1))-.02*t_,0]);rad=.010+.032*np.sin(np.pi*np.clip((t_-.10)/.90,0,1))**.6 if t_<.97 else .008
        N_=np.array([np.cos(a1),0,0])*0+np.array([np.sin(a1),np.cos(a1),0])
        for k in range(8):an=k/8*2*np.pi;vv.append(ce+(N_*np.cos(an)+np.array([0,0,1])*np.sin(an))*rad);Cc.append([.62,.50,.28] if t_<.10 or t_>.95 else [1,.90-.10*(1-np.cos(an))*.5-.05*abs(np.sin(an)),.46-.16*(1-np.cos(an))*.5-.10*abs(np.sin(an))])
        if i<U:
            for k in range(8):q0,q1,q2,q3=i*8+k,i*8+(k+1)%8,(i+1)*8+k,(i+1)*8+(k+1)%8;ff+=[[q0,q2,q1],[q1,q2,q3]]
    a_=ang-np.pi/2;RY=np.array([[np.cos(a_),0,np.sin(a_)],[0,1,0],[-np.sin(a_),0,np.cos(a_)]]);V.append(np.array(vv)@RY.T*1.15);F.append(np.array(ff)+o)
v=np.concatenate(V);f=np.concatenate(F);t=trimesh.Trimesh(v,f,process=False);n=np.array(t.vertex_normals);add('HandBanana',v+C0+np.array([0,-.03,-.03]),n,np.array(Cc),f,-124,lit=False)
json.dump(OUT,open('wear.json','w'));js='/* Accessories for the dressing screen, same format as people.js. Built by village-art/ddalba/wear/ */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\n';open('/home/user/popup-3d-poc/public/village-ddalba/wear-1.js','w').write(js);print(len(js)//1024,'KB')
# look at everything on the plain body
from pv import draw;from PIL import Image
D=lambda k,t:(np.frombuffer(base64.b64decode(OUT[k][t]),dict(p='f4',i='u2',c='u1')[t]).reshape(-1,dict(p=3,i=3,c=4)[t]))
Bd=L('ChBody');I=Image.new('RGB',(1840,920));X=0
def pic(ks,hj,bm):
    ps,cs,fs_,o=[],[],[],0
    for p_,c_,i_ in [(Bd[0],Bd[2],Bd[3][bm[Bd[3]].all(1)]),(H[hj][0],H[hj][2],T and sub(H[hj],(H[hj][2][:,3]<90) if hj<2 else np.ones(len(H[hj][0]),bool)) and H[hj][3][((H[hj][2][:,3]<90) if hj<2 else np.ones(len(H[hj][0]),bool))[H[hj][3]].all(1)])]+[(D(k,'p'),D(k,'c'),D(k,'i')) for k in ks]:ps.append(p_);cs.append(c_[:,:3]/255);fs_.append(i_.astype(int)+o);o+=len(p_)
    return np.concatenate(ps),np.concatenate(cs),np.concatenate(fs_)
u=Bd[4];b_=Bd[1][:,3];bagm=(u[:,0]>.75)&(u[:,1]<.5);sh=(u[:,0]>.75)&(u[:,1]>.5);cup=(b_==-124)&(u[:,0]<0);ok=~bagm&~cup
for x,(ks,hj,bm) in enumerate([(['BagHeart','PinBerry0','ShoeCloud','HandBerry'],0,ok&~(sh&(Bd[0][:,1]<.13))),(['BagMoon','PinStar1','ShoeBoots','HandBanana'],1,ok&~sh),(['BagHeart','Mask2','ShoeCloud'],2,ok&~(sh&(Bd[0][:,1]<.13))),(['PinBow0','BagMoon','ShoeBoots'],0,ok&~sh)]):
    p,c,f=pic(ks,hj,bm);bx=(np.array([-.95,0]),np.array([.95,1.9]));I.paste(draw(p,c,f,460,bx),(x*460,0));I.paste(draw(p*np.array([1,1,1]),c,f,460,bx,ax=(2,1,0)),(x*460,460))
I.save('look.png')
