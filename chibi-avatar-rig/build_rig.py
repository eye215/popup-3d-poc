import bpy, math, json, os, sys, hashlib, heapq
import numpy as np
from mathutils import Vector, Matrix, Quaternion
from pathlib import Path
# Run: blender -b --python build_rig.py -- <source.glb> <output-dir>
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
SRC=Path(args[0]).resolve(); OUT=Path(args[1]).resolve(); OUT.mkdir(parents=True,exist_ok=True)
BASENAME='Chibi_CommonRig_v1'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SRC))
body=next(o for o in bpy.context.scene.objects if o.type=='MESH'); body.name='Chibi_CommonBody'; body.data.name='Chibi_CommonBody_Mesh'
bpy.context.view_layer.objects.active=body; body.select_set(True); bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
raw=np.empty(len(body.data.vertices)*3,dtype=np.float32); body.data.vertices.foreach_get('co',raw); raw=raw.reshape(-1,3)
floor=float(-raw[:,2].min()); co=raw.copy(); co[:,2]+=floor; body.data.vertices.foreach_set('co',co.ravel()); body.data.update()
# Actual landmarks measured from the original A-pose. Blender X=character left, -Y=forward, Z=up.
def P(x,y,z): return (x,y,z+floor)
B=[]
def bone(n,h,t,p=None,deform=True): B.append(dict(name=n,head=list(P(*h)),tail=list(P(*t)),parent=p,deform=deform))
bone('Root',(0,0,-floor),(0,0,-floor+.12),None,False)
bone('Hips',(0,.015,-.46),(0,.015,-.33),'Root')
bone('Spine',(0,.015,-.33),(0,.008,-.22),'Hips')
bone('Chest',(0,.008,-.22),(0,.003,-.095),'Spine')
bone('UpperChest',(0,.003,-.095),(0,0,-.025),'Chest')
bone('Neck',(0,0,-.025),(0,0,.09),'UpperChest')
bone('Head',(0,0,.09),(0,0,.78),'Neck')
for side,s in [('Left',1),('Right',-1)]:
 def M(x,y,z): return (s*x,y,z)
 bone(side+'Shoulder',M(.035,.006,-.052),M(.151,.002,-.08),'UpperChest')
 bone(side+'UpperArm',M(.151,.002,-.08),M(.253,-.012,-.245),side+'Shoulder')
 bone(side+'LowerArm',M(.253,-.012,-.245),M(.355,-.025,-.365),side+'UpperArm')
 bone(side+'Hand',M(.355,-.025,-.365),M(.410,-.027,-.415),side+'LowerArm')
 bone(side+'UpperLeg',M(.124,.012,-.443),M(.132,.018,-.666),'Hips')
 bone(side+'LowerLeg',M(.132,.018,-.666),M(.145,.006,-.838),side+'UpperLeg')
 bone(side+'Foot',M(.145,.006,-.838),M(.145,-.125,-.910),side+'LowerLeg')
 bone(side+'Toes',M(.145,-.125,-.910),M(.145,-.205,-.915),side+'Foot')
armdata=bpy.data.armatures.new('CommonHumanoidSkeleton'); rig=bpy.data.objects.new('Chibi_CommonRig',armdata); bpy.context.collection.objects.link(rig); rig.show_in_front=True; armdata.display_type='OCTAHEDRAL'
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active=rig; bpy.ops.object.mode_set(mode='EDIT')
for d in B:
 b=armdata.edit_bones.new(d['name']); b.head=d['head']; b.tail=d['tail']; b.use_deform=d['deform']; b.align_roll(Vector((0,-1,0)))
 if d['parent']:
  b.parent=armdata.edit_bones[d['parent']]; b.use_connect=(b.head-b.parent.tail).length<1e-5 and d['name'] not in ('Hips',)
