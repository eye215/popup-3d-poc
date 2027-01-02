"""Offline stage-two weight candidate. Never modifies the map: writes a review NPZ.
Run from repository root: python village-art/ddalba/wear/armpit_stage2.py /tmp/review.npz
"""
import base64,json,re,struct,sys
from pathlib import Path
import numpy as np
from scipy.sparse import csr_matrix
from scipy.spatial import cKDTree
D=Path('public/village-ddalba')
dec=lambda x:base64.b64decode(x)
def arr(x,t,n):return np.frombuffer(dec(x),t).reshape(-1,n)
def obj(s,i):return json.JSONDecoder().raw_decode(s[i:])[0]
rigtext=(D/'rig-6.js').read_text();R=obj(rigtext,rigtext.index('window.RIG=')+11)
N=R['names'];nb=len(N)
models={}
for path in [Path('public/village/people-2.js'),D/'wear-13.js',D/'base-2.js',D/'legs-2.js',D/'suit-1.js']:
 s=path.read_text()
 for m in re.finditer(r'"?(\w+)"?\s*:\s*(?=\{"?p"?:)|MODELS\.(\w+)\s*=\s*(?=\{)',s):
  try:models[m[1] or m[2]]=obj(s,m.end())
  except ValueError:pass
# rig.py already adjusts the positions of the frill sleeves. Use the actual positions for evaluation only.
override={m[1]:m[2] for m in re.finditer(r'MODELS\.(\w+)\.p="([^"]+)"',rigtext)}
M={}
for k in ['TopHood','HoodDown','HoodUp','BaseTop','BaseSlv','BaseTuck','BaseRUp','SetPj']:
 m=models[k];M[k]=(arr(m['p'],'<f4',3),arr(m['i'],'<u2',3),arr(R['w'][k],'u1',8))
for file,keys in [('cream-1.js',['Shearling']),('snow-2.js',['Jeogori'])]:
 s=(D/file).read_text();o=obj(s,s.index('{"'))
 for k in keys:
  m=o[k];p=arr(m['p'],'<u2' if 'b'in m else '<f4',3)
  if 'b'in m:p=p/65535*np.array(m['b'][3:])+m['b'][:3]
  M[k]=(p,arr(m['i'],'<u2',3),arr(m['w'],'u1',8))
b=(D/'hanbok/clothes-1.bin').read_bytes();n=struct.unpack_from('<I',b)[0];h=json.loads(b[4:4+n]);data=b[4+n:]
for k in ('Jeog','Jeor'):
 m=h[k]
 def cut(a,t,j):
  i,l=m[a];return np.frombuffer(data[i:i+l],t).reshape(-1,j)
 M[k]=(cut('p','<u2',3)/65535*np.array(m['b'][3:])+m['b'][:3],cut('i','<u2',3),cut('w','u1',8))
def dense(w):
 W=np.zeros((len(w),nb));np.add.at(W,(np.arange(len(w))[:,None],w[:,:4]),w[:,4:]/255.);return W
def pack(W):
 i=np.argsort(-W,axis=1)[:,:4];v=np.take_along_axis(W,i,1);v/=v.sum(1,keepdims=True);b=np.floor(v*255+.5).astype(int);b[:,0]+=255-b.sum(1);return np.c_[np.where(b>0,i,0),b].astype('u1')
