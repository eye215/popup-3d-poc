# long hair: the strawberry pin it was modelled with left a dark shadow on the hair. Writes public/village-ddalba/long-2.js, which replaces the colours of that hair and moves the curls that ran through the bare forearms to behind them.
# Run from the repository root
import json,base64,re,numpy as np
from scipy.spatial import cKDTree
s=open('public/village/hair2.js').read();m=re.search(r'"?ChHair2"?\s*:\s*(?=\{)',s);o=json.JSONDecoder().raw_decode(s[m.end():])[0];g=lambda k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w).copy()
p,n,c=g('p','f4',3).astype(float),g('n','i1',4)[:,:3]/127.,g('c','u1',4);hair=c[:,3]<100;pin=~hair;d=cKDTree(p[pin]).query(p)[0];lum=c[:,:3].mean(1)
IN,OUT=.13,.30;near=hair&(d<IN);src=hair&(d>=.10)&(d<OUT)&(n[:,2]>.0)&(p[:,1]>1.35);src&=lum>np.quantile(lum[src],.45)
w,j=cKDTree(np.c_[p,n*.10][src]).query(np.c_[p,n*.10][near],40);w=1/(w+.04);good=(c[src][j,:3]*w[...,None]).sum(1)/w.sum(1)[:,None]
k=np.clip((IN-d[near])/.07,0,1)[:,None];k=k*k*(3-2*k)*.92;old=c[near,:3].astype(float);c[near,:3]=np.maximum(old,old*(1-k)+good*k).clip(0,255).round()
print('recoloured',near.sum(),'from',old.mean(0).round(),'to',c[near,:3].mean(0).round())
sh=np.array([.18,.925,.155]);U=np.array([.617,-.779,.113]);U/=np.linalg.norm(U);sd=np.cross(U,[0,0,1]);sd/=np.linalg.norm(sd);ss=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1));a=np.c_[np.abs(p[:,0]),p[:,1:]]-sh;al=a@U
back,lo=.085,-.08;z=p[:,2];w=ss((al-.06)/.08)*ss((.50-al)/.06)*ss((.125-np.abs(a@sd))/.055)*(z>lo)*(z<.45);to=lo+(z-lo)*np.minimum(1,(back-lo)/np.maximum(.30-lo,z-lo));p[:,2]=z+(to-z)*w;print('moved',(w>.01).sum())
open('public/village-ddalba/long-2.js','w').write('/* Long hair without the shadow of its pin. Built by village-art/ddalba/wear/longhair.py */\nMODELS.ChHair2.c="'+base64.b64encode(c.tobytes()).decode()+'";\nMODELS.ChHair2.p="'+base64.b64encode(p.astype('<f4').tobytes()).decode()+'";\n')