bpy.ops.object.mode_set(mode='OBJECT')
for p in rig.pose.bones: p.rotation_mode='QUATERNION'
# Continuous piecewise joint blending. Treat limbs explicitly to prevent hands/legs from stealing torso weight.
def smoother(t): t=max(0,min(1,t)); return t*t*(3-2*t)
def mix(a,b,t):
 o={k:v*(1-t) for k,v in a.items()}
 for k,v in b.items(): o[k]=o.get(k,0)+v*t
 return o
def chain(v,names,joints,widths):
 for i,j in enumerate(joints):
  w=widths[i]
  if v<j-w: return {names[i]:1.0}
  if v<=j+w: return {names[i]:1-smoother((v-j+w)/(2*w)),names[i+1]:smoother((v-j+w)/(2*w))}
 return {names[-1]:1.0}

# Surface-geodesic region separation; prevents torso/shorts from following nearby arms.
# Weld coordinates for the solver only, retain all original UV/material seam vertices.
quant=np.round(raw*50000).astype(np.int64)
_, unique_i, inverse=np.unique(quant,axis=0,return_index=True,return_inverse=True)
points=raw[unique_i]; graph=[[] for _ in range(len(points))]
for edge in body.data.edges:
 u,v=(int(inverse[j]) for j in edge.vertices)
 if u==v: continue
 d=float(np.linalg.norm(points[u]-points[v])); graph[u].append((v,d)); graph[v].append((u,d))
def geodesic(seeds):
 d=np.full(len(points),np.inf); heap=[]
 for u in np.flatnonzero(seeds): d[u]=0; heap.append((0.,int(u)))
 heapq.heapify(heap)
 while heap:
  dist,u=heapq.heappop(heap)
  if dist>d[u]+1e-10: continue
  for v,c in graph[u]:
   new=dist+c
   if new+1e-10<d[v]: d[v]=new; heapq.heappush(heap,(new,v))
 return d
px,py,pz=points.T
armdist=geodesic((np.abs(px)>.305)&(pz<-.14)&(pz>-.49))
bodydist=geodesic((np.abs(px)<.155)|(pz<-.50)|(pz>.085))
# Compute the weighting field on the welded surface and use the same coefficient at UV seams.
margin=np.clip((bodydist-armdist+.095)/.19,0,1); field=margin*margin*(3-2*margin)
armfield=field[inverse]

def weights(x,y,z,arm_fraction):
 ax=abs(x); side='Left' if x>=0 else 'Right'
 if z>=.085 or (z>=.035 and ax>=.115): return {'Head':1.0}
 trunk=chain(z,['Hips','Spine','Chest','UpperChest','Neck','Head'],[-.33,-.22,-.095,-.025,.066],[.065,.056,.047,.04,.033])
 if z<-.39:
  leg=chain(-z,[side+'UpperLeg',side+'LowerLeg',side+'Foot'],[.666,.838],[.075,.060])
  if z<-.857:
   toe=smoother((-y-.092)/.075)*smoother((-z-.857)/.040)
   if toe>0: leg=mix(leg,{side+'Toes':1.0},toe)
  legfrac=smoother((-z-.405)/.115)
  trunk=mix(trunk,leg,legfrac)
 if -.50<z<.055:
  af=float(arm_fraction)*smoother((.055-z)/.065)
  if af>0:
   t=((ax-.151)*.204 + (-z-.08)*.285)/(.204**2+.285**2)
   limb=chain(t,[side+'Shoulder',side+'UpperArm',side+'LowerArm',side+'Hand'],[.025,.54,1.0],[.25,.21,.18])
   trunk=mix(trunk,limb,af)
 return trunk
