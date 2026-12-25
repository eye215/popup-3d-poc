# the lavender hoodie and the frilled skirt under it, made from village-art/characters/purple-character.glb with its folds, ribs and clean seams kept
# python3 hood.py old-wear.js new-wear.js   (run after gen.py and mask.py; replaces TopHood, HoodUp, HoodDown, BotFrill)
import numpy as np,json,base64,io,os,sys,trimesh
import fast_simplification as fs
from PIL import Image
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
here=os.path.dirname(os.path.abspath(__file__));K=1/.47582;TRIS=7000
b=open(here+'/../../characters/purple-character.glb','rb').read();q=int.from_bytes(b[12:16],'little');J=json.loads(b[20:20+q]);o0=20+q+8;rng=np.random.default_rng(0)
def acc(k):
    a=J['accessors'][k];v=J['bufferViews'][a['bufferView']];w={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];return np.frombuffer(b,{5126:'f4',5123:'u2',5125:'u4'}[a['componentType']],a['count']*w,o0+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,w)
prim=lambda n:next(x for x in J['meshes'] if x['name']==n)['primitives'][0];pr=prim('Hoodie');V=acc(pr['attributes']['POSITION']).astype(float)*K;U=acc(pr['attributes']['TEXCOORD_0']).astype(float);F=acc(pr['indices']).reshape(-1,3).astype(int)
tx=J['images'][J['textures'][J['materials'][pr['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']];v=J['bufferViews'][tx['bufferView']];I=np.array(Image.open(io.BytesIO(b[o0+v['byteOffset']:o0+v['byteOffset']+v['byteLength']])).convert('RGB'))
# --- colour regions, read from the picture itself rather than from the corners of triangles
ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);t=rng.choice(len(F),260000,p=ar/ar.sum());w=rng.dirichlet([1,1,1],len(t));S=(V[F[t]]*w[...,None]).sum(1);u=(U[F[t]]*w[...,None]).sum(1)%1
c=I[(u[:,1]*(I.shape[0]-1)).astype(int),(u[:,0]*(I.shape[1]-1)).astype(int)]/255.;r_,g_,b_=c.T;lab=np.zeros(len(c),int);lab[(r_>.6)&(g_<.36)]=1;lab[(r_-b_>.10)&(g_>=.36)]=2;lab[c.min(1)>.80]=3
ed=np.linalg.norm(V[F]-np.roll(V[F],1,1),axis=2).max(1);thin=(ed>.022)&(ar/ed<ed/4) # torn strips between hood and shoulder belong to the sleeve
tc=V[F].mean(1);thin&=(tc[:,1]>.95)&(V[F][:,:,1].max(1)<1.062)&(abs(tc[:,0])>.15);ST=S[thin[t]];q_=~thin[t];S,c,lab,t=S[q_],c[q_],lab[q_],t[q_]
KS=cKDTree(S);nn=KS.query(S,40,workers=-1)[1]
for q_ in(40,40,14,14): # small details only lose their speckle
    h=np.stack([(lab[nn[:,:q_]]==k).mean(1) for k in range(4)],1);z=h.argmax(1);lab=np.where((lab>1)|(z>1),lab if q_>14 else z,z)
tone=np.where(lab==0,c.mean(1)/np.median(c.mean(1)[lab==0]),np.nan)
print('regions',np.bincount(lab))
# --- lighter mesh
m=trimesh.Trimesh(V,F,process=False);m.merge_vertices(merge_tex=True,merge_norm=True);MF=np.array(m.faces);v,f=fs.simplify(np.array(m.vertices,'f4'),MF.astype('i4'),target_count=TRIS,agg=3);v=v.astype(float);mv=np.array(m.vertices);mn=np.array(m.vertex_normals);KM=cKDTree(mv)
def normal(p,fn):
    j=KM.query(p,6)[1];a=mn[j];a=a*((a*fn[:,None]).sum(-1)>.1)[...,None];a=a.sum(1);l=np.linalg.norm(a,axis=1);a[l<1e-6]=fn[l<1e-6];return a/np.maximum(np.linalg.norm(a,axis=1),1e-6)[:,None]
# signed distance to each colour's border, smoothed, so the border is one even line
IN=[cKDTree(S[lab==k]) for k in range(4)];OU=[cKDTree(S[lab!=k]) for k in range(4)];RAD={1:.022,2:.006,3:.007}
def sd(p,k):
    j=KS.query(p,60,distance_upper_bound=RAD[k],workers=-1)[1];n_=len(S);ok=j<n_;s=np.append(FLD[k],0)[j];ct=ok.sum(1);d=np.where(ct>0,(s*ok).sum(1)/np.maximum(ct,1),OU[k].query(p)[0]-IN[k].query(p)[0]);return d
FLD={k:OU[k].query(S,workers=-1)[0]-IN[k].query(S,workers=-1)[0] for k in(1,2,3)}
T=v[f];z=T.mean(1);e_=np.linalg.norm(T-np.roll(T,1,1),axis=2).max(1);h_=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1)/e_
st=(z[:,1]>.975)&(T[:,:,1].max(1)<1.062)&(abs(z[:,0])>.15)&(((e_>.022)&(h_<e_/4))|(cKDTree(ST).query(z)[0]<KS.query(z)[0]));strips=T[st];T=T[~st];lb=np.zeros(len(T),int);print('strips',thin.sum(),st.sum())
def split(T,lb,k,n=1): # finer triangles along the border, then cut exactly on it
    for _ in range(n):
        s=abs(sd(T.reshape(-1,3),k).reshape(-1,3));T2=np.roll(T,-1,1);e=np.linalg.norm(T-T2,axis=2);z=(np.minimum(s,np.roll(s,-1,1))<e*.6)&(e>(.03 if k==1 else .013));M_=(T+T2)/2 # an edge is halved for both its triangles or for neither, so no gaps open
        nT,nL=[T[~z.any(1)]],[lb[~z.any(1)]]
        for i in np.where(z.any(1))[0]:
            a,q=T[i],M_[i];c_=z[i].sum()
            if c_==3:o=[(a[0],q[0],q[2]),(q[0],a[1],q[1]),(q[2],q[1],a[2]),(q[0],q[1],q[2])]
            elif c_==1:x=int(np.argmax(z[i]));o=[(a[x],q[x],a[(x+2)%3]),(q[x],a[(x+1)%3],a[(x+2)%3])]
            else:x=(int(np.argmin(z[i]))+1)%3;y=(x+1)%3;w=(x+2)%3;o=[(q[x],a[y],q[y]),(a[x],q[x],q[y]),(a[x],q[y],a[w])]
            nT.append(np.array(o));nL.append(np.full(len(o),lb[i]))
        T,lb=np.concatenate(nT),np.concatenate(nL)
    s=sd(T.reshape(-1,3),k).reshape(-1,3);oT,oL=[T[(s<=0).all(1)],T[(s>0).all(1)]],[lb[(s<=0).all(1)],np.full((s>0).all(1).sum(),k)];ex,el=[],[]
    for i in np.where((s>0).any(1)&(s<=0).any(1))[0]:
        for sg,kk in((1,k),(-1,lb[i])):
            pp=[]
            for a in range(3):
                b_=(a+1)%3;da,db=s[i,a]*sg,s[i,b_]*sg
                if da>0:pp.append(T[i,a])
                if (da>0)!=(db>0):pp.append(T[i,a]+(T[i,b_]-T[i,a])*da/(da-db))
            for q_ in range(1,len(pp)-1):ex.append((pp[0],pp[q_],pp[q_+1]));el.append(kk)
    return np.concatenate(oT+[np.array(ex)]),np.concatenate(oL+[np.array(el)])
