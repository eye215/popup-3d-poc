# the user's Meshy heart, clear shell + iridescent inside, hung from the arm with a strap and links laid on the clothes
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import numpy as np
from mathutils.bvhtree import BVHTree
O=os.path.dirname(os.path.abspath(__file__));LITE=O+'/lite_Bag.blend'
if not os.path.exists(LITE):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=O+'/../glb20/bag.glb');o=next(x for x in bpy.data.objects if x.type=='MESH');me=o.data;me.transform(o.matrix_world);o.matrix_world=Matrix();o.parent=None
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,0,-.345),plane_no=(0,0,1),clear_outer=True);bmesh.ops.holes_fill(b,edges=[e for e in b.edges if e.is_boundary],sides=0);b.to_mesh(me);b.free()
    d=o.modifiers.new('d','DECIMATE');d.ratio=16000/len(me.polygons);bpy.context.view_layer.objects.active=o;bpy.ops.object.modifier_apply(modifier='d');o.name='BagHeart';bpy.ops.wm.save_as_mainfile(filepath=LITE)
bpy.ops.wm.open_mainfile(filepath=O+'/fit_toneM.blend')
with bpy.data.libraries.load(LITE) as(a,b):b.objects=['BagHeart']
h=b.objects[0];bpy.context.collection.objects.link(h);me=h.data;V=np.array([v.co[:] for v in me.vertices]);lo,hi=V.min(0),V.max(0);print('HEART',lo,hi,len(me.polygons));sys.path.insert(0,O);import hoodpaint;hd=bpy.data.objects['Hoodie'];cl=hoodpaint.paint(bpy,hd,mat);print('classes',np.bincount(cl))
c=(lo+hi)/2;S=float(.166/(hi[0]-lo[0]))
E_=np.array([e.vertices[:] for e in me.edges]);A_,B_=np.r_[E_[:,0],E_[:,1]],np.r_[E_[:,1],E_[:,0]];dn=np.maximum(np.bincount(A_,minlength=len(V)),1);w_=np.zeros(len(V))
for x_ in(.015,.476):w_=np.maximum(w_,np.clip(1.5-np.hypot(V[:,0]-x_,V[:,2]+.372)/.060,0,1))
Vs=V.copy()
for _ in range(160):Vs+=(np.stack([np.bincount(A_,Vs[B_,q],len(V)) for q in range(3)],1)/dn[:,None]-Vs)*w_[:,None]*.6
V=Vs;me.vertices.foreach_set('co',V.astype('f4').ravel());me.update();lo,hi=V.min(0),V.max(0);c=(lo+hi)/2
dg=bpy.context.evaluated_depsgraph_get();trees=[BVHTree.FromObject(bpy.data.objects[n],dg) for n in('Hoodie','Base','Skirt')]
def front(x,z):
    y=[q[0].y for q in(t.ray_cast(Vector((x,-.6,z)),Vector((0,1,0))) for t in trees) if q[0] is not None];return min(y) if y else None
