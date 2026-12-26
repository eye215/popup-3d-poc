# the plain look on arrival: bare arms and legs from originals/basic_body.glb, and the white top and shorts made for it
# Run from the repository root; writes public/village-ddalba/base-2.js
import json,base64,re,numpy as np,trimesh
from scipy.spatial import cKDTree
V='public/village-ddalba/';K=1/.47582;OUT={};ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
s=open(V+'legs-1.js').read();m=re.search(r'"?LegBare"?\s*:\s*(?=\{)',s);o=json.JSONDecoder().raw_decode(s[m.end():])[0];g=lambda k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w)
skin=(np.median(g('c','u1',4)[g('p','f4',3)[:,1]>.36],0)*1.08).clip(0,255);uv=g('u','f4',2)[0]
s=trimesh.load('village-art/originals/basic_body.glb',process=False);D,k=s.graph[list(s.graph.nodes_geometry)[0]];b=s.geometry[k].copy();b.apply_transform(D)
P,ix=np.unique((b.vertices*K).round(5),axis=0,return_inverse=True);F=ix.ravel()[b.faces];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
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
def soften(p,f,n):
    e=np.unique(np.sort(np.r_[f[:,:2],f[:,1:],f[:,[0,2]]],1),axis=0);z=np.abs(p[:,0])<1e-4
    for _ in range(n):
        q=np.zeros_like(p);c=np.zeros(len(p))
        for a,b_ in(e.T,e.T[::-1]):np.add.at(q,a,p[b_]);np.add.at(c,a,1)
        p=p*.4+.6*q/np.maximum(c,1)[:,None];p[z,0]=0
    return p
def add(k,p,n,c,f,bone,sides,u=None):
    A=[];i=0
    for sg in sides:A.append((p*[sg,1,1],n*[sg,1,1],c,(f if sg>0 else f[:,::-1])+i,bone*sg));i+=len(p)
    p,n,c,f,bone=(np.concatenate(x) for x in zip(*A));o=dict(p=p.astype('f4'),n=np.c_[(n*127).round(),bone.round()].astype('i1'),c=np.c_[c.clip(0,255).round(),np.full(len(p),255)].astype('u1'),i=f.astype('u2'))
    if u is not None:o['u']=np.tile(u,(len(p),1)).astype('f4')
    OUT[k]={a:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode() for a,x in o.items()};print(k,len(p),len(f),p.min(0).round(3),p.max(0).round(3))
