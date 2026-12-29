# the map's clothes, body and bones; run from this folder
import json,base64,re,numpy as np
V='../../../../public/village-ddalba/'
def obj(name,key):
    t=open(V+name).read();x=t.index('{',t.index(key));return json.JSONDecoder().raw_decode(t[x:])[0]
def dec(m,q,ty,w):return np.frombuffer(base64.b64decode(m[q]),ty).reshape(-1,w)
RIG=obj('rig-6.js','window.RIG=');NAMES=RIG['names'];M={}
for f in('wear-13.js','cream-1.js','base-2.js','rig-6.js'):
    t=open(V+f).read()
    for x in re.finditer(r'window\.MODELS,\s*\{',t):M.update(json.JSONDecoder().raw_decode(t[x.end()-1:])[0])
def P(k):return dec(M[k],'p','<f4',3).astype(float)
def F(k):return dec(M[k],'i','<u2',3).astype(int)
def W(k): # full weights
    b=M[k].get('w') or RIG['w'][k];n=len(P(k))
    if isinstance(b,int):w=np.zeros((n,len(NAMES)));w[:,b]=1;return w
    a=np.frombuffer(base64.b64decode(b),'u1').reshape(n,8);w=np.zeros((n,len(NAMES)))
    for j in range(4):np.add.at(w,(np.arange(n),a[:,j]),a[:,4+j]/255)
    return w
for f in('../village/people.js','../village/models.js','village-4.js'):
    t=open(V+f).read()
    for x in re.finditer(r'"?ChBody"?\s*:\s*\{',t):M['ChBody']=json.JSONDecoder().raw_decode(t[x.end()-1:])[0]
