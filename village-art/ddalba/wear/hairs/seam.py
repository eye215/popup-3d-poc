# the places under the bows and pins, filled again so that they look like hair with nothing worn: a soft sheet over the old filling (knot.py) and over the dark dents that the bows had left in the picture.
# It goes down under the hair along its rim, so no torn edge shows, and takes the shade of the hair round it.
# python3 village-art/ddalba/wear/hairs/seam.py [2 4 5 6 7]   from the top of the repository -> public/village-ddalba/seams-1.js, used in place of knots-1.js. Needs trimesh, scipy, scikit-image
import numpy as np,trimesh,json,base64,sys,scipy.sparse as sp
from PIL import Image
from scipy.ndimage import distance_transform_edt,gaussian_filter,label,map_coordinates
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from trimesh.ray.ray_pyembree import RayMeshIntersector
from hollow import shape,NAMES,L,V as OUT
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=.005
MIRROR={2} # the bow had pressed one side of this hair in; the other side is good and is the same turned round, so the whole good half is turned over to it when the page opens
SKIP={(5,-1),(2,-1)};DB={2:.075,6:.060};LIFT={6:.0085,7:.0048,2:.006};RAD={2:.080,4:.085,5:.075,6:.080,7:.085}
SRC='village-art/ddalba/wear/hairs/shade/';BAND=224;TO={(6,1):(.10,-.06),(6,-1):(.12,.21)};PX=.00135 # the strip that is added under each picture, and how much hair one point of it shows
def run(k):
    p,n,f,u=shape(NAMES[k]);bow=(u>65000).any(1);h=f[~bow[f].any(1)];S=trimesh.Trimesh(p,h,process=False);q,qf=trimesh.sample.sample_surface(S,900000,seed=1);qn=n[h[qf]].mean(1);qn/=L(qn);tq=cKDTree(q)
    tex=np.asarray(Image.open(SRC+f'{k}-2.webp').convert('L')).astype(float)/255;H,W=tex.shape;gray=lambda a,s=0:map_coordinates(gaussian_filter(tex,s) if s else tex,[a[:,1]*H-.5,a[:,0]*W-.5],order=1,mode='nearest')
    rg=np.random.default_rng(2);near_bow=cKDTree(p[bow&(p[:,1]>1.2)]).query(p[h].mean(1))[0]<.22;hf=h[near_bow];ar=np.linalg.norm(np.cross(p[hf[:,1]]-p[hf[:,0]],p[hf[:,2]]-p[hf[:,0]]),axis=1);pick=rg.choice(len(hf),60000,p=ar/ar.sum());bc=rg.dirichlet([1,1,1],60000);hp=(p[hf[pick]]*bc[...,None]).sum(1);hu=(u[hf[pick]]/65000.*bc[...,None]).sum(1);hg=gray(hu,1.5);hn=(n[hf[pick]]*bc[...,None]).sum(1);hn/=L(hn);old=np.load('village-art/ddalba/wear/hairs/knots.npz')[f'v{k}'][:,:3];XS=[];PG=[];NS=[];US=[];FS=[];o=0
    for s in(-1,1):
        m=bow&(p[:,1]>1.2)&(p[:,0]*s>0)
        if not m.any() or (k,s) in SKIP:continue
        B=p[m];O=old[old[:,0]*s>0];db=cKDTree(B).query(hp)[0];med=np.median(hg);dent=hp[(db<DB.get(k,.045))&(hg<med-(.10 if k==2 else .17))];core=np.r_[O,dent];rad=RAD[k]
        lo=core.min(0)-rad*1.7;hi=core.max(0)+rad*1.7;N=np.ceil((hi-lo)/G).astype(int);ii=np.stack(np.meshgrid(*[np.arange(c_) for c_ in N],indexing='ij'),-1)*G+lo;sh=(((ii-[0,1.42,.08])/[.25,.26,.21])**2).sum(-1)<1;w=((q-lo)/G).astype(int);w=w[((w>=0)&(w<N)).all(1)];sh[tuple(w.T)]=True
        d=distance_transform_edt(~sh)*G;lab,c=label(d>rad);out_=B.mean(0)-[0,1.45,.05];g_=np.argwhere(lab>0);air=lab[tuple(g_[np.argmax((g_*G+lo)@out_)])];e=gaussian_filter(distance_transform_edt(lab!=air)*G,2.2)
        v,t,_,_=marching_cubes(e,rad,spacing=(G,)*3);v=v+lo;T=trimesh.Trimesh(v,t);T=T.simplify_quadric_decimation(face_count=15000) if len(t)>15000 else T;v,t=np.array(T.vertices),np.array(T.faces);nn=np.array(T.vertex_normals)
        ev=lambda x:map_coordinates(e,((x-lo)/G).T,order=1,mode='nearest')
        if np.median(ev(v+nn*.01)-ev(v-nn*.01))>0:nn=-nn;t=t[:,::-1]
        dc=cKDTree(core).query(v,4)[0].mean(1);ed=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];A=sp.coo_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(len(v),len(v))).tocsr();A.data[:]=1;dg=np.maximum(np.asarray(A.sum(1)).ravel(),1)
        for _ in range(8):v=v+.5*((A@v)/dg[:,None]-v);dc=.5*dc+.5*(A@dc)/dg
        for _ in range(4):nn=(A@nn)/dg[:,None];nn/=L(nn)
        dd,j=tq.query(v,40);under=q[j].mean(1)-nn*.013;w_=ss(.008,.040,dc)[:,None];v=(v+nn*LIFT.get(k,.0045))*(1-w_)+under*w_
        for _ in range(5):v=v+.5*((A@v)/dg[:,None]-v)
        nn=np.array(trimesh.Trimesh(v,t,process=False).vertex_normals)
        for _ in range(2):nn=(A@nn)/dg[:,None];nn/=L(nn)
        dd,j=tq.query(v,40);hn_=qn[j].mean(1);hn_/=L(hn_);b_=(1-ss(.001,.008,((v-q[j].mean(1))*nn).sum(1)))*(((hn_*nn).sum(1))>.3)*(dd[:,0]<.02);nn=nn*(1-b_[:,None])+hn_*b_[:,None];nn/=L(nn) # along the rim it takes the light like the hair it goes into
        # # above the hair in the middle, under it along the rim
        keep=(dc[t]<.046).all(1);g=trimesh.Trimesh(v,t[keep],process=False);cc=trimesh.graph.connected_component_labels(g.face_adjacency,node_count=len(g.faces));z=np.bincount(cc);t=t[keep][np.isin(cc,np.where(z>150)[0])]
        ek=np.sort(np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]],1);ue,ec=np.unique(ek,axis=0,return_counts=True);end=np.zeros(len(v));end[np.unique(ue[ec==1])]=1 # where it ends in the open, the end goes down out of sight
        for _ in range(5):end=np.maximum(end,(A@end)/dg*1.0)
        v=v-nn*(.030*end.clip(0,1)**.7)[:,None]
        # the shade is worked out as for all the other hair (hollow.py): deeper where the locks close in, light on the round
        R=RayMeshIntersector(trimesh.Trimesh(np.r_[p,v],np.r_[h,t+len(p)],process=False));z=np.random.default_rng(1).normal(size=(72,3));z/=L(z);z[:,2]=abs(z[:,2]);t1=np.cross(nn,np.where(abs(nn[:,:1])<.8,[[1.,0,0]],[[0,1.,0]]));t1/=L(t1);t2=np.cross(nn,t1);near=np.zeros(len(v));wide=near.copy();Wt=0
        for c in z:
            loc,ri,_=R.intersects_location(v+nn*.004,t1*c[0]+t2*c[1]+nn*c[2],multiple_hits=False);rr=np.full(len(v),9.);rr[ri]=np.sqrt(((loc-v[ri])**2).sum(1));a_=c[2]+.15;Wt+=a_;near+=a_*np.exp(-(rr/.030)**2);wide+=a_*np.exp(-(rr/.10)**2)
        near/=Wt;wide/=Wt
        for _ in range(4):near=(A@near)/dg;wide=(A@wide)/dg
        hol=np.clip(.80*ss(.06,.46,near)+.22*ss(.30,.80,wide),0,1);top=np.percentile(hg[db<.15],70);kv=top*(1-.62*hol);lap=np.zeros(len(v));dd,j=tq.query(v,6);hid=(((v-q[j].mean(1))*nn).sum(1)<.0015)&(dd[:,0]<.02);pass # what lies under the hair takes the shade of what shows
        for _ in range(60):kv=np.where(hid,(A@kv)/dg,kv)
        i=np.unique(t);mp=np.zeros(len(v),int);mp[i]=np.arange(len(i));v,nn,kv,hid=v[i],nn[i],kv[i]/top,hid[i];t=mp[t]
        c=v.mean(0);dr=nn.mean(0);dr/=np.linalg.norm(dr);e1=np.cross([0,1.,0],dr);e1/=np.linalg.norm(e1);e2=np.cross(dr,e1);xy=np.c_[(v-c)@e1,-(v-c)@e2];xy-=xy.min(0);sc=max(PX,xy[:,1].max()/(BAND-8),xy[:,0].max()/500);xy=xy/sc+4
        XS.append(v);NS.append(nn);US.append(xy);FS.append(t+o);PG.append((s,kv,hid));o+=len(v);print(NAMES[k],s,'points',len(v),'triangles',len(t),'dents',len(dent),'one point is',round(sc,5),flush=True)
    im,US=strands(k,p,n,h,u,XS,NS,US,FS,PG)
    if k in SKIN:o=skin(k,p,n,h,u,XS,NS,US,FS,im,o)
    Image.fromarray(im).save(OUT+f'hairs/{k}-4.webp',quality=84,method=6)
    return np.concatenate(XS),np.concatenate(NS),np.concatenate(US),np.concatenate(FS)
