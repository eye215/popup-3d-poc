"""Run with blender -b -t 4 --python avatar-ab/optimize-mobile.py from repo root.
Keep originals intact: decimate in new scenes, preserve UV/material/skin and animations.
Before rebuilding strawberry, run python avatar-ab/repair-strawberry.py (numpy/scipy/trimesh).
"""
import bpy, bmesh, pathlib, json, math, struct, sys
from mathutils.kdtree import KDTree
ROOT=pathlib.Path.cwd()
profile='balanced' if '--balanced' in sys.argv else 'mobile'
out=ROOT/'avatar-ab'/profile
out.mkdir(exist_ok=True)
files={
 'body':('chibi-avatar-rig/Chibi_CommonRig_v1.glb',9000),
 'bob':('BrownBobHairModel.glb',6000),
 'strawberry':('Meshy_AI_StrawberryWavyHairModel_20261229_generate.glb',7000),
 'twintails':('PinkTwinTailsHairMode.glb',7000),
 'hoodie':('Meshy_AI_CreamHoodieModel_20261229_image-to-3d-texture.glb',5500),
 'dress':('PurpleOverallDressMod.glb',6000)
}
if profile=='balanced':
 budgets={'body':19000,'bob':12500,'strawberry':24000,'twintails':24000,'hoodie':23000,'dress':16000}
 files={k:(name,budgets[k]) for k,(name,_) in files.items()}
def count(obj):
 obj.data.calc_loop_triangles()
 return len(obj.data.loop_triangles)
# Work on the uploaded mesh before any decimation. Original files are never overwritten.
def trim_source_hair(ob,key):
 if key not in ('twintails','strawberry'):return 0
 bm=bmesh.new();bm.from_mesh(ob.data)
 remove=[]
 for face in bm.faces:
  c=face.calc_center_median()
  # Blender Z-up to glTF Y-up, positive glTF Z is the face direction.
  x,y,z=abs(c.x),c.z,-c.y
  cut=(z>.155 and y<.025 and x>.35 and (x>.53 or z>.245)) if key=='twintails' else (x<.46 and -.48<y<.56-.72*x and z>.14)
  if cut:remove.append(face)
 n=len(remove);bmesh.ops.delete(bm,geom=remove,context='FACES')
 loose=[v for v in bm.verts if not v.link_faces]
 if loose:bmesh.ops.delete(bm,geom=loose,context='VERTS')
 bm.to_mesh(ob.data);bm.free();ob.data.update()
 print('SOURCE HAIR TRIM',key,n,flush=True)
 return n
stats=json.loads((out/'stats.json').read_text()) if (out/'stats.json').exists() else {}
if '--hairs-only' in sys.argv:files={k:v for k,v in files.items() if k in ('twintails','strawberry')}
if '--strawberry-only' in sys.argv:files={k:v for k,v in files.items() if k=='strawberry'}
for key,(name,budget) in files.items():
 bpy.ops.wm.read_factory_settings(use_empty=True)
 bpy.ops.import_scene.gltf(filepath=str(ROOT/('avatar-ab/source-edits/strawberry-clean.glb' if key=='strawberry' else name)))
 meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
 before=sum(count(o) for o in meshes)
 if key=='strawberry':
  original=(ROOT/name).read_bytes();meta=json.loads(original[20:20+struct.unpack_from('<I',original,12)[0]])
  before=sum(meta['accessors'][p.get('indices',p['attributes']['POSITION'])]['count']//3 for mesh in meta['meshes'] for p in mesh['primitives'])
 if key=='twintails':
  for ob in meshes:trim_source_hair(ob,key)
 if key=='strawberry':
  for ob in meshes:
   for poly in ob.data.polygons:poly.use_smooth=True
 trimmed=sum(count(o) for o in meshes)
 for ob in meshes:
  bpy.context.view_layer.objects.active=ob
  ob.select_set(True)
  # Decimate the rest mesh before its armature, preserving UV and skin weights.
  if count(ob)>1:
   # Decimate cannot run with morphs. Preserve each original morph displacement
   # by nearest original rest vertex after the collapse.
   morphs=[];tree=None
   if ob.data.shape_keys:
    keys=ob.data.shape_keys.key_blocks;basis=keys[0]
    tree=KDTree(len(basis.data))
    for i,v in enumerate(basis.data):tree.insert(v.co,i)
    tree.balance()
    morphs=[(k.name,k.slider_min,k.slider_max,k.value,[v.co-basis.data[i].co for i,v in enumerate(k.data)]) for k in list(keys)[1:]]
    ob.shape_key_clear()
   mod=ob.modifiers.new('Mobile collapse','DECIMATE')
   mod.decimate_type='COLLAPSE';mod.ratio=min(1,budget/trimmed);mod.use_collapse_triangulate=True
   bpy.ops.object.modifier_move_to_index(modifier=mod.name,index=0)
   bpy.ops.object.modifier_apply(modifier=mod.name)
   if morphs:
    base=ob.shape_key_add(name='Basis')
    nearest=[tree.find(v.co)[1] for v in ob.data.vertices]
    for name,lo,hi,value,delta in morphs:
     k=ob.shape_key_add(name=name);k.slider_min=lo;k.slider_max=hi;k.value=value
     for i,v in enumerate(k.data):v.co=base.data[i].co+delta[nearest[i]]
  ob.select_set(False)
 # Remove unused metallic/roughness and normal maps from mobile shading.
 # The renderer already uses nonmetallic rough clay; drop normal input to reduce GPU memory.
 for mat in bpy.data.materials:
  if not mat.use_nodes: continue
  for node in mat.node_tree.nodes:
   if node.type=='BSDF_PRINCIPLED':
    for port in ('Metallic','Roughness','Normal'):
     for link in list(node.inputs[port].links):mat.node_tree.links.remove(link)
    node.inputs['Metallic'].default_value=0
    node.inputs['Roughness'].default_value=.9
 for im in bpy.data.images:
  limit=1024 if profile=='mobile' else 1536
  if im.size[0]>limit or im.size[1]>limit:
   w,h=im.size;ratio=limit/max(w,h)
   im.scale(max(1,round(w*ratio)),max(1,round(h*ratio)))
   # Save modified pixels rather than original packed 4k image.
   im.file_format='JPEG';im.filepath_raw=str(out/(key+'-'+str(im.name).replace('/','_')+'.jpg'));im.save();im.pack()
 after=sum(count(o) for o in meshes)
 opts=dict(filepath=str(out/(key+'.glb')),export_format='GLB',export_image_format='JPEG',export_animations=True,export_skins=True)
 bpy.ops.export_scene.gltf(**opts)
 data=(out/(key+'.glb')).read_bytes()
 meta=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
 exported=sum(meta['accessors'][p.get('indices',p['attributes']['POSITION'])]['count']//3 for mesh in meta['meshes'] for p in mesh['primitives'])
 stats[key]={'sourceTriangles':before,'mobileTriangles':exported,'bytes':len(data)}
 if key in ('twintails','strawberry'):stats[key]['editedSourceTriangles']=trimmed
 print('MOBILE',key,stats[key],flush=True)
 for tmp in out.glob('*.jpg'):tmp.unlink()
(out/'stats.json').write_text(json.dumps(stats,indent=2)+'\n')