vg={d['name']:body.vertex_groups.new(name=d['name']) for d in B if d['deform']}
counts={k:0 for k in vg}; influences=np.zeros(len(raw),dtype=np.uint8); sums=np.zeros(len(raw),dtype=np.float32)
for i,(x,y,z) in enumerate(raw):
 w=weights(float(x),float(y),float(z),armfield[i]); w=sorted(((k,v) for k,v in w.items() if k in vg and v>1e-5),key=lambda kv:-kv[1])[:4]; total=sum(v for _,v in w)
 if total<=0: w=[('Hips',1)]; total=1
 for k,v in w: vg[k].add([i],v/total,'REPLACE'); counts[k]+=1
 influences[i]=len(w); sums[i]=sum(v/total for k,v in w)
body.parent=rig; mod=body.modifiers.new('CommonHumanoidSkin','ARMATURE'); mod.object=rig; mod.use_deform_preserve_volume=False
# Named, non-deforming attachment empties; bone-local transforms are fixed in rest pose.
attachments={
 'ATT_Head':('Head',(0,0,.71)), 'ATT_Hair':('Head',(0,0,.72)), 'ATT_Hat':('Head',(0,0,.90)),
 'ATT_Face':('Head',(0,-.42,.34)), 'ATT_Back':('Chest',(0,.16,-.16)), 'ATT_Chest':('Chest',(0,-.18,-.17)),
 'ATT_Waist':('Hips',(0,.14,-.35)), 'ATT_LeftHand':('LeftHand',(.402,-.045,-.388)), 'ATT_RightHand':('RightHand',(-.402,-.045,-.388)),
 'ATT_LeftFoot':('LeftFoot',(.145,-.055,-.89)), 'ATT_RightFoot':('RightFoot',(-.145,-.055,-.89))}
for n,(parent,pos) in attachments.items():
 e=bpy.data.objects.new(n,None); bpy.context.collection.objects.link(e); e.empty_display_type='PLAIN_AXES'; e.empty_display_size=.055; e.parent=rig; e.parent_type='BONE'; e.parent_bone=parent; e.matrix_world=Matrix.Translation(Vector(P(*pos)))
# Face artwork is baked into the unified atlas: compact deformation keys, NOT separate eyelids/mouth cavity.
body.shape_key_add(name='Basis',from_mix=False)
x,y,z=raw.T
# smooth compact elliptical mask; limit movement to front surface to leave the skull untouched.
def sm(v): v=np.clip(v,0,1); return v*v*(3-2*v)
front=sm((-y-.255)/.105)
def mask(cx,cz,rx,rz): return sm(1-np.sqrt(((x-cx)/rx)**2+((z-cz)/rz)**2))*front
# near-uniform center, smoothly faded edge; allows eyelike painted features to contract.
def region(cx,cz,rx,rz): return sm((1.0-np.sqrt(((x-cx)/rx)**2+((z-cz)/rz)**2))/.48)*front
morphs={}
def put(name,dx=None,dy=None,dz=None):
 delta=np.zeros_like(co)
 for i,v in enumerate([dx,dy,dz]):
  if v is not None: delta[:,i]=v
 key=body.shape_key_add(name=name,from_mix=False); key.data.foreach_set('co',(co+delta).ravel()); key.slider_min=0; key.slider_max=1
 morphs[name]=int(np.sum(np.linalg.norm(delta,axis=1)>1e-6)); return delta
for side,s in [('Left',1),('Right',-1)]:
 cx=s*.198; cz=.354; ew=region(cx,cz,.115,.15)
 put('eyeBlink'+side,dz=-(z-cz)*.80*ew)
 put('eyeWide'+side,dz=(z-cz)*.29*ew,dy=-.004*ew)
 put('eyeSquint'+side,dz=-(z-cz)*.48*ew+.010*ew)
