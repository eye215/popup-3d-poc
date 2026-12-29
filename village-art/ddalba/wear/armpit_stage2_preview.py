import sys,numpy as np,moderngl
from PIL import Image,ImageDraw,ImageFont
import armpit_stage2 as a
a.models.update(a.obj(a.rigtext,a.rigtext.index('Object.assign(window.MODELS,')+len('Object.assign(window.MODELS,')))
W=np.load(sys.argv[1]);ctx=moderngl.create_standalone_context(backend='egl');size=300
fbo=ctx.simple_framebuffer((size,size),components=3,samples=0);fbo.use();ctx.enable(moderngl.DEPTH_TEST)
prog=ctx.program(vertex_shader='''#version 330
in vec3 p;in vec3 c;in vec3 normal;out vec3 pos;out vec3 col;out vec3 nor;uniform mat3 view;uniform vec3 center;uniform float zoom;
void main(){vec3 q=view*(p-center);gl_Position=vec4(q.x*zoom,q.y*zoom,-q.z*.7,1);pos=q;col=c;nor=view*normal;}''',fragment_shader='''#version 330
in vec3 pos;in vec3 col;in vec3 nor;out vec4 frag;void main(){vec3 n=normalize(nor);if(!gl_FrontFacing)n=-n;float l=.64+.36*abs(dot(n,normalize(vec3(-.3,.65,.8))));frag=vec4(col*l,1);}''')
def draw(p,f,c):
 # Area-weighted smooth normals from posed source triangles, including welded UV seams.
 if len(f)==0:return
 _,weld=np.unique((p*100000).round().astype(np.int32),axis=0,return_inverse=True);weld=weld.ravel()
 tri=p[f];fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);norm=np.zeros((weld.max()+1,3),np.float32)
 for j in range(3):np.add.at(norm,weld[f[:,j]],fn)
 n=norm[weld];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
 v=np.c_[p,c,n].astype('f4');b=ctx.buffer(v.tobytes());ib=ctx.buffer(f.astype('i4').tobytes());vao=ctx.vertex_array(prog,[(b,'3f 3f 3f','p','c','normal')],ib);vao.render();vao.release();b.release();ib.release()
def mesh(k):
 if k in a.M:
  p,f,w=a.M[k];m=a.models.get(k);c=a.arr(m['c'],'u1',4)[:,:3]/255 if m and 'c'in m else np.tile({'Shearling':[.93,.85,.73],'Jeogori':[.72,.82,.96],'Jeog':[.96,.67,.74],'Jeor':[.80,.71,.94]}.get(k,[.95,.84,.86]),(len(p),1))
  if k in a.override:p=a.arr(a.override[k],'<f4',3)
  return p,f,w,c
 m=a.models[k];return a.arr(m['p'],'<f4',3),a.arr(m['i'],'<u2',3),a.arr(a.R['w'][k],'u1',8),a.arr(m['c'],'u1',4)[:,:3]/255
def render(keys,clip,after,angle,zoom=2.0,center=(0,.86,.15)):
 B=np.tile(np.eye(4),(a.nb,1,1)) if clip=='Rest' else a.pose(clip,.5);fbo.clear(.965,.95,.945,1,depth=1.);t=angle;view=np.array([[np.cos(t),0,-np.sin(t)],[0,1,0],[np.sin(t),0,np.cos(t)]],dtype='f4');prog['view'].write(view.T.tobytes());prog['zoom'].value=zoom;prog['center'].value=center
 # actual head and white pumpkin shorts; show no hair so the armpits remain visible.
 p,f,w,c=mesh('ChBody');uv=a.arr(a.models['ChBody']['u'],'<f4',2);n=a.arr(a.models['ChBody']['n'],'i1',4);mask=(p[:,1]>1.04)&(abs(n[:,3])<40)&(uv[:,0]>=0)&(uv[:,0]<.5);f=f[mask[f].all(1)];draw(a.skin(p,w,B),f,np.tile([.99,.82,.76],(len(p),1)))
 for hand in (['RigArmL','RigArmR','RigNeck'] if 'BaseTop' in keys else ['RigHandL','RigHandR','RigNeck']):
  p,f,w,c=mesh(hand);draw(a.skin(p,w,B),f,np.tile([.99,.82,.76],(len(p),1)))
 if 'SetPj' not in keys:
  p,f,w,c=mesh('BaseBot');draw(a.skin(p,w,B),f,c)
 for k in keys:
  p,f,w,c=mesh(k);draw(a.skin(p,W[k] if after else w,B),f,c)
 return Image.frombytes('RGB',(size,size),fbo.read(components=3)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',24)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
groups=[('Hoodie',['TopHood','HoodDown']),('Frill top',['BaseTop','BaseSlv']),('Pajamas',['SetPj']),('Shearling',['Shearling']),('Snow hanbok',['Jeogori']),('Hanbok 1',['Jeog']),('Hanbok 2',['Jeor'])]
if __name__=="__main__":
 for name,keys in groups:
  im=Image.new('RGB',(size*6,6*size+70),'white');d=ImageDraw.Draw(im);d.text((12,10),name+' | actual mesh, same pose and camera',font=font,fill='#373137')
  for row,clip in enumerate(['Rest','Cheer','Peace','Wave','Walk','Run']):
   for j,(after,ang) in enumerate([(False,0),(True,0),(False,-.78),(True,-.78),(False,.78),(True,.78)]):
    im.paste(render(keys,clip,after,ang),(j*size,65+row*size))
    if row==0:d.text((j*size+10,40),['BEFORE / FRONT','AFTER / FRONT','BEFORE / LEFT','AFTER / LEFT','BEFORE / RIGHT','AFTER / RIGHT'][j],font=small,fill='#373137')
   d.text((8,70+row*size),clip,font=small,fill='#373137')
  im.save('/mnt/data/'+name.replace(' ','_')+'_before_after.png')
