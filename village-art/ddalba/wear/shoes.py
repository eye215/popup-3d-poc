# python3 village-art/ddalba/wear/shoes.py Meshy_AI_Custom_boots_3D_model.glb   from the top of the repository -> public/village-ddalba/shoes-2.js
# the white heart boots again from their full model: the first ones had been made so light that the sides crumpled and a hole opened at the ankle. Same size, same place, same bones. Needs numpy, scipy, trimesh, scikit-image, fast-simplification
import numpy as np,trimesh,fast_simplification as fs,json,base64,sys
from scipy import ndimage
from skimage import measure
from scipy.spatial import cKDTree
V='public/village-ddalba/';K=1/.47582
def obj(f,key):t=open(V+f).read();x=t.index('{',t.index(key));return json.JSONDecoder().raw_decode(t[x:])[0]
M=obj('wear-13.js','window.MODELS,');R=obj('rig-6.js','window.RIG=')['w'];D=lambda s,t,w:np.frombuffer(base64.b64decode(s),t).reshape(-1,w);b64=lambda a:base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
g=list(trimesh.load(sys.argv[1],process=False).geometry.values())[0];p=np.array(g.vertices,float);f=np.array(g.faces)
f=f[(p[f][:,:,0]>0).all(1)];u,i=np.unique(f,return_inverse=True);p=p[u]*[.296,.350,.309]+[-.001,.236,.216];f=i.reshape(-1,3) # measured against the worn boots: half a millimetre off
v,i=np.unique(p.round(6),axis=0,return_inverse=True);f=i.ravel()[f];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
full=trimesh.Trimesh(v,f,process=False);N=np.array(full.vertex_normals)
# the hearts and buckles, by their shape (see boots.py)
q0=D(M['ShoeBoots']['p'],'<f4',3)/K;r=q0[q0[:,0]>0];m=(r.min(0)+r.max(0))/2;U=.000342
def sd(q,P):
    dm=np.full(len(q),9.);ins=np.zeros(len(q),bool)
    for a,b in zip(P,np.roll(P,-1,0)):
        s=np.clip(((q-a)@(b-a))/((b-a)@(b-a)),0,1);dm=np.minimum(dm,np.linalg.norm(q-a-s[:,None]*(b-a),axis=1));c=(a[1]>q[:,1])!=(b[1]>q[:,1]);ins^=c&(q[:,0]<(b[0]-a[0])*(q[:,1]-a[1])/(b[1]-a[1]+1e-15)+a[0])
    return np.where(ins,-dm,dm)
a=np.linspace(0,2*np.pi,48,endpoint=False);H=np.c_[np.sin(a)**3,(13*np.cos(a)-5*np.cos(2*a)-2*np.cos(3*a)-np.cos(4*a)+2.5)/14.5]
def trims(p):
    q=p/K-m;o=[]
    for x0,x1,y0,y1,z in((299,432,121,251,-.020),(298,433,251,381,-.016),(305,437,370,458,-.004)):P=H*[(x1-x0)/2+3,(y1-y0)/2+3]+[(x0+x1)/2-380,380-(y0+y1)/2];o.append(np.maximum(sd(q[:,:2],P*U),z-q[:,2]))
    for y,hy,z,hz in((.0700,.0180,-.0360,.0125),(.0243,.0188,-.0330,.0133),(-.0144,.0175,-.0190,.0135)):k=np.abs(q[:,1:]-[y,z])-[hy-.004,hz-.004];o.append(np.maximum(np.linalg.norm(np.maximum(k,0),axis=1)+np.minimum(k.max(1),0)-.0045,.0305-q[:,0]))
    return np.min(o,0)
