# the plain look on arrival: bare arms and legs from originals/basic_body.glb, and a sleeveless top and shorts grown from the same
# body in plain white cotton. Only the left half is used and mirrored: the right one has a spare hand in the way.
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
def flesh(k,p,f,bone,sides,thin=0,tip=None): # tip: rosy fingertips
    n=norm(p,f);c=skin[:3]*(1-.10*ss(-n[:,1:2]))*(1-.05*ss(-n[:,2:3]))*(1-np.array([.10,.20,.19])*ss((p[:,1:2]-.99)/.06)*(np.abs(p[:,:1])<.12))*(1-np.array([0,.13,.12])*(tip if tip is not None else 0));add(k,p-n*thin,n,c,f,bone,sides,uv)
torso=tidy(*cut(half,HF,lambda p:np.minimum(np.where((along(p)>.06)|(p[:,0]>.13)&(along(p)>-.03),1,p[:,1]-.86),1.075-p[:,1])))
# beyond the shoulder only the arm itself with its hand in one piece, not the hip beside it
q_=torso[0][torso[1]].mean(1);al=along(q_);off_=np.linalg.norm(q_-sh-al[:,None]*U,axis=1);torso=tidy(torso[0],torso[1][(al<.06)&(q_[:,1]>.86)|(q_[:,0]>.13)&(off_<.085)&(al<=.2)|(al>.15)&(off_<.072)|(al>.2)&(q_[:,0]>.25)&(q_[:,1]>.5)])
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
# --- cloth: the body's surface, softened so that it hangs, a little away from the skin
WHITE=np.array([246,243,240.]);HEM=np.array([222,214,216.])
wide=lambda p:np.minimum(.135+np.maximum(.86-p[:,1],0)*1.2,.225)-p[:,0]
def main(p,f): # only the piece round the body, not scraps of the arm
    l=np.arange(len(p))
    while 1:
        m=l[f].min(1);q=l.copy();[np.minimum.at(q,f[:,j],m) for j in range(3)]
        if (q==l).all():break
        l=q
    k=np.bincount(l[f[:,0]]).argmax();return tidy(p,f[l[f[:,0]]==k])
def cloth(k,region,field,hem,off,bone):
    p,f=tidy(*cut(half,HF,lambda p:np.minimum(region(p),wide(p)+.03)));p=soften(p,f,14);n=norm(p,f);p=p+n*off(p)[:,None];p[np.abs(p[:,0])<1e-4,0]=0
    p,f=tidy(*cut(p,f,field));p,f=main(p,f)
    a=tidy(*cut(p,f,lambda p:hem(p)-.011));b_=tidy(*cut(p,f,lambda p:.011-hem(p)))
    n=norm(p,f);T=cKDTree(p);P_=[];N=[];C=[];F_=[];i=0
    for (q,h),col in((a,WHITE),(b_,HEM)):nn=n[T.query(q)[1]];P_.append(q+(nn*.002 if col is HEM else 0));N.append(nn);C.append(col*(1-.10*ss((.25-nn[:,1:2])/1.2)));F_.append(h+i);i+=len(q)
    p,n,c,f=map(np.concatenate,(P_,N,C,F_));add(k,p,n,c,f,bone(p),(1,-1))
neck=lambda p:np.hypot(p[:,0]/.082,(p[:,1]-1.07)/np.where(p[:,2]>.15,.125,.075))-1
top=lambda p:np.minimum(np.minimum(p[:,1]-.690,neck(p)*.08),wide(p))
cloth('BaseTop',lambda p:np.minimum(p[:,1]-.62,1.06-p[:,1]),top,lambda p:np.minimum(np.minimum(p[:,1]-.690,neck(p)*.08),wide(p)*2.5),lambda p:.013+.012*ss((.84-p[:,1])/.12),lambda p:0*p[:,0])
bot=lambda p:np.minimum(p[:,1]-.455,.775-p[:,1])
tuck=lambda p:np.minimum(top(p),p[:,1]-.80);cloth('BaseTuck',lambda p:np.minimum(p[:,1]-.74,1.06-p[:,1]),tuck,lambda p:np.minimum(np.minimum(p[:,1]-.76,neck(p)*.08),wide(p)*2.5),lambda p:.013+0*p[:,0],lambda p:0*p[:,0]) # under a skirt with a high waist
cloth('BaseBot',lambda p:np.minimum(np.minimum(p[:,1]-.40,.82-p[:,1]),.235-p[:,0]),bot,bot,lambda p:.010+.012*ss((.62-p[:,1])/.15),leg)
out='/* The plain look on arrival, from originals/basic_body.glb. Built by village-art/ddalba/wear/basewear.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\n';open(V+'base-2.js','w').write(out);print(len(out)//1024,'KB',(skin[:3]/255).round(3))
