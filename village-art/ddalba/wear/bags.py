# smooth, even bag shapes: fill the full-detail model with small cubes, drop thin scraps, and wrap a new skin around it
import numpy as np,trimesh,fast_simplification as fs
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
def skin(p,i,res,opening,T,blur=1.3,grow=0,back=False,flat=0):
    t=trimesh.Trimesh(p,i,process=False);q=trimesh.sample.sample_surface(t,900000,seed=1)[0];lo=p.min(0);h=(p.max(0)-lo).max()/res;pad=opening+6;g=np.zeros(np.ceil((p.max(0)-lo)/h).astype(int)+2*pad+1,bool);g[tuple(((q-lo)/h+pad).round().astype(int).T)]=1
    g=nd.binary_closing(g,iterations=2);g=nd.binary_fill_holes(g)
    if back: # an open shell: close it straight back to its rear edge
        z0=np.where(g.any((0,1)))[0].min();c=np.cumsum(g[:,:,::-1],2)[:,:,::-1]>0;c[:,:,:z0]=0;fp=nd.binary_fill_holes(nd.binary_closing(g.any(2),iterations=3));g=c&fp[:,:,None]
    if flat: # solid from front to back, thin scraps of the outline dropped
        fp=nd.binary_fill_holes(nd.binary_closing(g.any(2),iterations=2));fp=nd.distance_transform_edt(np.pad(fp,2))[2:-2,2:-2]>flat;l,n=nd.label(fp);fp=l==1+np.argmax(nd.sum(fp,l,range(1,n+1)));fp=nd.distance_transform_edt(~fp)<flat;g=(np.cumsum(g,2)>0)&(np.cumsum(g[:,:,::-1],2)[:,:,::-1]>0)&fp[:,:,None]
    if opening:
        d=nd.distance_transform_edt(g)>opening;l,n=nd.label(d);d=l==1+np.argmax(nd.sum(d,l,range(1,n+1)));g=nd.distance_transform_edt(~d)<opening
    v,f,_,_=marching_cubes(nd.gaussian_filter(g.astype('f4'),blur),.5-grow);v=(v-pad)*h+lo;v,f=fs.simplify(v.astype('f4'),f,target_count=T);m=trimesh.Trimesh(v,f,process=True);trimesh.smoothing.filter_taubin(m,iterations=8);m.fix_normals()
    return np.array(m.vertices),np.array(m.vertex_normals),np.array(m.faces)
def crease(v,f,n): # darker in folds
    m=trimesh.Trimesh(v,f,process=False);nb=m.vertex_neighbors;d=np.array([((v[a].mean(0)-v[k])*n[k]).sum() for k,a in enumerate(nb)]);s=np.linalg.norm(v[m.edges_unique[:,0]]-v[m.edges_unique[:,1]],axis=1).mean()
    for _ in range(3):d=np.array([d[a].mean()*.5+d[k]*.5 for k,a in enumerate(nb)])
    return 1-np.clip(d/s*2.2,0,.34)
def near(p,c,v,k=24):return c[cKDTree(p).query(v,k)[1]].mean(1)
def save(k,v,n,f,c):np.savez(k+'.npz',p=v,n=n,i=f,c=c);print(k,len(v),len(f),v.min(0).round(3),v.max(0).round(3),c.mean(0).round(2))
q=np.load('heart_raw.npz');v,n,f=skin(q['p'],q['i'],100,9,3600);save('heart',v,n,f,near(q['p'],q['c'],v,8))
q=np.load('lips_raw.npz');v,n,f=skin(q['p'],q['i'],110,3,3000,1.0,back=True);lu=near(q['p'],q['c'],v,5)@[.3,.6,.1];lu=np.clip(lu/np.percentile(lu,80),.55,1.08);save('lips',v,n,f,np.clip(crease(v,f,n)*lu,0,1)[:,None]*np.ones(3))
q=np.load('moon_raw.npz');p,i=q['p'],q['i'];x,y=p[:,0],p[:,1];k=(y<-.27)&(x<.53)&(x>-.21)&~((x>.22)&(y>-.36-.66*(x-.2)))&~((x<-.09)&(y>-.43));i=i[k[i].all(1)];u=np.unique(i);p2=p[u];j=np.full(len(p),-1);j[u]=np.arange(len(u));v,n,f=skin(p2,j[i],96,0,2600,2.0,flat=8);save('moon',v,n,f,np.clip(near(p2,q['c'][u],v,5)/[1.,.86,.64],.55,1.12)*crease(v,f,n)[:,None])
from pv import draw;from PIL import Image
I=Image.new('RGB',(1500,500))
for a,k in enumerate(('heart','lips','moon')):z=np.load(k+'.npz');l=np.clip(.75+.3*(z['n']@np.array([-.3,.7,.6])),0,1)[:,None];I.paste(draw(z['p'],z['c']*l*([1,.5,.6] if k=='lips' else [1,.86,.6] if k=='moon' else [1,1,1]),z['i'],500),(a*500,0))
I.save('look.png')
