"""Matched diagnostic renders of every B upper family (offline, no map writes)."""
import sys,base64,re,io
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.spatial import cKDTree
import armpit_stage2_preview as r
import armpit_stage2 as a
import armpit_all_top_audit as au
import armpit_red_preview as red
from armpit_mesh_polish import load
from pathlib import Path
ctx=r.ctx;sz=300;red.r.fbo.release();r.fbo=ctx.simple_framebuffer((sz,sz),components=3);r.fbo.use()
z=np.load(sys.argv[2]);weights=dict(np.load(sys.argv[1]));reb=load(sys.argv[3]);coats=np.load(sys.argv[4])
def get(k):return {q[len(k)+1:]:z[q] for q in z.files if q.startswith(k+'_')}
def model(k):
 p,f,w,c=r.mesh(k);return dict(p=p,i=f,w=w,c=np.c_[np.clip(c*255,0,255).astype('u1'),np.full(len(p),255,'u1')])
def textured(p,f,c,uv,name):
 _,iv=np.unique((p*100000).round().astype(int),axis=0,return_inverse=True);iv=iv.ravel()
 tri=p[f];fn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);n=np.zeros((iv.max()+1,3),np.float32)
 for j in range(3):np.add.at(n,iv[f[:,j]],fn)
 n=n[iv];n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-8)
 b=ctx.buffer(np.c_[p,c,n,uv].astype('f4').tobytes());ib=ctx.buffer(f.astype('i4').tobytes());vao=ctx.vertex_array(red.texprog,[(b,'3f 3f 3f 2f','p','c','normal','uv')],ib);red.textures[name].use(0);vao.render();vao.release();b.release();ib.release()
s=Path('public/village/people-2.js').read_text();im=Image.open(io.BytesIO(base64.b64decode(re.search(r'CH_TEX="data:image/[^;]+;base64,([^"]+)',s)[1]))).convert('RGB').transpose(Image.Transpose.FLIP_TOP_BOTTOM);red.textures['knit']=ctx.texture(im.size,3,im.tobytes());red.textures['knit'].build_mipmaps()
for name,file in [('Cape','cape/cape-0.webp'),('MintCape','mint/cape-2.webp'),('Jeog','hanbok/jeog-0.webp'),('Jeor','hanbok/jeor-0.webp'),('Shearling','cream-1.webp'),('Jeogori','hairs/jeo.webp')]:
 path=a.D/file
 if path.exists():red.textures[name]=red.tex(path)
# Transfer the exact outer correction to nearby liner points, without copying unrelated weights.
def cape(k,after):
 fname={'Cape':'cape/cape-2.bin','MintCape':'mint/mint-1.bin'}[k];m=au.binary(fname,k,False);n=len(get(k)['p'])
 if after:
  old=a.dense(m['w']);new=a.dense(get(k)['w']);d,ix=cKDTree(m['p'][:n]).query(m['p'][n:])
  delta=new-old[:n];v=np.maximum(old[n:]+delta[ix]*np.clip(1-d[:,None]/.035,0,1),0);m['w'][n:]=a.pack(v);m['w'][:n]=get(k)['w']
 m['u']=m['u'].astype('f4')/65535;m['u'][n:,0]=-1
 return m
def garment(k,after):
 if k in ('ChBody','ArmDown'):
  m=au.knit(k)
  if after:m['w']=get(k)['w']
  # The standing variant hides the spare raised right sleeve.
  if k=='ChBody':m['i']=m['i'][(m['n'][m['i'],3]>=-69).all(1)]
  return m,'knit'
 if k in ('Cape','MintCape'):return cape(k,after),k
 if k in ('Coat','CoatWide'):
  m={q[len(k)+1:]:coats[q] for q in coats.files if q.startswith(k+'_')} if after else au.red_read(k)
  m['u']=m['u'].astype('f4')/65535;m['u'][au.red_header[k]['plain']:,0]=-1
  return m,'coat'
 if k in ('Jeog','Jeor'):
  m=au.binary('hanbok/clothes-1.bin',k,False)
  if after:m['w']=get(k)['w']
  m['u']=m['u'].astype('f4')/65535
  return m,k
 if k in ('Shearling','Jeogori'):
  fname={'Shearling':'cream-1.js','Jeogori':'snow-2.js'}[k];s=(a.D/fname).read_text();d=a.obj(s,s.index('{"'))[k];p,f,w=a.M[k];m=dict(p=p,i=f,w=get(k)['w'] if after else w,c=a.arr(d['c'],'u1',4) if 'c'in d else np.tile([245,220,220,255],(len(p),1)))
  if 'u'in d:m['u']=a.arr(d['u'],'<u2' if 'b'in d else '<f4',2).astype('f4')/(65535 if 'b'in d else 1)
  return m,k if 'u'in m and k in red.textures else None
 if after and k in reb:return reb[k],None
 m=model(k)
 if after:m['w']=weights[k]
 return m,None
