import json,base64,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
def L(k):
    m=json.load(open(k+'.json'));f=lambda q,t:np.frombuffer(base64.b64decode(m[q]),t)
    return f('p','f4').reshape(-1,3),f('n','i1').reshape(-1,4),f('c','u1').reshape(-1,4),f('i','u2').reshape(-1,3),(f('u','f4').reshape(-1,2) if 'u' in m else None)
def comps(p,i):
    q=np.unique(np.round(p,4),axis=0,return_inverse=True)[1].ravel();j=q[i];n=q.max()+1
    a=np.r_[j[:,0],j[:,1]];b=np.r_[j[:,1],j[:,2]];_,l=cc(coo_matrix((np.ones(len(a)),(a,b)),(n,n)),directed=False);return l[q]
if __name__=='__main__':
    for k in['ChBody','ChHair','ChHair2','ChHair3']:
        p,n,c,i,u=L(k);l=comps(p,i);print(k,len(p),len(i),'alpha',np.unique(c[:,3]))
        ids,cnt=np.unique(l[i[:,0]],return_counts=True)
        for a in np.argsort(-cnt)[:34]:
            s=l==ids[a];q=''
            if u is not None:q='u%.2f..%.2f v%.2f..%.2f'%(u[s,0].min(),u[s,0].max(),u[s,1].min(),u[s,1].max())
            print(' ',cnt[a],'lo',np.round(p[s].min(0),2),'hi',np.round(p[s].max(0),2),'b',np.unique(n[s,3])[[0,-1]],'col',c[s].mean(0).round().astype(int),q)
