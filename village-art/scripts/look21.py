import bpy,sys,numpy as np
from mathutils import Vector
K=sys.argv[1];Z=np.load('model/%s.npz'%K);V,F,C=Z['V'],Z['F'],np.load('model/%sC.npy'%K);W='/tmp/claude-0/s/196256376580/scratchpad/model/shot/'
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
me=bpy.data.meshes.new(K);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel().astype('i4'));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype='i4'));me.update();me.validate();me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C),'f4')].astype('f4').ravel());o=bpy.data.objects.new(K,me);s.collection.objects.link(o)
m=bpy.data.materials.new(K);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Col';m.node_tree.links.new(n.outputs[0],b.inputs['Base Color'])
b.inputs['Roughness'].default_value=dict(slip=.85,moon=.24,mask=.42)[K];b.inputs['Coat Weight'].default_value=.5 if K=='moon' else 0;b.inputs['Sheen Weight'].default_value=.25 if K=='slip' else .1;me.materials.append(m)
s.render.engine='CYCLES';s.cycles.samples=40;s.cycles.use_denoising=True;s.view_settings.view_transform='Standard';s.render.resolution_x=s.render.resolution_y=640
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.95,1);w.node_tree.nodes['Background'].inputs[1].default_value=.72;s.render.film_transparent=True
def sun(e,r,a):l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=e;l.data.angle=a;l.rotation_euler=r;s.collection.objects.link(l)
sun(1.5,(.75,-.45,0),.5)
c=(V.min(0)+V.max(0))/2;z=1.
if K=='moon':c=np.array([.03,0,-.55]);z=.50
c=Vector(c.tolist());R=float((V.max(0)-V.min(0)).max())*1.12*z;cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=R
for n,d in dict(F=(0,-1,.45 if K=='slip' else .05),Q=(.75,-.8,.5)).items():
    cam.data.ortho_scale=R;d=Vector(d).normalized();cam.location=c+d*5;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();s.render.filepath=W+'c_%s_%s.png'%(K,n);bpy.ops.render.render(write_still=True)
