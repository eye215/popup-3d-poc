# long hair: the strawberry pin it was modelled with left a dark shadow on the hair. Writes public/village-ddalba/long-1.js, which only replaces the colours of that hair.
# Run from the repository root
import json,base64,re,numpy as np
from scipy.spatial import cKDTree
s=open('public/village/hair2.js').read();m=re.search(r'"?ChHair2"?\s*:\s*(?=\{)',s);o=json.JSONDecoder().raw_decode(s[m.end():])[0];g=lambda k,t,w:np.frombuffer(base64.b64decode(o[k]),t).reshape(-1,w).copy()
p,n,c=g('p','f4',3).astype(float),g('n','i1',4)[:,:3]/127.,g('c','u1',4);hair=c[:,3]<100;pin=~hair;d=cKDTree(p[pin]).query(p)[0];lum=c[:,:3].mean(1)
IN,OUT=.13,.30;near=hair&(d<IN);src=hair&(d>=.10)&(d<OUT)&(n[:,2]>.0)&(p[:,1]>1.35);src&=lum>np.quantile(lum[src],.45)
w,j=cKDTree(np.c_[p,n*.10][src]).query(np.c_[p,n*.10][near],40);w=1/(w+.04);good=(c[src][j,:3]*w[...,None]).sum(1)/w.sum(1)[:,None]
k=np.clip((IN-d[near])/.07,0,1)[:,None];k=k*k*(3-2*k)*.92;old=c[near,:3].astype(float);c[near,:3]=np.maximum(old,old*(1-k)+good*k).clip(0,255).round()
print('recoloured',near.sum(),'from',old.mean(0).round(),'to',c[near,:3].mean(0).round())
open('public/village-ddalba/long-1.js','w').write('/* Long hair without the shadow of its pin. Built by village-art/ddalba/wear/longhair.py */\nMODELS.ChHair2.c="'+base64.b64encode(c.tobytes()).decode()+'";\n')
