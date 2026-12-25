# the purple outfit (hoodie, skirt, boots) on the basic body; every piece stays its own object
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from lib import *
import numpy as np,bmesh
from mathutils.bvhtree import BVHTree
O=os.path.dirname(os.path.abspath(__file__));bpy.ops.wm.open_mainfile(filepath=O+'/fit_cloud.blend');D=bpy.data.objects
for n in('Knit','Skirt','ShoeL','ShoeR','Bag','Chain','Pin'):
    if n in D:bpy.data.objects.remove(D[n])
for n in('Hoodie','Skirt','Boots'):
    with bpy.data.libraries.load(O+'/lite_%s.blend'%n) as (f,t):t.objects=[n]
    bpy.context.collection.objects.link(t.objects[0])
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def get(o):return np.array([v.co[:] for v in o.data.vertices])
def put(o,V):o.data.vertices.foreach_set('co',np.asarray(V,'f4').ravel());o.data.update()
def paint(o,fc,pal):
    o.data.materials.clear()
    for i,h in enumerate(pal):o.data.materials.append(mat(o.name+'C%d'%i,h,.62))
    o.data.polygons.foreach_set('material_index',np.asarray(fc,'i4'));o.data.update()
def faces(o,V):
    F=np.array([p.vertices[:] for p in o.data.polygons]);c=V[F].mean(1);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12;return F,c,n
def instar(x,z,cx,cz,r,q=.5):
    a=np.arctan2(x-cx,z-cz);R=np.hypot(x-cx,z-cz);t=np.abs((a/(2*np.pi/5)+.5)%1-.5)*2*np.pi/5;p=np.array([r,0]);k=np.array([np.cos(np.pi/5),np.sin(np.pi/5)])*r*q;X,Y=R*np.cos(t),R*np.sin(t);return (k[0]-p[0])*(Y-p[1])-(k[1]-p[1])*(X-p[0])>0
# ---- colours, decided on the untouched piece
def col_h(H):
    F,c,n=faces(H,get(H));x,y,z=np.abs(c[:,0]),c[:,1],c[:,2];fc=np.zeros(len(F),int)
    arm=np.where(z>-.2,x>.31+(.30-z)*.17,x>.40+(-.2-z)*.36)&(z<.31);arm|=(x>.555)&(z<.31)
    fc[arm]=1;hd=z>.22;fc[hd&(((c-np.array([0,.06,.42]))*n).sum(1)<-.02)&(x<.42)]=1;fc[(z<-.585)&(x<.52)]=1
    tr=[];front=np.full(len(F),False)
    for s in(-1,1):
        m=(abs(c[:,0]-s*.127)<.075)&(abs(z-.02)<.085)&(y<0);y0=np.sort(y[m])[:20].mean();r=np.linalg.norm(c-np.array([s*.127,y0+.05,.02]),axis=1);tr.append((y0,r.min()))
        skin=np.median(y[(abs(c[:,0]-s*.23)<.03)&(abs(z-.02)<.06)&(y<0)]);fc[m&(y<skin-.010)&(np.linalg.norm(c-np.array([s*.127,y0+.058,.02]),axis=1)<.078)]=2;st=(abs(c[:,0]-s*.125)<.036)&(z>.07)&(z<.36)&(y<0);
        for a in np.arange(.07,.36,.03):
            q=(abs(z-a-.015)<.016)&(y<0);ref=np.median(y[q&(abs(c[:,0]-s*.20)<.02)]) if (q&(abs(c[:,0]-s*.20)<.02)).any() else 0;fc[q&st&(y<ref-.004)]=3
    fr=(y<-.2)&(n[:,1]<.2);sr=fr&instar(c[:,0],z,0,-.285,.215);fc[sr]=4;fc[sr&instar(c[:,0],z,0,-.285,.165)]=5;return fc
def refine(o,fn,k=2):
    for _ in range(k):
        fc=fn(o);b=bmesh.new();b.from_mesh(o.data);b.faces.ensure_lookup_table();E=set()
        for e in b.edges:
            if len({fc[f.index] for f in e.link_faces})>1:
                for f in e.link_faces:E.update(x for x in f.edges if x.calc_length()>.006)
        bmesh.ops.subdivide_edges(b,edges=list(E),cuts=1,use_grid_fill=True);bmesh.ops.triangulate(b,faces=b.faces);b.to_mesh(o.data);b.free()
    fc=fn(o) # single stray triangles join their neighbours
    b=bmesh.new();b.from_mesh(o.data);b.faces.ensure_lookup_table()
    for _ in range(4):
        g=fc.copy()
        for f in b.faces:
            q=[fc[h.index] for e in f.edges for h in e.link_faces if h!=f]
            if len(q)>1 and q.count(fc[f.index])<=len(q)-2:g[f.index]=max(set(q),key=q.count)
        fc=g
    b.free();return fc
