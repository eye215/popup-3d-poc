"""Select clothing mesh objects in the Blender UI; run in Text Editor. Keep source/rig in the scene."""
import bpy
SOURCE='Chibi_CommonBody'; RIG='Chibi_CommonRig'
body=bpy.data.objects.get(SOURCE); rig=bpy.data.objects.get(RIG)
if not body or not rig: raise RuntimeError('Common body and rig required')
# Explicitly exclude source and any non-mesh; no new armature is created.
targets=[o for o in bpy.context.selected_objects if o.type=='MESH' and o!=body]
if not targets: raise RuntimeError('Select the clothing meshes to transfer.')
allowed={b.name for b in rig.data.bones if b.use_deform}
for o in targets:
    bpy.context.view_layer.objects.active=o
    for g in list(o.vertex_groups):
        if g.name in allowed: o.vertex_groups.remove(g)
    for g in body.vertex_groups:
        if g.name in allowed: o.vertex_groups.new(name=g.name)
    mod=o.modifiers.new('BodyWeightTransfer','DATA_TRANSFER'); mod.object=body
    mod.use_vert_data=True; mod.data_types_verts={'VGROUP_WEIGHTS'}; mod.vert_mapping='POLYINTERP_NEAREST'; mod.layers_vgroup_select_src='ALL'; mod.layers_vgroup_select_dst='NAME'
    bpy.ops.object.modifier_apply(modifier=mod.name)
    by_index={g.index:g for g in o.vertex_groups if g.name in allowed}
    for v in o.data.vertices:
        candidates=sorted([(a.group,a.weight) for a in v.groups if a.group in by_index and a.weight>1e-5],key=lambda a:-a[1])[:4]
        for a in list(v.groups):
            if a.group in by_index: by_index[a.group].remove([v.index])
        if not candidates: raise RuntimeError(f'{o.name} vertex {v.index}: no skinning weights; check position and repair before export')
        total=sum(w for _,w in candidates)
        for g,w in candidates: by_index[g].add([v.index],w/total,'REPLACE')
    arm=next((m for m in o.modifiers if m.type=='ARMATURE' and m.object==rig),None)
    if arm is None: arm=o.modifiers.new('CommonHumanoidSkin','ARMATURE'); arm.object=rig
    arm.use_deform_preserve_volume=False
    world=o.matrix_world.copy(); o.parent=rig; o.matrix_world=world
    print(f'{o.name}: {len(o.data.vertices)} vertices transferred; inspect fit in each pose')