for k in(1,2,3):T,lb=split(T,lb,k,1 if k==1 else 2)
T=np.r_[T,strips];lb=np.r_[lb,np.ones(len(strips),int)]
# the model's sleeve was sewn for another pose and its cuff hangs beside this hand: cut the sleeve above the wrist, straight across the arm
AX=np.array([.616,-.779,.113]);AX/=np.linalg.norm(AX);WR=np.array([.345,.695,.185]);CUT=-.055
def slice_(T,lb,d,w):
    d=np.where(abs(d)<1e-7,1e-7,d);w=w&(d>0).any(1)&(d<0).any(1);ex,el=[],[]
    for i in np.where(w)[0]:
        for sg in(1,-1):
            pp=[]
            for a in range(3):
                b_=(a+1)%3;da,db=d[i,a]*sg,d[i,b_]*sg
                if da>0:pp.append(T[i,a])
                if (da>0)!=(db>0):pp.append(T[i,a]+(T[i,b_]-T[i,a])*da/(da-db))
            for q_ in range(1,len(pp)-1):ex.append((pp[0],pp[q_],pp[q_+1]));el.append(lb[i])
    return (np.concatenate([T[~w],np.array(ex)]),np.r_[lb[~w],el].astype(int)) if ex else (T,lb)
isl=lambda T,lb:(lb==1)&(T[:,:,0].min(1)>.15)&((T[:,:,1].mean(1)>.64)|(T[:,:,0].mean(1)>.236))
T,lb=slice_(T,lb,(T-WR)@AX-CUT,isl(T,lb));q_=isl(T,lb)&(((T.mean(1)-WR)@AX)>CUT);T,lb=T[~q_],lb[~q_]
# rings around the top of the hanging sleeve, square to the arm, so it folds at the shoulder like a joint
SH=np.array([.18,.925,.155]);J0,J1=.03,.15
for t0 in np.linspace(J0,J1,9):T,lb=slice_(T,lb,(T-SH)@AX-t0,(lb==1)&(T[:,:,0].min(1)>.11)&((T[:,:,1].mean(1)>.64)|(T[:,:,0].mean(1)>.236)))
# straight cuts down both sides of the front and back: outside them the raised-arm side can be swapped for the other side
SX=.11;LAP=.018 # the two overlap by this much
for x0 in(-SX-LAP,SX):
    T,lb=slice_(T,lb,T[:,:,0]-x0,np.ones(len(T),bool))
