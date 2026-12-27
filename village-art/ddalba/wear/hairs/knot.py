# where a bow or a pin can be taken off, the hair below it had a dent or a hole: fill it with hair, smooth and round like a tied knot. The space is closed as if with clay (radius RAD) and only what is new is kept
# python3 village-art/ddalba/wear/hairs/knot.py   from the top of the repository -> wear/hairs/knots.npz, which hollow.py shades and writes to public/village-ddalba/knots-1.js. Needs trimesh, scipy, scikit-image
import numpy as np,trimesh
from scipy.ndimage import distance_transform_edt,gaussian_filter,label
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
from hollow import shape,NAMES,L
G=.006;NEAR={2:.031,7:.032};RAD={2:.075,4:.085,5:.07,6:.05,7:.085};out={}
for k,rad in RAD.items():
    p,n,f,u=shape(NAMES[k]);un=(u>65000).any(1);h=f[~un[f].any(1)];S=trimesh.Trimesh(p,h,process=False);q,fi=trimesh.sample.sample_surface(S,900000,seed=1);tr=cKDTree(q);V=[];F=[];o=0
    for s in(-1,1):
        m=un&(p[:,1]>1.2)&(p[:,0]*s>0)
        if not m.any():continue
        B=p[m];lo=B.min(0)-rad*2.2;hi=B.max(0)+rad*2.2;N=np.ceil((hi-lo)/G).astype(int);sh=np.zeros(N,bool);w=((q-lo)/G).astype(int);w=w[((w>=0)&(w<N)).all(1)];sh[tuple(w.T)]=True
        d=distance_transform_edt(~sh)*G;free=d>rad;lab,c=label(free) # the open air: the biggest free space
        sz=np.bincount(lab.ravel());sz[0]=0;air=lab==sz.argmax();e=distance_transform_edt(~air)*G;e=gaussian_filter(e,1.6) # how deep below the ball that rolls over the hair
        v,t,_,_=marching_cubes(e,rad+.004,spacing=(G,)*3);v+=lo;T=trimesh.Trimesh(v,t);T=T.simplify_quadric_decimation(face_count=min(len(t),14000)) if len(t)>14000 else T;v,t=T.vertices,T.faces
        dh,_=tr.query(v);db,_=cKDTree(B).query(v);keep=(dh[t]>.0045).any(1)&(db[t]<NEAR.get(k,.05)).all(1);t=t[keep];g=trimesh.Trimesh(v,t,process=True);cc=trimesh.graph.connected_component_labels(g.face_adjacency,node_count=len(g.faces));z=np.bincount(cc);g.update_faces(np.isin(cc,[c for c in np.where(z>60)[0] if dh[np.unique(t[cc==c])].max()>.013] if len(t)==len(cc) else np.where(z>60)[0]));g.remove_unreferenced_vertices()
        if len(g.faces)>1500:g=g.simplify_quadric_decimation(face_count=1500)
        x=g.vertices;nn=g.vertex_normals;c_,ix=cKDTree(q).query(x);
        a=np.array(x);a_=tr.query(a)[0]
        print(NAMES[k],s,'faces',len(g.faces),'deepest',a_.max().round(3) if len(a) else 0);V.append(np.c_[a,nn]);F.append(g.faces+o);o+=len(a)
    out[f'v{k}']=np.concatenate(V);out[f'f{k}']=np.concatenate(F)
np.savez_compressed('village-art/ddalba/wear/hairs/knots.npz',**out)