H=D['Hoodie'];fc=refine(H,col_h);V=get(H);print('strings',np.bincount(fc))
LAV,RAS='#DCB0E8','#CC3A70';paint(H,fc,[LAV,RAS,'#F0709F','#DB9CDD','#F6C3DF','#EFF1FA'])
S=D['Skirt'];VS=get(S);paint(S,np.zeros(len(S.data.polygons),int),[RAS])
def col_b(B):
    F,c,n=faces(B,get(B));X=np.abs(c[:,0]);y,z=c[:,1],c[:,2];fb=np.zeros(len(F),int);px=lambda u:(u-210)/196.4;pz=lambda v:(630.5-v)/196.4
    for zc,yy,rad in((547,-.02,.20),(601,-.06,.20),(645,-.2,.20)):
        u=(X-.452)/.170;w=(z-pz(zc)+.005)/.140;fb[((u*u+(w*1.05-np.sqrt(np.abs(u))*.55)**2)<1.02)&(n[:,1]<.35)&(y<np.where(zc<600,.10,np.where(zc<640,.05,-.10)))]=1
    for ya,yb,za,zb in((1078,1114,527,568),(1072,1109,582,625),(1055,1093,628,669)):
        Y=lambda u:(u-1050)/196.4;m=(y>Y(ya)-.01)&(y<Y(yb)+.01)&(z<pz(za)+.01)&(z>pz(zb)-.01)&(X>.62);q=m.nonzero()[0]
        if len(q):fb[q[X[q]>np.percentile(X[q],35)]]=1
    return fb
B=D['Boots'];fb=refine(B,col_b);VB=get(B)
print('boots',np.bincount(fb));paint(B,fb,['#FFF4EC','#C9A8F0'])
# ---- fit
K=.235;T=np.array([0,-.068,.436]);W=V*K+T;b0=lambda p:np.array(p)*K+T
for s,Q in((1,[(.092,-.066,.440),(.142,-.078,.380),(.186,-.094,.308)]),(-1,[(-.092,-.066,.440),(-.140,-.098,.398),(-.134,-.166,.398)])):
    R0=[b0((s*a,b,d)) for a,b,d in((.37,-.02,.05),(.66,-.10,-.18),(.945,-.18,-.32))];Q=[np.array(q) for q in Q];Z=[]
    for i in(0,1):
        a,b=Vector(R0[i+1]-R0[i]),Vector(Q[i+1]-Q[i]);r=np.array(a.rotation_difference(b).to_matrix());d=np.array(a.normalized());k=b.length/a.length;p=W-R0[i];al=(p@d)[:,None]*d;p=p-al+al*(1+(k-1)*1.0);Z.append(p@r.T+Q[i])
    sx=V[:,0]*s;side=sx>.0;u=((V-np.array([s*.37,-.02,.05]))@nz) if False else sx
    # how far down the sleeve a point is (0 torso, 1 upper, 2 lower)
    ax=np.array([s*.80,-.22,-.52]);ax/=np.linalg.norm(ax);d=(V-np.array([s*.37,-.02,.05]))@ax;ins=np.where(V[:,2]>-.2,ss(.27,.50,sx+.10*np.clip(V[:,2],-.3,.3)),ss(-.02,.05,sx-(.40+(-.2-V[:,2])*.36)));ins=np.where(V[:,2]>.30,0,ins);e=ss(.22,.48,d);N=Z[0]*(1-e)[:,None]+Z[1]*e[:,None];W=np.where(side[:,None],W*(1-ins)[:,None]+N*ins[:,None],W)
