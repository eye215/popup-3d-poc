import bpy,os,numpy as np,bmesh
O=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=O+'/../glb18/v4.glb');T={'model_part0':60000};K=[]
P=[x for x in bpy.data.objects if x.type=='MESH']
for o in P:
    M=o.matrix_world.copy();me=o.data;b=bmesh.new();b.from_mesh(me);bmesh.ops.transform(b,matrix=M,verts=b.verts);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-7);m2=bpy.data.meshes.new(o.name+'L');b.to_mesh(m2);b.free();w=bpy.data.objects.new(o.name.replace('model_part','H'),m2);bpy.context.collection.objects.link(w);bpy.context.view_layer.update()
    n=len(m2.polygons);t=T.get(o.name,3000)
    if n>t:d=w.modifiers.new('d','DECIMATE');d.ratio=t/n;m3=bpy.data.meshes.new_from_object(w.evaluated_get(bpy.context.evaluated_depsgraph_get()));w.modifiers.clear();w.data=m3
    w.data.materials.clear();w.data.shade_smooth();V=np.array([v.co[:] for v in w.data.vertices]);print('PART',w.name,n,len(w.data.polygons),V.min(0).round(4),V.max(0).round(4),flush=True);K.append(w)
for x in P:bpy.data.objects.remove(x)
bpy.data.orphans_purge(do_recursive=True);bpy.ops.wm.save_as_mainfile(filepath=O+'/lite_Hair4.blend');print('SAVED')
