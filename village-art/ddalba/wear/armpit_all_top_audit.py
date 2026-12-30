"""Audit the B upper garments against shipped and previously reviewed meshes.
No source assets are written. Exact knit UV region only; cape outer shell only.
"""
import sys,json,struct
from pathlib import Path
import numpy as np
import armpit_stage2 as a
from armpit_red_coat import read as red_read,H as red_header,KEYS as red_keys
from armpit_mesh_polish import load as load_b
def knit(k):
    m=a.models[k];p=a.arr(m['p'],'<f4',3);f=a.arr(m['i'],'<u2',3).astype('i4');uv=a.arr(m['u'],'<f4',2)
    f=f[((uv[:,0]>=.5)&(uv[:,0]<.75))[f].all(1)];v=np.unique(f);f=np.searchsorted(v,f)
    w=a.arr(a.R['w'][k],'u1',8)
    return dict(p=p[v].copy(),i=f,w=w[v].copy(),n=a.arr(m['n'],'i1',4)[v].copy(),c=a.arr(m['c'],'u1',4)[v].copy(),u=uv[v].copy(),ids=v)
def binary(file,k,shell=True):
    b=(a.D/file).read_bytes();n=struct.unpack_from('<I',b)[0];h=json.loads(b[4:4+n])[k];b=b[4+n:]
    def get(q,t,d):
        i,l=h[q];return np.frombuffer(b[i:i+l],t).reshape(-1,d).copy()
    p=(get('p','<u2',3)/65535*np.array(h['b'][3:])+h['b'][:3]).astype('f4')
    z=dict(p=p,i=get('i','<u2',3).astype('i4'),w=get('w','u1',8),n=get('n','i1',4),u=get('u','<u2',2))
    z['c']=get('c','u1',4) if 'c'in h else np.tile([255,255,255,150],(len(p),1)).astype('u1')
    if shell and 'plain'in h:
        n=h['plain'];z={q:(v[(v<n).all(1)] if q=='i' else v[:n]) for q,v in z.items()}
    return z
def setmetric(k,m):
    prev=a.M.get(k);a.M[k]=(m['p'],m['i'],m['w'])
    try:return a.metric(k,m['w'])
    finally:
        if prev is not None:a.M[k]=prev
        else:del a.M[k]
def smry(m):return {'peak':max(x[0] for x in m),'severe':sum(x[1] for x in m),'clips':m}
def main(weights,bmesh,coat,out):
    w=dict(np.load(weights));b=load_b(bmesh);red=np.load(coat)
    r={};new={}
    for k in ['ChBody','ArmDown']:
        m=knit(k);r[k]={'original':smry(setmetric(k,m))}
        new[k]=m
        print(k,len(m['p']),len(m['i']),r[k],flush=True)
    for k,(p,f,w0) in a.M.copy().items():
        orig=a.metric(k,w0);m=b.get(k)
        mm=setmetric(k,m) if m is not None else a.metric(k,w.get(k,w0))
        r[k]={'original':smry(orig),'review':smry(mm)}
        print(k,r[k],flush=True)
    for k in red_keys:
        m=red_read(k);n=red_header[k]['plain'];old={q:(v[(v<n).all(1)] if q=='i' else v[:n]) for q,v in m.items()}
        mm={q:red[k+'_'+q] for q in ('p','i','w','n','u','c')};mm={q:(v[(v<n).all(1)] if q=='i' else v[:n]) for q,v in mm.items()}
        r[k]={'original':smry(setmetric(k,old)),'review':smry(setmetric(k,mm))}
        print(k,r[k],flush=True)
    for file,k in [('cape/cape-2.bin','Cape'),('mint/mint-1.bin','MintCape')]:
        m=binary(file,k);new[k]=m;r[k]={'original':smry(setmetric(k,m))}
        print(k,len(m['p']),len(m['i']),r[k],flush=True)
    Path(out).write_text(json.dumps(r,indent=2))
    np.savez(out+'.npz',**{k+'_'+f:v for k,m in new.items() for f,v in m.items()})
if __name__=='__main__':main(*sys.argv[1:5])