fn=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);l=np.linalg.norm(fn,axis=1);T,lb,fn=T[l>1e-9],lb[l>1e-9],fn[l>1e-9]/l[l>1e-9][:,None]
P=T.reshape(-1,3);L3=np.repeat(lb,3);side=np.repeat(fn,3,0);_,ix,f=np.unique(np.c_[P.round(5),L3],axis=0,return_index=True,return_inverse=True);f=f.reshape(-1,3);f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
p=P[ix];k=L3[ix];A=np.zeros((len(p),3));fw=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);[np.add.at(A,f[:,a],fw) for a in range(3)];A/=np.maximum(np.linalg.norm(A,axis=1),1e-12)[:,None];n=normal(p,A);print(len(p),'points',len(f),'triangles')
# folds and ribs get a little shade
j=KM.query(p,60)[1];cav=((p-mv[j].mean(1))*n).sum(1);cav=np.clip(cav/.006,-1,1);shade=1+.09*np.minimum(cav,0)+.02*np.maximum(cav,0)
PAL=np.array([[.80,.67,.93],[.86,.27,.45],[.97,.52,.67],[1,.97,.985]]);C=PAL[k]*shade[:,None];z=np.nanmean(np.c_[tone[KS.query(p,12)[1]],np.ones(len(p))],1);C[k==0]*=np.clip(z[k==0],.80,1.)[:,None] # the cords are a little deeper
# --- the end of the sleeve, gathered into a ribbed cuff that closes around the wrist
E1=np.cross(AX,[0,0,1]);E1/=np.linalg.norm(E1);E2=np.cross(AX,E1);tx=open(here+'/../../../public/village/people.js').read();B=json.JSONDecoder().raw_decode(tx[tx.index('{',tx.index('window.MODELS,')):])[0]['ChBody'];HB=np.frombuffer(base64.b64decode(B['p']),'f4').reshape(-1,3).astype(float);HU=np.frombuffer(base64.b64decode(B['u']),'f4').reshape(-1,2);HN=np.frombuffer(base64.b64decode(B['n']),'i1').reshape(-1,4)[:,3];HB=HB[(HN==126)&(HU[:,0]>=0)&(HU[:,0]<.5)&(HB[:,0]>0)]
NA=96;th=np.arange(NA)/NA*2*np.pi;dr=np.c_[np.cos(th),np.sin(th)]
def outline(q): # smooth outline of points around their middle
    from scipy.spatial import ConvexHull
    h=q[ConvexHull(q).vertices];ce=(h.min(0)+h.max(0))/2;h=h-ce;o=np.roll(h,-1,0);R=np.full(NA,0.)
    for a_,b_ in zip(h,o):
        den=dr[:,0]*(b_-a_)[1]-dr[:,1]*(b_-a_)[0];den=np.where(abs(den)<1e-12,1e-12,den);t_=(a_[0]*(b_-a_)[1]-a_[1]*(b_-a_)[0])/den;u_=(a_[0]*dr[:,1]-a_[1]*dr[:,0])/den;R=np.where((u_>=-1e-9)&(u_<=1+1e-9)&(t_>0),np.maximum(R,t_),R)
    return ce,R
