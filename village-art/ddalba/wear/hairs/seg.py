import numpy as np,trimesh,sys
from scipy.spatial import cKDTree
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import maximum_flow,breadth_first_order,connected_components as CC
sys.path.insert(0,'../braid');from view import shot
from PIL import Image
k=int(sys.argv[1]);h=np.load('head.npz');hm=trimesh.Trimesh(h['v'],h['f'],process=False);hm.remove_unreferenced_vertices();np.random.seed(0)
Q,fi=trimesh.sample.sample_surface(hm,120000);Q=np.array(Q);qn=hm.face_normals[fi];T=cKDTree(Q)
d=np.load('al%d.npz'%k);v,f=d['v'],d['f'];m=trimesh.Trimesh(v,f,process=False);c=m.triangles_center;n=m.face_normals;A=m.area_faces
dd,i=T.query(c,12);w=1/(dd+.004);w/=w.sum(1,keepdims=True);sd=(((c[:,None]-Q[i])*qn[i]).sum(-1)*w).sum(1);nn=(qn[i]*w[...,None]).sum(1);al=(nn*n).sum(1)/(np.linalg.norm(nn,axis=1)+1e-9);d0=dd[:,0]
front=(c[:,2]>.20)&(c[:,1]<1.40)&(abs(c[:,0])<.26);ear=(abs(c[:,0])>.24)&(abs(c[:,0])<.34)&(c[:,1]>1.14)&(c[:,1]<1.34)&(c[:,2]>.0)&(c[:,2]<.17)
U=np.zeros(len(f)) # below 0 leans to skin
U+=np.clip((sd-.018)/.02,-1,1)*.55
U-=np.where((d0<.014)&(al>.6),.35,0);U[(al<.1)&~ear]+=.15
U[(c[:,1]<1.10)&(abs(c[:,0])<.12)&(n[:,1]<-.6)]-=.6 # the cut through the neck
sk=front&(d0<.02)&(al>.5)&(c[:,1]<1.30);TOP=[9,1.62,1.50,1.70,1.53][k];U[(c[:,1]>1.33)&(U<0)]=0;er=ear&(d0<(.012 if k==2 else .02))&(al>.2)|ear&(abs(c[:,0])>.285)&(c[:,2]>.02)&(d0<.028)&(c[:,1]<1.31)&(c[:,2]<.15);er&=c[:,2]<.15;hr=((d0>.055)&(sd>0))|((d0>.05)&(c[:,1]<1.0))|(c[:,1]>TOP)
adj=m.face_adjacency;ang=m.face_adjacency_angles;conv=m.face_adjacency_convex;L=np.linalg.norm(v[m.face_adjacency_edges[:,0]]-v[m.face_adjacency_edges[:,1]],axis=1)
el=np.median(L);cap=L/el*np.where(conv,1,np.exp(-(ang/.28)**2)+.015)
SC=2000;N=len(f);s,t=N,N+1;ar=A/np.median(A);un=U*ar*.10
src=np.where(sk,1e4,np.clip(-un,0,None));snk=np.where(hr,1e4,np.clip(un,0,None));src[er]=ar[er]*1.5;snk[er]=0;src[hr]=0;snk[sk]=0
I=np.r_[adj[:,0],adj[:,1],np.full(N,s),np.arange(N)];J=np.r_[adj[:,1],adj[:,0],np.arange(N),np.full(N,t)];C=(np.r_[cap,cap,src,snk]*SC).astype('i4')
G=csr_matrix((C,(I,J)),(N+2,N+2));r=maximum_flow(G,s,t);res=G-r.flow;res.data[res.data<0]=0;res.eliminate_zeros();o=breadth_first_order(res,s,return_predecessors=False);skin=np.zeros(N+2,bool);skin[o]=True;skin=skin[:N]
# scraps go to what surrounds them
for lab in(True,False):
    e=adj[(skin[adj]==lab).all(1)];nc,l=CC(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(N,N)),False);a=np.bincount(l,A);bad=(a[l]<.004)&(skin==lab)
    skin[bad]=not lab
print(k,'skin share',(A*skin).sum()/A.sum());np.savez('seg%d.npz'%k,skin=skin)
fc=np.where(skin[:,None],[250,205,185.],[225,110,135.]);vv=v[f].reshape(-1,3);ff=np.arange(len(vv)).reshape(-1,3);cc=np.repeat(fc,3,0)
v4=vv.reshape(-1,3,3);a_,b_,c_=v4[:,0],v4[:,1],v4[:,2];ab,bc,ca=(a_+b_)/2,(b_+c_)/2,(c_+a_)/2;vv=np.stack([a_,ab,ca,ab,b_,bc,ca,bc,c_,ab,bc,ca],1).reshape(-1,3);cc=np.repeat(fc,12,0);ff=np.arange(len(vv)).reshape(-1,3)
im=Image.new('RGB',(2400,600))
for j,(y,p) in enumerate([(0,0),(.8,0),(-.8,0),(0,-.9)]):im.paste(shot(vv,ff,cc,y,600,.40,(0,1.36,.1),pitch=p),(j*600,0))
im.save('seg%d.png'%k)
