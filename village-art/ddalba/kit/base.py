# The plain doll for the gift kit, with both arms in the original resting arm pose.
# Run from the repository root; writes public/village-ddalba/kit/base-3.js and base-2.webp.
import json,base64,io,numpy as np,trimesh
from PIL import Image
from scipy.spatial import cKDTree
K=1/.47582 # the same size as the map's character
s=trimesh.load('village-art/originals/basic_body.glb',process=False);T,k=s.graph[list(s.graph.nodes_geometry)[0]];m=s.geometry[k].copy();m.apply_transform(T);V=np.array(m.vertices)*K;F=np.array(m.faces);N=np.array(m.vertex_normals);uv=np.array(m.visual.uv)
im=m.visual.material;im=(getattr(im,'baseColorTexture',None) or im.image).convert('RGB');print(len(V),len(F),im.size,uv.min(0),uv.max(0))
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
ax=np.array([.616,-.779,.113]);t=(V-[.18,.925,.155])@ax;away=np.linalg.norm(V-[.18,.925,.155]-t[:,None]*ax,axis=1);V[:,2]+=.075*S(.08,.27,t)*(away<.11) # the hanging hand a little forward, out of the long hair
# the page reads body paint from the left half of a picture
at=Image.new('RGB',(2048,1024),(250,224,214));at.paste(im.resize((1024,1024),Image.LANCZOS),(0,0));at.save('public/village-ddalba/kit/base-2.webp',quality=88,method=6)
UV=np.c_[np.clip(uv[:,0],0,.9995)*.5,1-uv[:,1]]
# one skin without the picture's seams, for the clothes
v,inv=np.unique(V.round(5),axis=0,return_inverse=True);inv=inv.ravel();f=inv[F];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);n=np.zeros_like(v);[np.add.at(n,f[:,q],fn) for q in range(3)];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;n=n[cKDTree(v).query(v,14)[1]].mean(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
# the same body with its small folds ironed out, for the cloth to lie on
import scipy.sparse as sp
E=np.r_[f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]];M=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(len(v),)*2).tocsr();M=sp.diags(1/np.asarray(M.sum(1)).ravel())@M;flat=v.copy()
for _ in range(60):flat=flat*.4+(M@flat)*.6
def clip(v,f,a,d): # keep d>0, cut exactly along d=0; a: values carried along
    v,a,d=list(map(np.array,v)),list(map(np.array,a)),list(d);cut={};out=[]
    def mid(i,j):
        q=(min(i,j),max(i,j))
        if q not in cut:t=d[q[0]]/(d[q[0]]-d[q[1]]);v.append(v[q[0]]*(1-t)+v[q[1]]*t);a.append(a[q[0]]*(1-t)+a[q[1]]*t);d.append(0.);cut[q]=len(v)-1
        return cut[q]
    D=np.array(d)[f]>0
    for t,b in zip(f.tolist(),D.tolist()):
        if all(b):out.append(t);continue
        if not any(b):continue
        P=[]
        for k in range(3):
            i,j=t[k],t[(k+1)%3]
            if b[k]:P.append(i)
            if b[k]!=b[(k+1)%3]:P.append(mid(i,j))
        out+=[[P[0],P[k],P[k+1]] for k in range(1,len(P)-1)]
    f=np.array(out);r=np.unique(f);w=np.full(len(v),-1);w[r]=np.arange(len(r));return np.array(v)[r],w[f],np.array(a)[r]