SKIN={2:((.402,1.448,.128),.150,(.948,.142,.284))} # hair and filling meet in many small steps here: one skin over all of it. Middle, size, the way it faces
def skin(k,p,n,h,u,XS,NS,US,FS,im,o):
    c,r_,d=[np.array(a) for a in SKIN[k]];d=d/np.linalg.norm(d);H,W=im.shape[:2];P=np.r_[p,np.concatenate(XS)];N=np.r_[n,np.concatenate(NS)];U=np.r_[u/65000.*[1,(H-BAND)/H],np.concatenate(US)];F=np.r_[h,np.concatenate(FS)+len(p)];F=F[(np.linalg.norm(P[F]-c,axis=2)<r_+.12).any(1)]
    q,qf=trimesh.sample.sample_surface(trimesh.Trimesh(P,F,process=False),500000,seed=3);B=trimesh.triangles.points_to_barycentric(P[F[qf]],q)[...,None];qn=(N[F[qf]]*B).sum(1);qn/=L(qn);qu=(U[F[qf]]*B).sum(1)*[W,H];pic=im.astype(float);qt=np.stack([map_coordinates(pic[:,:,a],[qu[:,1]-.5,qu[:,0]-.5],order=1,mode='nearest') for a in(0,1)],1)
    g=.005;rad=.013;lo=c-r_-.11;M=np.full(3,int((2*r_+.22)/g));ii=np.stack(np.meshgrid(*[np.arange(a) for a in M],indexing='ij'),-1)*g+lo;sh=(((ii-[0,1.42,.08])/[.25,.26,.21])**2).sum(-1)<1;w=((q-lo)/g).round().astype(int);w=w[((w>=0)&(w<M)).all(1)];sh[tuple(w.T)]=True
    e1=np.cross([0,1.,0],d);e1/=np.linalg.norm(e1);e2=np.cross(d,e1);cell=lambda x:(np.clip(((x-c)@e1+.5)/.005,0,199).astype(int),np.clip(((x-c)@e2+.5)/.005,0,199).astype(int));top=np.full((200,200),-9.);np.maximum.at(top,cell(q),(q-c)@d);sh|=(ii-c)@d<top[cell(ii)] # the hair is a hollow shell: what lies behind it counts as hair
    D_=distance_transform_edt(~sh)*g;lab,_=label(D_>rad);at=np.argwhere(lab>0);out=lab[tuple(at[np.argmax((at*g+lo)@d)])];e=gaussian_filter(distance_transform_edt(lab!=out)*g,1.6);v,t,_,_=marching_cubes(e,rad,spacing=(g,)*3);v=v+lo
    G_=np.stack([map_coordinates(a,((v-lo)/g).T,order=1) for a in np.gradient(gaussian_filter(e,1.))],1);nn=-G_/L(G_)
    if np.median((nn*(v-[0,1.42,.08])).sum(1))<0:nn=-nn
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);t=t[:,::-1] if np.median((fn*nn[t[:,0]]).sum(1))<0 else t
    a_=(1-ss(r_-.02,r_+.03,np.linalg.norm(v-c,axis=1)))*ss(-.15,.15,nn@d);tq=cKDTree(q);dd,j=tq.query(v,60);ok=((qn[j]*nn[:,None]).sum(-1)>.35)*np.exp(-(dd/.007)**2)+1e-9;ok/=ok.sum(1)[:,None];tone=(qt[j]*ok[...,None]).sum(1);hn=(qn[j]*ok[...,None]).sum(1);hn/=L(hn);foot=(q[j]*ok[...,None]).sum(1);h_=((v-foot)*nn).sum(1) # how far the skin stands off the hair
    ed=np.r_[t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]];A=sp.coo_matrix((np.ones(len(ed)*2),(np.r_[ed[:,0],ed[:,1]],np.r_[ed[:,1],ed[:,0]])),(len(v),len(v))).tocsr();A.data[:]=1;dg=np.maximum(np.asarray(A.sum(1)).ravel(),1);far=np.clip(a_*1.6,0,1)[:,None]
    for _ in range(8):tone=tone+.6*far*((A@tone)/dg[:,None]-tone)
    side=((q[j]-v[:,None])*nn[:,None]).sum(-1);near=dd<.012;need=np.where(near&((qn[j]*nn[:,None]).sum(-1)>0),side,-9).max(1);need=np.where(need<-1,-h_,need) # the highest hair under each point
    lift=np.maximum(0,need+.0022)
    for _ in range(12):lift=np.maximum(need+.0022,(A@lift)/dg)
    v=v+nn*(lift*ss(.10,.45,a_)-(h_+.007)*(1-ss(.10,.45,a_)))[:,None];w_=ss(.3,.8,a_)[:,None]
    for _ in range(6):v=v+.5*w_*((A@v)/dg[:,None]-v)
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);nn=np.zeros_like(v);[np.add.at(nn,t[:,a],fn) for a in range(3)];nn/=L(nn)+1e-12
    for _ in range(3):nn=(A@nn)/dg[:,None];nn/=L(nn)
    nn=nn*ss(.35,.9,a_)[:,None]+hn*(1-ss(.35,.9,a_))[:,None];nn/=L(nn);t=t[(a_[t]>.02).all(1)];z=trimesh.graph.connected_component_labels(trimesh.Trimesh(v,t,process=False).face_adjacency,node_count=len(t));t=t[z==np.bincount(z).argmax()];i=np.unique(t);mp=np.zeros(len(v),int);mp[i]=np.arange(len(i));v,nn,tone=v[i],nn[i],tone[i];t=mp[t]
    e1=np.cross([0,1.,0],d);e1/=np.linalg.norm(e1);e2=np.cross(d,e1);xy=np.c_[(v-c)@e1,-(v-c)@e2];xy-=xy.min(0);xy=xy/max(xy[:,1].max()/(BAND-8),PX)+4;x0=int(np.ceil(np.concatenate(US)[:,0].max()*W))+6;wd=int(np.ceil(xy[:,0].max()))+4;assert x0+wd<=W,(x0,wd,W)
    K,_,(Z,)=paint(xy,t,BAND,wd,(tone,));ix=distance_transform_edt(~K,return_distances=False,return_indices=True);Z=Z[ix[0],ix[1]];im[H-BAND:,x0:x0+wd]=np.dstack([Z[:,:,0],Z[:,:,1],Z[:,:,1]]).round().clip(0,255)
    XS.append(v);NS.append(nn);US.append((xy+[x0,H-BAND])/[W,H]);FS.append(t+o);print(NAMES[k],'one skin',len(v),len(t),'at',x0,wd,flush=True);return o+len(v)
