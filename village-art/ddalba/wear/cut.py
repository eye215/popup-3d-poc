# cuts triangles along the border between two colours, so the edge stays clean
import numpy as np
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
