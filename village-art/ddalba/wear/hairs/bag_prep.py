from load import *
import trimesh,fast_simplification as fs
q=J['meshes'][0]['primitives'][0];p=acc(q['attributes']['POSITION']).astype(float);uv=acc(q['attributes']['TEXCOORD_0']);f=acc(q['indices']).reshape(-1,3).astype(int)
t=np.asarray(img(J['textures'][0]['source']).convert('RGB').resize((1024,1024),Image.BOX)).astype(float);C=t[np.clip((uv[:,1]%1*1024).astype(int),0,1023),np.clip((uv[:,0]%1*1024).astype(int),0,1023)]
u,i=np.unique(p.round(6),axis=0,return_inverse=True);i=i.ravel();c=np.stack([np.bincount(i,C[:,k]) for k in range(3)],1)/np.bincount(i)[:,None];F=i[f];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
v,g=fs.simplify(u.astype('f4'),F,target_count=40000,agg=3);m=trimesh.Trimesh(v,g,process=True);np.savez('bun.npz',P=u,F=F,C=c,p=np.array(m.vertices),f=np.array(m.faces));print(len(u),len(F),len(m.vertices),m.volume)
