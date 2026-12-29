# bare lower legs for the slippers: cut straight out of originals/basic_body.glb, coloured with its own picture.
# The map's character has no legs under its socks. Run from the repository root; writes public/village-ddalba/legs-2.js
import json,base64,io,numpy as np,trimesh
from PIL import Image
from scipy.spatial import cKDTree
K=1/.47582;js=open('public/village/people.js').read()
i=js.index('ChBody');o=json.JSONDecoder().raw_decode(js[js.index('{',i):])[0];g=lambda k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w)
p,n,u,c=g('p','f4',3),g('n','i1',4),g('u','f4',2),g('c','u1',4)
i=js.index('CH_TEX="')+8;tex=np.asarray(Image.open(io.BytesIO(base64.b64decode(js[i:js.index('"',i)].split(',')[1]))).convert('RGB'))/255.
def look(im,q,flip):
    h,w=im.shape[:2];y=1-q[:,1] if flip else q[:,1];return im[np.clip((y*h).astype(int),0,h-1),np.clip((q[:,0]*w).astype(int),0,w-1)]
s=trimesh.load('village-art/originals/basic_body.glb',process=False);T,k=s.graph[list(s.graph.nodes_geometry)[0]];m=s.geometry[k].copy();m.apply_transform(T);V=m.vertices*K;N=np.array(m.vertex_normals)
im=m.visual.material;im=getattr(im,'baseColorTexture',None) or im.image;B=look(np.asarray(im.convert('RGB'))/255.,m.visual.uv,True)
# how the map's own knees are lit, as a function of the surface direction, carried on down the leg
kn=(u[:,0]>=0)&(u[:,0]<.5)&(p[:,1]>.37)&(p[:,1]<.55);d,j=cKDTree(V).query(p[kn])
best=min((np.abs(look(tex,u[kn],f)*2*c[kn][:,:3]/255-B[j]).mean(),f) for f in(False,True));G=look(tex,u[kn],best[1])*2*c[kn][:,:3]/255
X=lambda q:np.c_[np.ones(len(q)),q,q[:,1:2]*q[:,2:3]];W=np.linalg.lstsq(X(n[kn][:,:3]/127.),G/np.maximum(B[j],.05),rcond=None)[0]
print('flip',best,'nearest',d.max().round(4),'light',(X(n[kn][:,:3]/127.)@W).mean(0).round(2),'left over',np.abs(B[j]*(X(n[kn][:,:3]/127.)@W)-G).mean().round(3))
f=m.faces[((V[m.faces][:,:,1]>.075)&(V[m.faces][:,:,1]<.45)&(abs(V[m.faces][:,:,0])<.24)).all(1)]
one=np.unique(V.round(5),axis=0,return_inverse=True)[1].ravel();lab=trimesh.graph.connected_component_labels(trimesh.Trimesh(V,np.unique(one,return_index=True)[1][one[f]],process=False).face_adjacency,node_count=len(f)) # the file is split along its picture's edges: join by place;keep=[a for a in np.unique(lab) if V[f[lab==a]][:,:,1].min()<.2];f=f[np.isin(lab,keep)] # not the hand beside it
a=np.unique(f);r=np.full(len(V),-1);r[a]=np.arange(len(a));f=r[f];v=V[a].copy();w=V[a]
q=cKDTree(w).query(w,12)[1];nn=N[a][q].mean(1);nn/=np.linalg.norm(nn,axis=1,keepdims=True);col=B[a][q].mean(1) # even out the split edges
col=col*(X(nn)@W);top=w[:,1]>.40;d2,j2=cKDTree(p[kn]).query(w[top]);ok=d2<.03;col=np.clip(col*np.median(G[j2[ok]],0)/np.median(col[top][ok],0),0,1);print('knee',np.median(G[j2[ok]],0).round(2))
low=np.clip((.27-v[:,1])/.07,0,1);v[:,2]=np.where(v[:,2]>.17,.17+(v[:,2]-.17)*(1-.72*low),v[:,2]) # the toes tuck into the slippers
flat=np.where((u[:,0]>=0)&(u[:,0]<.5)&(p[:,1]<.45))[0];t0=look(tex,u[flat],best[1]);q=np.argmax(t0.min(1));uv=u[flat[q]];C=np.clip(col/(2*t0[q])*255,0,255).round()
O=dict(p=v.astype('f4'),n=np.c_[(N[a]*127).round(),np.sign(v[:,0])*60].astype('i1'),c=np.c_[C,np.full(len(v),255)].astype('u1'),i=f.astype('u2'),u=np.tile(uv,(len(v),1)).astype('f4'))
# the cut leaves a ragged top edge that showed under the shorts, with holes: lift it up inside them and stand the top a hair proud of the leg behind
nv=(N[a]/np.linalg.norm(N[a],axis=1,keepdims=True))
key,inv=np.unique(v.round(4),axis=0,return_inverse=True);inv=inv.ravel();e=np.sort(inv[f][:,[0,1,1,2,2,0]].reshape(-1,2),axis=1);e,cnt=np.unique(e,axis=0,return_counts=True);rim=np.unique(e[cnt==1]);v[np.isin(inv,rim[key[rim,1]>.3]),1]=.49
k=np.clip((v[:,1]-.36)/.04,0,1);v+=nv*[1,0,1]*(.0035*k)[:,None];O['p']=v.astype('f4')
out='/* Bare legs from originals/basic_body.glb. Built by village-art/ddalba/wear/legs.py */\nObject.assign(window.MODELS,'+json.dumps({'LegBare':{k:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode() for k,x in O.items()}})+');\n'
open('public/village-ddalba/legs-2.js','w').write(out);print(len(v),len(f),len(out)//1024,'KB',v.min(0).round(3),v.max(0).round(3),col.mean(0).round(2))
