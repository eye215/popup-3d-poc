# python3 village-art/ddalba/wear/hanbok/pack.py <work folder>   from the top of the repository
# -> public/village-ddalba/hanbok/: clothes-1.bin (the shapes), one picture per colour, wear/hanbok/swatch-1.webp (the small pictures in the pattern row; wear/cape.py adds its line to them, so run that after this)
# the work folder has the finished shapes (json) and the pictures colours.py makes; both come from the GLB files, which are too big for the repository
import sys,json,base64,struct,re,numpy as np,trimesh,os,shutil
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector as R
W=sys.argv[1].rstrip('/')+'/';O='public/village-ddalba/hanbok/';D=lambda s,t:np.frombuffer(base64.b64decode(s),t)
J=lambda f:json.load(open(W+f));sk,rs=J('skirt/sk.json'),J('up2/rs.json')
SHAPE={'Jeog':J('var/one/jeog/jeo.json'),'Jeor':J('var/one/red/red.json'),'Pleat':sk['full'],'PleatU':sk['under'],'Wrap':rs['full'],'WrapU':rs['under'],'Fur':J('new/boot.json')}
# the pictures, in the order of the pattern row; the first is the one that comes with the card
N,V,P='var/new/','var/','var/p2/'
PIC={'jeog':[N+f'jeog{i}' for i in range(6)],'jeor':[N+'red2',N+'red1',N+'red0',N+'red3',N+'red4',N+'red5'],
 'pleat':[P+'sk0','skirt/ska',N+'skf',V+'sk5',V+'sk3',V+'sk4',V+'sk6',V+'sk7'],'wrap':[P+'rs2',V+'rs1',V+'rs0',V+'rs3',V+'rs4',V+'rs5'],
 'fur':[P+'boot6']+[V+f'boot{i}' for i in range(1,6)],'heart':[None]+[N+f'pink{i}' for i in range(1,6)],
 'bon':[N+'bon6']+[V+f'bon{i}' for i in range(1,6)],'win':[None,N+'win3',V+'win1',V+'win2',V+'win4',V+'win5',V+'win6'],'bun':[None]+[V+f'bun{i}' for i in(1,2,3)]}
LIVE={'heart':'boot','win':'win','bun':'bun'}
blob=b'';seen={};head={}
def add(b):
    global blob
    if b in seen:return seen[b]
    blob+=b'\0'*(-len(blob)%4);seen[b]=[len(blob),len(b)];blob+=b;return seen[b]
geo={}
for k,o in SHAPE.items():
    m=o['M'];p=D(m['p'],'<f4').reshape(-1,3);u=D(m['u'],'<f4').reshape(-1,2);lo=p.min(0);sz=p.max(0)-lo;i=D(m['i'],'<u2');assert len(p)<65536 and u.min()>=0 and u.max()<=1;geo[k]=(p,i.reshape(-1,3).astype(int),u)
    head[k]={'b':[round(float(x),6) for x in(*lo,*sz)],'p':add(((p-lo)/sz*65535).round().astype('<u2').tobytes()),'n':add(base64.b64decode(m['n'])),'u':add((u*65535).round().astype('<u2').tobytes()),'i':add(i.tobytes()),'w':add(base64.b64decode(o['W']))}
# in the legs of the pajamas only the lower part of the boot is left
p,f,_=geo['Fur'];head['FurL']={**head['Fur'],'i':add(f[p[f][:,:,1].min(1)<.17].astype('<u2').tobytes())}
h=json.dumps(head,separators=(',',':')).encode();h+=b' '*(-len(h)%4);open(O+'clothes-1.bin','wb').write(struct.pack('<I',len(h))+h+blob);print('shapes',(len(h)+len(blob))//1024,'KB')
def hairs(k):
    s=open('public/village-ddalba/hairs-1.js').read();i=s.index('"'+k+'"');o=json.JSONDecoder().raw_decode(s[s.index('{',i):])[0];b=np.array(o['b']);return b[:3]+D(o['p'],'<u2').reshape(-1,3)/65535*b[3:],D(o['i'],'<u2').reshape(-1,3).astype(int),D(o['u'],'<u2').reshape(-1,2)/65000
def pink():
    s=open('public/village-ddalba/boots-2.js').read();o=json.JSONDecoder().raw_decode(s[s.index('m={')+2:])[0];b=np.array(o['b']);return b[:3]+D(o['p'],'<u2').reshape(-1,3)/65535*b[3:],D(o['i'],'<u2').reshape(-1,3).astype(int),D(o['u'],'<u2').reshape(-1,2)/65535
geo.update(jeog=geo['Jeog'],jeor=geo['Jeor'],pleat=geo['Pleat'],wrap=geo['Wrap'],fur=geo['Fur'],heart=pink(),bon=hairs('HatBon'),win=hairs('HatWin'),bun=hairs('BagBunny'))
AT={'jeog':(.04,.80,.24),'jeor':(.04,.80,.24),'pleat':(0,.46,.26),'wrap':(.03,.44,.30),'fur':(.10,.15,.22),'heart':(.10,.12,.24),'bon':(0,1.02,.62),'win':(0,1.10,.90),'bun':None};T=132
sheet=Image.new('RGB',(T*8,T*len(PIC)),(255,240,245));tot=0
for y,(k,l) in enumerate(PIC.items()):
    p,f,u=geo[k];c=AT[k] or(*((p.min(0)+p.max(0))/2)[:2],float((p.max(0)-p.min(0))[:2].max())*1.05);X,Y=np.meshgrid(np.linspace(-.5,.5,T)*c[2]+c[0],np.linspace(.5,-.5,T)*c[2]+c[1]);o=np.c_[X.ravel(),Y.ravel(),np.full(T*T,3.)];m=trimesh.Trimesh(p,f,process=False);q,i,t=R(m).intersects_location(o,np.tile([0,0,-1.],(T*T,1)),multiple_hits=False);uv=(u[f[t]]*trimesh.triangles.points_to_barycentric(m.triangles[t],q)[...,None]).sum(1);sh=(.80+.22*np.abs(m.face_normals[t]@np.array([-.2,.35,.91])))[:,None]
    for x,n in enumerate(l):
        src=W+n+'.webp' if n else 'public/village-ddalba/hairs/'+LIVE[k]+'.webp';im=np.asarray(Image.open(src).convert('RGB')).astype(float);Z=im.shape[0];I=np.full((T*T,3),(255.,240.,245.));I[i]=im[(uv[:,1]*Z).astype(int).clip(0,Z-1),(uv[:,0]*Z).astype(int).clip(0,Z-1)]*sh;sheet.paste(Image.fromarray(I.reshape(T,T,3).clip(0,255).astype('u1')),(x*T,y*T))
        if n:shutil.copyfile(src,f'{O}{k}-{x}.webp');tot+=os.path.getsize(src)
K='village-art/ddalba/wear/hanbok/swatch-1.webp';sheet.save(K,quality=86,method=6);print('pictures',tot//1024,'KB, swatches',os.path.getsize(K)//1024,'KB')