mc=.230; mouth=region(0,mc,.135,.091); corners=sm(np.abs(x)/.054)*mouth
put('mouthSmileLeft',dz=.027*corners*sm((x+.006)/.035)-.004*mouth*sm((x+.012)/.042))
put('mouthSmileRight',dz=.027*corners*sm((-x+.006)/.035)-.004*mouth*sm((-x+.012)/.042))
put('mouthFrownLeft',dz=-.024*corners*sm((x+.006)/.035)+.004*mouth*sm((x+.012)/.042))
put('mouthFrownRight',dz=-.024*corners*sm((-x+.006)/.035)+.004*mouth*sm((-x+.012)/.042))
# Approximate texture-based jaw opening: no true cavity/teeth/tongue can be exposed.
put('jawOpen',dz=(z-mc)*.40*mouth-.009*mouth,dy=.001*mouth)
put('mouthPucker',dx=-x*.48*mouth,dy=-.020*mouth)
cheeks=region(.235,.218,.145,.115)+region(-.235,.218,.145,.115)
put('cheekPuff',dx=np.sign(x)*.012*cheeks,dy=-.026*cheeks)
# Retarget standard: pose keyframes in local relative rest basis, all clips in-place except Jump.
def qrot(pb,axis,deg):
 local=pb.bone.matrix_local.to_3x3().inverted()@Vector(axis); return Quaternion(local.normalized(),math.radians(deg))
X=(1,0,0);Y=(0,1,0);Z=(0,0,1)
# entry values: [(axis, degrees)] or (axis, degrees). Root vertical is local Y (bone points up).
def pose(rotations,root_up=0):
 for p in rig.pose.bones: p.rotation_quaternion=(1,0,0,0); p.location=(0,0,0); p.scale=(1,1,1)
 for name,seq in rotations.items():
  if isinstance(seq,tuple) and len(seq)==2: seq=[seq]
  pb=rig.pose.bones[name]; q=Quaternion((1,0,0,0))
  for axis,ang in seq: q=q@qrot(pb,axis,ang)
  pb.rotation_quaternion=q
 rig.pose.bones['Root'].location.y=root_up
 rig.update_tag(); bpy.context.view_layer.update()

