# heart boots: hearts and buckles found by their shape, not by the paint, then made light. Stage 1, pajama_small.py boots, stage 2
import numpy as np,trimesh,sys
from scipy.spatial import cKDTree
d=np.load('boots_raw.npz');v,ii=np.unique(d['p'].round(6),axis=0,return_inverse=True);f=ii.reshape(-1)[d['i']];t=trimesh.Trimesh(v,f,process=False);vn=np.array(t.vertex_normals);U=.000342
R=v[v[:,0]>0];m=(R.min(0)+R.max(0))/2
def sd(q,P): # signed distance to a closed outline, inside negative
    A=P;B=np.roll(P,-1,0);dm=np.full(len(q),9.);ins=np.zeros(len(q),bool)
    for a,b in zip(A,B):
        s=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1);dm=np.minimum(dm,np.linalg.norm(q-a-s[:,None]*(b-a),axis=1));c=(a[1]>q[:,1])!=(b[1]>q[:,1]);ins^=c&(q[:,0]<(b[0]-a[0])*(q[:,1]-a[1])/(b[1]-a[1]+1e-15)+a[0])
    return np.where(ins,-dm,dm)
a=np.linspace(0,2*np.pi,48,endpoint=False);H=np.c_[np.sin(a)**3,(13*np.cos(a)-5*np.cos(2*a)-2*np.cos(3*a)-np.cos(4*a)+2.5)/14.5]
def trims(p):
    q=p*[1,1,1.];q[:,0]=np.abs(q[:,0]);q=q-m;o=[]
    for x0,x1,y0,y1,z in((299,432,121,251,-.020),(298,433,251,381,-.016),(301,440,370,473,-.004)):
        P=H*[(x1-x0)/2+3,(y1-y0)/2+3]+[(x0+x1)/2-380,380-(y0+y1)/2];o.append(np.maximum(sd(q[:,:2],P*U),z-q[:,2]))
    for y,hy,z,hz in((.0700,.0180,-.0360,.0125),(.0243,.0188,-.0330,.0133),(-.0144,.0175,-.0190,.0135)):
        k=np.abs(q[:,1:]-[y,z])-[hy-.004,hz-.004];o.append(np.maximum(np.linalg.norm(np.maximum(k,0),axis=1)+np.minimum(k.max(1),0)-.0045,.0305-q[:,0]))
    return np.min(o,0)
if sys.argv[1]=='1':
    dd=trims(v);lab=[];T=[]
    for t_ in f:
        s=dd[t_];P=v[t_]
        if (s>=0).all() or (s<=0).all():T.append(P);lab.append(int((s<=0).all()));continue
        for sg,kk in((-1,1),(1,0)):
            Q=[]
            for a_ in range(3):
                b_=(a_+1)%3
                if s[a_]*sg>0:Q.append(P[a_])
                if (s[a_]*sg>0)!=(s[b_]*sg>0):Q.append(P[a_]+(P[b_]-P[a_])*s[a_]/(s[a_]-s[b_]))
            for k in range(1,len(Q)-1):T.append(np.array([Q[0],Q[k],Q[k+1]]));lab.append(kk)
    T=np.array(T);lab=np.array(lab);u,inv=np.unique(T.reshape(-1,3).round(6),axis=0,return_inverse=True);F=inv.reshape(-1,3);ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2]);np.savez('boots_cut.npz',p=u,i=F[ok],l=lab[ok]);print('cut',ok.sum(),np.bincount(lab[ok]))
else:
    q=np.load('boots_small.npz');u,F,l=q['p'],q['i'],q['l'];c=np.load('boots_cut.npz');dt=trimesh.Trimesh(c['p'],c['i'],process=False);n=np.array(dt.vertex_normals)[cKDTree(c['p']).query(u)[1]]
    l_=np.repeat(l,3);ky,ix,iv=np.unique(np.c_[F.reshape(-1),l_],axis=0,return_index=True,return_inverse=True);j=F.reshape(-1)[ix]
    sole=1-.10*(u[j][:,1]<.028);np.savez('boots.npz',p=u[j],n=n[j],k=l_[ix],i=iv.reshape(-1,3),s=sole);print('boots',len(j),len(F))