# hood lies down round the neck, under the hair
h=np.clip(V[:,2]-.25,0,None)*K;W[:,2]-=h*.62*ss(.0,.35,1-ss(.25,.60,V[:,2])*0+0)*1.;W[:,1]+=h*.25
put(H,W);tp=(VS[:,2:]+.431)/.862;put(S,VS*np.c_[.119+.034*tp,.122+.030*tp,.078+0*tp]+[0,-.070,.280]);put(B,VB*[.140,.146,.1665]+[0,-.103,.112])
base=D['Base'];BV=np.array([(base.matrix_world@v.co)[:] for v in base.data.vertices]);PF=[p.vertices[:] for p in base.data.polygons];isarm=lambda f:any(abs(BV[i][0])>.098 and .24<BV[i][2]<.47 for i in f)
TB=BVHTree.FromPolygons(BV.tolist(),[f for f in PF if not isarm(f)]);AB=BVHTree.FromPolygons(BV.tolist(),[f for f in PF if isarm(f)])
slv=np.abs(V[:,0])>np.where(V[:,2]>-.2,.42,.40+(-.2-V[:,2])*.36)
def clear(o,gap,it=3,zmax=9,sl=None):
    E=np.array([e.vertices[:] for e in o.data.edges]);
    for _ in range(it):
        Q=get(o);N=np.array([v.normal[:] for v in o.data.vertices]);Dv=np.zeros_like(Q)
        for i,p in enumerate(Q):
            if p[2]>zmax:continue
            q,nr,_i,d=(AB if sl is not None and sl[i] else TB).find_nearest(Vector(p),.045)
            if q is None:continue
            s=(Vector(p)-q).dot(nr);g=gap if Vector(N[i]).dot(nr)>-.1 else .0015
            if s<g:Dv[i]=np.array(nr)*(g-s)
        m=Dv.copy();dg=np.bincount(E.ravel(),minlength=len(Q))[:,None]+1
        for _k in range(6):t=m.copy();np.add.at(t,E[:,0],m[E[:,1]]);np.add.at(t,E[:,1],m[E[:,0]]);m=t/dg
        u=np.linalg.norm(Dv,axis=1)>np.linalg.norm(m,axis=1);m[u]=Dv[u];put(o,Q+m)
    print('clear',o.name,np.linalg.norm(Dv,axis=1).max().round(4))
clear(H,.005,sl=slv);clear(S,.004);clear(B,.004)
for o in(H,S,B):o.data.shade_smooth()
# cup in purple, eyes and brows in purple (same masks as the game page)
for m in D['Cup'].data.materials:
    p=next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED');q=p.inputs['Base Color'];r=q.default_value
    if not q.is_linked and max(r[:3])-min(r[:3])>.15:q.default_value=lin('#B886CF')
nt=base.data.materials[0].node_tree;p=next(q for q in nt.nodes if q.type=='BSDF_PRINCIPLED');src=p.inputs['Base Color'].links[0].from_socket;N_=nt.nodes.new;ge=N_('ShaderNodeNewGeometry');sx=N_('ShaderNodeSeparateXYZ');nt.links.new(ge.outputs['Position'],sx.inputs[0])
def M(op,a,b=0.):
    m=N_('ShaderNodeMath');m.operation=op
    for i,v in enumerate((a,b)):
        if isinstance(v,(int,float)):m.inputs[i].default_value=v
        else:nt.links.new(v,m.inputs[i])
    return m.outputs[0]
u=M('DIVIDE',M('SUBTRACT',M('ABSOLUTE',sx.outputs[0]),.0626),.0285);w=M('DIVIDE',M('SUBTRACT',sx.outputs[2],.5852),.0285);k=M('MULTIPLY',M('LESS_THAN',M('ADD',M('MULTIPLY',u,u),M('MULTIPLY',w,w)),1.),M('LESS_THAN',sx.outputs[1],-.08));hs=N_('ShaderNodeHueSaturation');hs.inputs['Hue'].default_value=.325;hs.inputs['Saturation'].default_value=.85;nt.links.new(src,hs.inputs['Color']);nt.links.new(k,hs.inputs['Fac']);nt.links.new(hs.outputs[0],p.inputs['Base Color'])
hm=D['ShortC'].data.materials[0].node_tree # hair: the pinker lavender of the picture
for q in hm.nodes:
    if q.type=='MIX_RGB':
        for i,old,new in((1,(.72,.46,.87),(.70,.42,.78)),(2,(.36,.14,.56),(.42,.17,.52)),(2,(.88,.72,.96),(.83,.60,.89))):
            if not q.inputs[i].is_linked and max(abs(x-y) for x,y in zip(q.inputs[i].default_value,old))<.01:q.inputs[i].default_value=(*new,1);print('hair',new)
bpy.ops.wm.save_as_mainfile(filepath=O+'/fit_purple.blend');print('SAVED')