flat=lambda P_:np.c_[(P_-WR)@E1,(P_-WR)@E2];ss=(p-WR)@AX;c0,R0_=outline(flat(p[(k==1)&(p[:,0]>.2)&(abs(ss-CUT)<1e-4)]));hs=(HB-WR)@AX;c1,R1=outline(flat(HB[(hs>-.03)&(hs<.035)]));R1=np.convolve(np.r_[R1[-6:],R1,R1[:6]],np.ones(13)/13,'valid')+.010
rib=np.cos(th*24);rows=[(-.075,0,.95,0),(CUT,0,1.0,0),(-.044,.03,1.0,0),(-.034,.12,.99,0),(-.025,.34,.97,0),(-.018,.70,.95,0),(-.014,.96,.96,.3),(-.010,1,1.,1),(.004,1,1.02,1),(.018,1,1.02,1),(.030,1,1.0,1),(.035,1,.95,.6),(.033,1,.88,0),(.012,1,.84,0)]
RG,sh2=[],[]
for x,m_,sc,rb in rows:ct=c0*(1-m_)+c1*m_;rr=(R0_*(1-m_)+R1*m_)*sc+.0028*rb*rib+(.004*np.cos(th*9)*(1-abs(2*m_-1)) if 0<m_<1 else 0);RG.append(WR+AX*x+(ct+dr*rr[:,None])@np.stack([E1,E2]));sh2.append(1-.10*rb*(.5-.5*rib)-(.10 if .3<m_<.99 else 0)-(.25 if sc<.9 else 0))
RG.append((WR+AX*.012+c1@np.stack([E1,E2]))[None]);sh2.append(np.array([.7]));cv=np.concatenate(RG);cf=[]
for a in range(len(rows)-1):
    for x in range(NA):y=(x+1)%NA;cf+=[[a*NA+x,a*NA+y,(a+1)*NA+x],[a*NA+y,(a+1)*NA+y,(a+1)*NA+x]]
cf+=[[(len(rows)-1)*NA+x,(len(rows)-1)*NA+(x+1)%NA,len(cv)-1] for x in range(NA)];cm=trimesh.Trimesh(cv,cf,process=False);i_=3*NA;out=((cm.face_normals[:NA*4]*(cm.triangles_center[:NA*4]-cv[:NA].mean(0))).sum(1)).sum();cf=np.array(cf) if out>0 else np.array(cf)[:,::-1];cm=trimesh.Trimesh(cv,cf,process=False)
f=np.r_[f,cf+len(p)];p=np.r_[p,cv];n=np.r_[n,cm.vertex_normals];k=np.r_[k,np.ones(len(cv),int)];C=np.r_[C,PAL[1]*np.concatenate(sh2)[:,None]]
# a plain sleeve just inside it: the model has no cloth where the sleeve leans on the body, which shows once the arm is up
tt=(p-SH)@AX;LV=np.linspace(.045,(WR-SH)@AX+CUT-.004,12);LR=[]
for t0 in LV:
    q_=(k==1)&(p[:,0]>.15)&(p[:,1]>.64)&(abs(tt-t0)<.009);ct,R_=outline(flat(p[q_]));LR.append(np.r_[ct,R_])
