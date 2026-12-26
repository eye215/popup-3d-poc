# paints the cloth of the printed hoodies, their skirts and the printed pajamas into public/village-ddalba/prints/
# python3 prints.py ; the colours that go with them are in dress.js (HOOD, SKIRT, NIGHT), the shader is in patch11.py
import numpy as np,math,os
from PIL import Image,ImageDraw,ImageFilter
TILE={};OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/village-ddalba/prints/');os.makedirs(OUT,exist_ok=True);POCKET={}
# files are numbered like the designs in dress.js
HOODS=['b0','b1','b5','b6','b2','b7','b8','b3','b9','b10','b4'];SKIRTS={1:'s0',2:'s1',5:'s2',6:'s7',7:'s8',8:'s3',10:'s10'};NIGHTS=['berry','cherry','bunny','bear','night','cloud','sprinkle','quilt','marble','flower','bubble','tea']
def put(a,n):
    im=Image.fromarray(a);TILE[n]=im.convert('RGB')
    if n[:2]=='e_':POCKET[n[2:]]=im;return
    if n in HOODS:k='h%d'%(HOODS.index(n)+1);im=im.resize((512,512),Image.NEAREST if n=='b2' else Image.BOX)
    elif n in SKIRTS.values():
        for k in[x for x in SKIRTS if SKIRTS[x]==n]:two=Image.new('RGBA',(512,512));two.paste(im,(0,0));two.paste(im,(0,256));im=two;k='s%d'%k
    elif n in NIGHTS:k='p%d'%(NIGHTS.index(n)+1)
    else:raise SystemExit(n)
    im.save(OUT+k+'.webp',quality=86,method=6,exact=True)
# --- hoodies 1024x512 (x -.42...42, y .62..1.04), alpha tells how far the cloth stands out; skirts 512x256
Q=3;W,H=1024,512;M=W/.84;rng=np.random.default_rng(3)
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
def sheet(c):
    a=Image.new('RGB',(W*Q,H*Q),hx(c));return a,Image.new('L',a.size,0)
P=lambda x,y:((x+.42)*M*Q,(1.04-y)*M*Q)
def wool(im,s=5,b=.8):
    a=np.asarray(im).astype(float);n=np.asarray(Image.fromarray((rng.random((a.shape[0],a.shape[1]))*255).astype('u1')).filter(ImageFilter.GaussianBlur(b))).astype(float);n=(n-n.mean())/n.std();return Image.fromarray((a+n[...,None]*s).clip(0,255).astype('u1'))