# The model's own faces are ragged at every crease, so the boot is drawn again as an even skin: how far each point of a fine grid is from the surface, inside or outside, then the smooth surface through zero.
# The coloured pieces are cut from the same grid, so their rims are clean, and lie a hair above the white boot, which dips under them
h=.0026;lo=v.min(0)-6*h;n3=np.ceil((v.max(0)+6*h-lo)/h).astype(int);G=np.stack(np.meshgrid(*[np.arange(k) for k in n3],indexing='ij'),-1)*h+lo;Q=G.reshape(-1,3)
np.random.seed(1);sp,fi=trimesh.sample.sample_surface(full,500000,seed=1);dist,near=cKDTree(sp).query(Q,workers=-1,distance_upper_bound=9*h);near=np.minimum(near,len(sp)-1);dist=np.minimum(dist,9*h);dist=dist.reshape(n3)
free=dist>1.3*h;lab=ndimage.label(free)[0];out=lab==lab[0,0,0]
far=ndimage.gaussian_filter(np.where(out,1.,-1.),2.5).ravel();side=((Q-sp[near])*full.face_normals[fi[near]]).sum(1);sign=np.where(free,np.where(out,1.,-1.),np.where(np.abs(far)>.9,np.sign(far),np.sign(side)).reshape(n3))
F=ndimage.gaussian_filter(np.clip(dist*sign,-6*h,6*h),.95);T=(trims(Q)*K).reshape(n3)
def skin(E,n):
    a,b,_,_=measure.marching_cubes(E,0.);m=trimesh.Trimesh(a,b[:,::-1],process=True)
    if m.volume<0:m.invert()
    ps=[q for q in m.split(only_watertight=False) if len(q.faces)>400];m=trimesh.util.concatenate(ps);trimesh.smoothing.filter_taubin(m,iterations=6);a,b=np.array(m.vertices,'f4'),np.array(m.faces);k=len(b)
    for g in(5,7,7,8,9,10,10,10): # it stops early on its own: again until it is light enough
        if len(b)<=n*1.03:break
        a,b=fs.simplify(a,b,target_count=n,agg=g);m=trimesh.Trimesh(a,b,process=False);m.merge_vertices(digits_vertex=3);m.update_faces(m.nondegenerate_faces());m.remove_unreferenced_vertices();a,b=np.array(m.vertices,'f4'),np.array(m.faces);print(len(b),end=' ')
    g=np.stack([ndimage.map_coordinates(ndimage.gaussian_filter(E,.7,order=[int(q==w) for q in range(3)]),a.T,order=1) for w in range(3)],1);print('skin',k,'->',len(b),len(ps));return a*h+lo,b,g/(np.linalg.norm(g,axis=1)[:,None]+1e-9)
body=skin(F+np.clip(-T/.006,0,1)*.006,7000);trim=skin(np.maximum(F-.0022,T),2400)
P_,N_,C_,F_,fr=[],[],[],[],[];o=0
SH=lambda n:(lambda t:np.array([.93,.89,.92])+(1.02-np.array([.93,.89,.92]))*(t*t*(3-2*t))[:,None])(np.clip((n@np.array([-.25,.8,.5])/.976+.6)/1.3,0,1)) # a light shade only: the map shades it again
for (a,b,n),k in((body,0),(trim,1)):
    P_.append(a);N_.append(n);C_.append(np.clip((np.array([1.,.985,.985]) if not k else 1)*SH(n),0,1));F_.append(b+o);fr.append(np.full(len(a),bool(k)));o+=len(a)
P_,N_,C_,F_,fr=map(np.concatenate,(P_,N_,C_,F_,fr))
P2=np.r_[P_,P_*[-1,1,1]];N2=np.r_[N_,N_*[-1,1,1]];C2=np.r_[C_,C_];F2=np.r_[F_,F_[:,::-1]+len(P_)];fr=np.r_[fr,fr];s=np.sign(P2[:,0])
OLD=D(M['ShoeBoots']['p'],'<f4',3);near=np.zeros(len(P2),int)
for g in(1,-1):i_=np.where(OLD[:,0]*g>0)[0];near[s==g]=i_[cKDTree(OLD[i_]).query(P2[s==g])[1]] # a point may only follow its own leg
W=D(R['ShoeBoots'],'u1',8)[near]
def pack(p,n,c,free,i,bone):return dict(p=b64(p.astype('<f4')),n=b64(np.c_[(n*127).round(),bone].astype('i1')),c=b64(np.c_[(c*255).round(),np.where(free,0,255)].astype('u1')),i=b64(i.astype('<u2')))
OUT={'ShoeBoots':pack(P2,N2,C2,fr,F2,s*60)};WE={'ShoeBoots':b64(W)}
# the ones that fit inside the pajama legs: narrower above, cut at .30, white all over (gen.py)
t=np.clip((P2[:,1:2]-.10)/.10,0,1)*.24;L=P2+(np.c_[s*.135,P2[:,1],np.full(len(P2),.10)]-P2)*t*[1,0,1];ok=P2[:,1]<.30;e=F2[ok[F2].all(1)];j=np.unique(e);r=np.full(len(P2),-1);r[j]=np.arange(len(j))
OUT['BootsLow']=pack(L[j],N2[j],C2[j],np.zeros(len(j),bool),r[e],s[j]*60);WE['BootsLow']=b64(W[j])
print(len(P2),len(F2),P2.min(0).round(3),P2.max(0).round(3),'low',len(j),len(e),'coloured',fr.mean().round(2))
# the cloud slippers: the bare foot stood on them with its toes over the edge. The rim is higher now and the front climbs over the toes
q=D(M['ShoeCloud']['p'],'<f4',3).copy();q[:,1]=q[:,1]*1.24+.030*np.exp(-((q[:,2]-.215)/.045)**2)*np.clip((q[:,1]-.09)/.05,0,1)
js='/* The white heart boots. Built by village-art/ddalba/wear/shoes.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');Object.assign(RIG.w,'+json.dumps(WE)+');MODELS.ShoeCloud.p="'+b64(q)+'";\n';open(V+'shoes-2.js','w').write(js);print(len(js)//1024,'KB')