def paint(uv,f,H,W,at): # what lies at every point of a picture
    out=[np.zeros((H,W,a.shape[1])) for a in at];K=np.zeros((H,W),bool);T=np.full((H,W),-1)
    for i,t in enumerate(f):
        q=uv[t];lo=np.floor(q.min(0)-1).astype(int).clip(0);hi=(np.ceil(q.max(0)).astype(int)+2).clip(0,[W,H]);xs,ys=np.meshgrid(np.arange(lo[0],hi[0]),np.arange(lo[1],hi[1]));x=xs+.5-q[0,0];y=ys+.5-q[0,1];b,c=q[1]-q[0],q[2]-q[0];d=b[0]*c[1]-b[1]*c[0]
        if abs(d)<1e-9:continue
        s=(x*c[1]-y*c[0])/d;r=(b[0]*y-b[1]*x)/d;o=(s>=-.03)&(r>=-.03)&(s+r<=1.03);yy,xx=ys[o],xs[o];w=np.stack([1-s-r,s,r],-1)[o]
        for a,z in zip(at,out):z[yy,xx]=w@a[t]
        K[yy,xx]=True;T[yy,xx]=i
    return K,T,out
def strands(k,p,n,h,u,XS,NS,US,FS,PG):
    # every strand that ends at the rim of a filled place is drawn on across it, along the way the hair round it runs, until it meets the hair on the other side
    old=np.asarray(Image.open(OUT+f'hairs/{k}-3.webp').convert('RGB'));H,W=old.shape[:2];new=np.zeros((H+BAND,W,3),np.uint8);new[:H]=old;new[H:]=(170,128,128);x0=0;UV=[];a=np.asarray(Image.open(SRC+f'{k}-2.webp').convert('L')).astype(np.float32)/255;pic=np.dstack([a,old[:,:,1]/255.]);gy,gx=np.gradient(gaussian_filter(a,1.6));o=0
    for v,nn,xy,t,(s,kv,hid) in zip(XS,NS,US,FS,PG):
        t=t-o;o+=len(v);ce=p[h].mean(1);nr=cKDTree(v).query(ce)[0]<.10;f=h[nr];uv=u/65000.*[W,H];K,T,(P,N)=paint(uv,f,H,W,(p,n));y,x=np.where(K);pt=P[y,x];nm=N[y,x];nm/=L(nm);col=np.dstack([gaussian_filter(pic[:,:,0],.8),pic[:,:,1]])[y,x]
        E=np.stack([p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]],1);Q=np.stack([uv[f[:,1]]-uv[f[:,0]],uv[f[:,2]]-uv[f[:,0]]],1);ok=abs(np.linalg.det(Q))>1e-6;J=np.zeros((len(f),3,2));J[ok]=np.transpose(E[ok],(0,2,1))@np.linalg.inv(np.transpose(Q[ok],(0,2,1)));gr=np.einsum('ab,abc->ac',np.stack([gx[y,x],gy[y,x]],-1),np.linalg.pinv(J)[T[y,x]]);gr*=np.minimum(1,2./L(gr));gr[distance_transform_edt(K)[y,x]<4]=0
        wd=int(np.ceil(xy[:,0].max()))+4;Ks,_,(Ps,Ns,Kv)=paint(xy,t,BAND,wd,(v,nn,np.c_[kv,hid]));ys,xs=np.where(Ks);sp_=Ps[ys,xs];sn=Ns[ys,xs];sn/=L(sn);kk=Kv[ys,xs]
        # hair that lies under the filling is no guide; the rest is
        dd,j=cKDTree(sp_).query(pt);above=((sp_[j]-pt)*sn[j]).sum(1);seen=~((dd<.02)&(above>.0006));fr=((seen)&(dd<.09));pt,nm,col,gr=pt[fr],nm[fr],col[fr],gr[fr]
        tr=cKDTree(pt);sub=np.random.default_rng(0).permutation(len(pt))[:14000];ga=pt[sub];gn=nm[sub];dq,jq=tr.query(ga,50,distance_upper_bound=.03);bad=jq==len(pt);jq=np.where(bad,0,jq);w=np.exp(-(dq/.013)**2)*((nm[jq]*gn[:,None]).sum(-1)>.1);w[bad]=0;dn=nm[jq]-gn[:,None];A=np.einsum('ab,abi,abj->aij',w,gr[jq],gr[jq]);B=np.einsum('ab,abi,abj->aij',w,dn,dn);tc=lambda M:np.trace(M,axis1=1,axis2=2)[:,None,None]+1e-9;A=A/(tc(A)+np.median(tc(A))*.3)+.8*B/(tc(B)+np.median(tc(B))*.3)
        # the way the hair runs, handed on over the filling from its rim inwards
        go=np.random.default_rng(1).permutation(len(sp_))[:6000];S0=sp_[go];Sn=sn[go];al=np.r_[ga,S0];an=np.r_[gn,Sn];M=np.r_[A,np.zeros((len(S0),3,3))];hv=np.r_[np.ones(len(ga)),np.zeros(len(S0))];ft=len(ga);ta=cKDTree(al);dq,jq=ta.query(S0,18);wq=np.exp(-(dq/.008)**2)+1e-4
        for _ in range(260):
            ww=wq*np.maximum(hv[jq],1e-6);M[ft:]=np.einsum('ab,abij->aij',ww,M[jq])/ww.sum(1)[:,None,None];hv[ft:]=np.minimum(1,ww.sum(1)/wq.sum(1)*1.0)
        if (k,s) in TO:
            bw=p[(u>65000).any(1)&(p[:,1]>1.2)&(p[:,0]*s>0)].mean(0);dr=bw-[0,1.45,.05];dr/=np.linalg.norm(dr);e1=np.cross([0,1.,0],dr);e1/=np.linalg.norm(e1);e2=np.cross(dr,e1);to=bw+TO[k,s][0]*e1+TO[k,s][1]*e2-S0;ac=np.cross(Sn,to);ac/=L(ac);b_=ss(.004,.022,hairs_:=tr.query(S0)[0])[:,None,None];M[ft:]=M[ft:]/(np.trace(M[ft:],axis1=1,axis2=2)[:,None,None]+1e-9)*(1-b_)+b_*np.einsum('ai,aj->aij',ac,ac)
        I=np.eye(3)-an[:,:,None]*an[:,None];val,vec=np.linalg.eigh(I@M@I);along=np.cross(an,vec[:,:,2]);along/=L(along)
        # follow the strand both ways to the hair that shows, and bring its light and dark back
        hair=tr;got=[];st=.0022
        for sg in(1,-1):
            q=sp_.copy();_,n0=ta.query(q);d_=along[n0]*sg;live=np.ones(len(q),bool);far=np.zeros(len(q));val_=np.zeros((len(q),2));hit=np.zeros(len(q),bool)
            for step in range(120):
                q=np.where(live[:,None],q+d_*st,q);far+=live*st;idx=np.where(live)[0]
                if not len(idx):break
                _,jn=ta.query(q[idx]);d2=along[jn];d2=d2*np.where((d2*d_[idx]).sum(1)<0,-1,1)[:,None];d_[idx]=d_[idx]*.4+d2*.6;d_[idx]/=L(d_[idx]);on=al[jn];q[idx]-=((q[idx]-on)*an[jn]).sum(1)[:,None]*an[jn]
                if step%2:
                    dh,jh=hair.query(q[idx],6);t_=(dh[:,0]<.0035)&((jn<ft)|(dh[:,0]<.002));h_=idx[t_];val_[h_]=col[jh[t_]].mean(1);hit[h_]=True;live[h_]=False
            got.append((val_,far,hit))
        (v1,f1,h1),(v2,f2,h2)=got;w1=h1/(f1+.004);w2=h2/(f2+.004);sm_=w1+w2;tone=(v1*w1[:,None]+v2*w2[:,None])/(sm_[:,None]+1e-9);none=sm_==0;print(k,s,'strands that found hair',round(1-none.mean(),3),'light',np.percentile(tone[~none,0],[5,50,95]).round(2),flush=True)
        if none.any():dn_,jn_=cKDTree(sp_[~none]).query(sp_[none],12);tone[none]=tone[~none][jn_].mean(1)
        med=np.median(col[:,0]);lit=med+(tone[:,0]-med)*.85;lit=np.maximum(lit,.30)*(1-.35*(1-np.clip(kk[:,0],0,1))*(kk[:,1]<.5));dn_,jn_=tr.query(sp_,10);b_=np.exp(-(dn_[:,0]/.009)**2);rimc=col[jn_].mean(1);lit=lit*(1-b_)+rimc[:,0]*b_;tone[:,1]=tone[:,1]*(1-b_)+rimc[:,1]*b_;pi=np.zeros((BAND,wd,2));pi[ys,xs]=np.c_[lit,tone[:,1]];ix=distance_transform_edt(~Ks,return_distances=False,return_indices=True);pi=pi[ix[0],ix[1]];pi[:,:,0]=gaussian_filter(pi[:,:,0],2.4 if k==6 else 1.7);pi[:,:,1]=gaussian_filter(pi[:,:,1],1.8 if k==6 else .9)
        wd=min(wd,W-x0);im=np.dstack([pi[:,:wd,0],pi[:,:wd,1],pi[:,:wd,1]]);new[H:,x0:x0+wd]=(im*255).round().clip(0,255);UV.append((xy+[x0,H])/[W,H+BAND]);x0+=wd
    return new,UV
