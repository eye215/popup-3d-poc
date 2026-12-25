import bpy
bpy.ops.wm.open_mainfile(filepath='model/fit_bag.blend')
for o in list(bpy.data.objects):
    if o.type!='MESH':bpy.data.objects.remove(o)
bpy.ops.outliner.orphans_purge(do_recursive=True);bpy.ops.wm.save_as_mainfile(filepath='gh/purple-character.blend',compress=True,copy=True)
def direct(name,kind):
    m=bpy.data.materials[name];t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');s=next(n for n in t.nodes if n.type==kind);t.links.new(s.outputs[0],b.inputs['Base Color'])
direct('BagPearl','TEX_IMAGE');direct('HairTone','VERTEX_COLOR')
# the purple eyes are worked out by the material, so write them into one picture
o=bpy.data.objects['Base'];s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=1;im=bpy.data.images.new('BodyColour',2048,2048);bpy.context.view_layer.objects.active=o
for q in bpy.data.objects:q.select_set(q is o)
o.hide_render=False
for m in o.data.materials:
    t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');out=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');e=t.nodes.new('ShaderNodeEmission');t.links.new(b.inputs['Base Color'].links[0].from_socket,e.inputs[0]);t.links.new(e.outputs[0],out.inputs[0]);n=t.nodes.new('ShaderNodeTexImage');n.image=im;t.nodes.active=n;n.select=True
bpy.ops.object.bake(type='EMIT',margin=8)
for m in o.data.materials:
    t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED');t.links.new(b.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]);t.links.new(t.nodes.active.outputs[0],b.inputs['Base Color'])
im.pack()
for o in bpy.data.objects:
    if o.type=='MESH' and o.data.color_attributes and o.name!='Hair':
        while o.data.color_attributes:o.data.color_attributes.remove(o.data.color_attributes[0])
bpy.ops.export_scene.gltf(filepath='gh/purple-character.glb',export_format='GLB',export_yup=True,export_apply=True);print('DONE')
