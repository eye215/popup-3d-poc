# fewer triangles for phones; points on the borders of the trims are kept (Blender)
import bpy,sys,numpy as np
K,T=(sys.argv+['pajama'])[1] if len(sys.argv)>1 else 'pajama',13500
if K=='boots':T=9000
q=np.load(K+'_cut.npz');p,f,l=q['p'],q['i'],q['l'];me=bpy.data.meshes.new('m');me.from_pydata(p.tolist(),[],f.tolist());o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o);print(len(me.polygons),len(f))
for k in range(4):me.materials.append(bpy.data.materials.new(str(k)))
me.polygons.foreach_set('material_index',l.astype('i4'));lo=np.full(len(p),9);hi=np.full(len(p),-1);np.minimum.at(lo,f.ravel(),np.repeat(l,3));np.maximum.at(hi,f.ravel(),np.repeat(l,3))
a=np.where((lo==hi)&(lo==0))[0];c=np.where((lo==hi)&(lo>0)&(lo<9))[0];b=np.where(lo!=hi)[0];g=o.vertex_groups.new(name='k');g.add(a.tolist(),1.,'REPLACE');g.add(c.tolist(),.45,'REPLACE');g.add(b.tolist(),.10,'REPLACE')
m=o.modifiers.new('d','DECIMATE');m.ratio=T/len(f);m.vertex_group='k';m.vertex_group_factor=3;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d');me=o.data;me.calc_loop_triangles()
np.savez(K+'_small.npz',p=np.array([v.co[:] for v in me.vertices]),i=np.array([t.vertices[:] for t in me.loop_triangles]),l=np.array([me.polygons[t.polygon_index].material_index for t in me.loop_triangles]));print('small',len(me.vertices),len(me.loop_triangles))
