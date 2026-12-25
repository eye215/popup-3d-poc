# lays the hair pieces on the hair: each one is turned to face the way the hair faces there and pushed in until its back touches.
# Shapes and colours stay as they are. Run once on freshly made pieces (gen.py), from the repository root: python3 village-art/ddalba/wear/seat.py <old wear js> <new wear js>
import json,base64,re,sys,numpy as np,trimesh
def read(f,want):
    s=open(f).read();r={}
    for k in want:
        m=re.search(r'"?%s"?\s*:\s*(?=\{)'%k,s)
        if m:o,e=json.JSONDecoder().raw_decode(s[m.end():]);r[k]=(o,m.end(),m.end()+e)
    return s,r
g=lambda o,k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w)
hair=[]
for f,k in(('hair2.js','ChHair2'),('hair2.js','ChHair'),('../village-ddalba/hair3-4.js','ChHair3')): # same order as the hair choices
    o=read('public/village/'+f,[k])[1]
    if not o:o=read('public/village/people.js',[k])[1]
    o=o[k][0];v,c,i=g(o,'p','f4',3),g(o,'c','u1',4),g(o,'i','u2',3).astype(int);i=i[(c[i][:,:,3]<90).all(1)];t=v[i];n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]);hair.append((t,n))
def gaps(p,d,t): # how far each point is from the hair, looking along d; negative when it is already inside
    a,e,f=t[:,0],t[:,1]-t[:,0],t[:,2]-t[:,0];h=np.cross(d,f);z=(e*h).sum(1);ok=abs(z)>1e-10;a,e,f,h,z=a[ok],e[ok],f[ok],h[ok],z[ok];out=np.full(len(p),np.nan)
    for j,x in enumerate(p-d*.3):
        q=x-a;u=(q*h).sum(1)/z;r=np.cross(q,e);v=(r@d)/z;s=(f*r).sum(1)/z;k=(u>=0)&(v>=0)&(u+v<=1)&(s>0)
        if k.any():out[j]=s[k].min()-.3
    return out
def sunk(p,t,n): # share of a piece's points that are inside the hair
    h=gaps(p,-n,t);return float(np.mean(np.nan_to_num(h,nan=1)<0))
names=[a+str(b) for a in('PinBerry','PinStar','PinBow') for b in range(3)];src,M=read(sys.argv[1],names);edits=[]
cen=np.array([0,1.35,0.])
b0=g(M['PinBerry0'][0],'p','f4',3);bc=(b0.min(0)+b0.max(0))/2-cen;BERRY=sunk(b0,hair[0][0],bc/np.linalg.norm(bc));print('berry on its own hair: inside',round(BERRY,2))
for k in names:
    o,a,b=M[k]
    if k in('PinBerry0','PinStar1'):continue # these sit where the original character has them
    t,fn=hair[int(k[-1])];fc=t.mean(1);v=g(o,'p','f4',3).copy();n=g(o,'n','i1',4).copy();f=g(o,'i','u2',3).astype(int)
    one=np.unique(v.round(4),axis=0,return_inverse=True)[1].ravel();e=np.r_[one[f][:,:2],one[f][:,1:]];lab=trimesh.graph.connected_component_labels(e,node_count=len(v))[one]
    if 'Star' not in k:lab[:]=0
    for l in np.unique(lab):
        s=lab==l;p=v[s];c=(p.min(0)+p.max(0))/2;w=(p.max(0)-p.min(0)).max()/2
        star='Star' in k;d=c-cen;d/=np.linalg.norm(d)
        if not star:d=d*[.82,1,1]+[0,0,.12];d/=np.linalg.norm(d) # the big pieces a little nearer the front, so they are seen from there
        x=cen+d*(np.linalg.norm(c-cen)+.1);x=x-d*gaps(x[None],-d,t)[0] #c-d*np.nan_to_num(gaps(c[None],-d,t)[0]) # the spot on the hair under the piece
        near=np.linalg.norm(fc-x,axis=1)<w*.9;q=fn[near];q=q[(q@d)>0].sum(0);q/=np.linalg.norm(q)
        if not star:q=q*.6+np.array([.25,.10,.96])*.4;q/=np.linalg.norm(q)
        ax=np.linalg.eigh(np.cov((p-c).T))[1][:,0] if 'Star' in k else np.array([.25,.10,.96]);ax=ax/np.linalg.norm(ax);ax=ax*np.sign(ax@d)
        cr=np.cross(ax,q);sn=np.linalg.norm(cr);K=np.array([[0,-cr[2],cr[1]],[cr[2],0,-cr[0]],[-cr[1],cr[0],0]]);R=np.eye(3)+K+K@K*((1-ax@q)/max(sn*sn,1e-9)) # shortest turn
        p=(p-c)@R.T+x+q*w;h=gaps(p,-q,t);back=((p-x)@q)<np.median((p-x)@q);z=h[back&~np.isnan(h)];m=np.percentile(z,30 if star else 22);p=p-q*m
        if 'Berry' in k:
            for _ in range(30):
                if sunk(p,t,q)>=BERRY:break
                p=p-q*.005
        print(k,l,'turned',int(np.degrees(np.arccos(np.clip(ax@q,-1,1)))),'moved',np.round((p.min(0)+p.max(0))/2-c,3),'deepest',round(float(np.nanmin(gaps(p,-q,t))),3))
        v[s]=p;nn=n[s][:,:3]/127.@R.T;n[s,:3]=(nn*127).round().clip(-127,127)
    o['p']=base64.b64encode(v.astype('f4').tobytes()).decode();o['n']=base64.b64encode(n.tobytes()).decode();edits.append((a,b,json.dumps(o)))
for a,b,x in sorted(edits,reverse=True):src=src[:a]+x+src[b:]
open(sys.argv[2],'w').write(src)
