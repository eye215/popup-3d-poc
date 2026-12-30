"""Render exact binary meshes, existing texture and rig clips using matched cameras."""
import sys
from pathlib import Path
import numpy as np
import moderngl
from PIL import Image,ImageDraw,ImageFont
import armpit_stage2_preview as r
import armpit_stage2 as a
from armpit_red_coat import load,read,KEYS,D,H
ctx=r.ctx;size=400;r.fbo.release();r.fbo=ctx.simple_framebuffer((size,size),components=3);r.fbo.use()
texprog=ctx.program(vertex_shader='''#version 330
in vec3 p;in vec3 c;in vec3 normal;in vec2 uv;out vec3 col;out vec3 nor;out vec2 uvv;uniform mat3 view;uniform vec3 center;uniform float zoom;
void main(){vec3 q=view*(p-center);gl_Position=vec4(q.x*zoom,q.y*zoom,-q.z*.7,1);col=c;nor=view*normal;uvv=uv;}''',fragment_shader='''#version 330
in vec3 col;in vec3 nor;in vec2 uvv;out vec4 frag;uniform sampler2D tex;void main(){vec3 n=normalize(nor);vec3 c=uvv.x>=0.?texture(tex,uvv).rgb:col;float l=.68+.32*abs(dot(n,normalize(vec3(-.3,.65,.8))));frag=vec4(c*l,1);}''')
def tex(path):
    im=Image.open(path).convert('RGB');t=ctx.texture(im.size,3,im.tobytes());t.build_mipmaps();return t
textures={k:tex(D/(k+'.webp')) for k in ('coat','plaid')}
plaid=read('PlaidU')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',24);small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
def draw(m,B,k,name):
    p=a.skin(m['p'],m['w'],B);f=m['i'];uv=m['u'].astype('f4')/65535
    if 'plain'in H[k]:uv[H[k]['plain']:,0]=-1
    _,weld=np.unique((p*100000).round().astype(np.int32),axis=0,return_inverse=True);weld=weld.ravel()
    tri=p[f];fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);n=np.zeros((weld.max()+1,3),np.float32)
    for j in range(3):np.add.at(n,weld[f[:,j]],fn)
    n=n[weld];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
    v=np.c_[p,m['c'][:,:3]/255,n,uv].astype('f4');b=ctx.buffer(v.tobytes());ib=ctx.buffer(f.astype('i4').tobytes());vao=ctx.vertex_array(texprog,[(b,'3f 3f 3f 2f','p','c','normal','uv')],ib);textures[name].use(0);vao.render();vao.release();b.release();ib.release()
def render(m,k,clip,angle):
    B=np.tile(np.eye(4),(a.nb,1,1)) if clip=='Rest' else a.pose(clip,.5)
    r.fbo.clear(.965,.95,.945,1,depth=1.);t=angle;view=np.array([[np.cos(t),0,-np.sin(t)],[0,1,0],[np.sin(t),0,np.cos(t)]],dtype='f4')
    for pr in (r.prog,texprog):
        pr['view'].write(view.T.tobytes());pr['zoom'].value=2.25;pr['center'].value=(0,.76,.15)
    p,f,w,c=r.mesh('ChBody');uv=a.arr(a.models['ChBody']['u'],'<f4',2);n=a.arr(a.models['ChBody']['n'],'i1',4);mask=(p[:,1]>1.04)&(abs(n[:,3])<40)&(uv[:,0]>=0)&(uv[:,0]<.5);f=f[mask[f].all(1)];r.draw(a.skin(p,w,B),f,np.tile([.99,.82,.76],(len(p),1)))
    for hand in ('RigHandL','RigHandR','RigNeck'):
        p,f,w,c=r.mesh(hand);r.draw(a.skin(p,w,B),f,np.tile([.99,.82,.76],(len(p),1)))
    draw(plaid,B,'PlaidU','plaid');draw(m,B,k,'coat')
    return Image.frombytes('RGB',(size,size),r.fbo.read(components=3)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
if __name__=='__main__':
    old={k:read(k) for k in KEYS};new=load(sys.argv[2]) if sys.argv[2]!='original' else old
    dest=Path(sys.argv[3]);dest.mkdir(parents=True,exist_ok=True)
    for k in KEYS:
        im=Image.new('RGB',(size*6,size*4+65),'white');d=ImageDraw.Draw(im);d.text((10,8),k+' | original vs revised mesh',font=font,fill='#352d35')
        for row,clip in enumerate(('Rest','Cheer','Wave','Run')):
            for j,ang in enumerate((0,-.9,.9)):
                for i,m in enumerate((old[k],new[k])):
                    col=j*2+i
                    if row==0:d.text((col*size+8,37),('BEFORE','AFTER')[i]+' / '+('front','left','right')[j],font=small,fill='#352d35')
                    im.paste(render(m,k,clip,ang),(col*size,65+row*size))
            d.text((7,69+row*size),clip,font=small,fill='#352d35')
        im.save(dest/(k+'.png'))
