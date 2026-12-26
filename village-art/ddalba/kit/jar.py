# the closed lip mask for the kit picture, from the map's own jar. blender python: kit/jar.py <out folder> [samples] -> kitjar.png
import bpy,sys,json,base64,re,math,numpy as np
out,spp,sc=sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 64,1
W,H=1216,1293
bpy.ops.wm.read_factory_settings(use_empty=True);scn=bpy.context.scene
lin=lambda c:np.where(np.asarray(c)<=.04045,np.asarray(c)/12.92,((np.asarray(c)+.055)/1.055)**2.4)
P=lambda x,y,z=0:((x-W/2)/100,(H/2-y)/100,z/100) # picture pixels to the scene; z comes toward the viewer
def mat(name,rough=.25,coat=.5,col=None,metal=0,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08;b.inputs['Metallic'].default_value=metal;b.inputs['Transmission Weight'].default_value=trans
    if col is None:a=m.node_tree.nodes.new('ShaderNodeAttribute');a.attribute_name='Col';m.node_tree.links.new(a.outputs['Color'],b.inputs['Base Color'])
    else:b.inputs['Base Color'].default_value=(*lin(col),1)
    return m
def mesh(name,v,f,m,c=None,smooth=True):
    me=bpy.data.meshes.new(name);me.from_pydata(np.asarray(v,float).tolist(),[],np.asarray(f).tolist());me.update()
    if c is not None:
        a=me.color_attributes.new('Col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.c_[lin(np.clip(c,0,1)),np.ones(len(v))].astype('f4').ravel())
    me.polygons.foreach_set('use_smooth',[smooth]*len(me.polygons));o=bpy.data.objects.new(name,me);scn.collection.objects.link(o);me.materials.append(m);return o
# --- the lip mask, closed, from the map's own models
MO={}
for fn in('jar-1.js','wear-9.js'):
    s=open('public/village-ddalba/'+fn).read();i=s.index('Object.assign(window.MODELS,')+len('Object.assign(window.MODELS,');MO.update(json.JSONDecoder().raw_decode(s[i:])[0])
arr=lambda k,q,t,w:np.frombuffer(base64.b64decode(MO[k][q]),t).reshape(-1,w)
def get(k):return arr(k,'p','f4',3).astype(float),arr(k,'i','u2',3).astype(int),arr(k,'c','u1',4)[:,:3]/255.
def tilt(v,a):c,s=math.cos(a),math.sin(a);return np.c_[v[:,0],v[:,1]*c-v[:,2]*s,v[:,1]*s+v[:,2]*c]
def place(k,v,f,c,m,px,py,k_,z,a=.10,ry=0,rz=0):
    if ry:v=np.c_[v[:,0]*math.cos(ry)+v[:,2]*math.sin(ry),v[:,1],-v[:,0]*math.sin(ry)+v[:,2]*math.cos(ry)]
    v=tilt(v,a)
    if rz:v=np.c_[v[:,0]*math.cos(rz)-v[:,1]*math.sin(rz),v[:,0]*math.sin(rz)+v[:,1]*math.cos(rz),v[:,2]]
    return mesh(k,v*k_/100+np.array(P(px,py,z)),f,m,c)
glass,plain,ink=mat('glass',.20,.5),mat('plain',.32,.35),mat('ink',.5,0,(1,1,1));ink.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,1,1,1);ink.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.35
v,f,c=get('Jar');y0=v[:,1].min();JK=58
for k,m in(('Jar',glass),('JarText',ink)):v,f,c=get(k);place(k,v-[0,y0,0],f,c,m,640,1082,JK,-20)
ax=np.array([.533,.5,-.682]);ax/=np.linalg.norm(ax);o=np.array([-1.37912298,3.92883361,1.80104171]);u=np.cross([0,1,0],ax);u/=np.linalg.norm(u);w_=np.cross(u,ax);R=np.c_[u,ax,w_];v,f,c=get('Lid');v=(v-o)@R;v[:,1]-=v[:,1].min();place('Lid',v+[0,2.49,0],f,np.tile([.985,.50,.60],(len(v),1)),plain,640,1082,JK,-20)
# --- light
def lamp(x,y,z,sx,sy,e,c=(1,1,1),to=(608,646,0)):
    l=bpy.data.lights.new('l','AREA');l.shape='RECTANGLE';l.size,l.size_y=sx,sy;l.energy=e;l.color=c;o=bpy.data.objects.new('l',l);scn.collection.objects.link(o);o.location=P(x,y,z);from mathutils import Vector;o.rotation_euler=(Vector(P(*to))-o.location).to_track_quat('-Z','Y').to_euler()
lamp(100,-500,1100,8,5,900);lamp(1500,300,900,4,9,190,(1,.93,.96));lamp(-500,900,800,3,8,150,(1,.95,1));w=bpy.data.worlds.new('w');scn.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,.90,.94,1);w.node_tree.nodes['Background'].inputs[1].default_value=.86
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=H/100;co=bpy.data.objects.new('c',cam);co.location=(0,0,30);scn.collection.objects.link(co);scn.camera=co
r=scn.render;r.engine='CYCLES';r.resolution_x,r.resolution_y=W,H;r.resolution_percentage=int(sc*100);r.film_transparent=True;scn.cycles.samples=spp;scn.cycles.use_denoising=True;scn.cycles.max_bounces=5;scn.view_settings.view_transform='Standard';r.image_settings.color_mode='RGBA';r.filepath=out+'/kitjar.png';bpy.ops.render.render(write_still=True)
