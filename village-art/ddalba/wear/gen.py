# puts every accessory on the character and writes wear-3.js in the same format as people.js
import numpy as np,json,base64,trimesh,sys
from an import L,comps
K=1/.47582;OUT={}
SHD=lambda n:(lambda t:(np.array([.80,.70,.80])+(np.array([1.03]*3)-np.array([.80,.70,.80]))*(t*t*(3-2*t))[:,None]))(np.clip((n@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1))
def add(k,p,n,c,i,bone,tint=None,free=None,uv=None,lit=1.):
    """c 0..1. free: which vertices take the chosen colour; tint: the colour they have by default"""
    n=n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6);c=np.array(c,float);free=np.zeros(len(p),bool) if free is None else free
    if tint is not None:c[free]=np.clip(c[free]/np.array(tint),0,1)
    if lit:c=c*(1-lit+lit*SHD(n))
    a=np.where(free,0,255);C=np.c_[np.clip(c*255,0,255).round(),a].astype('u1') if uv is None else c.astype('u1')
    B=np.broadcast_to(np.asarray(bone),(len(p),));o=dict(p=p.astype('f4'),n=np.c_[(n*127).round(),B].astype('i1'),c=C,i=i.astype('u2'))
    if uv is not None:o['u']=uv.astype('f4')
    OUT[k]={q:base64.b64encode(np.ascontiguousarray(v).tobytes()).decode() for q,v in o.items()};print(k,len(p),len(i),p.min(0).round(2),p.max(0).round(2),'free',int(free.sum()))
def sub(m,s):
    j=np.full(len(m[0]),-1);j[s]=np.arange(s.sum());f=m[3][s[m[3]].all(1)];return[None if a is None else a[s] for a in(m[0],m[1],m[2])]+[j[f],None if m[4] is None else m[4][s]]
P=lambda k:np.load(k+'.npz')
from scipy.spatial import cKDTree
def cut(tr,k,inv,trees): # the part of each triangle that lies in region k becomes its own triangles
    A=np.array([t[0] for t in tr]);s=(inv[k].query(A.reshape(-1,3))[0]-trees[k].query(A.reshape(-1,3))[0]).reshape(-1,3);out=[]
    for t,d in zip(tr,s):
        if (d<=0).all():out.append(t);continue
        if (d>0).all():out.append((t[0],t[1],k));continue
        for sg,kk in((1,k),(-1,t[2])):
            pp,nq=[],[]
            for a in range(3):
                b=(a+1)%3;da,db=d[a]*sg,d[b]*sg
                if da>0:pp.append(t[0][a]);nq.append(t[1][a])
                if (da>0)!=(db>0):w_=da/(da-db);pp.append(t[0][a]+(t[0][b]-t[0][a])*w_);nq.append(t[1][a]+(t[1][b]-t[1][a])*w_)
            for m_ in range(1,len(pp)-1):out.append(((pp[0],pp[m_],pp[m_+1]),(nq[0],nq[m_],nq[m_+1]),kk))
    return out
def weld(tr):
    p=np.array([t[0] for t in tr]).reshape(-1,3);n=np.array([t[1] for t in tr]).reshape(-1,3);k=np.repeat([t[2] for t in tr],3);_,ix,f=np.unique(np.c_[p.round(5),k],axis=0,return_index=True,return_inverse=True);f=f.reshape(-1,3);return p[ix],n[ix],k[ix],f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
# --- bags: hung where the lips hang, bone 62 like them
def bag(k,parts,at,s,rot=0,tint=None,free=lambda c:np.ones(len(c),bool)):
    p=np.concatenate([q['p'] for q in parts]);n=np.concatenate([q['n'] for q in parts]);c=np.concatenate([q['c'] for q in parts]);o=0;I=[]
    for q in parts:I.append(q['i']+o);o+=len(q['p'])
    f=np.zeros(len(p),bool);f[:len(parts[0]['p'])]=free(parts[0]['c']);m=(p.min(0)+p.max(0))/2;a,b=np.cos(rot),np.sin(rot);R=np.array([[a,-b,0],[b,a,0],[0,0,1]]);add(k,(p-m)@R.T*s+np.array(at),n@R.T,c,np.concatenate(I),62,tint,f)
