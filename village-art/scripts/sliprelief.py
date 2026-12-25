import bpy,numpy as np
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='glb21/slippers.glb')
o=[o for o in bpy.data.objects if o.type=='MESH'][0];me=o.data
V=np.array([o.matrix_world@v.co for v in me.vertices]);F=np.empty(len(me.polygons)*3,int);me.loop_triangles[0] if 0 else me.polygons.foreach_get('vertices',F);np.savez('model/slip.npz',V=V.astype('f4'),F=F.reshape(-1,3))
o=None
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath='glb21/moon.glb')
o=[o for o in bpy.data.objects if o.type=='MESH'][0];me=o.data;V=np.array([o.matrix_world@v.co for v in me.vertices]);F=np.empty(len(me.polygons)*3,int);me.polygons.foreach_get('vertices',F);np.savez('model/moon.npz',V=V.astype('f4'),F=F.reshape(-1,3))
