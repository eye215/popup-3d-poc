import numpy as np,trimesh,sys
from scipy.sparse import csr_matrix
from scipy.sparse.csgraph import maximum_flow,breadth_first_order,connected_components as CC
sys.path.insert(0,'../braid');from view import shot
from PIL import Image
k=int(sys.argv[1]);d=np.load('al%d.npz'%k);sk=np.load('seg%d.npz'%k)['skin'];v,f=d['v'],d['f'];m=trimesh.Trimesh(v,f,process=False);c=m.triangles_center;A=m.area_faces
SEED=[[([(.296,1.19)],.075,1),([(.36,1.225)],.075,1),([(.255,1.215)],.075,-1),([(.325,1.255)],.075,-1)],
[([(-.276,1.66),(-.21,1.71),(-.344,1.61),(-.395,1.58),(-.42,1.55),(-.36,1.53),(-.40,1.55),(-.335,1.57),(-.37,1.50),(-.38,1.48),(-.425,1.56),(-.43,1.58),(-.345,1.52),(-.44,1.57),(-.35,1.48),(-.40,1.50)],.24,1),([(.31,1.66),(.25,1.715),(.37,1.61),(.368,1.555),(.41,1.58),(.35,1.52),(.37,1.53),(.335,1.56),(.38,1.50),(.36,1.48),(.39,1.49),(.32,1.53),(.43,1.56),(.35,1.475),(.41,1.51),(.435,1.55),(.33,1.50)],.24,1)],
[([(.166,1.624),(.085,1.68),(.22,1.576),(.10,1.655),(.084,1.70),(.07,1.69),(.08,1.72),(.11,1.70),(.075,1.73),(.06,1.71)],.20,1)],
[([(-.32,1.416),(-.275,1.42),(-.335,1.375),(-.36,1.43),(-.402,1.44),(-.325,1.465),(-.39,1.345),(-.36,1.37),(-.30,1.335),(-.38,1.40)],.155,1),([(.31,1.48),(.265,1.485),(.30,1.44),(.31,1.525),(.345,1.45)],.155,1),([(.385,1.49),(.40,1.455),(.37,1.535),(.329,1.576),(.41,1.516),(.34,1.565),(.327,1.583),(.322,1.59),(.335,1.588),(.39,1.53),(.40,1.52)],.155,1)],
[([(-.256,1.584),(-.205,1.65),(-.31,1.55),(-.27,1.52),(-.255,1.665)],.17,1),([(.24,1.60),(.20,1.66),(.31,1.555),(.26,1.66),(.28,1.52)],.17,1)]][k]
adj=m.face_adjacency;ang=m.face_adjacency_angles;conv=m.face_adjacency_convex;L=np.linalg.norm(v[m.face_adjacency_edges[:,0]]-v[m.face_adjacency_edges[:,1]],axis=1);cap=L/np.median(L)*np.where(conv,1,np.exp(-(ang/.22)**2)+.01);N=len(f);lab=np.zeros(N,int);ar=A/np.median(A)
for a,(pts,R,side) in enumerate(SEED):
    x,y=pts[0]
    q=np.where((np.hypot(c[:,0]-x,c[:,1]-y)<.018)&(m.face_normals[:,2]*side>.0)&~sk)[0];z=(c[q,2]*side).max()*side;o=np.array([x,y,z-.01*side]);r=np.linalg.norm(c-o,axis=1)
    src=np.where(r<R*.6,ar*(.012 if k!=1 else 0),0)
    for x_,y_ in pts:
        q=np.where((np.hypot(c[:,0]-x_,c[:,1]-y_)<.012)&(m.face_normals[:,2]*side>-.2)&~sk&(r<R))[0]
        if len(q):o_=c[q[np.argmax(c[q,2]*side)]];src[np.linalg.norm(c-o_,axis=1)<(.014 if k else .046)]=1e4
    src=src;snk=np.where((r>R)|sk,1e4,0)
    if k in(1,2): # the hair right behind the bows
        for x_,y_ in((.275,1.635),(.29,1.62)) if k==2 else((-.2,1.60),(-.15,1.625),(-.225,1.58),(.17,1.61),(.2,1.60),(.235,1.58),(-.47,1.66),(.47,1.66)):
            w=np.where((np.hypot(c[:,0]-x_,c[:,1]-y_)<.012)&(m.face_normals[:,2]>0))[0]
            if len(w):o_=c[w[np.argmax(c[w,2])]];snk[np.linalg.norm(c-o_,axis=1)<.02]=1e4
    src[snk>0]=0
    I=np.r_[adj[:,0],adj[:,1],np.full(N,N),np.arange(N)];J=np.r_[adj[:,1],adj[:,0],np.arange(N),np.full(N,N+1)];C=(np.r_[cap,cap,src,snk]*2000).astype('i4');G=csr_matrix((C,(I,J)),(N+2,N+2))
    rr=G-maximum_flow(G,N,N+1).flow;rr.data[rr.data<0]=0;rr.eliminate_zeros();b=breadth_first_order(rr,N,return_predecessors=False);b=b[b<N]
    s=np.zeros(N,bool);s[b]=True;e=adj[s[adj].all(1)];_,l=CC(csr_matrix((np.ones(len(e)),(e[:,0],e[:,1])),(N,N)),False);near=np.where(s)[0][np.argmin(r[s])];s&=l==l[near];lab[s]=a+1;print(k,a,o.round(3),'faces',s.sum(),'area',A[s].sum().round(4),c[s].min(0).round(2),c[s].max(0).round(2))