def save(im,hm,n):
    im=im.resize((im.width//Q,im.height//Q),Image.LANCZOS);im=wool(im,2.5,.7);h=hm.resize(im.size,Image.LANCZOS).filter(ImageFilter.GaussianBlur(1));im.putalpha(255);r=np.dstack([np.asarray(im)[...,:3],255-np.asarray(h)//2]);put(r,n)
def satin(im,hm,poly,col,ang=60,step=5): # embroidery: close slanted threads
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(poly,fill=255);xs=[p[0] for p in poly];ys=[p[1] for p in poly];x0,x1,y0,y1=[int(v) for v in(min(xs)-4,max(xs)+4,min(ys)-4,max(ys)+4)];X,Y=np.meshgrid(np.arange(x0,x1),np.arange(y0,y1));t=(X*math.cos(math.radians(ang))+Y*math.sin(math.radians(ang)))/step;l=.86+.2*np.abs(np.sin(t*math.pi));c=(np.array(hx(col))*l[...,None]).clip(0,255).astype('u1');box=(x0,y0,x1,y1);im.paste(Image.fromarray(c),box[:2],m.crop(box));hm.paste(Image.fromarray((180+75*np.abs(np.sin(t*math.pi))).astype('u1')),box[:2],m.crop(box))
def berry(im,hm,x,y,r,rot,c='#d9536b'):
    R=lambda u,v:(P(x,y)[0]+(u*math.cos(rot)-v*math.sin(rot))*r*M*Q,P(x,y)[1]+(u*math.sin(rot)+v*math.cos(rot))*r*M*Q)
    b=[]
    for k in range(60):
        a=k/60*2*math.pi;u,v=math.sin(a),-math.cos(a);b.append(R(u*(.92-.38*max(v,0)**1.3)*(1 if v<0 else 1.03),v*(.72 if v<0 else 1.12)))
    satin(im,hm,b,c,60+math.degrees(rot));d=ImageDraw.Draw(im)
    for u,v in((-.42,-.18),(.02,-.3),(.45,-.15),(-.2,.18),(.25,.2),(0,.6)):
        p=R(u,v);d.ellipse([p[0]-3,p[1]-5,p[0]+3,p[1]+5],fill=(255,226,170))
    satin(im,hm,[R(*q) for q in((-.95,-.62),(-.5,-.36),(-.42,-.02),(-.14,-.34),(.02,.1),(.18,-.34),(.46,-.02),(.52,-.36),(.95,-.62),(.4,-.84),(0,-.9),(-.4,-.84))],'#6f9a57',20,4)
    d.line([R(0,-.62),R(.12,-1.1)],fill=hx('#5f8a4b'),width=6);ImageDraw.Draw(hm).line([R(0,-.62),R(.12,-1.1)],fill=200,width=6)
# 1 strawberries
im,hm=sheet('#f8efe1')
for x,y,r,t in((0,.972,.019,.1),(-.135,.85,.023,-.25),(.135,.85,.023,.25),(-.15,.705,.023,.25),(.15,.705,.023,-.25),(-.29,.90,.022,.2),(.29,.90,.022,-.2),(-.30,.75,.022,-.1),(.30,.75,.022,.2),(-.40,.83,.02,0),(.40,.83,.02,0)):berry(im,hm,x,y,r,t)
save(im,hm,'b0')
# checks: a list of (repeat, start, width, colour, strength), woven the same both ways
def check(w,h,base,bands,twill=1.):
    c=np.tile(np.array(hx(base),float),(h,w,1));y,x=np.mgrid[0:h,0:w];tw=((x+y)//3%2).astype(float)
    for ax,t in((0,x),(1,y)):
        for rep,st,wd,col,al in bands:
            k=((t/rep*1.-st)%1.)<wd;m=k*al*(1-.35*twill*(tw if ax else 1-tw));c+= (np.array(hx(col))-c)*m[...,None]
    c*=(.975+.04*(((x//3)+(y//3))%2))[...,None];return Image.fromarray(c.clip(0,255).astype('u1'))
def plain(im,n):
    im=wool(im,3,.7);r=np.dstack([np.asarray(im),np.full(im.size[::-1],255,'u1')]);put(r,n)
G=[(48,.25,.5,'#f0c14e',.62)];plain(check(1024,512,'#fdf3da',G),'b1');plain(check(512,256,'#fdf3da',[(42.667,.25,.5,'#f0c14e',.62)]),'s1')
plain(check(512,256,'#fdf1e8',[(42.667,.25,.5,'#dd7f8c',.62)]),'s0')
T=lambda r:[(r,.0,.34,'#1f2b47',.55),(r,.52,.05,'#efe3cc',.75),(r,.62,.05,'#efe3cc',.75),(r,.15,.03,'#c79a6a',.7),(r,.80,.12,'#5c6d90',.5)]
plain(check(1024,512,'#35456a',T(93)),'b3');plain(check(512,256,'#35456a',T(85.333)),'s3')
R=lambda r:[(r,.0,.34,'#7d1a2d',.6),(r,.52,.05,'#f5e6d2',.75),(r,.62,.05,'#f5e6d2',.75),(r,.18,.03,'#f5e6d2',.5)];plain(check(512,256,'#ae3247',R(85.333)),'s2')
# 3 nordic, one stitch per cell; the shader draws the stitches on the same grid (8 px)
g=np.zeros((64,128),int);FL=["......#......",".#...###...#.",".##..###..##.",".###.###.###.","..###.#.###..","...##.#.##...",".####.#.####."]
FL="""...##.##...
...##.##...
.#..###..#.
###..#..###
.####.####.
...##.##...
.####.####.
###..#..###
.#..###..#.
...##.##...
...##.##...""".split('\n')
row=lambda y:int((1.04-y)*M/8)
def stamp(L,cx,cy):
    for j,l in enumerate(L):
        for i,ch in enumerate(l):
            if ch=='#':
                a,b=cy+j-len(L)//2,(cx+i-len(L[0])//2)%128
                if 0<=a<64:g[a,b]=1
for cx in(64,64-19,64+19,64-37,64+37,64-55,64+55):stamp(FL,cx,row(.755))
for y0 in(.845,.665):
    r0=row(y0)
    for x in range(128):g[r0,x]=x%2;g[r0+2,x]=(x%4 in(0,1));g[r0+3,x]=(x%4 in(2,3))
for x in range(2,128,8):stamp([".#.#.","#####",".###.","..#.."],x,row(.885));stamp(["#.#","###",".#."],x+4,row(.635))
c=np.where(g[...,None]==1,np.array(hx('#b53449')),np.array(hx('#f8efe0'))).astype('u1');im=Image.fromarray(c).resize((1024,512),Image.NEAREST);r=np.dstack([np.asarray(im),np.full((512,1024),255,'u1')]);put(r,'b2')

# 4 little bows, sewn on
def bow(im,hm,x,y,r,rot,c='#e08496',c2='#c9667b'):
    R=lambda u,v:(P(x,y)[0]+(u*math.cos(rot)-v*math.sin(rot))*r*M*Q,P(x,y)[1]+(u*math.sin(rot)+v*math.cos(rot))*r*M*Q)
    for s_ in(-1,1):
        satin(im,hm,[R(0,0),R(.12*s_,.12),R(.62*s_,1.05),R(.80*s_,.80),R(.98*s_,.86),R(.42*s_,.12)],c2,40*s_,5)
        satin(im,hm,[R(0,-.12),R(.45*s_,-.52),R(.88*s_,-.62),R(1.06*s_,-.40),R(1.06*s_,.10),R(.88*s_,.34),R(.45*s_,.26),R(0,.12)],c,90-20*s_,5)
        satin(im,hm,[R(.42*s_,-.12),R(.80*s_,-.26),R(.86*s_,-.08),R(.80*s_,.10),R(.42*s_,.06)],c2,90,5)
    satin(im,hm,[R(-.17,-.24),R(.17,-.24),R(.2,0),R(.17,.24),R(-.17,.24),R(-.2,0)],'#e995a5',0,5)
im,hm=sheet('#fbf0e0')
for x,y,t in((0,.972,0),(-.135,.845,-.1),(.135,.845,.1),(-.150,.705,.08),(.150,.705,-.08),(-.29,.90,.1),(.29,.90,-.1),(-.30,.75,-.1),(.30,.75,.1),(-.40,.83,0),(.40,.83,0)):bow(im,hm,x,y,.030,t,'#f09db0','#e07f95')
save(im,hm,'b4')

SPOT=((0,.972,.1),(-.135,.85,-.2),(.135,.85,.2),(-.15,.705,.2),(.15,.705,-.2),(-.29,.90,.2),(.29,.90,-.2),(-.30,.75,-.1),(.30,.75,.2),(-.40,.83,0),(.40,.83,0))
def frame(x,y,r,rot):return lambda u,v:(P(x,y)[0]+(u*math.cos(rot)-v*math.sin(rot))*r*M*Q,P(x,y)[1]+(u*math.sin(rot)+v*math.cos(rot))*r*M*Q)
def oval(R,u,v,a,b,t=0):return [R(u+a*math.cos(k)*math.cos(t)-b*math.sin(k)*math.sin(t),v+a*math.cos(k)*math.sin(t)+b*math.sin(k)*math.cos(t)) for k in np.linspace(0,2*math.pi,24,endpoint=False)]
def bar(R,p,q,w):
    l=math.hypot(q[0]-p[0],q[1]-p[1]);x,y=-(q[1]-p[1])/l*w/2,(q[0]-p[0])/l*w/2;return [R(p[0]+x,p[1]+y),R(q[0]+x,q[1]+y),R(q[0]-x,q[1]-y),R(p[0]-x,p[1]-y)]
def smooth(im,px):return im.filter(ImageFilter.GaussianBlur(px*Q))
# 5 clouds, soft, printed
y=np.linspace(0,1,H*Q)[:,None,None];g=np.array(hx('#c9b4ec'))*(1-y)+np.array(hx('#e6dcfa'))*y;im=Image.fromarray(np.broadcast_to(g,(H*Q,W*Q,3)).astype('u1').copy());hm=Image.new('L',im.size,0)
m=Image.new('L',im.size,0);d=ImageDraw.Draw(m)
def puff(x,y,r):
    for u,v,a in((-1.1,.15,.42),(-.55,-.12,.55),(.1,-.35,.68),(.7,-.05,.52),(1.2,.18,.38),(0,.2,.62),(-.6,.25,.4),(.65,.25,.42)):d.ellipse([P(x+(u-a)*r,0)[0],P(0,y-(v-a)*r)[1],P(x+(u+a)*r,0)[0],P(0,y-(v+a)*r)[1]],fill=255)
for x,y,r in((-.17,.86,.032),(.16,.915,.026),(-.15,.685,.045),(.15,.70,.050),(0,.655,.04),(-.33,.80,.04),(.33,.83,.036),(.31,.67,.045),(-.32,.67,.04),(0,.985,.022)):puff(x,y,r)
m=smooth(m,3.2);im.paste(Image.new('RGB',im.size,hx('#fbf8ff')),(0,0),m);im2=im;hm=Image.fromarray((np.asarray(m)*.35).astype('u1'))
for x,y,t in SPOT[1:5]:R=frame(x*.9,y+.055,.008,0);satin(im,hm,[R(math.sin(a*math.pi/4)*(1 if a%2==0 else .3),-math.cos(a*math.pi/4)*(1 if a%2==0 else .3)) for a in range(8)],'#fff6dc')
save(im,hm,'b5')
# 6 leaf green with a raised lattice and small flowers
im,hm=sheet('#b5c49a');d=ImageDraw.Draw(im);h=ImageDraw.Draw(hm);c=.098
for k in range(-14,15):
    for s_ in(-1,1):
        p=[P(-.45,.83+(k*c)+s_*-.45*1.15),P(.45,.83+(k*c)+s_*.45*1.15)];d.line(p,fill=hx('#93a876'),width=20);d.line(p,fill=hx('#dbe5c6'),width=11);h.line(p,fill=190,width=12)
hm=smooth(hm,.8)
for i in range(-10,11):
    for j in range(-6,7):
        if (i+j)%2:continue
        x,y=i*c/2/1.15,.83+j*c/2;R=frame(x,y,.0165,0)
        for a in range(5):t=a*2*math.pi/5;satin(im,hm,oval(R,.55*math.sin(t),-.55*math.cos(t),.42,.36,t),'#fbf5e6')
        satin(im,hm,oval(R,0,0,.24,.24),'#f0cd74')
save(im,hm,'b6')
# 7 brown gingham and its skirt check
BG=[(56.89,.25,.5,'#9a6a4b',.66)];plain(check(1024,512,'#f7ead7',BG),'b7')
plain(check(512,256,'#c89a6c',[(85.333,.0,.34,'#7f5236',.55),(85.333,.52,.06,'#f8ead2',.75),(85.333,.64,.06,'#f8ead2',.75),(85.333,.18,.04,'#f8ead2',.5)]),'s7')
# 8 sprigs of small flowers on ribbed cream; the skirt has a row of them
def sprig(im,hm,x,y,r,t):
    R=frame(x,y,r,t)
    for p,q in(((0,1.1),(0,-.3)),((0,.5),(-.6,-.35)),((0,.6),(.6,-.15))):satin(im,hm,bar(R,p,q,.10),'#8fa676')
    for u,v,k in((-.35,.55,.5),(.38,.75,-.5),(-.25,.95,.4)):satin(im,hm,oval(R,u,v,.28,.12,k),'#9db583')
    for u,v,a in((0,-.55,.34),(-.65,-.52,.25),(.66,-.32,.25)):
        for k in range(5):z=k*2*math.pi/5;satin(im,hm,oval(R,u+a*.62*math.sin(z),v-a*.62*math.cos(z),a*.50,a*.42,z),'#ee9a97' if a>.3 else '#f3b1a4')
        satin(im,hm,oval(R,u,v,a*.28,a*.28),'#f6d58c')
im,hm=sheet('#fbf0e0')
for x,y,t in SPOT:sprig(im,hm,x,y,.036 if y<.95 else .028,t)
save(im,hm,'b8')
W0,H0=W,H
def tile(bg,fn):
    im=Image.new('RGB',(512*Q,256*Q),hx(bg));hm=Image.new('L',im.size,0);fn(im,hm);return im,hm
def row(im,hm):
    for i in range(4):sprig(im,hm,-.42+(64+128*i)/M,1.04-148/M,.036,0) # hem at the tile's middle
save(*tile('#f4b5a3',row),'s8')
# 9 snowflakes
im,hm=sheet('#a9c0e6')
for x,y,t in SPOT:
    R=frame(x,y,.031 if y<.9 else .024,t)
    for a in range(6):
        z=a*math.pi/3;c_,k_=math.sin(z),-math.cos(z);satin(im,hm,bar(R,(0,0),(c_,k_),.13),'#fdfcf8')
        for w_,l in((.45,.30),(.72,.24)):
            for e in(-1,1):b=z+e*.95;satin(im,hm,bar(R,(c_*w_,k_*w_),(c_*w_+math.sin(b)*l,k_*w_-math.cos(b)*l),.11),'#fdfcf8')
save(im,hm,'b9')
# 10 strawberry, banana and milk swirled together, soft edges; the skirt wraps round
def swirl(w,h,per,ny=1.):
    y,x=np.mgrid[0:h,0:w].astype(float);X=x/w*2*math.pi*per;Y=y/512*2*math.pi*ny
    a=X+.9*np.sin(Y+.8*np.sin(X))+.4*np.sin(2*X+Y);b=Y+.8*np.sin(X+.6*np.sin(Y*1.0+1))+.35*np.sin(2*Y-X)
    z=2*a*0+np.sin(b*2+1.3*np.sin(a))*1.0;st=lambda t,l,u_:(lambda q:q*q*(3-2*q))(np.clip((t-l)/(u_-l),0,1))
    k=b*3+1.5*np.sin(a)+.6*np.sin(2*a+b);p1=.5+.5*np.sin(k);p2=.5+.5*np.sin(k+2.2+.7*np.sin(a+1));p3=.5+.5*np.sin(2*k+1)
    g=np.array(hx('#fff5e9'),float)*np.ones((h,w,1))
    for c_,m_ in(('#f9b9c8',st(p1,.45,1)*.95),('#fbe09a',st(p2,.55,1)*.95),('#f08fa8',st(p1,.90,1)*.75),('#fffaf2',st(p3,.86,1)*.8)):g+=(np.array(hx(c_))-g)*m_[...,None]
    return Image.fromarray(g.clip(0,255).astype('u1'))
plain(swirl(1024,512,2),'b10');plain(swirl(512,256,1),'s10')

# --- pajamas, 512 tiles that repeat, and what is sewn on the pocket
N=512;Q=4;rng=np.random.default_rng(5)
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
class Pen: # draws in units of the motif, wraps round the tile
    def __init__(s,size,bg=None):s.n=size;s.im=Image.new('RGBA',(size*Q,size*Q),(hx(bg)+(255,)) if bg else (0,0,0,0));s.at(0,0,1,0)
    def at(s,x,y,r,a=0):s.o=(x,y,r,a);return s
    def _(s,pts):
        x,y,r,a=s.o;c,k=math.cos(a),math.sin(a);return [((x+(u*c-v*k)*r)*Q,(y+(u*k+v*c)*r)*Q) for u,v in pts]
    def poly(s,pts,c,al=255):
        p=s._(pts);d=ImageDraw.Draw(s.im,'RGBA')
        for i in(-1,0,1):
            for j in(-1,0,1):d.polygon([(x+i*s.n*Q,y+j*s.n*Q) for x,y in p],fill=hx(c)+(al,))
    def oval(s,u,v,a,b,c,t=0,al=255):s.poly([(u+a*math.cos(k)*math.cos(t)-b*math.sin(k)*math.sin(t),v+a*math.cos(k)*math.sin(t)+b*math.sin(k)*math.cos(t)) for k in np.linspace(0,2*math.pi,40,endpoint=False)],c,al)
    def line(s,pts,w,c):
        for(a,b),(e,f) in zip(pts,pts[1:]):
            l=math.hypot(e-a,f-b) or 1;x,y=-(f-b)/l*w/2,(e-a)/l*w/2;s.poly([(a+x,b+y),(e+x,f+y),(e-x,f-y),(a-x,b-y)],c)
        for a,b in pts:s.oval(a,b,w/2,w/2,c)
def berry(p):
    p.poly([(math.sin(a)*(.85-.32*max(-math.cos(a),0)**1.3*0-.30*max(-math.cos(a),0)),-math.cos(a)*(1.05 if math.cos(a)<0 else .62)) for a in np.linspace(0,2*math.pi,50)],'#e0566c')
    for u,v in((-.42,-.05),(0,-.15),(.42,-.05),(-.22,.3),(.22,.3),(0,.65)):p.oval(u,v,.05,.09,'#ffe3b0')
    p.poly([(-.8,-.62),(-.42,-.42),(-.36,-.1),(-.1,-.38),(0,-.05),(.12,-.38),(.38,-.1),(.44,-.42),(.8,-.62),(.3,-.75),(0,-.82),(-.3,-.75)],'#7aa65e');p.line([(0,-.7),(.1,-1.1)],.12,'#6b9651')
def cherry(p):
    p.line([(-.45,.35),(-.2,-.3),(.12,-.95)],.09,'#8fae6b');p.line([(.5,.45),(.35,-.3),(.12,-.95)],.09,'#8fae6b');p.oval(.48,-.80,.36,.16,'#8fae6b',.35)
    for x,y in((-.45,.5),(.5,.6)):p.oval(x,y,.44,.42,'#e2506a');p.oval(x-.14,y-.14,.12,.08,'#ffc3cc',-.6)
def bunny(p,l='#e58f9d',f='#fffaf5'):
    for s,g in((1,l),(0,f)):
        e=.10*s
        for x in(-.32,.32):p.oval(x,-.72,.18+e,.50+e,g,x*.35)
        p.oval(0,.18,.72+e,.60+e,g)
    for x in(-.32,.32):p.oval(x,-.70,.07,.30,'#f7c3cb',x*.35);p.oval(x*.85,.12,.065,.09,'#8a4a55');p.oval(x*1.35,.34,.12,.07,'#f9c0c8')
    p.oval(0,.28,.07,.05,l)
def bear(p,b='#d9a878',l='#8a5a3c',m='#f6e3cb'):
    for s,g in((1,l),(0,b)):
        e=.08*s
        for x in(-.62,.62):p.oval(x,-.52,.28+e,.28+e,g)
        p.oval(0,.05,.85+e,.74+e,g)
    for x in(-.62,.62):p.oval(x,-.52,.14,.14,m)
    p.oval(0,.32,.36,.27,m);p.oval(0,.2,.12,.09,'#6b4030')
    for x in(-.36,.36):p.oval(x,-.02,.07,.09,'#5a3527');p.oval(x*1.6,.25,.12,.08,'#eda996')
def star(p,c,n=5,k=.45):p.poly([(math.sin(a*math.pi/n)*(1 if a%2==0 else k),-math.cos(a*math.pi/n)*(1 if a%2==0 else k)) for a in range(2*n)],c)
def cloud(p,c='#ffffff'):
    for u,v,a in((-.6,.12,.36),(-.2,-.16,.46),(.3,-.06,.42),(.68,.16,.32),(0,.2,.5)):p.oval(u,v,a,a*.82,c)
def moon(p,c='#f3d27c'):p.poly([(math.sin(a)*.9,-math.cos(a)*.9) for a in np.linspace(.35,math.pi*2-.9,40)]+[(math.sin(a)*.72+.34,-math.cos(a)*.72-.12) for a in np.linspace(math.pi*2-1.0,.55,40)],c)
def heart(p,c):p.poly([(.062*16*math.sin(t)**3,-.062*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in np.linspace(0,2*math.pi,50)],c)
def fin(p,name,noise=2.2):
    im=p.im.resize((p.n,p.n),Image.LANCZOS)
    a=np.asarray(im).astype(float)
    if noise:a[...,:3]+=(rng.normal(size=a.shape[:2])*noise)[...,None]
    put(a.clip(0,255).astype('u1'),name)
SP=[(70,70),(235,30),(400,85),(150,190),(320,185),(478,215),(60,310),(230,330),(395,315),(140,440),(310,465),(470,430)]
def tile(name,bg,fn,r,sp=SP,rot=.25,extra=None):
    p=Pen(N,bg)
    if extra:extra(p)
    for i,(x,y) in enumerate(sp):p.at(x,y,r,rot*math.sin(i*2.4));fn(p)
    fin(p,name)
BG=dict(berry='#fbd6d3',cherry='#5b2a30',bunny='#fdf1e8',bear='#b08466',night='#2e2f56',cloud='#d9cdf0',sprinkle='#fdf0cf',quilt='#ffdad8',marble='#fff5e9',flower='#fdf3e8',bubble='#bfe3e8',tea='#fbf7f2')
def badge(name,fn,r=26):p=Pen(96,BG[name]);p.at(48,50,r*1.12);fn(p);fin(p,'e_'+name,0)
tile('berry','#fbd6d3',berry,19);badge('berry',berry)
tile('cherry','#5b2a30',cherry,24);badge('cherry',cherry,28)
tile('bunny','#fdf1e8',bunny,23);badge('bunny',bunny,28)
def crumbs(p):
    for i,(x,y) in enumerate(SP):p.at((x+82)%N,(y+45)%N,9);p.oval(0,0,1,1,'#e2b27a');p.oval(-.3,-.2,.18,.18,'#8a5a3c');p.oval(.35,.25,.18,.18,'#8a5a3c');p.oval(.2,-.45,.15,.15,'#8a5a3c')
tile('bear','#b08466',bear,25,extra=crumbs);badge('bear',bear,28)
def dust(p):
    for i in range(46):x,y=rng.uniform(0,N,2);p.at(x,y,rng.uniform(1.2,2.6));p.oval(0,0,1,1,'#f3dfae')
tile('night','#2e2f56',lambda p:star(p,'#f0cf83',4,.24),17,extra=dust);badge('night',moon,26)
# clouds on a sky that runs pink to blue and back
y,x=np.mgrid[0:N*Q,0:N*Q]/(N*Q);w=(.5+.5*np.cos(2*math.pi*(y+.06*np.sin(2*math.pi*x))))[...,None];g=np.array(hx('#f6c6e0'))*w+np.array(hx('#bcd0f7'))*(1-w)
p=Pen(N,'#ffffff');p.im=Image.fromarray(np.dstack([g,np.full(g.shape[:2],255.)]).astype('u1'))
for i,(a,b) in enumerate(SP):p.at(a,b,(27,18,23)[i%3]);cloud(p)
for i in range(30):a,b=rng.uniform(0,N,2);p.at(a,b,2.6);p.oval(0,0,1,1,'#fffdf4')
fin(p,'cloud',1.2);badge('cloud',cloud,28)
p=Pen(N,'#fdf0cf');k=0
for j in range(9):
    for i in range(9):
        a,b=(i+.5+.5*(j%2))*N/9+rng.uniform(-9,9),(j+.5)*N/9+rng.uniform(-9,9);t=rng.uniform(0,3.14);p.at(a,b,10,t);p.line([(-.62,0),(.62,0)],.72,['#f29bab','#a9d8b5','#f7cf6f','#c4b0ea','#f7b48c'][k%5]);k+=2 if i%2 else 1
fin(p,'sprinkle');badge('sprinkle',lambda p:heart(p,'#f29bab'),24)
# quilt: puffed diamonds with a pearl where the seams meet
y,x=np.mgrid[0:N,0:N]/N;u,v=(x*5+y*5),(x*5-y*5);e=1-np.abs(np.dstack([u,v])%1-.5)*2;h=(e[...,0]*e[...,1])**.35 if 0 else (np.minimum(e[...,0],1)*np.minimum(e[...,1],1))**.4
gy,gx=np.gradient(h);sh=np.clip(.90+.13*h-gy*1.3-gx*.6,.78,1.06)[...,None];g=(np.array(hx('#ffdcdd'))*sh**np.array([.25,1.05,.85])).clip(0,255) # its shadows stay pink
p=Pen(N);p.im=Image.fromarray(np.dstack([g,np.full((N,N),255.)]).astype('u1')).resize((N*Q,N*Q),Image.BICUBIC)
for a in range(11):
    for b in range(11):
        X,Y=(a+b)/10*N,(a-b)/10*N
        if -1<=X<N-1 and -N<Y<N:p.at(X,Y%N,6);p.oval(.15,.2,1,1,'#e8b0b0');p.oval(0,0,1,1,'#fffaf4')
fin(p,'quilt',1);badge('quilt',lambda p:heart(p,'#fffaf4'),22)

p=Pen(N);p.im=swirl(N,N,1,1).convert('RGBA').resize((N*Q,N*Q),Image.BICUBIC);fin(p,'marble',1.5);badge('marble',lambda p:heart(p,'#e8788f'),25)
def flower(p):
    p.line([(.05,.2),(0,1.15)],.10,'#8fae74')
    for u,v,k in((-.35,.75,.6),(.38,.9,-.6)):p.oval(u,v,.32,.14,'#9cbc82',k)
    for a in range(5):z=a*2*math.pi/5;p.oval(.42*math.sin(z),-.3-.42*math.cos(z),.40,.32,'#f191a2',z)
    for a in range(5):z=a*2*math.pi/5;p.oval(.22*math.sin(z),-.3-.22*math.cos(z),.16,.09,'#dc6f86',z+math.pi/2)
    p.oval(0,-.3,.17,.17,'#f8d683')
tile('flower','#fdf3e8',flower,22);badge('flower',lambda p:(p.at(48,60,30),flower(p)))
def bubble(p):
    p.oval(0,0,1,1,'#f9d9ee',0,255);p.oval(.08,.08,.90,.90,'#d8d6f6');p.oval(.12,.16,.78,.76,'#c9ecf0');p.oval(-.38,-.42,.26,.15,'#ffffff',-.7);p.oval(.45,.5,.14,.08,'#ffffff',-.7)
p=Pen(N,'#bfe3e8')
for i,(x,y) in enumerate(SP):p.at(x,y,(30,19,24,14)[i%4]);bubble(p)
for i in range(16):x,y=rng.uniform(0,N,2);p.at(x,y,rng.uniform(3,6));p.oval(0,0,1,1,'#e6f6f8')
fin(p,'bubble')
def duck(p):
    p.oval(.05,.35,.85,.52,'#f8d154');p.poly([(.6,.2),(1.12,-.12),(.85,.6)],'#f8d154');p.oval(-.32,-.35,.48,.46,'#f8d154');p.poly([(-.72,-.42),(-1.12,-.22),(-.70,-.12)],'#f0964f');p.oval(-.45,-.45,.08,.09,'#5a3527');p.oval(.2,.32,.40,.24,'#efbf3d',.2)
badge('bubble',duck,27)
def cup(p,l='#6d83c9'):
    p.oval(0,.72,1,.20,l);p.oval(0,.68,.86,.13,'#dfe6fa');p.oval(.72,.02,.34,.32,l);p.oval(.72,.02,.20,.19,'#fbf7f2');p.poly([(-.78,-.32),(.78,-.32),(.62,.28),(.34,.62),(-.34,.62),(-.62,.28)],l);p.poly([(-.66,-.24),(.66,-.24),(.52,.24),(.28,.52),(-.28,.52),(-.52,.24)],'#eef2fd');p.oval(0,-.32,.78,.16,l);p.oval(0,-.31,.64,.09,'#c9b08f')
    for a in range(5):z=a*2*math.pi/5;p.oval(.13*math.sin(z),.12-.13*math.cos(z),.11,.09,l,z)
def twig(p,l='#7f93d3'):
    p.line([(-.9,.7),(-.2,.1),(.8,-.8)],.09,l)
    for u,v,k in((-.75,.2,1.2),(-.25,-.3,1.2),(.25,-.8,1.2),(-.2,.65,.2),(.3,.1,.2),(.75,-.35,.2)):p.oval(u,v,.32,.15,l,k)
    p.oval(.9,-.9,.16,.16,'#5c73be')
p=Pen(N,'#fbf7f2')
for i,(x,y) in enumerate(SP):p.at(x,y,25 if i%2 else 29,(0 if i%2 else i*1.3));(cup if i%2 else twig)(p)
fin(p,'tea');badge('tea',cup,27)

row_=Image.new('RGBA',(96*12,96))
for i,n in enumerate(NIGHTS):row_.paste(POCKET[n],(96*i,0))
row_.save(OUT+'pocket.webp',quality=90,method=6)

# --- the little pictures of the pattern row: plain first, then the designs (16 x 3 squares of 96). Another name when it changes: dress.js has it too
S=96;sheet=Image.new('RGB',(S*16,S*3),'#fff')
def cell(i,j,im):sheet.paste(im.resize((S,S),Image.LANCZOS),(S*i,S*j))
def flat(c):return Image.new('RGB',(S,S),c)
cell(0,0,flat('#ccabed'));cell(0,1,flat('#db4573'));cell(0,2,flat('#f8c3cf'))
def cut(im,x,y,n):return im.crop((x,y,x+n,y+n))
# x, y, size: one motif each
CUT=dict(b0=(305,190,84),b5=(232,140,150),b8=(284,176,120),b9=(297,181,100),b4=(292,189,110),s8=(137,98,110),berry=(110,150,80),cherry=(105,147,90),bunny=(105,141,90),bear=(105,143,90),night=(95,135,110),cloud=(85,125,130),sprinkle=(0,0,150),quilt=(0,0,150),flower=(110,150,80),bubble=(265,129,110),tea=(105,149,90))
for i,n in enumerate(HOODS):cell(i+1,0,cut(TILE[n],*CUT.get(n,(380,150,240))))
holo=np.zeros((S,S,3));yy,xx=np.mgrid[0:S,0:S]/S
for c,o in enumerate((.02,.36,.68)):holo[...,c]=(.86,.81,.95)[c]+(.13,.12,.02)[c]*np.cos(6.2832*(xx*.8+yy*.9+.12*np.sin(yy*7)+o))
cell(12,0,Image.fromarray((holo*255).clip(0,255).astype('u1')))
for k,n in SKIRTS.items():cell(k,1,cut(TILE[n],*CUT.get(n,(20,20,150))))
for i,n in enumerate(NIGHTS):cell(4+i,2,cut(TILE[n],*CUT.get(n,(0,0,256))))
hs=flat('#fff4ec').resize((384,384));g=ImageDraw.Draw(hs)
for x,y in((96,96),(288,96),(192,230),(0,230),(384,230),(96,364),(288,364)):
    t=np.linspace(0,2*np.pi,60);g.polygon([(x+3.2*16*math.sin(q)**3,y-3.2*(13*math.cos(q)-5*math.cos(2*q)-2*math.cos(3*q)-math.cos(4*q))) for q in t],fill='#f26b8c')
cell(1,2,hs)
st=flat('#ffdb7a');g=ImageDraw.Draw(st)
for x in range(0,S,24):g.rectangle((x,0,x+11,S),fill='#fff4e8')
cell(2,2,st)
gx=np.arange(S)//12%2;m=(gx[:,None]+gx[None])/2;a,b=np.array([168,209,247]),np.array([255,250,244]);cell(3,2,Image.fromarray((b+(a-b)*m[...,None]).astype('u1')))
sheet.save(OUT+'swatch-1.webp',quality=88,method=6)