CX,CZ=.106,.288;tilt=math.radians(-7)
g=[(x,front(x,z)) for x in np.linspace(CX-.07,CX+.07,15) for z in np.linspace(CZ-.07,CZ+.07,15)];g=np.array([q for q in g if q[1] is not None]);k=.14;yaw=math.atan(k)
half=(hi[1]-lo[1])/2*S;yc=-.1500;print('yaw',math.degrees(yaw),'y',yc)
M=Matrix.Translation((CX,yc,CZ))@Matrix.Rotation(yaw,4,'Z')@Matrix.Rotation(tilt,4,'Y')@Matrix.Scale(S,4)@Matrix.Translation(-Vector(c));me.transform(M);h.matrix_world=Matrix();me.shade_smooth();me.set_sharp_from_angle(angle=math.radians(60))
# the picture the model was made from fits it exactly: its pearl goes straight onto the front
im=bpy.data.images.load(O+'/bagref.png');im.pack();IW,IH=im.size;import json;x0,x1,y0,y1=json.load(open(O+'/bagink.json'));sx=(x1-x0)/(.62434+.62861);sz=(y1-y0)/(.95092+.95196)
uv=me.uv_layers.new(name='pic');C0=np.array([.0,.0]);u=np.empty((len(me.loops),2));li=np.array([l.vertex_index for l in me.loops]);VV=V[li];cx,cz=c[0],c[2];k_=.985
u[:,0]=(x0+(cx+(VV[:,0]-cx)*k_+.62861)*sx)/IW;u[:,1]=1-(y0+(.95092-(cz+(VV[:,2]-cz)*k_))*sz)/IH;uv.data.foreach_set('uv',u.astype('f4').ravel())
pm=mat('BagPearl','#F3B4E2',.16,coat=.8);nt=pm.node_tree;p=nt.nodes['Principled BSDF'];tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im;at=nt.nodes.new('ShaderNodeVertexColor');at.layer_name='FrontMask'
lw=nt.nodes.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;rp=nt.nodes.new('ShaderNodeValToRGB');e=rp.color_ramp.elements;e[0].position=.0;e[0].color=lin('#FFC6EA');e[1].position=1;e[1].color=lin('#FFB8E6')
for q,h_ in((.18,'#D3B0FF'),(.34,'#A9E4FF'),(.50,'#FFF0C4'),(.66,'#FFB0DC'),(.82,'#C2B2FF')):x=e.new(q);x.color=lin(h_)
nt.links.new(lw.outputs['Facing'],rp.inputs[0]);a=nt.nodes.new('ShaderNodeMixRGB');a.inputs[0].default_value=.22;nt.links.new(tx.outputs[0],a.inputs[1]);nt.links.new(rp.outputs[0],a.inputs[2])
b_=nt.nodes.new('ShaderNodeMixRGB');b_.inputs[1].default_value=lin('#F2A6DC');nt.links.new(a.outputs[0],b_.inputs[2]);nt.links.new(at.outputs[0],b_.inputs[0]);nt.links.new(b_.outputs[0],p.inputs['Base Color'])
NV=np.array([v.normal[:] for v in me.vertices])@np.array(M.to_3x3()*(1/S));fm=np.clip((-NV[:,1]-.12)/.25,0,1)*(V[:,1]<c[1]+.01);me.color_attributes.new('FrontMask','FLOAT_COLOR','POINT').data.foreach_set('color',np.repeat(fm[:,None],4,1).astype('f4').ravel())
me.materials.clear();me.materials.append(pm)
pearl=mat('BagRing','#D9AEC4',.24,coat=.5);pearl.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.35;strap=pearl
R=M.to_3x3()*(1/S);ax,ay,az=(R@Vector(q) for q in((1,0,0),(0,1,0),(0,0,1)));top=hi[2]
def link(n,ce,u,wd,a,b_,r):
    q=[ce+wd*(cos(t)*b_)+u*(sin(t)*a) for t in np.linspace(0,tau,14,endpoint=False)];v=[];f=[];nn=u.cross(wd).normalized()
    for i,p_ in enumerate(q):
        rad=(q[(i+1)%14]-q[i-1]).normalized().cross(nn);v+=[p_+(rad*cos(e)+nn*sin(e))*r for e in np.linspace(0,tau,6,endpoint=False)]
    for i in range(14):
        for j in range(6):f.append((i*6+j,i*6+(j+1)%6,((i+1)%14)*6+(j+1)%6,((i+1)%14)*6+j))
    return obj(n,v,f,pearl,180)
HV=[v.co[:] for v in hd.data.vertices];HF=[p.vertices[:] for p in hd.data.polygons];sub=lambda k:BVHTree.FromPolygons(HV,[f for f,q in zip(HF,cl) if q in k])
nohood,torso,hoodT=sub((0,1)),sub((0,)),sub((2,))
def hit(o_,d_,t=nohood):return t.ray_cast(Vector(o_),Vector(d_))[0]
e0,e1=(M@Vector((c[0]+s*(hi[0]-lo[0])*.215,c[1],top-.004)) for s in(-1,1));LX,SZ=-.066,.505;RX,RZ=e0.x-.008,e0.z+.012;ends=[]
for s,e,t_ in((-1,e0,None),(1,e1,Vector((.096,-.113,.408)))):
    if t_ is None:q=hit((RX,-.6,RZ),(0,1,0));t_=q+Vector((0,-.006,0))
    u=(t_-e).normalized();wd=ax-u*ax.dot(u);wd.normalize();link('BagRing%d'%s,e+u*.007,u,wd,.0112,.0104,.0028);ends.append(e+u*.0165)