bag('BagHeart',[P('heart'),P('ring0'),P('ring1')],(.165,.615,.535),K*.88,tint=(1,.84,.97))
m=dict(P('moon'));
# a little star hangs from the moon's lower tip
sr=[(1 if a%2==0 else .50)*.115 for a in range(10)];st=[[sr[a]*np.sin(a*np.pi/5),sr[a]*np.cos(a*np.pi/5),0] for a in range(10)];sv=np.array(st+[[x*.8,y*.8,z] for z in(.045,-.045) for x,y,_ in st]+[[0,0,.06],[0,0,-.06]]);sf=[]
for a in range(10):b=(a+1)%10;sf+=[[a,b,10+b],[a,10+b,10+a],[10+a,10+b,30],[b,a,20+a],[b,20+a,20+b],[20+b,20+a,31]]
def ball(c,r):
    t=trimesh.creation.icosphere(1,r);return t.vertices+c,t.faces
ts=trimesh.Trimesh(sv,sf,process=False);ts=ts.subdivide().subdivide();trimesh.smoothing.filter_humphrey(ts,iterations=6);hang=[(np.array(ts.vertices)*1.15+[.50,-.86,0],np.array(ts.faces)),ball([.495,-.655,0],.024),ball([.498,-.70,0],.020),ball([.50,-.74,0],.018)]
for v_,f_ in hang:t=trimesh.Trimesh(v_,f_,process=False);t.fix_normals();f_=np.array(t.faces);m=dict(p=np.r_[m['p'],v_],n=np.r_[m['n'],np.array(t.vertex_normals)],c=np.r_[m['c'],np.ones((len(v_),3))],i=np.r_[m['i'],f_+len(m['p'])])
bag('BagMoon',[m],(.18,.60,.545),.37,0,(1,.86,.64))
bag('BagLips',[P('lips')],(.155,.67,.515),K,0,(1,.45,.55))
# --- shoes
q=P('slip');s=.305;p=q['p']*s;p[:,1]-=p[:,1].min();p[:,2]+=.150;sd=np.sign(p[:,0]);p[:,0]-=sd*.005;c=q['c'];add('ShoeCloud',p,q['n'],c,q['i'],sd*60,(1,1,1),(c.min(1)>.8))
q=P('boots');PU=np.array([.788,.659,.941]);p=q['p']*K;add('ShoeBoots',p,q['n'],np.where(q['k'][:,None]==1,PU,np.array([1.,.985,.985])*q['s'][:,None]),q['i'],np.sign(p[:,0])*60,PU,q['k']==1,lit=.75)
# --- things for the hair, one set per hair style
H=[L('ChHair2'),L('ChHair'),L('ChHair3')];cen=np.array([0,1.28,.08])
def body(h):
    s=h[2][:,3]<90;w=sub(h,s);return trimesh.Trimesh(w[0],w[3],process=True)
T=[body(h) for h in H]
def surf(t,d,o=cen):
    a,b,c=(t.vertices[t.faces[:,k]] for k in range(3));e,f=b-a,c-a;h_=np.cross(d,f);z=(e*h_).sum(1);z=np.where(abs(z)<1e-9,1e-9,z);q=o-a;u=(q*h_).sum(1)/z;r=np.cross(q,e);v=(r@d)/z;x=(f*r).sum(1)/z;k=(u>=0)&(v>=0)&(u+v<=1)&(x>0);return x[k].max() if k.any() else None