LR=np.array(LR);LR=np.array([LR[max(0,i-1):i+2].mean(0) for i in range(len(LR))])
lv=np.concatenate([SH+AX*t0+((WR-SH)-AX*((WR-SH)@AX))+(l_[:2]+dr*(l_[2:]*.95-.003)[:,None])@np.stack([E1,E2]) for t0,l_ in zip(LV,LR)]);lf=np.array([q_ for a in range(len(LV)-1) for x in range(NA) for q_ in([a*NA+x,a*NA+(x+1)%NA,(a+1)*NA+x],[a*NA+(x+1)%NA,(a+1)*NA+(x+1)%NA,(a+1)*NA+x])])
lm=trimesh.Trimesh(lv,lf,process=False)
if ((lm.face_normals*(lm.triangles_center-lv.mean(0))).sum(1)).sum()<0:lf=lf[:,::-1];lm=trimesh.Trimesh(lv,lf,process=False)
f=np.r_[f,lf+len(p)];p=np.r_[p,lv];n=np.r_[n,lm.vertex_normals];k=np.r_[k,np.ones(len(lv),int)];C=np.r_[C,np.tile(PAL[1]*.97,(len(lv),1))]
# --- moves with the arms like the knit does
M=json.JSONDecoder();tx=open(here+'/../../../public/village/people.js').read();B=M.raw_decode(tx[tx.index('{',tx.index('window.MODELS,')):])[0]['ChBody'];D=lambda q,ty,w:np.frombuffer(base64.b64decode(B[q]),ty).reshape(-1,w);bp,bn,bu=D('p','f4',3),D('n','i1',4),D('u','f4',2)
# --- only the sleeves follow the arms: nothing at the seam, all of it a little further along; the body and the rib stay put
from scipy.sparse.csgraph import dijkstra
ce=p[f].mean(1);sf=(k[f[:,0]]==1)&((ce[:,1]>.635)|(abs(ce[:,0])>.236))&~((abs(ce[:,0])<.19)&(ce[:,1]>.985));sv=np.zeros(len(p),bool);sv[f[sf]]=True
_,wl=np.unique(p.round(5),axis=0,return_inverse=True);wl=wl.ravel();nw=wl.max()+1;ed=np.r_[f[sf][:,[0,1]],f[sf][:,[1,2]],f[sf][:,[2,0]]];gr=coo_matrix((np.linalg.norm(p[ed[:,0]]-p[ed[:,1]],axis=1)+1e-9,(wl[ed[:,0]],wl[ed[:,1]])),(nw,nw)).tocsr();oth=np.zeros(nw,bool);oth[wl[f[~sf]]]=True;seam=np.where(oth&(np.bincount(wl[ed.ravel()],minlength=nw)>0))[0]
hy=np.zeros(nw);hy[wl]=p[:,1];seam=seam[hy[seam]>.87] # below the armpit the sleeve only leans on the body
geo=dijkstra(gr,directed=False,indices=seam,min_only=True)[wl];geo=np.where(np.isfinite(geo),geo,1.);sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));rr=np.linalg.norm(p-np.c_[np.sign(p[:,0])*.18,np.full((len(p),1),.925),np.full((len(p),1),.155)],axis=1);LI=len(p)-len(lv);CI=LI-len(cv);w=np.maximum(sm(geo/.08),sm((rr-.12)/.05));bo=np.where(sv,np.sign(p[:,0])*(64+60*w),0.);rt=p[:,0]>0;wj=np.where(p[:,0]>.12,sm(((p-SH)@AX-J0)/(J1-J0)),0);bo=np.where(rt,np.where(sv&(wj>0),64+60*wj,0),bo);bo[CI:LI]=124;bo[LI:]=64+60*wj[LI:]
OUT={};e=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode();LAV=PAL[0]
def piece(nm,q_,mir=False):
    j=np.unique(f[q_]);r=np.full(len(p),-1);r[j]=np.arange(len(j));g=r[f[q_]];s_=np.array([-1,1,1]) if mir else 1;pj=p[j]*s_
    if mir: # its edge is drawn onto the edge it meets
        w=np.clip(1-(-SX-LAP-pj[:,0])/.05,0,1);w=(w*w*(3-2*w))*(abs(pj[:,0])<SX+.06)*((k[j]!=1)|(pj[:,1]>.9));w[(k[j]==1)&(pj[:,1]<.66)&(pj[:,0]>-SX-.06)]=1;w=np.where((k[j]==1)&(w==1),np.clip(1-(-SX-LAP-pj[:,0])/.05,0,1),w)
        same=[cKDTree(S[lab==z]) for z in(0,1)];q=pj.copy()
        for z in(0,1):
            u_=(k[j]==z)&(w>0);dd,g_=same[z].query(pj[u_],6);q[u_]=np.where(dd.mean(1)[:,None]<.03,S[lab==z][g_].mean(1),pj[u_])
        q[:,0]=pj[:,0];pj=pj+(q-pj)*w[:,None]
    put(nm,pj,n[j]*s_,(-bo[j] if mir else bo[j]),C[j].copy(),k[j]==0,LAV,g[:,::-1] if mir else g)