if __name__=='__main__':
    from multiprocessing import Pool
    ks=[int(a) for a in sys.argv[1:]] or [2,4,5,6,7];e=lambda a,t:base64.b64encode(np.asarray(a).astype(t).tobytes()).decode();J={}
    if len(ks)<5:J=open(OUT+'seams-1.js').read();J=json.JSONDecoder().raw_decode(J[J.index('M={')+2:])[0] # the others stay as they are
    with Pool(3) as P:R=P.map(run,ks,chunksize=1)
    for k,(x,m,U,t) in zip(ks,R):lo=x.min(0);sz=x.max(0)-lo;J[NAMES[k]]=dict(b=[round(float(a),5) for a in(*lo,*sz)],p=e(((x-lo)/sz*65535).round(),'<u2'),n=e((m/L(m)*127).round(),'i1'),u=e((U*65000).round(),'<u2'),i=e(t,'<u2'))
    for k in MIRROR: # turned round below
        if k in ks:J[NAMES[k]]['x']=1
    s=open(OUT+'knots-1.js').read();a=s.index('M={')+2;_,b=json.JSONDecoder().raw_decode(s[a:]);s=s.replace('for(const k in M){const m=M[k],h=MODELS[k]','for(const k in M){{const u=new Float32Array(MODELS[k].u.slice(0));for(let i=1;i<u.length;i+=2)if(u[i]>=0)u[i]*=1024/%d;MODELS[k].u=u.buffer} /* the picture has a strip more below */const m=M[k],h=MODELS[k]'%(1024+BAND)) if 0 else s;s='/* Hair under the bows and pins that can be taken off. Built by village-art/ddalba/wear/hairs/seam.py; joined to the hairs of hairs-1.js */\n{const M='+json.dumps(J)+s[a+b:].replace('for(const k in M){const m=M[k],h=MODELS[k]','for(const k in M){{const u=new Float32Array(MODELS[k].u.slice(0));for(let i=1;i<u.length;i+=2)if(u[i]>=0)u[i]*=1024/%d;MODELS[k].u=u.buffer} /* the picture has a strip more below */const m=M[k],h=MODELS[k]'%(1024+BAND)).replace('const m=M[k],h=MODELS[k],q=','''const m=M[k],h=MODELS[k],q=''',1);assert '1024/' in s;tail='''Uint16Array)}}}''';assert s.count(tail)==1;s=s.replace(tail,'''Uint16Array)};
if(m.x){const g=MODELS[k],p=new Float32Array(g.p),n=new Int8Array(g.n),c=new Uint8Array(g.c),u=new Float32Array(g.u),t=new Uint16Array(g.i),I=[],J=[],id={},P=[],N=[],C=[],U=[],top=p.length/3;let z=top; /* the bad half goes, the good half is turned over to it; they meet in the middle */
const mir=v=>id[v]??=(P.push(-p[v*3],p[v*3+1],p[v*3+2]),N.push(-n[v*4],n[v*4+1],n[v*4+2],n[v*4+3]),C.push(c[v*4],c[v*4+1],c[v*4+2],c[v*4+3]),U.push(u[v*2],u[v*2+1]),z++);
for(let i=0;i<t.length;i+=3){const a=t[i],b=t[i+1],d=t[i+2];if(u[a*2]<0||u[b*2]<0||u[d*2]<0){I.push(a,b,d);continue}if(p[a*3]<0&&p[b*3]<0&&p[d*3]<0)continue;J.push(a,b,d)}
for(const v of J)if(p[v*3]<0)p[v*3]=0,n[v*4]=0;for(let i=0;i<J.length;i+=3){const[a,b,d]=J.slice(i,i+3);I.push(a,b,d,mir(b),mir(a),mir(d))}if(z>65535)throw Error('too many points '+z);
MODELS[k]={...g,p:add(p.buffer,P,Float32Array),n:add(n.buffer,N,Int8Array),c:add(c.buffer,C,Uint8Array),u:add(u.buffer,U,Float32Array),i:Uint16Array.from(I).buffer}}}}''');open(OUT+'seams-1.js','w').write(s);print(len(s)//1024,'KB, was',len(open(OUT+'knots-1.js').read())//1024)
