import numpy as np,trimesh,sys
from scipy.spatial import cKDTree
from PIL import Image
sys.path.insert(0,'../braid');from view import shot
h=np.load('head.npz');hm=trimesh.Trimesh(h['v'],h['f'],process=False);hm.remove_unreferenced_vertices();np.random.seed(0)
Q,fi=trimesh.sample.sample_surface(hm,60000);Q=np.array(Q);qn=hm.face_normals[fi]
face=(Q[:,1]<1.36)&(Q[:,1]>1.07)&(Q[:,2]>.24)&(abs(Q[:,0])<.26);A=Q[face][:5000]
LIP=[(-.0735,-.059),(0,-.41),(-.142,-.475),(-.034,-.343),(0,-.206)]
def sim(X,Y):
    a,b=X.mean(0),Y.mean(0);U,S,Vt=np.linalg.svd((Y-b).T@(X-a));D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]);R=U@D@Vt;s=(S*np.diag(D)).sum()/((X-a)**2).sum();return s,R,b-s*R@a
for k in range(5):
    d=np.load('lo%d.npz'%k);v,f=d['v'],d['f'];m=trimesh.Trimesh(v,f,process=False);G,_=trimesh.sample.sample_surface(m,150000);G=np.array(G);T=cKDTree(G);best=None
    lx,ly=LIP[k];z=v[(abs(v[:,0]-lx)<.03)&(abs(v[:,1]-ly)<.03)][:,2].max()
    for s0 in np.linspace(.34,.75,12):
        s,R,t=s0,np.eye(3),np.array([0,1.145,.39])-s0*np.array([lx,ly,z])
        for it in range(40):
            X=(A-t)@R/s;dd,i=T.query(X);dd=dd*s;keep=dd<=np.quantile(dd,.75);s,R,t=sim(G[i[keep]],A[keep])
            if not .3<s<.9:break
        X=(A-t)@R/s;dd=T.query(X)[0]*s;e=np.quantile(dd,.6)
        if best is None or e<best[0]:best=(e,s,R,t,np.quantile(dd,[.25,.5,.75,.9]))
    e,s,R,t,q=best;print(k,'err',round(e,4),'scale',round(s,4),'turn deg',np.degrees(np.arccos((np.trace(R)-1)/2)).round(2),'t',t.round(3),q.round(4));w=v@(s*R).T+t;print('  box',w.min(0).round(2),w.max(0).round(2));np.savez('al%d.npz'%k,v=w,f=f,s=s,R=R,t=t)
