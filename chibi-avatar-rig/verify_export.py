import bpy,numpy as np,json,sys,os,hashlib,struct
from pathlib import Path
args=sys.argv[sys.argv.index('--')+1:]; src=Path(args[0]).resolve(); out=Path(args[1]).resolve()
# Reopen the saved result to check actual file, not the in-memory build state.
bpy.ops.wm.open_mainfile(filepath=str(out/'Chibi_CommonRig_v1.blend')); body=bpy.data.objects['Chibi_CommonBody']; rig=bpy.data.objects['Chibi_CommonRig']; scene=bpy.context.scene
report=json.loads((out/'validation.json').read_text(encoding='utf-8')); sdef=json.loads((out/'skeleton.json').read_text(encoding='utf-8'))
def arr(me):
 a=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',a);return a.reshape(-1,3)
def evalvert(ob):
 bpy.context.view_layer.update(); e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m=e.to_mesh();a=arr(m);e.to_mesh_clear();return a
base=arr(body.data); rest=evalvert(body); report['skin']['bind_rest_max_displacement']=float(np.max(np.linalg.norm(rest-base,axis=1)))
report['saved_blend']={'opened':True,'body_vertices':len(base),'morphs':list(body.data.shape_keys.key_blocks.keys()),'all_texture_images_packed':all(im.packed_file or im.source=='GENERATED' or im.name=='Render Result' for im in bpy.data.images),'attachment_max_error':max(float(np.linalg.norm(np.array(bpy.data.objects[n].matrix_world.translation)-np.array(v['rest_world_blender']))) for n,v in sdef['attachments'].items())}
E=np.array([tuple(e.vertices) for e in body.data.edges],np.int32); l=np.linalg.norm(base[E[:,0]]-base[E[:,1]],axis=1); usable=l>1e-5
for name,item in report['clips'].items():
 action=bpy.data.actions.get(name); rig.animation_data.action=action; frames=[x['frame'] for x in item['samples']]; result=[]
 for f in frames:
  scene.frame_set(f);v=evalvert(body); ratio=np.linalg.norm(v[E[:,0]]-v[E[:,1]],axis=1)[usable]/l[usable]
  result.append({'frame':f,'finite':bool(np.isfinite(v).all()),'edge_stretch_p99':round(float(np.percentile(ratio,99)),4),'edge_stretch_p01':round(float(np.percentile(ratio,1)),4),'edges_over_1_75_pct':round(float(100*np.mean(ratio>1.75)),4),'edges_under_0_4_pct':round(float(100*np.mean(ratio<.4)),4),'max_motion':round(float(np.max(np.linalg.norm(v-base,axis=1))),5)})
 report['clips'][name]={'action_exists':action is not None,'samples':result,'finite_all':all(k['finite'] for k in result),'max_p99_stretch':max(k['edge_stretch_p99'] for k in result),'min_p01_stretch':min(k['edge_stretch_p01'] for k in result),'max_motion':max(k['max_motion'] for k in result)}
rig.animation_data.action=None
for p in rig.pose.bones:p.rotation_quaternion=(1,0,0,0);p.location=(0,0,0)
scene.frame_set(1);bpy.context.view_layer.update()
# Synthetic clothing sample, not a production garment. Test transfer code with six vertices near chest.
bpy.ops.object.select_all(action='DESELECT'); me=bpy.data.meshes.new('SyntheticClothTest'); pz=.75; me.from_pydata([(-.12,-.22,pz),(.12,-.22,pz),(-.12,-.22,pz+.11),(.12,-.22,pz+.11)],[],[(0,1,3,2)]); o=bpy.data.objects.new('SyntheticClothTest',me);scene.collection.objects.link(o);o.select_set(True);bpy.context.view_layer.objects.active=o
try:
 exec(compile((out/'transfer_weights.py').read_text(encoding='utf-8-sig'),str(out/'transfer_weights.py'),'exec'),{'__name__':'__main__'})
 report['weight_transfer_test']={'passed':all(abs(sum(g.weight for g in v.groups)-1)<1e-5 and len(v.groups)<=4 for v in o.data.vertices),'vertices':len(o.data.vertices),'armature':any(m.type=='ARMATURE' and m.object==rig for m in o.modifiers),'test':'synthetic quad only; garment fitting not tested'}
except Exception as e: report['weight_transfer_test']={'passed':False,'error':str(e)}
# Inspect GLB byte-level and re-import actual file into clean Blender.
with open(out/'Chibi_CommonRig_v1.glb','rb') as f:
 f.read(12); n,_=struct.unpack('<II',f.read(8)); d=json.loads(f.read(n)); n,_=struct.unpack('<II',f.read(8)); binary=f.read(n)
def decode(i):
 a=d['accessors'][i]; v=d['bufferViews'][a['bufferView']]; dt={5121:np.uint8,5123:np.uint16,5126:np.float32}[a['componentType']]; c={'VEC4':4,'VEC3':3,'SCALAR':1}[a['type']]; n=a['count']; start=v.get('byteOffset',0)+a.get('byteOffset',0); stride=v.get('byteStride',np.dtype(dt).itemsize*c); return np.ndarray((n,c),dtype=dt,buffer=binary,offset=start,strides=(stride,np.dtype(dt).itemsize))
prim=d['meshes'][0]['primitives'][0]; W=decode(prim['attributes']['WEIGHTS_0']).astype(float); C=d['accessors'][prim['attributes']['WEIGHTS_0']]['componentType']; W/=255 if C==5121 else 65535 if C==5123 else 1
report['export']['skin_weights_sum_max_error']=float(np.max(np.abs(W.sum(axis=1)-1))); report['export']['all_influences_at_most_four']='WEIGHTS_1' not in prim['attributes'];report['export']['sha256']=hashlib.sha256((out/'Chibi_CommonRig_v1.glb').read_bytes()).hexdigest()
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=str(out/'Chibi_CommonRig_v1.glb'))
a=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE'); b=next(o for o in bpy.context.scene.objects if o.type=='MESH'); report['glb_reimport']={'opened':True,'bones':len(a.data.bones),'morphs':len(b.data.shape_keys.key_blocks)-1,'skin_modifier':any(m.type=='ARMATURE' for m in b.modifiers),'actions':[ac.name for ac in bpy.data.actions],'attachment_nodes':sum(o.name.startswith('ATT_') for o in bpy.context.scene.objects)}
report['visual_review']={'armsWide':'Body/shorts now remain separated; minor axilla folds remain.','armsUp':'V-raise; extreme overhead ranges are limited by oversized head and potential collision.','wave':'Side wave; test needs final clothing and hair.','sit_crouch':'Deep knee flex introduces visible creasing on the original single mesh; requires manual corrective deformation for production polish.','face':'Baked eyes/mouth visibly deform but blink and jaw are approximations, not physical facial articulation.'}
(out/'validation.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print('VERIFIED',json.dumps({'saved_blend':report['saved_blend'],'rest_error':report['skin']['bind_rest_max_displacement'],'transfer':report['weight_transfer_test'],'glb':report['glb_reimport'],'weight_sum':report['export']['skin_weights_sum_max_error'],'clips':{k:[v['max_motion'],v['max_p99_stretch']] for k,v in report['clips'].items()}},ensure_ascii=False),flush=True)
