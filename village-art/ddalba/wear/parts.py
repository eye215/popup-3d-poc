# makes the phone-size accessory models: decimate, bake a soft light, save raw arrays
import bpy,sys,numpy as np
R='/home/user/popup-3d-poc/village-art/';K=1/.47582
def imp(f):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=R+f);bpy.context.view_layer.update();return {o.name:o for o in bpy.data.objects if o.type=='MESH'}
def col(o):
    me=o.data;n=len(me.vertices);C=np.ones((n,3));li=np.array([l.vertex_index for l in me.loops])
    if me.color_attributes:
        a=me.color_attributes[0];q=np.empty(len(a.data)*4,'f4');a.data.foreach_get('color_srgb',q);q=q.reshape(-1,4)[:,:3];C[li if a.domain=='CORNER' else np.arange(n)]=q;return C
    G=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-9)**(1/2.4)-.055)
    for i,m in enumerate(me.materials):
        b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED');t=[x for x in m.node_tree.nodes if x.type=='TEX_IMAGE']
        ls=np.array([l for p in me.polygons if p.material_index==i for l in p.loop_indices],int)
        if t:
            im=t[0].image;W,H=im.size;px=np.empty(W*H*4,'f4');im.pixels.foreach_get(px);px=px.reshape(H,W,4);uv=np.empty(len(me.loops)*2,'f4');me.uv_layers.active.data.foreach_get('uv',uv);uv=uv.reshape(-1,2)[ls];C[li[ls]]=px[np.clip((uv[:,1]*H).astype(int),0,H-1),np.clip((uv[:,0]*W).astype(int),0,W-1),:3]
        else:C[li[ls]]=G(np.array(b.inputs['Base Color'].default_value[:3]))
    return C
def light(o,T,name,keep=.12):
    import bmesh
    me=o.data;me.transform(o.matrix_world);o.parent=None;o.matrix_world.identity();C=col(o);a=me.color_attributes.get('Z') or me.color_attributes.new('Z','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[C,np.ones(len(C))].astype('f4').ravel())
    b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);b.to_mesh(me);b.free();a=me.color_attributes['Z'];C=np.empty(len(me.vertices)*4,'f4');a.data.foreach_get('color',C);C=C.reshape(-1,4)[:,:3];V=np.array([v.co[:] for v in me.vertices])
    if me.has_custom_normals:bpy.context.view_layer.objects.active=o;bpy.ops.mesh.customdata_custom_splitnormals_clear()
    if name=='moon': # only the moon and its star: the map's own chain carries it
        x,y=V[:,0],V[:,2];bad=(y>-.27)|((x>.2)&(y>-.32-.8*(x-.2)))|((y>-.36)&(x<-.08));b=bmesh.new();b.from_mesh(me);b.verts.ensure_lookup_table();bmesh.ops.delete(b,geom=[b.verts[i] for i in np.where(bad)[0]],context='VERTS');bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0);b.to_mesh(me);b.free();C=C[~bad];V=V[~bad]
    E=np.array([e.vertices[:] for e in me.edges]);w=np.zeros(len(V));d=np.abs(C[E[:,0]]-C[E[:,1]]).max(1);np.maximum.at(w,E.ravel(),np.repeat(d,2));near=np.where(w>.06)[0];g=o.vertex_groups.new(name='k');g.add(np.setdiff1d(np.arange(len(V)),near).tolist(),1.,'REPLACE');g.add(near.tolist(),keep,'REPLACE')
    m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,T/sum(len(p.vertices)-2 for p in me.polygons));m.vertex_group='k';m.vertex_group_factor=4;bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d');me=o.data;me.shade_smooth()
    from mathutils.kdtree import KDTree
    kd=KDTree(len(V));[kd.insert(v,i) for i,v in enumerate(V.tolist())];kd.balance();me.calc_loop_triangles();P=np.array([v.co[:] for v in me.vertices]);N=np.array([v.normal[:] for v in me.vertices]);c=C[[kd.find(p)[1] for p in P]]
    f=lambda q:np.c_[q[:,0],q[:,2],-q[:,1]] # back to y up
    np.savez('dr/%s.npz'%name,p=f(P),n=f(N),c=c,V=f(V),C=C,i=np.array([t.vertices[:] for t in me.loop_triangles]));print('PART',name,len(P),len(me.loop_triangles),f(P).min(0).round(3),f(P).max(0).round(3),c.mean(0).round(2))
def raw(o,name): # full-detail copy, for bags.py to smooth
    me=o.data;me.transform(o.matrix_world);C=col(o);me.calc_loop_triangles();V=np.array([v.co[:] for v in me.vertices]);np.savez('dr/%s_raw.npz'%name,p=np.c_[V[:,0],V[:,2],-V[:,1]],c=C,i=np.array([t.vertices[:] for t in me.loop_triangles]));print('PART raw',name,len(V),V.min(0).round(3),V.max(0).round(3))
w=sys.argv[1]
if w=='bootsraw':raw(imp('characters/purple-character.glb')['Boots'],'boots');sys.exit() # then boots.py 1, pajama_small.py boots, boots.py 2
if w=='bags':
    D=imp('characters/purple-character.glb');raw(D['BagHeart'],'heart');D=imp('characters/pink-character.glb');print('PART',sorted(D));lip=min((o for o in D.values() if o.type=='MESH' and len(o.data.vertices)<900 and o.matrix_world.to_translation is not None),key=lambda o:abs(len(o.data.polygons)-918));print('PART lip is',lip.name);raw(lip,'lips');D=imp('parts/moon-bag.glb');raw(next(iter(D.values())),'moon');sys.exit()
if w=='purple':
    D=imp('characters/purple-character.glb');print(sorted(D))
    for q,n,t in(('BagHeart','heart',2200),('BagRing-1','ring0',120),('BagRing1','ring1',120),('Boots','boots',6000)):light(D[q],t,n)
elif w=='hood':
    D=imp('characters/purple-character.glb');light(D['Hoodie'],5200,'hoodie',.25);light(D['Skirt'],1500,'hskirt')
else:
    D=imp('parts/%s.glb'%dict(slip='cloud-slippers',moon='moon-bag',mask='sleep-mask')[w]);light(next(iter(D.values())),dict(slip=5200,moon=2600,mask=4600)[w],w)
