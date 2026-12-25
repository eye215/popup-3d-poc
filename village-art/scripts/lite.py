import bpy,sys,os,numpy as np,bmesh
O=os.path.dirname(os.path.abspath(__file__));k,n,t=sys.argv[1],sys.argv[2],int(sys.argv[3]);bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=O+'/../glb18/v%s.glb'%k)
o=[x for x in bpy.data.objects if x.type=='MESH'][0];mw=o.matrix_world.copy();o.parent=None;o.data.transform(mw);o.matrix_world.identity()
b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-6);b.to_mesh(o.data);b.free()
m=o.modifiers.new('d','DECIMATE');m.ratio=t/len(o.data.polygons);me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));me.name=n;w=bpy.data.objects.new(n,me);me.materials.clear();me.shade_smooth()
for x in [q for q in bpy.data.objects if q!=w]:bpy.data.objects.remove(x)
bpy.context.collection.objects.link(w);bpy.data.orphans_purge(do_recursive=True);bpy.ops.wm.save_as_mainfile(filepath=O+'/lite_%s.blend'%n);print('LITE',n,len(me.polygons))