def render(keys,clip,angle,after):
 B=a.pose(clip,.5);r.fbo.clear(.965,.95,.945,1,depth=1.);t=angle;view=np.array([[np.cos(t),0,-np.sin(t)],[0,1,0],[np.sin(t),0,np.cos(t)]],dtype='f4')
 for pr in (r.prog,red.texprog):pr['view'].write(view.T.tobytes());pr['zoom'].value=2.6;pr['center'].value=(0,.86,.15)
 p,f,w,c=r.mesh('ChBody');uv=a.arr(a.models['ChBody']['u'],'<f4',2);n=a.arr(a.models['ChBody']['n'],'i1',4);mask=(p[:,1]>1.04)&(abs(n[:,3])<40)&(uv[:,0]>=0)&(uv[:,0]<.5);f=f[mask[f].all(1)];r.draw(a.skin(p,w,B),f,np.tile([.99,.82,.76],(len(p),1)))
 for k in (['RigArmL','RigArmR','RigNeck'] if 'BaseTop'in keys else ['RigHandL','RigHandR','RigNeck']):
  p,f,w,c=r.mesh(k);r.draw(a.skin(p,w,B),f,np.tile([.99,.82,.76],(len(p),1)))
 if 'SetPj' not in keys:
  p,f,w,c=r.mesh('BaseBot');r.draw(a.skin(p,w,B),f,c)
 for k in keys:
  m,name=garment(k,after);p=a.skin(m['p'],m['w'],B);c=m['c'][:,:3]/255
  if name in red.textures:textured(p,m['i'],c,m['u'],name)
  else:r.draw(p,m['i'],c)
 return Image.frombytes('RGB',(sz,sz),r.fbo.read(components=3)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
groups=[('Strawberry knit',['ChBody','ArmDown']),('Hoodie',['TopHood','HoodDown']),('Pajamas',['SetPj']),('Frill blouse',['BaseTop','BaseSlv']),('Shearling',['Shearling']),('Red coat',['Coat']),('Snow hanbok',['Jeogori']),('Flower hanbok',['Jeog']),('Check hanbok',['Jeor']),('Cape',['Cape']),('Mint cape',['MintCape'])]
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',19);small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
for ix,g in enumerate((groups[:5],groups[5:])):
 if len(sys.argv)>5 and ix!=int(sys.argv[5]):continue
 im=Image.new('RGB',(sz*4,len(g)*sz+55),'white');d=ImageDraw.Draw(im);d.text((8,5),'B garments | matched pose diagnostic',font=font,fill='#352d35')
 for col,label in enumerate(('CHEER / MAIN','CHEER / REVIEW','RUN / MAIN','RUN / REVIEW')):d.text((col*sz+8,30),label,font=small,fill='#352d35')
 for j,(name,keys) in enumerate(g):
  for col,(clip,ang,after) in enumerate((('Cheer',-.7,False),('Cheer',-.7,True),('Run',.7,False),('Run',.7,True))):
   im.paste(render(keys,clip,ang,after),(col*sz,55+j*sz))
  d.text((8,60+j*sz),name,font=font,fill='#352d35');print(name,flush=True)
 im.save('/mnt/data/B_all_tops_review_'+str(ix+1)+'.png')