leg=lambda p:60*ss((.64-p[:,1])/.15);half,HF=tidy(*cut(P,F,lambda p:p[:,0]+1e-9));half[np.abs(half[:,0])<1e-4,0]=0
sh=np.array([.18,.925,.155]);w=np.array([.333,.732,.183]);U=(w-sh)/np.linalg.norm(w-sh);along=lambda p:(p-sh)@U
# --- skin
def flesh(k,p,f,bone,sides,thin=0):n=norm(p,f);c=skin[:3]*(1-.10*ss(-n[:,1:2]))*(1-.05*ss(-n[:,2:3]))*(1-np.array([.04,.09,.09])*ss((p[:,1:2]-.99)/.06)*(np.abs(p[:,:1])<.12));add(k,p-n*thin,n,c,f,bone,sides,uv)
torso=tidy(*cut(half,HF,lambda p:np.minimum(np.minimum(np.where(along(p)>.06,1,p[:,1]-.86),1.075-p[:,1]),.225-along(p))))
# beyond the shoulder only the arm itself, not the hip beside it
q_=torso[0][torso[1]].mean(1);al=along(q_);off_=np.linalg.norm(q_-sh-al[:,None]*U,axis=1);torso=tidy(torso[0],torso[1][(al<.06)&(q_[:,1]>.85)|(al>=.06)&(off_<.072)])
hold=lambda p:64*ss((p[:,0]-.10)/.03)*(p[:,1]<1.03)+60*ss(along(p)/.10)
def bones(p):b_=hold(p);return np.where(along(p)>.262,126,np.where((along(p)>-.05)&(p[:,0]>.13),np.maximum(b_,64),0)) # 126: the hand, swapped for the open one while the arm is up
rosy=lambda p:ss((along(p)-.33)/.08)[:,None]
flesh('BaseL',torso[0],torso[1],bones(torso[0]),(1,),.003,rosy(torso[0]))
flesh('BaseR',torso[0],torso[1],bones(torso[0]),(-1,),.003,rosy(torso[0]))
# the right arm as it is held up with something in the hand: the model's own right arm and hand
R_=P*[-1,1,1];rg=F[:,::-1];ra=tidy(*cut(R_,rg,lambda p:np.minimum(p[:,0],np.minimum(p[:,1]-.70,1.075-p[:,1]))))
c_=ra[0][ra[1]].mean(1);al=along(c_);d_=np.linalg.norm(c_-sh-al[:,None]*U,axis=1);ra=tidy(ra[0],ra[1][(al<.06)&(c_[:,1]>.85)|(al>=.06)&((d_<.072)|(c_[:,2]>.24))&(c_[:,0]>.17)|(c_[:,2]>.325)])
flesh('BaseRUp',ra[0],ra[1],np.where(ra[0][:,2]>.27,124,np.minimum(bones(ra[0]),124)),(-1,),.003,ss((ra[0][:,2:]-.37)/.06))
low=tidy(*cut(half,HF,lambda p:np.minimum(.53-p[:,1],.235-p[:,0])));flesh('BaseLegs',low[0],low[1],leg(low[0]),(1,-1))
# --- cloth: originals/plain-top.glb and plain-shorts.glb, made on this body, only with fewer triangles
import fast_simplification
def cloth(f,n):
    s=trimesh.load('village-art/originals/'+f,process=False);D,k=s.graph[list(s.graph.nodes_geometry)[0]];b=s.geometry[k].copy();b.apply_transform(D);v=b.vertices*K
    p,ix=np.unique(v.round(5),axis=0,return_inverse=True);t=ix.ravel()[b.faces];t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]
    p,t=fast_simplification.simplify(p.astype('f4'),t.astype('i4'),target_count=n);p,t=tidy(p.astype(float),t);m=norm(p,t)
    # the folds are shaded with the full model's own directions, taken from the side of the cloth that looks the same way
    N=np.array(b.vertex_normals);_,q=cKDTree(v).query(p,k=12);g=np.einsum('ijk,ik->ij',N[q],m);w=np.where(g>.5,1.,0)[:,:,None];a=(N[q]*w).sum(1);l=np.linalg.norm(a,axis=1,keepdims=True);m=np.where(l>.1,a/np.maximum(l,1e-9),m)
    c=b.visual.to_color().vertex_colors[:,:3].astype(float)[q].mean(1);# the hollows of the folds get darker, the ridges stay white
    u_,i_=np.unique(v.round(4),axis=0,return_index=True);B=cKDTree(u_);h=[]
    for R_ in(.012,.03):
        d,j=B.query(p,k=160,distance_upper_bound=R_);ok=np.isfinite(d);x=np.where(ok[:,:,None],np.r_[u_,[[0,0,0]]][j]-p[:,None],0);h.append(np.einsum('ijk,ik->i',x,m)/np.maximum(ok.sum(1),1)/R_)
    hol=ss(h[0]/.22)*.6+ss(h[1]/.30)*.4;tint=np.array([.045,.085,.075]);return p,t,m,c*TONE*(1-np.array([.03,.06,.05])*ss((.1-m[:,1:2])/1.1))*(1-tint*hol[:,None])
def part(k,p,t,m,c,keep,bone):a=np.unique(t[keep]);r=np.full(len(p),-1);r[a]=np.arange(len(a));add(k,p[a],m[a],c[a],r[t[keep]],bone[a],(1,))
TONE=np.array([1.10,1.085,1.045]);p,t,m,c=cloth('plain-top.glb',9000);ax=np.abs(p)*[1,0,0]+p*[0,1,1]
al=along(ax);sl=(al>-.02)&(ax[:,0]>.150)&(p[:,1]>.818+.055*ss((p[:,2]-.10)/.08));bone=np.where(sl,(64+60*ss(al/.10)*ss((ax[:,0]-.155)/.06))*np.sign(p[:,0]),0)
right=(sl&(p[:,0]<0))[t].any(1);part('BaseTop',p,t,m,c,~right,bone);part('BaseSlv',p,t,m,c,right,bone) # the right sleeve goes with its arm, which can hang down or hold something
# under a skirt it narrows to the waist
f_=1-(1-.136/(.142+np.maximum(.925-p[:,1],0)*.50))*ss((.93-p[:,1])/.13);f_=np.where(sl,1,np.minimum(f_,1))[:,None];w_=(p-[0,0,.14])*np.c_[f_,np.ones(len(p)),f_]+[0,0,.14]
P_,T_=cut(w_,t,lambda q:q[:,1]-.765);q=cKDTree(w_).query(P_)[1];z=(sl[q]&(P_[:,0]<0))[T_].any(1);part('BaseTuck',P_,T_,m[q],c[q],~z,bone[q])
p,t,m,c=cloth('plain-shorts.glb',5500);part('BaseBot',p,t,m,c,np.ones(len(t),bool),leg(p)*np.sign(p[:,0]))
out='/* The plain look on arrival, from originals/basic_body.glb. Built by village-art/ddalba/wear/basewear.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\n';open(V+'base-2.js','w').write(out);print(len(out)//1024,'KB',(skin[:3]/255).round(3))