def put(nm,pp,nn_,bb,cc,fr,tint,g):
    cc[fr]=np.clip(cc[fr]/tint,0,1)
    a=np.clip((nn_@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1);cc=cc*(np.array([.80,.70,.80])+(1.03-np.array([.80,.70,.80]))*(a*a*(3-2*a))[:,None])
    OUT[nm]=dict(p=e(pp.astype('f4')),n=e(np.c_[(nn_*127).round(),bb].astype('i1')),c=e(np.c_[(cc*255).clip(0,255).round(),np.where(fr,0,255)].astype('u1')),i=e(g.astype('u2')));print(nm,len(pp),len(g))
# when the arm hangs down, the whole side of the hoodie (sleeve, body and rib, all but the hood) is the other side mirrored
ce=p[f].mean(1);hd=((k[f[:,0]]==0)&(ce[:,1]>.985));up=(ce[:,0]<-SX-LAP)&~hd;dn=(ce[:,0]>SX)&~hd
# a plain body just inside, seen only where a raised sleeve leaves the side of the hoodie
q_=(k==0)&(abs(p[:,0])<.24)&(p[:,1]>.64)&(p[:,1]<.96)&(p[:,2]<.33);h=trimesh.convex.convex_hull(p[q_]).subdivide();c_=h.vertices.mean(0);hv=c_+(h.vertices-c_)*.962;f=np.r_[f,np.array(h.faces)+len(p)];up=np.r_[up,np.zeros(len(h.faces),bool)];dn=np.r_[dn,np.zeros(len(h.faces),bool)];NF=len(ce);p=np.r_[p,hv];n=np.r_[n,h.vertex_normals];k=np.r_[k,np.zeros(len(hv),int)];C=np.r_[C,np.tile(PAL[0],(len(hv),1))];bo=np.r_[bo,np.zeros(len(hv))]
# behind the front seam stays a copy of the cloth, a hair further in, so the two colours meet without a gap
bk=np.zeros(len(f),bool);bk[:NF]=up[:NF]&(ce[:,0]>-.15)&(ce[:,1]>.88)&(k[f[:NF,0]]<2);j=np.unique(f[bk]);z=np.full(len(p),-1);z[j]=np.arange(len(j))+len(p);f=np.r_[f,z[f[bk]]];p=np.r_[p,p[j]-n[j]*.004];n=np.r_[n,n[j]];k=np.r_[k,k[j]];C=np.r_[C,C[j]];bo=np.r_[bo,bo[j]];up=np.r_[up,np.zeros(bk.sum(),bool)];dn=np.r_[dn,np.zeros(bk.sum(),bool)]
# the cup arm is lifted straight up when cheering: a plain sleeve from the shoulder to the cuff, folded away inside until then
A0,A1=np.array([-.195,.915,.155]),np.array([-.275,.80,.20]);t_=np.repeat(np.linspace(0,1,9),24);a_=np.tile(np.arange(24)/24*2*np.pi,9);rd=np.c_[np.cos(a_),0*a_,np.sin(a_)];lv=A0+(A1-A0)*t_[:,None]+rd*(.080-.022*np.sin(t_*np.pi))[:,None];lf=np.array([q_ for a in range(8) for x in range(24) for q_ in([a*24+x,(a+1)*24+x,a*24+(x+1)%24],[a*24+(x+1)%24,(a+1)*24+x,(a+1)*24+(x+1)%24])])[:,::-1]
nl=len(lf);f=np.r_[f,lf+len(p)];p=np.r_[p,lv];n=np.r_[n,rd];k=np.r_[k,np.ones(len(lv),int)];C=np.r_[C,np.tile(PAL[1]*.96,(len(lv),1))];bo=np.r_[bo,-(64+60*t_)];up=np.r_[up,np.ones(nl,bool)];dn=np.r_[dn,np.zeros(nl,bool)]
piece('TopHood',~up);piece('HoodUp',up);piece('HoodDown',dn,True)
# --- the skirt, longer than in the model like before, with its pleats kept, on a plain waist that stays under the top
pr=prim('Skirt');V=acc(pr['attributes']['POSITION']).astype(float)*K;F=acc(pr['indices']).reshape(-1,3).astype(int);m=trimesh.Trimesh(V,F,process=False);m.merge_vertices(merge_tex=True,merge_norm=True)
mv=np.array(m.vertices);top=mv[:,1].max();mv[:,1]=top-(top-mv[:,1])*1.45;mv[:,[0,2]]=(mv[:,[0,2]]-[0,.15])*(1+.05*((top-mv[:,1:2])/.2))+[0,.15];m=trimesh.Trimesh(mv,m.faces,process=False)
v,g=fs.simplify(mv.astype('f4'),np.array(m.faces,'i4'),target_count=5000,agg=3);v=v.astype(float);mn=np.array(m.vertex_normals);KM=cKDTree(mv);n1=normal(v,np.array(trimesh.Trimesh(v,g,process=False).vertex_normals));j=KM.query(v,40)[1];cav=np.clip(((v-mv[j].mean(1))*n1).sum(1)/.005,-1,1);sh=1+.16*np.minimum(cav,0)+.03*np.maximum(cav,0)
sk=(D('c','u1',4)[:,3]==200)&(abs(bn[:,3].astype(int))<30)&(bu[:,0]<0);b1=np.where(v[:,1]>.6,0,bn[:,3].astype(float)[np.where(sk)[0][cKDTree(bp[sk]).query(v)[1]]])
w_=40;an=np.arange(w_)/w_*2*np.pi;R0=.9*np.array([np.ptp(v[:,0])/2,np.ptp(v[:,2])/2]);ys=((.60,1.),(.68,.90),(.76,.84),(.81,.80));wp=np.array([[np.sin(a)*R0[0]*s_,y_,.15+np.cos(a)*R0[1]*s_] for y_,s_ in ys for a in an]);wn=np.array([[np.sin(a),.1,np.cos(a)] for _ in ys for a in an]);wf=np.array([q_ for r in range(3) for x in range(w_) for q_ in([r*w_+x,r*w_+(x+1)%w_,(r+1)*w_+x],[r*w_+(x+1)%w_,(r+1)*w_+(x+1)%w_,(r+1)*w_+x])])
put('BotFrill',np.r_[v,wp],np.r_[n1,wn],np.r_[b1,np.zeros(len(wp))],PAL[1]*np.r_[sh,np.ones(len(wp))][:,None],np.ones(len(v)+len(wp),bool),PAL[1],np.r_[g,wf+len(v)])
t=open(sys.argv[1]).read();x=t.index('{',t.index('window.MODELS,'));W,y=M.raw_decode(t[x:]);W.update(OUT);
# the hanging arm gets an open hand too, for cheering: the body's own, mirrored
A=W['ArmDown'];an_=np.frombuffer(base64.b64decode(A['n']),'i1').reshape(-1,4)
if not (an_[:,3]==-127).any():
    q_=D('n','i1',4)[:,3]==127;r=np.full(len(q_),-1);g=lambda a,ty,w:np.frombuffer(base64.b64decode(A[a]),ty).reshape(-1,w);r[q_]=np.arange(q_.sum())+len(an_);F=D('i','u2',3);F=r[F[q_[F].all(1)]][:,::-1];P=D('p','f4',3)[q_]*np.array([-1,1,1],'f4');N=D('n','i1',4)[q_].copy();N[:,0]*=-1;N[:,3]=-127
    A.update(p=e(np.r_[g('p','f4',3),P].astype('f4')),n=e(np.r_[an_,N].astype('i1')),c=e(np.r_[g('c','u1',4),D('c','u1',4)[q_]]),u=e(np.r_[g('u','f4',2),D('u','f4',2)[q_]].astype('f4')),i=e(np.r_[g('i','u2',3),F].astype('u2')))
open(sys.argv[2],'w').write(t[:x]+json.dumps(W)+t[x+y:]);print((os.path.getsize(sys.argv[2])-len(t))//1024,'KB more')