CEN={}
for a,(pts,R,side) in enumerate(SEED):
    if (lab==a+1).any():CEN[a+1]=(c[lab==a+1].mean(0),R)
for th in (.30,.22,.16,.12): # a lobe that was cut off half way belongs to the same bow or star
    keep=conv|(ang<th);_,g=CC(csr_matrix((np.ones(keep.sum()),(adj[keep,0],adj[keep,1])),(N,N)),False);ga=np.bincount(g,A)
    for q,(o,R) in CEN.items():
        sh=np.bincount(g,A*(lab==q))/ga;far=np.zeros(g.max()+1);np.maximum.at(far,g,np.linalg.norm(c-o,axis=1));ok=(sh>.12)&(ga<.05)&(far<R*1.05);new=ok[g]&(lab==0)&~sk;lab[new]=q
        if new.sum():print(k,q,th,'more',new.sum(),A[new].sum().round(4))
ek=conv|(ang<.07);ea=adj[ek]
for _ in range(8): # out to the crease, never across it
    for x,y in((0,1),(1,0)):
        t=(lab[ea[:,x]]>0)&(lab[ea[:,y]]==0)&~sk[ea[:,y]];b=ea[t];o=np.array([CEN[q][0] for q in lab[b[:,x]]]).reshape(-1,3);rr=np.array([CEN[q][1] for q in lab[b[:,x]]]);w=np.linalg.norm(c[b[:,y]]-o,axis=1)<rr*.95;lab[b[w,y]]=lab[b[w,x]]
np.savez('acc%d.npz'%k,lab=lab)
fc=np.array([[225,110,135.],[250,220,120],[120,190,250],[150,230,150],[90,90,90],[90,200,90]])[lab];fc[sk]=[250,205,185];vv=v[f];a_,b_,c_=vv[:,0],vv[:,1],vv[:,2];ab,bc,ca=(a_+b_)/2,(b_+c_)/2,(c_+a_)/2;vv=np.stack([a_,ab,ca,ab,b_,bc,ca,bc,c_,ab,bc,ca],1).reshape(-1,3);cc=np.repeat(fc,12,0);ff=np.arange(len(vv)).reshape(-1,3)
im=Image.new('RGB',(1500,500))
for j,y in enumerate((0,.7,-.7,np.pi)[:3 if k else 4][-3:]):im.paste(shot(vv,ff,cc,y,500,.5,(0,1.45,.1)),(j*500,0))
im.save('acc%d.png'%k)