P=[(ends[0],(0,-1,0))]
def under(q,s,zz):  # below the hood the chain sinks, so the hood lies over it
    h_=hoodT.ray_cast(Vector((q.x,s*.6,zz)),Vector((0,-s,0)))[0];return h_ is not None and (h_.y-q.y)*s>-.004
for x in np.linspace(RX-.012,LX,18):
    z=RZ+(RX-x)*(SZ-RZ)/(RX-LX);q=hit((x,-.6,z),(0,1,0))
    if q:P.append((q+Vector((0,.006 if under(q,-1,z) else 0,0)),(0,-1,0)))
yf=P[-1][0].y;BZ=.375;bk=lambda x:SZ+(LX-x)*(SZ-BZ)/(.090-LX);q0=hit((LX,.6,SZ),(0,-1,0));yb=q0.y if q0 else next((q.y for q in(hit((LX,.6,z_),(0,-1,0)) for z_ in(.495,.485,.475,.46)) if q),-.03);print('yf',yf,'yb',yb)
for t in np.linspace(.15,.85,6):
    y=yf+(yb-yf)*t;q=hit((LX,y,.56),(0,0,-1))
    if q:P.append((q-Vector((0,0,.010)),(0,-cos(t*pi),sin(t*pi)+.2)))
nh=len(P)
for x in np.linspace(LX,.074,18):
    q=hit((x,.6,bk(x)),(0,-1,0),torso) or hit((x,.6,bk(x)),(0,-1,0))
    if q:P.append((q-Vector((0,.006 if under(q,1,bk(x)) else 0,0)),(0,1,0)))
for y in np.linspace(-.030,-.074,5): # round the waist, under the arm
    q=hit((.30,y,BZ-.002),(-1,0,0),torso)
    if q:P.append((q,(1,.6 if y>-.05 else -.3,0)))
nb=len(P)-1;P+=[(Vector((.0885,-.075,.400)),(1,-.3,0)),(Vector((.090,-.098,.405)),(.6,-1,0)),(Vector((.097,-.112,.4065)),(0,-1,0)),(ends[1],(0,-1,0))]
NR=np.array([Vector(q[1]).normalized()[:] for q in P]);P=np.array([q[0][:] for q in P]);P[1:nb+1]+=NR[1:nb+1]*.0045;print('PATH',np.round(P,3).tolist())
N_=220;d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];T_=np.linspace(0,d[-1],N_);Q=np.c_[[np.interp(T_,d,P[:,i]) for i in range(3)]].T;NN=np.c_[[np.interp(T_,d,NR[:,i]) for i in range(3)]].T
def sm_(A,k):
    for _ in range(k):A[1:-1]=(A[:-2]+2*A[1:-1]+A[2:])/4
sm_(NN,30);lim=int(np.searchsorted(T_,d[nb]))
for _ in range(4): # pulled tight like a real strap, but never through the clothes
    sm_(Q,5)
sm_(Q,3)
dd=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];pitch=.0112;n=int(dd[-1]/pitch);print('links',n);ob=[]
for i in range(n+1):
    a_=dd[-1]*i/n;ce=Vector([np.interp(a_,dd,Q[:,k]) for k in range(3)]);nx=Vector([np.interp(min(a_+.003,dd[-1]),dd,Q[:,k]) for k in range(3)]);pv=Vector([np.interp(max(a_-.003,0),dd,Q[:,k]) for k in range(3)]);tg=(nx-pv).normalized();nn=Vector([np.interp(a_,dd,NN[:,k]) for k in range(3)]);nn=(nn-tg*nn.dot(tg)).normalized();sd=tg.cross(nn);w1=(sd+nn*.45*(1 if i%2 else -1)).normalized() if i%2==0 else (sd*.35+nn).normalized()
    ob.append(link('BagChain%d'%i,ce,tg,w1,.0082,.0054,.0019))
bpy.ops.object.select_all(action='DESELECT')
for o_ in ob:o_.select_set(True)
bpy.context.view_layer.objects.active=ob[0];bpy.ops.object.join();ob[0].name='BagStrap';print('chain tris',sum(len(q.vertices)-2 for q in ob[0].data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=O+'/fit_bag.blend');print('SAVED')
