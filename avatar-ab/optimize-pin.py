"""Turn the separated original strawberry ornament relief into a closed accessory."""
import bpy,bmesh,pathlib,math
root=pathlib.Path.cwd()
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'avatar-ab/source-edits/strawberry-pin-relief.glb'))
ob=next(o for o in bpy.context.scene.objects if o.type=='MESH')
bm=bmesh.new();bm.from_mesh(ob.data)
# Drop isolated tiny scraps from the threshold extraction.
seen=set();parts=[]
for v in bm.verts:
 if v in seen:continue
 todo=[v];seen.add(v);part=[]
 while todo:
  a=todo.pop();part.append(a)
  for e in a.link_edges:
   b=e.other_vert(a)
   if b not in seen:seen.add(b);todo.append(b)
 parts.append(part)
bmesh.ops.delete(bm,geom=[v for p in parts if len(p)<15 for v in p],context='VERTS')
# Close the back of the relief; the cap stays hidden against the wig.
bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0)
bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
bm.to_mesh(ob.data);bm.free();ob.data.update()
for p in ob.data.polygons:p.use_smooth=True
bpy.context.view_layer.objects.active=ob
ob.select_set(True)
mod=ob.modifiers.new('Accessory budget','DECIMATE');mod.ratio=min(1,1800/len(ob.data.polygons));mod.use_collapse_triangulate=True
bpy.ops.object.modifier_apply(modifier=mod.name)
def mat(name,rgb):
 m=bpy.data.materials.new(name);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*rgb,1);p.inputs['Roughness'].default_value=.88;return m
ob.data.materials.clear()
for m in [mat('Strawberry',(.73,.10,.22)),mat('Leaves',(.16,.34,.10)),mat('Flower',(.98,.83,.68))]:ob.data.materials.append(m)
# The relief was untextured; these are separate accessory materials.
for p in ob.data.polygons:
 c=p.center
 p.material_index=1 if c.z>.599 else 2 if c.x<.327 else 0
bpy.ops.export_scene.gltf(filepath=str(root/'avatar-ab/strawberry-pin.glb'),export_format='GLB')
print('PIN',len(ob.data.polygons))
