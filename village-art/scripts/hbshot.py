import bpy,sys,os,math
from mathutils import Vector
O=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.open_mainfile(filepath=O+'/fit_bag.blend');R=int(sys.argv[2]);sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=int(sys.argv[3]);sc.cycles.use_denoising=True;sc.view_settings.view_transform='Standard';sc.render.resolution_x=sc.render.resolution_y=R;sc.render.film_transparent=True;c=Vector((0,-.03,.63))
for o in list(bpy.data.objects):
    if o.type in('LIGHT','CAMERA'):bpy.data.objects.remove(o)
w=bpy.data.worlds.new('w');w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(.98,.89,1,1);b.inputs[1].default_value=.82;sc.world=w
sc.render.film_transparent=False;nt=w.node_tree;b2=nt.nodes.new('ShaderNodeBackground');b2.inputs[0].default_value=(.982,.871,.896,1);mx=nt.nodes.new('ShaderNodeMixShader');lp=nt.nodes.new('ShaderNodeLightPath');nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);nt.links.new(b.outputs[0],mx.inputs[1]);nt.links.new(b2.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],next(q for q in nt.nodes if q.type=='OUTPUT_WORLD').inputs[0]);sc.cycles.transparent_max_bounces=16
p=next(q for q in bpy.data.objects['Hair'].data.materials[0].node_tree.nodes if q.type=='BSDF_PRINCIPLED');p.inputs['Roughness'].default_value=.50;p.inputs['Specular IOR Level'].default_value=.32;p.inputs['Subsurface Weight'].default_value=.25;p.inputs['Subsurface Radius'].default_value=(1,.5,.8);p.inputs['Subsurface Scale'].default_value=.02
cd=bpy.data.cameras.new('c');cd.type='ORTHO';cd.ortho_scale=.66;cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;LS=[]
for n,e,s,col in(('key',13,.9,(1,.93,.86)),('rimL',7,.7,(1,.62,.86)),('rimR',6,.7,(.86,.72,1)),('top',2,1.0,(1,.95,.93))):
    l=bpy.data.lights.new(n,'AREA');l.energy=e;l.size=s;l.color=col;o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);LS.append(o)
for k in sys.argv[1]:
    [setattr(bpy.data.objects[q],'hide_render',k in 'NMS') for q in('Hair','Star3','Star4','Star5')];cd.ortho_scale=.40 if k in 'ZNMS' else .95;c=Vector((.03,-.05,.40)) if k in 'ZNMS' else Vector((0,-.03,.44))
    a=math.radians(dict(F=0,B=180,L=90,R=-90,Q=145,P=-35,D=38,Z=0,N=180,M=0,S=78)[k]);d=Vector((math.sin(a),-math.cos(a),0));r=Vector((math.cos(a),math.sin(a),0));u=Vector((0,0,1));cam.location=c+d*3;cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    for o,q in zip(LS,(d*1.35-r*1.05+u*1.25,-d*1.0-r*1.2+u*.55,-d*1.0+r*1.25+u*.35,u*1.7-d*.2)):o.location=c+q;o.rotation_euler=(-q).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=O+'/shot/hb_%s.png'%k;bpy.ops.render.render(write_still=True)
