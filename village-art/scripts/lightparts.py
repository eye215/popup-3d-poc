import bpy,sys,numpy as np
K,T=sys.argv[1],int(sys.argv[2]);out=sys.argv[3];Z=np.load('model/%s.npz'%K);V,F,C=Z['V'],Z['F'],np.load('model/%sC.npy'%K)
bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;me=bpy.data.meshes.new(K);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel().astype('i4'));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,3,dtype='i4'));me.update();me.validate()
o=bpy.data.objects.new(K,me);s.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
# keep more triangles where the colour changes, so painted lines stay sharp
e=np.abs(C[F].max(1)-C[F].min(1)).max(1);w=np.zeros(len(V));np.maximum.at(w,F.ravel(),np.repeat(e,3));g=o.vertex_groups.new(name='k');near=np.where(w>.02)[0]
for i in range(3):
    m=np.zeros(len(V),bool);m[near]=True;near=np.unique(F[m[F].any(1)])
rest=np.setdiff1d(np.arange(len(V)),near);g.add(rest.tolist(),1.,'REPLACE');g.add(near.tolist(),.12,'REPLACE')
d=o.modifiers.new('d','DECIMATE');d.ratio=T/len(F);d.vertex_group='k';d.vertex_group_factor=4;bpy.ops.object.modifier_apply(modifier='d');me=o.data
from mathutils.kdtree import KDTree
kd=KDTree(len(V));[kd.insert(v,i) for i,v in enumerate(V.tolist())];kd.balance();N=np.array([kd.find(v.co)[1] for v in me.vertices])
a=me.color_attributes.new('Color','BYTE_COLOR','POINT');a.data.foreach_set('color',np.c_[C[N],np.ones(len(N))].astype('f4').ravel());me.color_attributes.active_color=a;me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
m=bpy.data.materials.new(K);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];n=m.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name='Color';m.node_tree.links.new(n.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=dict(slip=.85,moon=.24,mask=.42)[K];me.materials.clear();me.materials.append(m)
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_yup=True);print('DONE',K,len(me.polygons))
