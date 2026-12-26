# one hat: 13k triangles and a picture with its colours, quilting and soft shadow. python3 bake_hat.py NAME S OY OZ
import sys,numpy as np,trimesh,xatlas,fast_simplification as fs
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import distance_transform_edt
from trimesh.ray.ray_pyembree import RayMeshIntersector
n=sys.argv[1];s,oy,oz=map(float,sys.argv[2:5]);Z=1024;d=np.load(n+'.npz');P,F,C=d['P'].astype(float),d['F'],d['C'].astype(float);L=lambda a:np.linalg.norm(a,axis=-1)
NP=np.zeros_like(P);fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
for i in range(3):
    for a in range(3):NP[:,a]+=np.bincount(F[:,i],fn[:,a],len(P))
NP/=L(NP)[:,None]+1e-12
v,f=fs.simplify(d['p'],d['f'],target_count=17000,agg=3);m=trimesh.Trimesh(v,f,process=True);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();v,f=np.array(m.vertices),np.array(m.faces)
low=trimesh.Trimesh(d['p'],d['f'],process=False);R=RayMeshIntersector(low)
# leave out what nobody can see: the lining deep behind the head
T=cKDTree(P);at=xatlas.Atlas();vn=np.array(m.vertex_normals);at.add_mesh(v.astype('f4'),f.astype('u4'),vn.astype('f4'));co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=6.;po=xatlas.PackOptions();po.resolution=Z;po.padding=4;at.generate(co,po);vm,ix,uv=at[0];uv,ix,vm=np.array(uv),np.array(ix).astype(int),np.array(vm).astype(int);print(n,'charts',at.chart_count,at.utilization,len(vm),len(ix))
H=np.full((Z,Z),-1);BA=np.zeros((Z,Z,3));px=uv*Z
for a_,t in enumerate(ix):
    q=px[t];lo=np.floor(q.min(0)).astype(int);hi=np.ceil(q.max(0)).astype(int)+1;xs,ys=np.meshgrid(np.arange(max(lo[0],0),min(hi[0],Z)),np.arange(max(lo[1],0),min(hi[1],Z)));g=np.stack([xs+.5,ys+.5],-1)-q[0];e1,e2=q[1]-q[0],q[2]-q[0];dt=e1[0]*e2[1]-e1[1]*e2[0]
    if abs(dt)<1e-9:continue
    b1=(g[...,0]*e2[1]-g[...,1]*e2[0])/dt;b2=(e1[0]*g[...,1]-e1[1]*g[...,0])/dt;ok=(b1>=-.02)&(b2>=-.02)&(b1+b2<=1.02);H[ys[ok],xs[ok]]=a_;BA[ys[ok],xs[ok]]=np.stack([1-b1-b2,b1,b2],-1)[ok]
yy,xx=np.where(H>=0);t=vm[ix[H[yy,xx]]];w=BA[yy,xx];p=(v[t]*w[...,None]).sum(1);dn=(vn[t]*w[...,None]).sum(1);dn/=L(dn)[:,None]+1e-9
dd,i=T.query(p,16,workers=-1);same=((NP[i]*dn[:,None]).sum(-1)>.25);w8=np.where(same,1.,1e-4)/(dd+.0015)
# the middle colour of the neighbours on this side: stray dark texels from the picture's edges drop out
lu=C[i].sum(-1);od=np.argsort(lu,1);cw=np.cumsum(np.take_along_axis(w8,od,1),1);mid=(cw<cw[:,-1:]*.5).sum(1);ml=np.take_along_axis(np.take_along_axis(lu,od,1),mid[:,None],1);w9=w8*np.exp(-((lu-ml)/70)**2);w9/=w9.sum(1)[:,None];col=(C[i]*w9[...,None]).sum(1)
a=w8[:,:6]/w8[:,:6].sum(1)[:,None];nn=(NP[i[:,:6]]*a[...,None]).sum(1);nn/=L(nn)[:,None]+1e-9
yw=p[:,1]*s+oy
if n=='bon': # the bow and its tails had dark smears: nothing much darker than their usual yellow
    r_=(yw<1.0)&(p[:,2]*s+oz>.28)&(col[:,2]<150);l_=col.sum(1);md=np.median(l_[r_]);k_=np.clip(np.maximum(l_,.93*md)/np.maximum(l_,1),1,2);mc=np.median(col[r_],0);d_=np.clip((.93-l_/md)/.12,0,1)*r_;col=col*(1-d_[:,None])+mc*.97*d_[:,None]
rng=np.random.default_rng(2);S=40;ry=rng.normal(size=(S,3));ry/=L(ry)[:,None];k=np.array(low.vertex_normals);o=np.repeat(d['p']+k*.006,S,0).astype(float);D=np.tile(ry,(len(k),1));c=(D*np.repeat(k,S,0)).sum(1);D=np.where(c[:,None]<0,-D,D);loc,ri,_=R.intersects_location(o,D,multiple_hits=False);di=np.full(len(o),9.);di[ri]=L(loc-o[ri]);ao=(np.clip(di/.35,0,1)*abs(c)).reshape(-1,S).sum(1)/(abs(c).reshape(-1,S).sum(1)+1e-9)
da,ia=cKDTree(d['p']).query(p,12,workers=-1);wa=np.where((k[ia]*dn[:,None]).sum(-1)>.3,1.,1e-4)*np.exp(-(da/.02)**2)+1e-9;A=(ao[ia]*wa).sum(1)/wa.sum(1);A=np.where((yw<.86)&(p[:,2]*s+oz>.28),np.maximum(A,.75),A);kl=np.array([-.35,.75,.55]);kl/=L(kl);sh=(.70+.30*A**.8)*(1+.42*((nn-dn)@kl))*(.90+.13*(dn@kl))
x=col/255*sh[:,None]**np.array([.85,1.05,1.1]);G=np.clip(x*1.04,0,1);I=np.zeros((Z,Z,3));I[yy,xx]=G;M=np.zeros((Z,Z),bool);M[yy,xx]=True;j=distance_transform_edt(~M,return_distances=False,return_indices=True);I=I[j[0],j[1]];Image.fromarray((I*255).round().astype('u1')).save('../hair5/%s.webp'%n,quality=80,method=6)
Q=v[vm]*s+[0,oy,oz];np.savez('../hair5/hat_%s.npz'%n,p=Q,n=vn[vm],f=ix,u=uv)
import os;print(n,os.path.getsize('../hair5/%s.webp'%n)//1024,'KB',Q.min(0).round(2),Q.max(0).round(2))