def sm(a,b,x):
 t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def smooth(keys,it,spatial=False,hem=False,wide=False):
 p=np.concatenate([M[k][0] for k in keys]);w=np.concatenate([M[k][2] for k in keys]);f=[];offset=0
 for k in keys:
  f.append(M[k][1].astype(int)+offset);offset+=len(M[k][0])
 f=np.concatenate(f);_,at=np.unique((p*4000).round().astype(int),axis=0,return_inverse=True);at=at.ravel();m=at.max()+1
 C=csr_matrix((np.ones(len(at)),(at,np.arange(len(at)))),(m,len(at)));cnt=np.asarray(C.sum(1));q=(C@p)/cnt;W=C@dense(w)/cnt
 e=at[f];e=np.unique(np.sort(np.r_[e[:,[0,1]],e[:,[1,2]],e[:,[2,0]]],1),axis=0);e=e[e[:,0]!=e[:,1]]
 if spatial:
  # UV/material splits can leave nearby fragments disconnected. Only bridge local neighbors, not opposite arms.
  d,i=cKDTree(q).query(q,k=9);a=np.repeat(np.arange(m),8);b=i[:,1:].ravel();keep=(d[:,1:].ravel()<.017)&(np.sign(q[a,0])==np.sign(q[b,0]));e=np.unique(np.sort(np.r_[e,np.c_[a[keep],b[keep]]],1),axis=0)
 edge_weight=1/np.maximum(np.linalg.norm(q[e[:,0]]-q[e[:,1]],axis=1),.006) if wide else np.ones(len(e))
 G=csr_matrix((np.tile(edge_weight,2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(m,m));degree=np.maximum(np.asarray(G.sum(1)),1)
 x,y,z=q.T;along=(abs(x)-.18)*.617-(y-.925)*.779+(z-.155)*.113
 free=(abs(x)>(.06 if wide else .08))&(y>(.56 if wide else .60))&(y<1.08)&(along<(.26 if wide else .17))
 for _ in range(it):W=np.where(free[:,None],.4*W+.6*(G@W)/degree,W)
 if hem:
  # Prevent the lower edge of a top following individual thighs while running.
  legs=[i for i,k in enumerate(N) if k.startswith(('Thigh','Shin','Foot','Toe'))]
  a=1-sm(.74,.84,y);take=W[:,legs]*a[:,None];W[:,legs]-=take;s=take.sum(1);t=sm(.65,.82,y);W[:,N.index('Pelvis')]+=s*(1-t);W[:,N.index('Spine')]+=s*t
 W=pack(W[at]);out={};i=0
 for k in keys:
  out[k]=W[i:i+len(M[k][0])];i+=len(out[k])
 return out
# pose evaluation using the exact shipped skeleton and clips
IB=np.tile(np.eye(4),(nb,1,1));IB[:,:3]=arr(R['ib'],'<f4',12).reshape(nb,3,4)
def qm(q):
 x,y,z,w=q/np.linalg.norm(q);return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def pose(c,t):
 q,T=np.array(R['q'],float),np.array(R['t'],float);c=R['clips'][c];i=round(t*(c['n']-1));q[c['j']]=arr(c['q'],'<i2',4).reshape(c['n'],-1,4)[i]/32767
 if c['x']:T[c['x']]+=arr(c['m'],'<f4',3).reshape(c['n'],-1,3)[i]
 G=[]
 for j in range(nb):
  A=np.eye(4);A[:3,:3]=qm(q[j]);A[:3,3]=T[j];G.append(A if R['par'][j]<0 else G[R['par'][j]]@A)
 return np.array(G)@IB
clips=['Cheer','Peace','Wave','Walk','Run'];P={c:[pose(c,t) for t in np.linspace(0,1,9)] for c in clips}
def skin(p,w,B):
 A=(B[w[:,:4]]*(w[:,4:]/255.)[:,:,None,None]).sum(1);return np.einsum('nij,nj->ni',A[:,:3,:3],p)+A[:,:3,3]
def metric(k,w):
 p,f,_=M[k];p=arr(override[k],'<f4',3) if k in override else p;f=f[p[f].mean(1)[:,1]>.55]
 def edge(p):return np.linalg.norm(p[f]-p[np.roll(f,-1,1)],axis=2)
 e=np.maximum(edge(p),.012);r=[np.max([(edge(skin(p,w,B))/e).max(1) for B in P[c]],0) for c in clips];return [(round(float(v.max()),2),int((v>2).sum())) for v in r]
if __name__=='__main__':
 out={};out.update(smooth(['TopHood','HoodDown','HoodUp'],100,hem=True));out.update(smooth(['BaseTop','BaseSlv','BaseTuck','BaseRUp'],30,hem=True));out.update(smooth(['SetPj'],35,hem=True,wide=True))
 for k,it in [('Shearling',35),('Jeogori',180),('Jeog',35),('Jeor',35)]:out.update(smooth([k],it,hem=True,wide=True))
 for k,w in out.items():
  a=metric(k,M[k][2]);b=metric(k,w);print(k,a,'->',b,flush=True)
 np.savez(sys.argv[1],**out)
