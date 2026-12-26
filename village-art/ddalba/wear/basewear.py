# the bare feet and legs of the basic look, from originals/basic_body.glb. The clothes are made by cream.py
# Run from the repository root; writes public/village-ddalba/base-3.js
import json,base64,re,numpy as np,trimesh
from scipy.spatial import cKDTree
V='public/village-ddalba/';K=1/.47582;OUT={};ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
s=open(V+'legs-1.js').read();m=re.search(r'"?LegBare"?\s*:\s*(?=\{)',s);o=json.JSONDecoder().raw_decode(s[m.end():])[0];g=lambda k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w)
skin=(np.median(g('c','u1',4)[g('p','f4',3)[:,1]>.36],0)*1.08).clip(0,255);uv=g('u','f4',2)[0]
s=trimesh.load('village-art/originals/basic_body.glb',process=False);D,k=s.graph[list(s.graph.nodes_geometry)[0]];b=s.geometry[k].copy();b.apply_transform(D)
P,ix=np.unique((b.vertices*K).round(5),axis=0,return_inverse=True);F=ix.ravel()[b.faces];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
# --- shape tools
def cut(p,f,d): # keep where d(p)>0, cutting through the triangles
    e=d(p);R=[];p=list(p);C={}
    def mid(a,b):
        q=(min(a,b),max(a,b))
        if q not in C:C[q]=len(p);t=e[q[0]]/(e[q[0]]-e[q[1]]);p.append(p[q[0]]+(p[q[1]]-p[q[0]])*t)
        return C[q]
    for t in f:
        w=e[t]>0
        if w.all():R.append(t);continue
        if not w.any():continue
        Q=[]
        for a in range(3):
            x,y=t[a],t[(a+1)%3]
            if w[a]:Q.append(x)
            if w[a]!=w[(a+1)%3]:Q.append(mid(x,y))
        R+=[[Q[0],Q[j],Q[j+1]] for j in range(1,len(Q)-1)]
    return np.array(p),np.array(R)
def tidy(p,f):a=np.unique(f);r=np.full(len(p),-1);r[a]=np.arange(len(a));return p[a],r[f]
def norm(p,f):
    n=np.zeros_like(p);k=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]);[np.add.at(n,f[:,j],k) for j in range(3)];n[np.abs(p[:,0])<1e-4,0]=0;return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
# --- end of shape tools
def add(k,p,n,c,f,bone,sides,u=None):
    A=[];i=0
    for sg in sides:A.append((p*[sg,1,1],n*[sg,1,1],c,(f if sg>0 else f[:,::-1])+i,bone*sg));i+=len(p)
    p,n,c,f,bone=(np.concatenate(x) for x in zip(*A));o=dict(p=p.astype('f4'),n=np.c_[(n*127).round(),bone.round()].astype('i1'),c=np.c_[c.clip(0,255).round(),np.full(len(p),255)].astype('u1'),i=f.astype('u2'))
    if u is not None:o['u']=np.tile(u,(len(p),1)).astype('f4')
    OUT[k]={a:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode() for a,x in o.items()};print(k,len(p),len(f),p.min(0).round(3),p.max(0).round(3))
leg=lambda p:60*ss((.64-p[:,1])/.15);half,HF=tidy(*cut(P,F,lambda p:p[:,0]+1e-9));half[np.abs(half[:,0])<1e-4,0]=0
# --- skin
def flesh(k,p,f,bone,sides,thin=0):n=norm(p,f);c=skin[:3]*(1-.10*ss(-n[:,1:2]))*(1-.05*ss(-n[:,2:3]))*(1-np.array([.04,.09,.09])*ss((p[:,1:2]-.99)/.06)*(np.abs(p[:,:1])<.12));add(k,p-n*thin,n,c,f,bone,sides,uv)
low=tidy(*cut(half,HF,lambda p:np.minimum(.53-p[:,1],.235-p[:,0])));flesh('BaseLegs',low[0],low[1],leg(low[0]),(1,-1))
out='/* Bare feet and legs, from originals/basic_body.glb. Built by village-art/ddalba/wear/basewear.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\n';open(V+'base-3.js','w').write(out);print(len(out)//1024,'KB',(skin[:3]/255).round(3))