def limbs(L=0,R=0,Lk=0,Rk=0,La=0,Ra=0): return {'LeftUpperLeg':(X,L),'RightUpperLeg':(X,R),'LeftLowerLeg':(X,Lk),'RightLowerLeg':(X,Rk),'LeftUpperArm':(X,La),'RightUpperArm':(X,Ra)}
def merge(*d): out={}; [out.update(a) for a in d]; return out
clips={
 'Idle':[(1,{},0),(16,{'Chest':(X,1.5),'Head':(Y,2)},.005),(31,{},0)],
 'Walk':[(1,limbs(-25,25,12,16,19,-19),0),(9,limbs(-3,7,27,4,0,0),.014),(17,limbs(25,-25,16,12,-19,19),0),(25,limbs(7,-3,4,27,0,0),.014),(33,limbs(-25,25,12,16,19,-19),0)],
 'Run':[(1,limbs(-42,40,27,28,27,-27),.04),(7,limbs(-5,10,60,13,0,0),.08),(13,limbs(40,-42,28,27,-27,27),.04),(19,limbs(10,-5,13,60,0,0),.08),(25,limbs(-42,40,27,28,27,-27),.04)],
 'Jump':[(1,{},0),(9,merge(limbs(-35,-35,65,65,-15,-15),{'LeftFoot':(X,-27),'RightFoot':(X,-27)}),-.055),(17,merge(limbs(-12,-12,20,20),{'LeftShoulder':(Y,-6),'RightShoulder':(Y,6),'LeftUpperArm':(Y,-73),'RightUpperArm':(Y,73)}),.24),(24,merge(limbs(-35,-35,65,65),{'LeftFoot':(X,-27),'RightFoot':(X,-27)}),-.055),(34,{},0)],
 'Sit':[(1,{},0),(18,merge(limbs(-75,-75,85,85,-12,-12),{'Chest':(X,4),'LeftFoot':(X,-8),'RightFoot':(X,-8)}),-.18),(35,merge(limbs(-75,-75,85,85,-12,-12),{'Chest':(X,4)}),-.18)],
 'Crouch':[(1,{},0),(16,merge(limbs(-37,-37,65,65,-18,-18),{'Chest':(X,12),'LeftFoot':(X,-28),'RightFoot':(X,-28)}),-.105),(32,{},0)],
 'Wave':[(1,{},0),(12,{'LeftShoulder':(Y,-6),'LeftUpperArm':(Y,-54),'LeftLowerArm':(Y,-42),'Head':(Y,-5)},0),(20,{'LeftShoulder':(Y,-6),'LeftUpperArm':(Y,-54),'LeftLowerArm':(Y,-42),'LeftHand':(Y,22)},0),(28,{'LeftShoulder':(Y,-6),'LeftUpperArm':(Y,-54),'LeftLowerArm':(Y,-42),'LeftHand':(Y,-22)},0),(36,{'LeftShoulder':(Y,-6),'LeftUpperArm':(Y,-54),'LeftLowerArm':(Y,-42),'LeftHand':(Y,22)},0),(48,{},0)],
 'Dance':[(1,{},0),(11,merge(limbs(-14,12,28,8),{'LeftUpperArm':(Y,-85),'RightUpperArm':(Y,42),'Chest':(Z,10),'Head':(Y,9)}),.025),(22,merge(limbs(12,-14,8,28),{'LeftUpperArm':(Y,-42),'RightUpperArm':(Y,85),'Chest':(Z,-10),'Head':(Y,-9)}),.025),(33,{'LeftShoulder':(Y,-5),'RightShoulder':(Y,5),'LeftUpperArm':(Y,-75),'RightUpperArm':(Y,75),'Head':(Z,8)},.04),(44,{},0)],
 'ArmsUp':[(1,{},0),(18,{'LeftShoulder':(Y,-7),'RightShoulder':(Y,7),'LeftUpperArm':(Y,-76),'RightUpperArm':(Y,76)},0),(36,{},0)],
 'ArmsWide':[(1,{},0),(18,{'LeftUpperArm':(Y,-58),'RightUpperArm':(Y,58)},0),(36,{},0)],
 'TorsoTwist':[(1,{},0),(16,{'Spine':(Z,12),'Chest':(Z,17),'Head':(Z,8)},0),(32,{'Spine':(Z,-12),'Chest':(Z,-17),'Head':(Z,-8)},0),(48,{},0)],
 'HeadTilt':[(1,{},0),(16,{'Neck':(Y,8),'Head':(Y,13)},0),(32,{'Neck':(Y,-8),'Head':(Y,-13)},0),(48,{},0)],
 'SingleLegLift':[(1,{},0),(18,merge(limbs(-45,0,72,0),{'LeftUpperArm':(Y,-32),'RightUpperArm':(Y,32)}),0),(36,{},0)],
 'WristRoll':[(1,{},0),(16,{'LeftHand':(Y,38),'RightHand':(Y,-38)},0),(32,{'LeftHand':(Y,-38),'RightHand':(Y,38)},0),(48,{},0)],
 'TrackingPoseSample':[(1,{},0),(18,{'LeftUpperArm':(Y,-70),'LeftLowerArm':(Y,-38),'RightUpperArm':(Y,36),'RightLowerArm':(X,-40),'Head':(Y,12),'LeftUpperLeg':(X,-24),'LeftLowerLeg':(X,35)},0),(36,{},0)]}
# Keyframe actions on actual rig, independent with fake user for export. No control/deform duplicates.
rig.animation_data_create(); scene=bpy.context.scene; scene.render.fps=30
for name,frames in clips.items():
 rig.animation_data.action=None; action=bpy.data.actions.new(name); action.use_fake_user=True; rig.animation_data.action=action
 for frame,rots,up in frames:
  scene.frame_set(frame); pose(rots,up)
  for p in rig.pose.bones:
   p.keyframe_insert(data_path='rotation_quaternion',frame=frame,group=p.name)
   if p.name=='Root': p.keyframe_insert(data_path='location',frame=frame,group=p.name)