def onto(k,p,own,mk,extra=0):
    m=(p.min(0)+p.max(0))/2;d=m-cen;r=np.linalg.norm(d);d/=r;b=surf(T[own],d)
    for j,t in enumerate(T):
        if j==2: # the braided head is smaller: smaller pieces, further in, away from its side bows
            d2=d*[.70,1,1]+[0,.14,.05];d2/=np.linalg.norm(d2);mk('%s%d'%(k,j),(p-m)*.78+cen+d2*(surf(t,d2)+(r-b)*.8));continue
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
d=np.array([.25,.36,.27]);d/=np.linalg.norm(d);d3=d*[.75,1,1]+[0,0,.12];d3/=np.linalg.norm(d3);n=w[1][:,:3]/127.@R.T
for j,t in enumerate(T):add('PinBow%d'%j,p@R.T*(1 if j<2 else .82)+cen+(d if j<2 else d3)*(surf(t,d if j<2 else d3)+.02),n,np.clip(w[2][:,:3]/255*1.04,0,1),w[3],0,(1,.96,.92),np.ones(len(p),bool),lit=False)
# sleep mask: pushed up onto the hair above the forehead, its band bent back around the head
q=P('mask');c=q['c'];pk=(c[:,0]-c[:,1])>.13
from scipy.spatial import cKDTree
from scipy import ndimage as nd
TH=np.linspace(-1.75,1.75,57);PH=np.linspace(-.35,1.45,33) # how far the hair reaches in every direction, bumps bridged
def shell(t):
    g=np.array([[surf(t,np.array([np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b)])) or .40 for b in PH] for a in TH]);g=np.maximum(g,g[::-1]);return nd.gaussian_filter(nd.maximum_filter(g,7),3.2,mode='nearest')
lo=q['p'];ax0=np.abs(lo[:,0]);bn=np.linspace(0,ax0.max(),15);bk=np.array([lo[(ax0>=a_)&(ax0<=b_),2].min() for a_,b_ in zip(bn,bn[1:])]);dep=lo[:,2]-np.polyval(np.polyfit((bn[1:]+bn[:-1])/2,bk,2),ax0)
for j,(s_,y_,z_,tl) in enumerate([(.50,1.555,.355,-.50),(.50,1.575,.335,-.50),(.49,1.53,.31,-.48)]):
    p=lo*s_;ca,sa=np.cos(tl),np.sin(tl);R=np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]]);bz=np.abs(p[:,0])/s_;p[:,2]-=.24*np.clip(bz,0,1)**2;p=p@R.T+np.array([0,y_,z_])-cen;r=np.linalg.norm(p,axis=1);d=p/r[:,None]
    g=shell(T[j]);base=nd.map_coordinates(g,[(np.arctan2(d[:,0],d[:,2])-TH[0])/(TH[1]-TH[0]),(np.arcsin(d[:,1])-PH[0])/(PH[1]-PH[0])],order=1,mode='nearest');o_=p+cen;p=cen+d*(base+.004+dep*s_)[:,None];ax_=np.abs(lo[:,0]);w_=ax_.max();rim=.60*w_
    for sd_ in(-1,1): # the bows at the ends keep their shape and only move along
        b_=(lo[:,0]*sd_>rim);at_=(lo[:,0]*sd_>rim-.07*w_)&(lo[:,0]*sd_<=rim+.03*w_);g_=np.clip((lo[:,0]*sd_/w_-.52)/.16,0,1)[:,None];p=p*(1-g_)+(o_+(p-o_)[at_].mean(0))*g_
    n=np.array(trimesh.Trimesh(p,q['i'],process=False).vertex_normals);add('Mask%d'%j,p,n,c,q['i'],0,np.median(c[pk],0),pk)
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
# --- the hoodie with its skirt: colours cut along clean lines, arms and legs moved like the knit's
from scipy.spatial import cKDTree
q=P('hoodie');C=q['C'];V=q['V'];lab=np.zeros(len(C),int);r_,g_,b_=C.T
lab[(r_>.6)&(g_<.36)]=1;lab[(r_-b_>.10)&(g_>=.36)]=2;lab[C.min(1)>.80]=3
kd=cKDTree(V);nn=kd.query(V,9)[1];lab=np.array([np.bincount(x,minlength=4).argmax() for x in lab[nn]]);print('labels',np.bincount(lab))
p,n,i=q['p'],q['n'],q['i'];tr=[(tuple(p[f]),tuple(n[f]),0) for f in i];trees=[cKDTree(V[lab==k]) for k in range(4)];inv=[cKDTree(V[lab!=k]) for k in range(4)]
for k in(1,2,3):tr=cut(tr,k,inv,trees)
LAV=np.array([.80,.67,.93]);PAL=[LAV,np.array([.86,.27,.45]),np.array([.97,.52,.67]),np.array([1,.97,.985])]
p=np.array([t[0] for t in tr]).reshape(-1,3);n=np.array([t[1] for t in tr]).reshape(-1,3);k=np.repeat([t[2] for t in tr],3)
c=np.array(PAL)[k];m_=k==0;lum=C.mean(1);ml=np.median(lum[lab==0]);w0=np.where(lab==0)[0];dk=np.clip(lum[w0][cKDTree(V[w0]).query(p[m_])[1]]/ml,.80,1.05);c[m_]*=dk[:,None] # cords stay a little deeper
key=np.unique(np.c_[p.round(5),k],axis=0,return_index=True,return_inverse=True);ix=key[1];f=key[2].reshape(-1,3);f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])];p,n,c,k=p[ix]*K,n[ix],c[ix],k[ix]
Bq=L('ChBody');u=Bq[4];cloth=(u[:,0]>=.5)&(u[:,0]<.75);b=Bq[1][:,3].astype(float)[np.where(cloth)[0][cKDTree(Bq[0][cloth]).query(p)[1]]];b[p[:,1]<.60]=0;b[(k!=1)&(abs(p[:,0])<.17)]=0
sk=P('hskirt');ps=sk['p']*K;top=ps[:,1].max();ps[:,1]=top-(top-ps[:,1])*1.45;ps[:,[0,2]]=(ps[:,[0,2]]-[0,.15])*(1+.05*((top-ps[:,1:2])/.2))+[0,.15]
sb=(Bq[2][:,3]==200)&(abs(Bq[1][:,3].astype(int))<30)&(u[:,0]<0);bs=Bq[1][:,3].astype(float)[np.where(sb)[0][cKDTree(Bq[0][sb]).query(ps)[1]]];bs=np.where(ps[:,1]>.6,0,bs)
def piece(nm,q,mir=False):
    j=np.unique(f[q]);r_=np.full(len(p),-1);r_[j]=np.arange(len(j));g=r_[f[q]];s_=np.array([-1,1,1]) if mir else 1;add(nm,p[j]*s_,n[j]*s_,c[j],g[:,::-1] if mir else g,-b[j] if mir else b[j],LAV,k[j]==0)
