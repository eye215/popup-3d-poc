import bpy,sys,numpy as np
from mathutils import Vector
K=sys.argv[1];bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='gh/%s.glb'%K);s=bpy.context.scene
M=[o for o in bpy.data.objects if o.type=='MESH']
for o in M:
    if o.data.color_attributes:
        for m in o.data.materials:
            b=m.node_tree.nodes['Principled BSDF']
            if not b.inputs['Base Color'].links:n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name=o.data.color_attributes[0].name;m.node_tree.links.new(n.outputs[0],b.inputs['Base Color'])
P=np.array([o.matrix_world@Vector(c) for o in M for c in o.bound_box]);c=Vector(((P.min(0)+P.max(0))/2).tolist());R=float((P.max(0)-P.min(0)).max())*1.1
s.render.engine='CYCLES';s.cycles.samples=16;s.view_settings.view_transform='Standard';s.render.resolution_x=s.render.resolution_y=560;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.94,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=1.4;l.data.angle=.5;l.rotation_euler=(.75,-.4,0);s.collection.objects.link(l)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=R;d=Vector((.25,-1,.4 if 'slip' in K else .1)).normalized();cam.location=c+d*8;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s.render.filepath='/tmp/claude-0/s/196256376580/scratchpad/model/shot/gh_%s.png'%K;bpy.ops.render.render(write_still=True);print('SEEN',K,len(M),sum(len(o.data.polygons) for o in M))