rig.animation_data.action=None; scene.frame_set(1); pose({})
# Validate weight integrity and actual evaluated mesh deformation at every key pose; geometry not simulated user capture.
E=np.array([tuple(e.vertices) for e in body.data.edges],dtype=np.int32)
base_len=np.linalg.norm(co[E[:,0]]-co[E[:,1]],axis=1); usable=base_len>1e-5

def eval_vertices():
 bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); ob=body.evaluated_get(dg); me=ob.to_mesh(); a=np.empty(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',a); ob.to_mesh_clear(); return a.reshape(-1,3)
rig.data.pose_position='REST'; bpy.context.view_layer.update(); rest=eval_vertices(); rig.data.pose_position='POSE'; bpy.context.view_layer.update(); rest_tol=float(np.max(np.linalg.norm(rest-co,axis=1)))
report={'source':{'name':SRC.name,'sha256':hashlib.sha256(SRC.read_bytes()).hexdigest(),'vertices':len(raw),'triangles':len(body.data.polygons),'source_has_skin':False,'floor_offset_blender_z':floor},'skin':{'bone_count':len(B),'deform_bones':len(vg),'max_influences':int(influences.max()),'min_influences':int(influences.min()),'max_weight_sum_error':float(np.max(np.abs(sums-1))),'unweighted_vertices':int(np.sum(influences==0)),'bind_rest_max_displacement':rest_tol,'group_counts':counts},'clips':{},'morphs':{},'limitations':['No real live MediaPipe pipeline or external motion asset supplied; synthetic pose sample only.','No separate eyelids, brows, jaw cavity or teeth in source; face keys approximate the painted features.','Collision/self-intersection scan not certified; edge distortion sampled numerically and selected poses inspected visually.','Original high-poly mesh preserved; low-LOD and 150-avatar performance testing are separate.']}
for name,frames in clips.items():
 stats=[]
 for frame,r,u in frames:
  pose(r,u); v=eval_vertices(); ratio=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1)[usable]/base_len[usable]; stats.append({'frame':frame,'finite':bool(np.isfinite(v).all()),'edge_stretch_p99':round(float(np.percentile(ratio,99)),4),'edge_stretch_p01':round(float(np.percentile(ratio,1)),4),'edges_over_1_75_pct':round(float(100*np.mean(ratio>1.75)),4),'edges_under_0_4_pct':round(float(100*np.mean(ratio<.4)),4)})
 report['clips'][name]={'samples':stats,'finite_all':all(k['finite'] for k in stats),'max_p99_stretch':max(k['edge_stretch_p99'] for k in stats),'min_p01_stretch':min(k['edge_stretch_p01'] for k in stats),'review': 'requires visual review if joint strain high'}
pose({})
for name,n in morphs.items():
 key=body.data.shape_keys.key_blocks[name]; key.value=1; v=eval_vertices(); report['morphs'][name]={'affected_vertices':n,'finite':bool(np.isfinite(v).all()),'max_deformation':round(float(np.max(np.linalg.norm(v-co,axis=1))),6)}; key.value=0
# Save original mesh and texture packed, with default rest and no scene helper cameras.
pose({}); bpy.ops.file.pack_all(); bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); bpy.context.view_layer.objects.active=rig
bpy.context.preferences.filepaths.save_version=0; bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(BASENAME+'.blend')),compress=True)
bpy.ops.object.select_all(action='DESELECT'); rig.select_set(True); body.select_set(True)
for e in bpy.data.objects:
 if e.name.startswith('ATT_'): e.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT/(BASENAME+'.glb')),export_format='GLB',use_selection=True,export_skins=True,export_morph=True,export_morph_normal=False,export_try_sparse_sk=True,export_try_omit_sparse_sk=True,export_all_influences=False,export_animations=True,export_animation_mode='ACTIONS',export_def_bones=False)
