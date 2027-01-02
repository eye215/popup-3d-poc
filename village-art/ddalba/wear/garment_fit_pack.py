"""Build deterministic, row-sparse B clothing patches from reviewed NPZ assets.
Original model files stay unchanged. The browser checks topology/length before applying.
Usage from repo root: python .../garment_fit_pack.py WEIGHTS GARMENTS ALL_TOP COAT OUT
"""
import base64,json,sys
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
import armpit_stage2 as a
from armpit_all_top_audit import binary,knit
from armpit_mesh_polish import load
from armpit_red_coat import read as read_coat
def enc(x):return base64.b64encode(np.ascontiguousarray(x).tobytes()).decode()
types={'p':('<f4',3),'i':('<u2',3),'n':('i1',4),'c':('u1',4),'w':('u1',8)}
def static(k):
 m=a.models[k];z={f:a.arr(m[f],t,d).copy() for f,(t,d) in types.items() if f in m}
 z['w']=a.arr(a.R['w'][k],'u1',8).copy()
 if k in a.override:z['p']=a.arr(a.override[k],'<f4',3).copy()
 return z
def rawjs(file,k):
 s=(a.D/file).read_text();m=a.obj(s,s.index('{"'))[k]
 return {'i':a.arr(m['i'],'<u2',3).copy(),'w':a.arr(m['w'],'u1',8).copy(),'p':np.asarray(a.M[k][0],dtype='f4')}
def hash_indices(f):
 h=2166136261
 for v in f.ravel():h=((h^int(v))*16777619)&0xffffffff
 return h
def patch(old,new):
 data={};n=len(old['p']);nv=len(new['p'])
 oldf=old['i'].astype('u2');newf=new['i'].astype('u2')
 for field in types:
  if field not in new:continue
  t,d=types[field];x=np.asarray(old[field],dtype=t);y=np.asarray(new[field],dtype=t)
  assert y.ndim==2 and y.shape[1]==d and len(y)>=len(x)
  if field=='w':assert (y[:,4:].astype(int).sum(1)==255).all() and y[:,:4].max()<a.nb
  if field=='i':assert y.max()<nv
  if field=='p':assert np.isfinite(y).all()
  # full for growing fields if more compact; sparse rows otherwise.
  diff=np.flatnonzero(np.any(x!=y[:len(x)],axis=1));diff=np.r_[diff,np.arange(len(x),len(y))]
  if not len(diff):continue
  assert len(y)<65536
  if len(diff)*(2+y.dtype.itemsize*d)>=y.nbytes:
   data[field]=[len(y),enc(y)]
  else: data[field]=[len(y),enc(diff.astype('<u2')),enc(y[diff])]
 assert data
 print('patch',n,nv,len(oldf),len(newf),','.join(data),flush=True)
 oldid=f'{n}.{oldf.size}.{hash_indices(oldf)}';newid=f'{nv}.{newf.size}.{hash_indices(newf)}'
 return {'v':n,'f':oldf.size,'h':hash_indices(oldf),'nv':nv,'fields':data,'lod':[newid,oldid] if oldid!=newid else None}
def main(weightfile,bfile,allfile,coatfile,dest):
 W=dict(np.load(weightfile));b=load(bfile);z=np.load(allfile);red=np.load(coatfile);out={}
 def get(k):return {q[len(k)+1:]:z[q] for q in z.files if q.startswith(k+'_')}
 def put(k,o,v):
  print(k,end=' ',flush=True);out[k]=patch(o,v)
 for k in ['ChBody','ArmDown']:
  o=static(k);v={f:vv.copy() for f,vv in o.items()};m=get(k);ids=m['ids']
  for f in ('p','n','w'):v[f][ids]=m[f]
  put(k,o,v)
 for k in b:put(k,static(k),b[k])
 for k in ('BaseTop','BaseSlv','BaseTuck','BaseRUp'):
  o=static(k);put(k,o,{**o,'w':W[k]})
 for file,k in [('cream-1.js','Shearling'),('snow-2.js','Jeogori')]:
  o=rawjs(file,k);put(k,o,{**o,'w':get(k)['w']})
 for k in ('Jeog','Jeor'):
  o=binary('hanbok/clothes-1.bin',k,False);put(k,o,{**o,'w':get(k)['w']})
 for file,k in [('cape/cape-2.bin','Cape'),('mint/mint-1.bin','MintCape')]:
  o=binary(file,k,False);m=get(k);v={**o,'w':o['w'].copy()};n=len(m['p']);old=a.dense(o['w']);new=a.dense(m['w']);d,ix=cKDTree(o['p'][:n]).query(o['p'][n:]);delta=new-old[:n];v['w'][n:]=a.pack(np.maximum(old[n:]+delta[ix]*np.clip(1-d[:,None]/.035,0,1),0));v['w'][:n]=m['w'];put(k,o,v)
 for k in ('Coat','CoatWide'):
  o=read_coat(k);v={q[len(k)+1:]:red[q] for q in red.files if q.startswith(k+'_')};put(k,o,v)
 groups=[];cur={}
 for k,v in out.items():
  if cur and len(json.dumps({**cur,k:v},separators=(',',':')))>360000:groups.append(cur);cur={}
  cur[k]=v
 if cur:groups.append(cur)
 dst=Path(dest)
 for i,g in enumerate(groups,1):
  dst.with_name(f'{dst.stem}_{i}.js').write_text('/* Reviewed B clothing patch shard. */\nwindow.GARMENT_FIT_DATA=Object.assign(window.GARMENT_FIT_DATA||{},'+json.dumps(g,separators=(',',':'))+');\n')
if __name__=='__main__':main(*sys.argv[1:6])
