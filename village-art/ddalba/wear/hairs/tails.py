# the bow and its tails lie on the clothes: at every height the whole ribbon moves out just enough to clear the thickest outfit and a bag strap
import numpy as np
from scipy.ndimage import gaussian_filter1d,maximum_filter1d
F=np.load('../bag/fronts.npy').max(0);G=F.shape[0];gx=np.linspace(-.45,.45,G);gy=np.linspace(.35,1.10,G);ys=np.linspace(.44,1.10,67)
for src,out in(('hat_bon','hatS_bon'),('hatS_win','hatS_win')):
    d=dict(np.load(src+'.npz'));p=d['p'].copy();T=(p[:,2]>.24)&(p[:,1]<1.0)&(abs(p[:,0])<.26);q=p[T]
    tri=p[d['f'][T[d['f']].all(1)]].astype(float);r=np.random.default_rng(0).dirichlet([1,1,1],(len(tri),12));q=np.einsum('nkj,njc->nkc',r,tri).reshape(-1,3) # points all over the ribbon
    cl=F[np.clip(np.searchsorted(gy,q[:,1]),0,G-1),np.clip(np.searchsorted(gx,q[:,0]),0,G-1)];need=np.where(cl>-1,cl+.022-q[:,2],0)
    D=np.array([max(0,np.quantile(need[abs(q[:,1]-y)<.012],.97)) if (abs(q[:,1]-y)<.012).sum()>5 else 0 for y in ys]);D[ys>1.0]=0
    D=np.minimum(gaussian_filter1d(maximum_filter1d(D,5),3.),.12);print(out,dict(zip(ys[::6].round(2),D[::6].round(3))))
    k=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
    p[:,2]+=np.interp(p[:,1],ys,D)*(p[:,2]>.24)*(1-k(.25,.32,abs(p[:,0])))*(1-k(.98,1.06,p[:,1]));d['p']=p;np.savez(out+'.npz',**d)