# Validate exported GLB metadata. Preserve original source and recorded exact axis mapping.
import struct
with open(OUT/(BASENAME+'.glb'),'rb') as f:
 f.read(12); length,kind=struct.unpack('<II',f.read(8)); gltf=json.loads(f.read(length))
report['export']={'file':BASENAME+'.glb','skins':len(gltf.get('skins',[])),'joints':len(gltf.get('skins',[{}])[0].get('joints',[])),'animations':[a.get('name','') for a in gltf.get('animations',[])], 'mesh_primitives':len(gltf['meshes'][0]['primitives']),'morph_targets':len(gltf['meshes'][0]['primitives'][0].get('targets',[])),'attachment_nodes':[n['name'] for n in gltf['nodes'] if n.get('name','').startswith('ATT_')],'file_bytes':(OUT/(BASENAME+'.glb')).stat().st_size}
(OUT/'skeleton.json').write_text(json.dumps({'coordinate_system':{'blender':'X left, -Y forward, Z up, root floor','gltf':'X left, +Z forward, Y up, root floor','meters_per_unit':1,'source_floor_offset':floor},'rest_pose':'Original A-pose (no reposing or rescaling)','bones':B,'attachments':{n:{'bone':b,'rest_world_blender':list(P(*p))} for n,(b,p) in attachments.items()}},indent=2),encoding='utf-8')
(OUT/'validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8'); print('RESULT',json.dumps({'export':report['export'],'skin':report['skin'],'clip_metrics':{k:v['max_p99_stretch'] for k,v in report['clips'].items()}},ensure_ascii=False))
# Preview frames rendered in a temporary scene after saving; never persist cameras/lights in the deliverable.
preview=OUT/'preview'; preview.mkdir(exist_ok=True)
scene.render.engine='CYCLES'; scene.cycles.samples=10; scene.render.resolution_x=620; scene.render.resolution_y=620; scene.render.resolution_percentage=100; scene.render.image_settings.file_format='PNG'; scene.view_settings.view_transform='Standard'; scene.world=bpy.data.worlds.new('PreviewWorld'); scene.world.color=(.27,.27,.27)
center=Vector((0,0,.95)); bpy.ops.object.camera_add(location=(0,-5,.95)); cam=bpy.context.object; cam.data.type='ORTHO'; cam.data.ortho_scale=2.28; cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler(); scene.camera=cam
for loc,power,size in [((0,-4,4),370,5),((3,1,2),250,4),((-3,1,2),250,4)]:
 bpy.ops.object.light_add(type='AREA',location=loc); l=bpy.context.object; l.data.energy=power; l.data.shape='DISK'; l.data.size=size; l.rotation_euler=(center-l.location).to_track_quat('-Z','Y').to_euler()
for name in ['ArmsWide','ArmsUp','Wave','SingleLegLift','Crouch','Sit']:
 f,r,u=clips[name][1]; pose(r,u)
 if name in ('Crouch','Sit','SingleLegLift'): cam.location=(3,-4,.95); cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
 else: cam.location=(0,-5,.95); cam.rotation_euler=(center-cam.location).to_track_quat('-Z','Y').to_euler()
 scene.render.filepath=str(preview/(name+'.png')); bpy.ops.render.render(write_still=True)
pose({}); cam.location=(0,-5,1.32); cam.data.ortho_scale=1.05; cam.rotation_euler=(Vector((0,0,1.32))-cam.location).to_track_quat('-Z','Y').to_euler()
for name,ks in [('FaceNeutral',[]),('FaceBlink',['eyeBlinkLeft','eyeBlinkRight']),('FaceSurprise',['eyeWideLeft','eyeWideRight','jawOpen']),('FaceFrown',['mouthFrownLeft','mouthFrownRight'])]:
 for key in body.data.shape_keys.key_blocks: key.value=0
 for k in ks: body.data.shape_keys.key_blocks[k].value=1
 scene.render.filepath=str(preview/(name+'.png')); bpy.ops.render.render(write_still=True)
