"""Restore the uploaded fused strawberry wig before mobile decimation.
Requires numpy/scipy/trimesh (run outside Blender). No modification of input GLB.
"""
import pathlib
import numpy as np
import trimesh
from scipy.interpolate import RBFInterpolator

ROOT=pathlib.Path(__file__).resolve().parent.parent
SOURCE=ROOT/'Meshy_AI_StrawberryWavyHairModel_20261229_generate.glb'
OUT=ROOT/'avatar-ab'/'source-edits'
OUT.mkdir(exist_ok=True)
m=trimesh.load(SOURCE,force='mesh',process=False)
v=m.vertices.copy();f=m.faces.copy()
a=.7
R=np.array([[np.cos(a),0,-np.sin(a)],[0,1,0],[np.sin(a),0,np.cos(a)]])
w=v@R.T;p=w[f].mean(axis=1)
center=np.array([.025,.51])
# The pin/flower is fused to the bangs. Remove its entire footprint, then
# restore the underlying curved hair surface from the original cut boundary.
pin_area=((((p[:,:2]-center)/[.32,.26])**2).sum(axis=1)<1)&(p[:,2]>.34)
fs=f[pin_area];e=np.sort(np.concatenate((fs[:,[0,1]],fs[:,[1,2]],fs[:,[2,0]])),1)
e,n=np.unique(e,axis=0,return_counts=True);e=e[n==1]
adj={}
for i,j in e:
 adj.setdefault(i,[]).append(j);adj.setdefault(j,[]).append(i)
assert all(len(x)==2 for x in adj.values())
start=next(iter(adj));loop=[start];prev=-1;cur=start
while True:
 nxt=next(q for q in adj[cur] if q!=prev)
 if nxt==start:break
 loop.append(nxt);prev,cur=cur,nxt
assert len(loop)==len(adj)
loop=np.array(loop);border=w[loop]
# Counter-clockwise as viewed from the front gives outward-facing patch.
if np.sum(border[:,0]*np.roll(border[:,1],-1)-border[:,1]*np.roll(border[:,0],-1))<0:
 loop=loop[::-1];border=border[::-1]
fit=RBFInterpolator(border[:,:2],border[:,2],kernel='thin_plate_spline',smoothing=.00008)
newv=[];newf=[];outer=loop
for r in [.86,.72,.58,.44,.30,.16,.07]:
 xy=center+(border[:,:2]-center)*r
 z=fit(xy)
 # Preserve the exact cut edge and blend off its natural curvature.
 xyz=np.column_stack((xy,z))
 inner=np.arange(len(v)+len(newv),len(v)+len(newv)+len(loop))
 newv.extend(xyz@R)
 for i,j in zip(range(len(loop)),np.roll(np.arange(len(loop)),-1)):
  newf.extend([[outer[i],outer[j],inner[j]],[outer[i],inner[j],inner[i]]])
 outer=inner
mid=len(v)+len(newv);newv.append(np.r_[center,fit(center[None,:])[0]]@R)
newf.extend([[outer[i],outer[j],mid] for i,j in zip(range(len(loop)),np.roll(np.arange(len(loop)),-1))])
# Extract the relief above the restored surface as an independently editable pin.
# Closed underside is generated in Blender before decimation.
residual=w[:,2]-fit(w[:,:2])
pin_only=pin_area&(residual[f].mean(axis=1)>.038)
pin=trimesh.Trimesh(vertices=v,faces=f[pin_only],process=False);pin.remove_unreferenced_vertices()
pin.export(OUT/'strawberry-pin-relief.glb')
print('Pin relief faces:',len(pin.faces))
# Remove mannequin face and neck using the actual original front hairline:
# the bangs sweep lower at the temples, and the ears occupy a distinct
# forward-projecting region; keep the hanging side waves outside that region.
c=v[f].mean(axis=1);x=np.abs(c[:,0]);y=c[:,1];z=c[:,2]
line=np.interp(x,[0,.07,.16,.26,.36,.43,.50,.57],[.57,.49,.36,.26,.20,.185,.19,.17])
face=(x<.48)&(y>-.18)&(y<line)&(z>.26)
neck=(x<.26)&(y>-.43)&(y<-.12)&(z>.075)
ear=(x>.40)&(x<.575)&(y>-.045)&(y<.218)&(z>.12)
keep=~(pin_area|face|neck|ear)
hair=trimesh.Trimesh(vertices=np.vstack([v,newv]),faces=np.vstack([f[keep],newf]),process=False)
# Round the freshly cut temple openings inward, rather than leaving
# a paper-thin jagged edge. The new rim is tucked inside the common head.
# Only the upper hairline and temple edges get thickness, not the neck.
edges=hair.edges_sorted;ed,counts=np.unique(edges,axis=0,return_counts=True);ed=ed[counts==1]
vv=hair.vertices.copy();ff=hair.faces.copy()
q=vv[ed];mask=(q[:,:,1]>.015).all(axis=1)&(q[:,:,2]>.10).all(axis=1)
ed=ed[mask]
# Reuse rim vertices along adjacent edges and preserve outward winding.
ids=np.unique(ed);rim=vv[ids].copy()
rim[:,0]*=.78;rim[:,2]*=.72;rim[:,1]+=.012
mapping=dict(zip(ids,np.arange(len(vv),len(vv)+len(ids))))
edge_dir={}
for a,b,c in ff:
 for aa,bb in ((a,b),(b,c),(c,a)):
  if aa in mapping and bb in mapping:edge_dir[(min(aa,bb),max(aa,bb))]=(aa,bb)
rimfaces=[]
for aa,bb in ed:
 a,b=edge_dir[(aa,bb)];rimfaces.extend([[b,a,mapping[a]],[b,mapping[a],mapping[b]]])
hair=trimesh.Trimesh(vertices=np.vstack([vv,rim]),faces=np.vstack([ff,rimfaces]),process=False)
hair.remove_unreferenced_vertices()
# Bring the temple locks just inside the outer ear attachment of the
# common body, tapering to zero outside the ear zone. Preserve the crown
# and lower curls exactly.
hv=hair.vertices.copy()
weight=np.exp(-((np.abs(hv[:,0])-.56)/.15)**2-((hv[:,1]-.035)/.19)**2-((hv[:,2]-.15)/.19)**2)
weight*=np.clip((np.abs(hv[:,0])-.40)/.11,0,1)
hv[:,0]-=np.sign(hv[:,0])*.045*weight
hv[:,2]+=.095*weight
hair.vertices=hv
hair.export(OUT/'strawberry-clean.glb')
print('Hair before',len(f),'after',len(hair.faces),'patch',len(newf),'face/neck/ear removed',int((face|neck|ear).sum()))