up=(b[f]<=-66).all(1);dn=((b[f]>=64)&(p[f][:,:,0]>.15)).all(1);piece('TopHood',~up);piece('HoodUp',up);piece('HoodDown',dn,True)
# the empty hand hangs down: the other arm, mirrored
bb=Bq[1][:,3].astype(int);arm=((bb[Bq[3]]>=64)&(bb[Bq[3]]<127)&((Bq[0][Bq[3]][:,:,0]>.195)|((Bq[0][Bq[3]][:,:,0]>.12)&(Bq[0][Bq[3]][:,:,1]>.93))|(bb[Bq[3]]>=70))).all(1);tc=Bq[0][Bq[3]].mean(1);gone=(bb[Bq[3]]<=-70).any(1)&(bb[Bq[3]]>-124).all(1);arm|=(bb[Bq[3]]>=60).any(1)&(bb[Bq[3]]<126).all(1)&(bb[Bq[3]]!=62).all(1)&(tc[:,0]>.15)&(Bq[0][Bq[3]][:,:,1].min(1)>.64)&(cKDTree(tc[gone]*[-1,1,1]).query(tc)[0]<.06);j=np.unique(Bq[3][arm]);r_=np.full(len(bb),-1);r_[j]=np.arange(len(j));mx=np.array([-1,1,1]);OUT['ArmDown']={a:base64.b64encode(np.ascontiguousarray(v).tobytes()).decode() for a,v in dict(p=(Bq[0][j]*mx).astype('f4'),n=np.c_[Bq[1][j][:,:3]*mx,-bb[j]].astype('i1'),c=Bq[2][j],i=r_[Bq[3][arm]][:,::-1].astype('u2'),u=Bq[4][j].astype('f4')).items()};print('ArmDown',len(j),arm.sum())
m_=40;an=np.arange(m_)/m_*2*np.pi;cz=.15;R0=.9*np.array([(ps[:,0].max()-ps[:,0].min())/2,(ps[:,2].max()-ps[:,2].min())/2]);wp=[];wn=[] # a plain waist, so a knit top has something to meet
for y_,s_ in((.60,1.),(.68,.96),(.76,.90),(.81,.86)):wp+=[[np.sin(a)*R0[0]*s_,y_,cz+np.cos(a)*R0[1]*s_] for a in an];wn+=[[np.sin(a),.1,np.cos(a)] for a in an]
wf=[g for r_ in range(3) for x_ in range(m_) for g in([r_*m_+x_,r_*m_+(x_+1)%m_,(r_+1)*m_+x_],[r_*m_+(x_+1)%m_,(r_+1)*m_+(x_+1)%m_,(r_+1)*m_+x_])]
N0=len(ps)+len(wp);add('BotFrill',np.r_[ps,np.array(wp)],np.r_[sk['n'],np.array(wn)],np.tile(PAL[1],(N0,1)),np.r_[sk['i'],np.array(wf)+len(ps)],np.r_[bs,np.zeros(len(wp))],PAL[1],np.ones(N0,bool))
# --- the pajama set, one piece with separate right sleeves; and the neck that shows in its open collar
q=np.load('pajama.npz');CR=np.array([1,.955,.925]);PJ=np.array([CR,[.97,.56,.62],[.96,.40,.48],[.55,.72,.50]])
for a,nm in(('body','SetPj'),('up','PjUp'),('down','PjDown')):k=q[a+'_k'];add(nm,q[a+'_p'],q[a+'_n'],PJ[k],q[a+'_i'],q[a+'_b'],CR,k==0,lit=.5)
m_=20;an=np.arange(m_)/m_*2*np.pi;R_=[(1.035,.075,.165,.055),(1.00,.115,.16,.075),(.95,.135,.155,.105),(.88,.145,.155,.125)];wp=np.array([[np.sin(a)*rx,y_,zc+np.cos(a)*rz] for y_,rx,zc,rz in R_ for a in an]);wn=np.array([[np.sin(a),.35,np.cos(a)] for _ in R_ for a in an])
wf=np.array([g for r_ in range(3) for x_ in range(m_) for g in([r_*m_+x_,(r_+1)*m_+x_,r_*m_+(x_+1)%m_],[r_*m_+(x_+1)%m_,(r_+1)*m_+x_,(r_+1)*m_+(x_+1)%m_])]);add('Neck',wp,wn,np.tile([120,104,104,255],(len(wp),1)),wf,0,uv=np.tile([.424,.907],(len(wp),1)),lit=False)
# boots that fit inside the pajama legs
D=lambda k,t:(np.frombuffer(base64.b64decode(OUT[k][t]),dict(p='f4',i='u2',c='u1',n='i1')[t]).reshape(-1,dict(p=3,i=3,c=4,n=4)[t]))
p,n_,c,i=[D('ShoeBoots',t) for t in 'pnci'];p=p.astype(float).copy();s_=np.sign(p[:,:1]);w_=np.clip((p[:,1:2]-.10)/.10,0,1)*.24;ce=np.c_[s_*.135,p[:,1:2],np.full((len(p),1),.10)];p=p+(ce-p)*w_*[1,0,1];ok=p[:,1]<.30;f=i[ok[i].all(1)];j=np.unique(f);r_=np.full(len(p),-1);r_[j]=np.arange(len(j))
OUT['BootsLow']={t:base64.b64encode(np.ascontiguousarray(v).tobytes()).decode() for t,v in dict(p=p[j].astype('f4'),n=n_[j],c=np.where(c[j][:,3:]==0,np.array([252,249,250,255]),c[j]).astype('u1'),i=r_[f].astype('u2')).items()}
# every bag lies against every outfit, on a chain that follows the cloth
from scipy.spatial import ConvexHull
G=240;gx=np.linspace(-.45,.45,G);gy=np.linspace(.35,1.10,G)
def front(ms): # how far forward the clothes reach at each point
    z=np.full((G,G),-9.)
    for p,f in ms:
        for a,b,c_ in p[f]:
            x0,x1=np.searchsorted(gx,[min(a[0],b[0],c_[0]),max(a[0],b[0],c_[0])]);y0,y1=np.searchsorted(gy,[min(a[1],b[1],c_[1]),max(a[1],b[1],c_[1])])
            if x1<=x0 or y1<=y0:continue
            X,Y=np.meshgrid(gx[x0:x1],gy[y0:y1]);d=(b[1]-c_[1])*(a[0]-c_[0])+(c_[0]-b[0])*(a[1]-c_[1])
            if abs(d)<1e-12:continue
            u_=((b[1]-c_[1])*(X-c_[0])+(c_[0]-b[0])*(Y-c_[1]))/d;v_=((c_[1]-a[1])*(X-c_[0])+(a[0]-c_[0])*(Y-c_[1]))/d;m=(u_>=-1e-6)&(v_>=-1e-6)&(u_+v_<=1+1e-6);q_=u_*a[2]+v_*b[2]+(1-u_-v_)*c_[2];s=z[y0:y1,x0:x1];s[m]=np.maximum(s[m],q_[m])
    return z
