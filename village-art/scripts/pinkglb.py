import bpy
bpy.ops.wm.open_mainfile(filepath='gh/pink-character.blend');s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=1
o=bpy.data.objects['Hair'];o.hide_render=False;bpy.context.view_layer.objects.active=o
for q in bpy.data.objects:q.select_set(q is o)
print('HAIR',[(m.name,[n.type for n in m.node_tree.nodes]) for m in o.data.materials])
a=o.data.color_attributes.new('Baked','BYTE_COLOR','CORNER');o.data.color_attributes.active_color=a
for m in o.data.materials:
    t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');out=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');e=t.nodes.new('ShaderNodeEmission');k=b.inputs['Base Color']
    if k.links:t.links.new(k.links[0].from_socket,e.inputs[0])
    else:e.inputs[0].default_value=k.default_value
    t.links.new(e.outputs[0],out.inputs[0])
bpy.ops.object.bake(type='EMIT',target='VERTEX_COLORS')
for m in o.data.materials:
    t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');n=t.nodes.new('ShaderNodeVertexColor');n.layer_name='Baked';t.links.new(n.outputs[0],b.inputs['Base Color']);t.links.new(b.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
for c in [c.name for c in o.data.color_attributes if c.name!='Baked']:o.data.color_attributes.remove(o.data.color_attributes[c])
bpy.ops.export_scene.gltf(filepath='gh/pink-character.glb',export_format='GLB',export_yup=True,export_apply=True,export_image_format='JPEG');print('DONE')
