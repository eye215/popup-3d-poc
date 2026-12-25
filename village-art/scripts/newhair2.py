# the new wig (front as it came), deeper, with the open nape filled by the same kind of smooth puffs, all fused into one skin
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import numpy as np,bmesh
from mathutils.bvhtree import BVHTree
O=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.open_mainfile(filepath=O+'/fit_purple.blend');D=bpy.data.objects
for n in('ShortC','Hair','StarA','StarB','StarC'):
    if n in D:bpy.data.objects.remove(D[n])
with bpy.data.libraries.load(O+'/lite_Hair4.blend') as (f,t):t.objects=['H%d'%i for i in range(6)]
for o in t.objects:bpy.context.collection.objects.link(o)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));S=6.2;Z0=.420;YC=-.085
def get(o):return np.array([v.co[:] for v in o.data.vertices])
def fit(V):
    P=V*S;y=P[:,1];b=np.clip(y+.02,0,None);P[:,1]=y*1.06+b*.10+YC;P[:,2]+=Z0;return P
def put(o,V):o.data.vertices.foreach_set('co',np.asarray(V,'f4').ravel());o.data.update()
for o in t.objects:put(o,fit(get(o)))
P=get(D['H0']);print('hair',P.min(0).round(3),P.max(0).round(3))
hair=[D['H0'],D['H1'],D['H2']];V=[];F=[];nv=0
for o in hair:V.append(get(o));F+=[tuple(i+nv for i in p.vertices) for p in o.data.polygons];nv+=len(o.data.vertices)
def puff(x,y,z,r,sy=.85,sz=.92,N=22):
    global nv
    U=np.linspace(.02,np.pi-.02,N);A=np.linspace(0,2*np.pi,2*N,endpoint=False);V.append(np.concatenate([np.c_[x+r*np.sin(u)*np.cos(A),y+r*sy*np.sin(u)*np.sin(A),np.full(2*N,z+r*sz*np.cos(u))] for u in U]));K=2*N
    F.extend((nv+i*K+j,nv+(i+1)*K+j,nv+(i+1)*K+(j+1)%K,nv+i*K+(j+1)%K) for i in range(N-1) for j in range(K));F.append(tuple(range(nv,nv+K)));F.append(tuple(range(nv+(N-1)*K,nv+N*K))[::-1]);nv+=N*K
before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=O+'/../glb19/v2.glb');new=[x for x in bpy.data.objects if x not in before];k=[x for x in new if x.type=='MESH'][0]
b=bmesh.new();b.from_mesh(k.data);b.transform(k.matrix_world);bmesh.ops.remove_doubles(b,verts=b.verts,dist=2e-4) # the user's second wig: only its back half
q=np.array([v.co[:] for v in b.verts]);lo,hi=q.min(0),q.max(0)
for v in b.verts:v.co=Vector(((v.co.x-(lo[0]+hi[0])/2)/(hi[0]-lo[0])*.556,(v.co.y-(lo[1]+hi[1])/2)/(hi[1]-lo[1])*.440+.005,(v.co.z-lo[2])/(hi[2]-lo[2])*.462+.422))
for v in b.verts: # tuck its front edge round and under the front wig
    k_=1-.24*float(ss(.055,-.075,v.co.y))**1.0;v.co.x*=k_;v.co.z=.655+(v.co.z-.655)*k_
CUT=-.075;g=b.verts[:]+b.edges[:]+b.faces[:];bmesh.ops.bisect_plane(b,geom=g,plane_co=(0,CUT,0),plane_no=(0,-1,0),clear_outer=True);bmesh.ops.triangulate(b,faces=b.faces);bk=bpy.data.meshes.new('bk');b.to_mesh(bk);b.free();bo=bpy.data.objects.new('bk',bk);bpy.context.collection.objects.link(bo)
sm=bo.modifiers.new('s','SUBSURF');sm.subdivision_type='CATMULL_CLARK';sm.levels=2;bk=bpy.data.meshes.new_from_object(bo.evaluated_get(bpy.context.evaluated_depsgraph_get()));b=bmesh.new();b.from_mesh(bk);bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0);bmesh.ops.triangulate(b,faces=b.faces);print('open edges',sum(e.is_boundary for e in b.edges));b.to_mesh(bk);b.free()
V.append(np.array([v.co[:] for v in bk.vertices]));F+=[tuple(i+nv for i in p.vertices) for p in bk.polygons];nv+=len(bk.vertices)
for x in new+[bo]:bpy.data.objects.remove(x)
puff(0,.03,.62,.13,.8,1.2)
me=bpy.data.meshes.new('Hair');me.from_pydata(np.concatenate(V).tolist(),[],F);o=bpy.data.objects.new('Hair',me);bpy.context.collection.objects.link(o)
m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=.0024;s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=9;me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me
b=bmesh.new();b.from_mesh(me);seen=set();parts=[] # keep the outer skin only
for v in b.verts:
    if v in seen:continue
    st=[v];seen.add(v);c=[]
    while st:
        x=st.pop();c.append(x)
        for e in x.link_edges:
            y=e.other_vert(x)
            if y not in seen:seen.add(y);st.append(y)
    parts.append(c)
parts.sort(key=len);bmesh.ops.delete(b,geom=[v for c in parts[:-1] for v in c],context='VERTS');b.to_mesh(me);b.free()
m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,60000/len(me.polygons));me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));o.modifiers.clear();o.data=me;me.shade_smooth()
for q in hair:bpy.data.objects.remove(q)
# colour: lavender, deeper in the folds
w=mat('HairC','#EBC2EE',.62);nt=w.node_tree;ao=nt.nodes.new('ShaderNodeAmbientOcclusion');ao.inputs['Distance'].default_value=.06;ao.samples=6;rp=nt.nodes.new('ShaderNodeValToRGB');rp.color_ramp.elements[0].position=.15;rp.color_ramp.elements[0].color=lin('#BC82C8');rp.color_ramp.elements[1].position=.8;rp.color_ramp.elements[1].color=lin('#EBC2EE');nt.links.new(ao.outputs['AO'],rp.inputs[0]);nt.links.new(rp.outputs[0],next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED').inputs['Base Color']);me.materials.clear();me.materials.append(w)
for n,c in(('H3','#F1F1FB'),('H4','#F1F1FB'),('H5','#D23A6E')):D[n].name='Star'+n[1];x=D['Star'+n[1]];x.data.materials.clear();x.data.materials.append(mat('Star'+n[1],c,.4));x.data.shade_smooth()
D['Hoodie'].data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin('#E6B9EB')
bpy.ops.wm.save_as_mainfile(filepath=O+'/fit_new.blend');print('SAVED',len(me.polygons),get(o).min(0).round(3),get(o).max(0).round(3))