bb=Bq[1][:,3].astype(int);uu=Bq[4];mk=lambda s:(Bq[0].astype(float),Bq[3][s[Bq[3]].all(1)]);knit=mk((uu[:,0]>=.5)&(uu[:,0]<.75)&(abs(bb)<100));ball_=mk((uu[:,0]<0)&(abs(bb)<30)&(Bq[0][:,1]>.35)&(Bq[0][:,1]<.80)&~((Bq[0][:,1]>.74)&((Bq[0][:,1]>.785)|(Bq[0][:,2]>.36))));o_=lambda k:(D(k,'p').astype(float),D(k,'i').astype(int))
OF=[front([knit,ball_]),front([knit,o_('BotFrill')]),front([o_('TopHood'),ball_]),front([o_('TopHood'),o_('BotFrill')]),front([o_('SetPj')])];BAGZ={}
for bi,bk in enumerate(('BagLips','BagHeart','BagMoon')):
    p=D(bk,'p').astype(float);pf=front([(p*[1,1,-1],D(bk,'i').astype(int))]);BAGZ[bk]=[]
    left=p[p[:,0]<(p[:,0].min()+p[:,0].max())/2+(.03 if bi==2 else 0)];end=left[left[:,1].argmax()]
    for oi,z in enumerate(OF):
        m=(pf>-9)&(z>-9);gap=np.sort((z+pf)[m]);dz=float(gap[int(len(gap)*.985)]-.004);BAGZ[bk].append(round(dz,4));E1=end+[0,-.012,dz];S1=np.array([-.155,.975]);N=44;t_=np.linspace(0,1,N);xy=S1+(E1[:2]-S1)*t_[:,None]
        ix=np.searchsorted(gx,xy[:,0]);iy=np.searchsorted(gy,xy[:,1]);zz=np.array([z[max(b-2,0):b+3,max(a-2,0):a+3].max() for a,b in zip(ix,iy)])+.010;zz[-1]=max(E1[2],zz[-1]);zz[0]=zz[1]-.004
        h_=[0] # pulled tight: straight between the points it touches
        while h_[-1]<N-1:
            a=h_[-1];sl=(zz[a+1:]-zz[a])/(t_[a+1:]-t_[a]);h_.append(a+1+int(np.argmax(sl)))
        zz=np.interp(t_,t_[h_],zz[h_]);P_=np.c_[xy,zz];tg=np.gradient(P_,axis=0);tg/=np.linalg.norm(tg,axis=1,keepdims=True);V_,N_,F_=[],[],[]
        for k in range(N):
            up_=np.array([0,0,1.]) if k%2 else np.cross(tg[k],[0,0,1.]);sd=np.cross(tg[k],up_);sd/=np.linalg.norm(sd);up2=np.cross(sd,tg[k]);L_=np.linalg.norm(P_[1]-P_[0])*.72;o=len(V_)
            for d_ in(tg[k]*L_,-tg[k]*L_,up2*.0085,-up2*.0085,sd*.0045,-sd*.0045):V_.append(P_[k]+d_);N_.append(d_/np.linalg.norm(d_))
            F_+=[[o+a,o+b,o+c_] for a in(0,1) for b,c_ in((2,4),(4,3),(3,5),(5,2))]
        add('Chain%d%d'%(bi+1,oi),np.array(V_),np.array(N_),np.tile([.93,.70,.34],(len(V_),1)),np.array(F_),62,lit=.6)
print('bag shift',BAGZ)
json.dump(OUT,open('wear.json','w'));js='/* Accessories for the dressing screen, same format as people.js. Built by village-art/ddalba/wear/ */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\nwindow.BAGZ='+json.dumps(BAGZ)+';\n';open('/home/user/popup-3d-poc/public/village-ddalba/wear-3.js','w').write(js);print(len(js)//1024,'KB')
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
