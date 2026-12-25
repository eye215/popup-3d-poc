# the untouched hoodie after the same border refinement as in outfit.py: rest position for every point + clay pictures
import sys,os,re;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
O=os.path.dirname(os.path.abspath(__file__));src=open(O+'/outfit.py').read();a=src.index("ss=lambda");b=src.index("H=D['Hoodie']")
from lib import *
import numpy as np,bmesh
bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(O+'/lite_Hoodie.blend') as(f,t):t.objects=['Hoodie']
H=t.objects[0];bpy.context.collection.objects.link(H);exec(src[a:b]);fc=refine(H,col_h);V=get(H);np.save(O+'/hood_rest.npy',V);np.save(O+'/hood_fc.npy',fc);print('REST',len(V),len(fc),V.min(0),V.max(0))
H.data.shade_smooth();H.data.materials.clear();m=mat('c','#B8B8BE',.6);H.data.materials.append(m)
for p in H.data.polygons:p.material_index=0
sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=12;sc.cycles.use_denoising=True;sc.view_settings.view_transform='Standard';sc.render.resolution_x=sc.render.resolution_y=1000
w=bpy.data.worlds.new('w');w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.45;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);sc.world=w;cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=2;cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;l=bpy.data.lights.new('l','SUN');l.energy=2;lo=bpy.data.objects.new('l',l);sc.collection.objects.link(lo)
for k,s in(('F',-1),('B',1)):
    d=Vector((0,s,0));cam.location=d*5;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();q=d*.7+Vector((s*.5,0,1.));lo.rotation_euler=(-q).to_track_quat('-Z','Y').to_euler();sc.render.filepath=O+'/shot/rest_%s.png'%k;bpy.ops.render.render(write_still=True)
