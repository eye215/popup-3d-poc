# the lip mask jar as a costume: the jar, its cream, lettering and lid are the ones on the fountain (jar-1.js), only made smaller;
# the arms that show while waving are cut from originals/basic_body.glb. Run from the repository root; writes public/village-ddalba/suit-1.js
import json,base64,re,numpy as np,trimesh
from scipy.spatial import cKDTree
V='public/village-ddalba/';K=1/.47582;S=.16;BASE=.505;MID=np.array([0,0,.135]);OUT={}
def get(f,k):
    s=open(f).read();m=re.search(r'"?%s"?\s*:\s*(?=\{"?p"?:)'%k,s);o=json.JSONDecoder().raw_decode(s[m.end():])[0];g=lambda k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w).copy() if k in o else None
    return g('p','f4',3),g('n','i1',4),g('c','u1',4),g('i','u2',3),g('u','f4',2)
def add(k,p,n,c,i,u=None):
    o=dict(p=p.astype('f4'),n=n.astype('i1'),c=c.astype('u1'),i=i.astype('u2'))
    if u is not None:o['u']=u.astype('f4')
    OUT[k]={a:base64.b64encode(np.ascontiguousarray(x).tobytes()).decode() for a,x in o.items()};print(k,len(p),len(i),p.min(0).round(3),p.max(0).round(3))
def heap(p,n,c,i): # the fountain's cream, same swirl of colours, heaped up over the rim with a soft twist and three drips
    a=np.arctan2(p[:,0],p[:,2]);m=len(p)//26;a=np.tile(np.arange(m)/m*2*np.pi,26);q=np.repeat(np.linspace(0,1,26)**.9,m);st=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
    t=q*np.radians(118);tw=np.sin(a*2+q*11)*st(q/.3)*st((1-q)/.25);r=1.84*np.sin(t)*(1+.018*np.sin(5*a+1))+.035*tw;y=8.02+.64*np.cos(t)+.05*tw
    cup=np.exp(-(((a+.70+np.pi)%(2*np.pi)-np.pi)/.42)**2)*st(q/.45);r=r*(1-.17*cup);y=y-.42*cup*(1-q) # room for the drink in the hand
    dr=sum(h*np.exp(-(((a-x+np.pi)%(2*np.pi)-np.pi)/w)**2) for x,w,h in((.62,.15,.42),(-.18,.17,.30),(2.7,.2,.4)));e=st((q-.80)/.2);r=r*(1-e)+np.maximum(r,1.66)*e;y=y-dr*e
    v=np.c_[np.sin(a)*r,y,np.cos(a)*r];f=i.astype(int);k=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);o=np.zeros_like(v);[np.add.at(o,f[:,j],k) for j in range(3)];o[:m]=[0,1,0]
    if o[m*8:m*12,1].mean()<0:o=-o;o[:m]=[0,1,0]
    o/=np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9);c=c.astype(float);lit=1-st((.45-o[:,1])/1.1)[:,None]*[.05,.25,.22]+.07*np.minimum(tw,.6)[:,None]*[.5,1,1];w=(.34*st((tw-.35)/.6)*st((o[:,1]-.45)/.4))[:,None];c[:,:3]=(c[:,:3]*lit*(1-w)+255*w).clip(0,255) # soft shade under the edge, light on the ridges
    return v,np.c_[(o*127).round(),n[:,3]],c.round()
# --- the jar around the body
P,N,C,F=[],[],[],[];t=0;Y0=get(V+'jar-1.js','Jar')[0][:,1].min()
for k in('Jar','Cream','JarText'):
    p,n,c,i,_=get(V+'jar-1.js',k)
    if k=='Cream':p,n,c=heap(p,n,c,i)
    p=(p-[0,Y0,0])*S
    if k=='JarText':p+=n[:,:3]/127*.003 # small letters need a little more room above the glass
    P.append(p+MID+[0,BASE,0]);n[:,3]=63;N.append(n);C.append(c);F.append(i.astype(int)+t);t+=len(p)
add('JarSuit',*map(np.concatenate,(P,N,C,F)))
# --- the lid as a hat: stood upright again, then set on each hair at a tilt
p,n,c,i,_=get(V+'jar-1.js','Lid');ax=np.array([.533,.5,-.682]);ax/=np.linalg.norm(ax);u=np.cross([0,1,0],ax);u/=np.linalg.norm(u);R=np.c_[u,ax,np.cross(u,ax)]
p=(p-(np.array([-1.37912298,3.92883361,1.80104171])+ax*5.10))@R*S;m=n[:,:3]/127.@R;a=.20;T=np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]]);p=p@T.T;m=m@T.T
for h,(f,k) in enumerate((('public/village/hair2.js','ChHair2'),('public/village/hair2.js','ChHair'),(V+'hair3-4.js','ChHair3'))):
    q=get(f,k)[0];at=np.array([-.07,0,.10]);top=q[np.hypot(q[:,0]-at[0],q[:,2]-at[2])<.20][:,1];y=np.percentile(top[top>1.3],97)-.135;print(k,q[:,1].max().round(3),y.round(3))
    add('JarLid%d'%h,p+at+[0,y,0],np.c_[(m*127).round(),n[:,3]],c,i)
# --- bare arms: the left one, and the same mirrored; a hair thinner than the body's own forearms, which they meet at the elbow
lg=get(V+'legs-1.js','LegBare');s=trimesh.load('village-art/originals/basic_body.glb',process=False);D,k=s.graph[list(s.graph.nodes_geometry)[0]];g=s.geometry[k].copy();g.apply_transform(D);W=g.vertices*K;M=np.array(g.vertex_normals)
skin=(np.median(lg[2][lg[0][:,1]>.36],0)*1.08).clip(0,255) # the same skin as the bare legs
sh=np.array([.18,.925,.155]);w=np.array([.333,.732,.183]);U=(w-sh)/np.linalg.norm(w-sh);L=np.linalg.norm(w-sh);d=(W-sh)@U;rad=np.linalg.norm(W-sh-d[:,None]*U,axis=1)
f=g.faces[((W[:,0]>.13)&(d>-.02)&(d<L+.03)&(rad<.085))[g.faces].all(1)];a=np.unique(f);r=np.full(len(W),-1);r[a]=np.arange(len(a));f=r[f];v=W[a]
n=M[a][cKDTree(v).query(v,8)[1]].mean(1);n/=np.linalg.norm(n,axis=1,keepdims=True);v=v-n*.004;b=(64+60*np.clip(((v-sh)@U)/.12,0,1)).round();z=len(v)
for k,q,sg in(('BareL',f,1),('BareR',f[:,::-1],-1)):add(k,v*[sg,1,1],np.c_[(n*[sg,1,1]*127).round(),b*sg],np.tile(skin,(z,1)),q,np.tile(lg[4][0],(z,1)))
out='/* The lip mask jar costume: the jar of jar-1.js and the arms of originals/basic_body.glb. Built by village-art/ddalba/wear/jarsuit.py */\nObject.assign(window.MODELS,'+json.dumps(OUT)+');\n';open(V+'suit-1.js','w').write(out);print(len(out)//1024,'KB')
