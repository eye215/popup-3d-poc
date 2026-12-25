import numpy as np,os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
O=os.path.dirname(os.path.abspath(__file__))
def paint(bpy,h,mat):
    "returns face classes: 0 body, 1 sleeve, 2 hood"
    from PIL import Image
    V=np.load(O+'/hood_rest.npy');me=h.data;assert len(V)==len(me.vertices);F=np.array([p.vertices[:] for p in me.polygons]);c=V[F].mean(1);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    back=n[:,1]>0;pu,pv=500+c[:,0]*500,500-c[:,2]*500;x=np.abs(pu-500)
    hf=np.interp(x,[0,60,110,155,200,215,230],[370,360,346,328,318,335,300]);hb=np.interp(x,[0,60,100,165,210,230],[440,433,421,374,340,300]);hood=pv<np.where(back,hb,hf)
    tree=BVHTree.FromPolygons(V.tolist(),F.tolist());patch=np.full(len(F),-1)
    for i in np.nonzero(hood&(pv>285))[0]: # shoulder hiding under the hood's overhang
        s=1 if back[i] else -1;q=tree.ray_cast(Vector(c[i])+Vector((0,s*.012,0)),Vector((0,s,0)),.35)[0]
        if q is not None and c[i][2]<.40:hood[i]=False;patch[i]=1 if x[i]>70 else 0
    for s in(-1,1):
        b=np.array([s*.128,0,.026]);m=(np.hypot(c[:,0]-b[0],c[:,2]-b[2])<.03)&(c[:,1]<0);b[1]=np.sort(c[m,1])[:8].mean()+.058;r=c-b;L=np.linalg.norm(r,axis=1);patch[(L<.068)&((r*n).sum(1)/L>.35)]=2
        for z0 in np.arange(.075,.35,.0125):
            m=(np.abs(c[:,2]-z0)<.0064)&(np.abs(c[:,0]-s*.127)<.03)&(c[:,1]<0)
            if m.sum()<6:continue
            ya=np.sort(c[m,1])[:4].mean()+.018;r=np.c_[c[:,0]-s*.127,c[:,1]-ya];L=np.hypot(*r.T);q=m&(L<.030)&((r*n[:,:2]).sum(1)/(L+1e-9)>.45)&(patch<0);patch[q]=3
    uv=np.empty((len(F),3,2));P=V[F];uv[...,0]=(500+P[...,0]*500)/2000+np.where(back,.5,0)[:,None];uv[...,1]=1-(500-P[...,2]*500)/1000
    for k in range(4):uv[patch==k]=((k*60+30)/4096,1-30/2048)
    if 'hood' in me.uv_layers:me.uv_layers.remove(me.uv_layers['hood'])
    l=me.uv_layers.new(name='hood');l.data.foreach_set('uv',uv.astype('f4').ravel());im=bpy.data.images.load(O+'/hoodtex.png');im.pack();m=mat('HoodTex','#FFFFFF',.62);nt=m.node_tree;t=nt.nodes.new('ShaderNodeTexImage');t.image=im;u=nt.nodes.new('ShaderNodeUVMap');u.uv_map='hood';nt.links.new(u.outputs[0],t.inputs[0]);nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']);me.materials.clear();me.materials.append(m);me.polygons.foreach_set('material_index',np.zeros(len(F),'i4'))
    A=np.array(Image.open(O+'/hoodtex.png'));px=A[np.clip((pv*2.048).astype(int),0,2047),np.clip((pu*2.048).astype(int)+back*2048,0,4095)];sl=(np.abs(px.astype(int)-[204,58,112]).sum(1)<40)&(x>90)&(pv<788);sl|=(patch==1);cl=np.zeros(len(F),int);cl[sl]=1;cl[hood]=2;return cl