S=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));A=np.abs
tank=lambda x,y,z:np.minimum.reduce([y-.62,.140+.012*S(.88,.94,y)+.010*S(.84,.76,y)+.066*S(.84,.76,y)+.066*S(.75,.68,y)-A(x),(np.hypot(x/.092,(y-.99)/.043)-1)*.062,1.0-y,.34-z])
short=lambda x,y,z:np.minimum(np.minimum(.685-y,y-.475),.29-A(x))
MINT=np.array([.90,1.,.985]);LINE=np.array([.78,.945,.94]) # the colour of the clothes painted on the original body, and a deeper one for the edges
N0=n
def cloth(field,out,shade):
    d=field(*v.T);n0=N0;k=(S(.0,.045,d)*S(.67,.77,v[:,1])*(field is tank))[:,None];w=v*(1-k)+flat*k;fn=np.cross(w[f[:,1]]-w[f[:,0]],w[f[:,2]]-w[f[:,0]]);n=np.zeros_like(w);[np.add.at(n,f[:,q],fn) for q in range(3)]
    for _ in range(12):n=n*.4+(M@n)*.6
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;n=n0*(1-k)+n*k;n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;w=w+n*(out(v[:,1])[:,None]+.010*k);q,h,b=clip(w,f,np.c_[d,n],d)
    lab=trimesh.graph.connected_component_labels(trimesh.Trimesh(q,h,process=False).face_adjacency,node_count=len(h));h=h[lab==np.bincount(lab).argmax()] # not a scrap of the arm beside it
    nn=b[:,1:]/np.linalg.norm(b[:,1:],axis=1,keepdims=True);lit=np.clip(.965+.06*nn[:,1]+.05*nn[:,2],.86,1.03)-.05*S(.05,.0,A(nn[:,2])*.1+.0);e=.75*np.exp(-((b[:,0]-.007)/.0045)**2)[:,None];return q,h,nn,(MINT*(1-e)+LINE*e)*(lit*shade(q[:,1]))[:,None]
parts=[cloth(tank,lambda y:.010+.008*S(.69,.625,y)+.030*np.exp(-((y-.755)/.055)**2),lambda y:1+0*y),cloth(short,lambda y:.008+.010*S(.56,.48,y),lambda y:1-.20*S(.575,.625,y))]
def pack(v,f,n,c,uv):return {k:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode() for k,x in dict(p=v.astype('f4'),n=np.c_[(n*127).round(),np.zeros(len(v))].astype('i1'),c=np.c_[(c*255).clip(0,255).round(),np.full(len(v),255)].astype('u1'),i=f.astype('u2'),u=uv.astype('f4')).items()}
hid=(np.maximum(tank(*V.T),short(*V.T))>.035)|(tank(*V.T)>.008)&(V[:,1]>.66);fs=F[~hid[F].all(1)];r=np.unique(fs);w=np.full(len(V),-1);w[r]=np.arange(len(r)) # what the clothes cover is never seen
Q=np.concatenate([x[0] for x in parts]);G=np.r_[parts[0][1],parts[1][1]+len(parts[0][0])]
# Replace the bent arm with the textured resting arm from the other side.
# Cut only around the shoulder and arm, preserving the face, body and legs.
skin=V[r]
skin_faces=w[fs]
skin_attrs=np.c_[UV[r],N[r]]
def arm_region(points,side):
    x,y,z=points.T
    outside=x*side-(.172+.095*(1-S(.71,.90,y)))
    if side<0:outside=np.maximum(outside,np.minimum(-x-.105,z-.29))
    return np.minimum.reduce([outside,y-.545,.978-y])
rest,rest_faces,rest_attrs=clip(skin,skin_faces,skin_attrs,arm_region(skin,1))
retained,retained_faces,retained_attrs=clip(skin,skin_faces,skin_attrs,-arm_region(skin,-1))
rest[:,0]*=-1
rest_attrs[:,2]*=-1
skin=np.concatenate([retained,rest])
skin_faces=np.concatenate([retained_faces,rest_faces[:,::-1]+len(retained)])
skin_attrs=np.concatenate([retained_attrs,rest_attrs])
skin_normals=skin_attrs[:,2:]
skin_normals/=np.maximum(np.linalg.norm(skin_normals,axis=1,keepdims=True),1e-12)
M={'BaseSkin':pack(skin,skin_faces,skin_normals,np.full((len(skin),3),128/255),skin_attrs[:,:2]),'BaseWear':pack(Q,G,np.concatenate([x[2] for x in parts]),np.concatenate([x[3] for x in parts]),np.tile([-1.,0],(len(Q),1)))}
out='/* The plain doll of the gift kit, from originals/basic_body.glb. Built by village-art/ddalba/kit/base.py */\nObject.assign(window.MODELS,'+json.dumps(M)+');\n';open('public/village-ddalba/kit/base-3.js','w').write(out);print(len(r),len(Q),len(out)//1024,'KB')
