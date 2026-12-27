# five more hairs with drawn strands (the three old ones get strands too), a bonnet, a winter hat and the rabbit bag: hairs-1.js, made by wear/hairs/pack.py, and the pictures in hairs/
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="cream-1.js"></script>','<script src="cream-1.js"></script><script src="hairs-1.js"></script>')
r('<script src="hair3-4.js"></script>','');r('<script src="long-1.js"></script>','') # hairs-1.js has these hairs, with strands
r("const bytes=s=>Uint8Array","const bytes=s=>typeof s!=='string'?s:Uint8Array")
# --- hair: the picture holds the locks' shadow and strands, the tint is the colour in the middle; the hollows go deep and rich instead of grey
r("out vec3 hU;\n","out vec3 hU,hT;\n")
r("T=ht?vec2(-1):uv;hU=vec3(uv,ht?1.:0.);","bool hs=c.a>.1&&c.a<.4&&uv.x>=0.;T=ht||hs?vec2(-1):uv;hU=vec3(uv,ht?1.:hs?2.:0.);")
r("K1=vec4(inks[int(tk.g+.5)]","hT=tr;K1=vec4(inks[int(tk.g+.5)]")
r("G=c.a>.1&&c.a<.9&&!ht?1.:0.;","G=c.a>.1&&c.a<.9&&!ht&&!hs?1.:0.;")
r("strand,coat;in vec3 hU;${FOG}\n","""strand,coat;in vec3 hU,hT;${FOG}
vec3 locks(vec3 n,vec3 V){float g=texture(strand,hU.xy).r,l=dot(hT,vec3(.3,.59,.11)),pale=smoothstep(.55,.9,l);vec3 a=max(hT,vec3(.02)),deep=pow(a,vec3(mix(1.5,2.1,pale)))*mix(.70,.84,pale)*vec3(1.06,.96,.98),hi=mix(a,vec3(1.,.95,.90),mix(.12,.42,l));
vec3 c=g<.55?mix(deep,a,smoothstep(-.06,.55,g)):mix(a,hi,smoothstep(.55,1.,g));float e=1.-max(dot(n,V),0.),s=max(dot(n,normalize(normalize(vec3(-.35,.95,.45))+V)),0.);
c*=mix(.86,1.04,smoothstep(-.5,.7,dot(n,normalize(vec3(-.35,.75,.55)))));return c+mix(vec3(1.,.93,.88),a,.45)*(.13*pow(s,9.)+(.12*pow(s,38.))*smoothstep(.45,.95,g))+a*.10*e*e*e;}
""")
r("vec3 c=hU.z>.5?texture(strand","vec3 c=hU.z>1.5?locks(n,V):hU.z>.5?texture(strand")
# pictures are fetched when something is first drawn. pic: shared by the copies of a hair under the hats
r("if(!m.k)return;if(m.hx){","if(!m.k)return;if(m.pic){picOf(m.pic);m.hx=m.pic.t}if(m.hx){")
r("const CROWD=2100,chBody=","""const picOf=p=>{if(p.t)return p.ok;const R=p.gray?gl.RG:gl.RGBA,at=()=>{gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,p.t)},off=()=>gl.activeTexture(gl.TEXTURE0);p.t=gl.createTexture();at();gl.texImage2D(gl.TEXTURE_2D,0,p.gray?gl.RG8:gl.RGBA,1,1,0,R,gl.UNSIGNED_BYTE,p.gray?new Uint8Array([140,128]):new Uint8Array([...p.rgb,255]));off();
return p.ok=new Promise(done=>{const go=n=>{const im=new Image;im.onload=()=>{at();gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,p.gray?gl.RG8:gl.RGBA,R,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);off();DR.again?.();done()};im.onerror=()=>n?setTimeout(go,4000,n-1):done();im.src=p.f};go(3)})};
/* the forehead had the old fringe's shadow painted on it */
{const m=MODELS.ChBody,p=new Float32Array(bytes(m.p)),u=new Float32Array(bytes(m.u)),n=new Int8Array(bytes(m.n)),c=new Uint8Array(bytes(m.c));for(let i=0;i<p.length/3;i++)if(u[i*2]>=0&&u[i*2]<.5&&p[i*3+1]>1.1&&abs(n[i*4+3])<1){const k=clamp((p[i*3+1]-1.33)/.07,0,1);for(let j=0;j<3;j++)c[i*4+j]+=(max(c[i*4+j],[130,127,127][j])-c[i*4+j])*k}m.c=c.buffer}
/* hair under a hat (0 bonnet, 1 winter hat): pressed into the lining, the fringe free in the opening, tails free below; big buns move out to the hat's sides. ROOM: how far hair may stand off the head in every direction */
const ROOM=HAIRS.room,RW=96,RH=48,room=(t,x,y,z)=>{const l=hypot(x,y,z)||1,a=(Math.atan2(x,z)+Math.PI)/6.283185*RW-.5,b=clamp((Math.asin(y/l)+Math.PI/2)/Math.PI*RH-.5,0,RH-1),i=Math.floor(a),j=min(RH-2,Math.floor(b)),u=a-i,v=b-j,g=(i,j)=>t.charCodeAt(j*RW+(i+RW)%RW);return(g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v},
BUNS={3:{x:.30,y:.3,t:1.32,d:.02},4:{x:.20,y:1.20,both:1,d:.06,u:-.05},5:{x:.19,y:1.12,d:.085,u:-.02,f:-.09,far:1},7:{x:.26,y:.7,both:1,d:.055,u:-.03}};
/* the winter hat was made too big: it comes in towards the head, the ribbon under the chin stays */
const SNUG=.875;{const m=MODELS.HatWin,p=new Float32Array(new Uint8Array(bytes(m.p)).slice().buffer);for(let i=0;i<p.length;i+=3){const k=clamp((p[i+1]-1.0)/.16,0,1),s=1-(1-SNUG)*k*k*(3-2*k);p[i]*=s;p[i+1]=1.27+(p[i+1]-1.27)*s;p[i+2]=.05+(p[i+2]-.05)*s}MODELS.HatWin={...m,p:p.buffer}}
const tuck=(m,k,h)=>{const head=atob(ROOM.head),hat=atob(ROOM[h?'win':'bon']),B=BUNS[k],p=new Float32Array(m.p.slice(0)),c=new Uint8Array(m.c),sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},snug=(v,R)=>h&&v>.01?1/max((R+1/v)*SNUG-R-.008,.010):v;
for(let i=0;i<p.length/3;i++){if(c[i*4+3]>99)continue;const o=[p[i*3],p[i*3+1],p[i*3+2]],x=o[0],y=o[1]-1.33,z=o[2]-.05,r=hypot(x,y,z)||1e-4,R=room(head,x,y,z)/400,v=snug(room(hat,x,y,z)/3,R)*sm(.93,1.06,o[1]),e=r-R,t=e>0&&v>.01?(R+(1-Math.exp(-e*v))/v)/r:1,q=[x*t,1.33+y*t,.05+z*t];
if(B){const sd=o[0]<0?-1:1,w=B.far?(sd>0?sm(.09,.17,e)*sm(.12,.2,o[0])*sm(B.y-.08,B.y+.04,o[1]):0):B.both||sd>0?sm(B.x-.03,B.x+.04,abs(o[0]))*(1-sm(.30,.40,o[2]))*sm(B.y-.08,B.y+.04,o[1])*(B.t?1-sm(B.t-.05,B.t+.05,o[1]):1):0;if(w){const v=[o[0]+sd*(B.d+(h?B.both?.10:.04:0)),o[1]+(B.u||0)-(h&&B.both?.03:0),o[2]+(B.f||0)];for(let n=0;n<3;n++)q[n]=q[n]*(1-w)+v[n]*w}}
p.set(q,i*3)}return{...m,p:p.buffer}};
const CROWD=2100,chBody=""")
# --- which hair a look wears; the ones under a hat are made the first time somebody puts them on
r("const M={calls:0,","""const HAIR=[chLong,chHair,chBraid,...[4,5,6,7,8].map(n=>load('ChHair'+n,61))],HAIRFAR=[chLongFar,chHairFar,chLongFar,chLongFar,chHairFar,chHairFar,chHairFar,chLongFar],HATS=5,hatOf=l=>l.head>=HATS&&l.top!==10?l.head-HATS:-1,HATTED={}; // the jar costume has its lid on the head
HAIR.forEach((m,i)=>m.pic={f:`hairs/${i}.webp`,gray:1});folk.push(...HAIR.slice(3));
const hairFor=l=>{const h=hatOf(l),k=l.hair+'/'+h;if(h<0)return HAIR[l.hair];if(!HATTED[k]){const n='ChHair'+(l.hair===1?'':l.hair?l.hair+1:2);MODELS.Hatted=tuck(MODELS[n],l.hair,h);folk.push(HATTED[k]=load('Hatted',61));HATTED[k].pic=HAIR[l.hair].pic}return HATTED[k]};
const M={calls:0,""")
r("[chLong,chHair,chBraid][l.hair]","HAIR[l.hair]",3) # card, doll, photo booth
r("(far?[chLongFar,chHairFar,chLongFar]:[chLong,chHair,chBraid])[l.hair]","far&&hatOf(l)<0?HAIRFAR[l.hair]:hairFor(l)")
r("own?[chLong,chHair,chBraid][DR.L.hair]:","own?hairFor(DR.L):")
r("y=foot(l),hair=HAIR[l.hair]","y=foot(l),hair=hairFor(l)")
r("for(const k of ['top','lid','arm','bot'])","for(const k of ['top','lid','arm','bot',...(hatOf(l)<0?[]:['head'])])")
r("const all=[...folk,...wears,myArm,myNeck,myLeg,...jarArm];","const all=()=>[...folk,...wears,myArm,myNeck,myLeg,...jarArm];")
r("for(const m of all)m.k=0;","for(const m of all())m.k=0;");r("for(const m of all)if(m.k)upload(m);","for(const m of all())if(m.k)upload(m);")
# own ribbons and pins of the new hairs show until something else is worn in their place
r("hair.d[15]=l.hair<2?-1.25:-1.05;","hair.d[15]=l.hair<2?-1.25:l.hair===2?-1.05:1;") # the doll in the gift kit has nothing else on
r("else if(l.head)hh.d[hh.k*20-5]=-1.05;","else if(l.head&&!(l.hair===3&&l.head<HATS))hh.d[hh.k*20-5]=l.hair>3&&(l.head===1||l.head===3)?-1.15:-1.05;") # -1.15: a strawberry or a ribbon only takes the place on its own side
r("if(m[3].w<-1.02&&c.a>.5&&p.y>1.2)q","if(m[3].w<-1.02&&c.a>.5&&p.y>1.2&&(abs(m[3].w+1.15)>.04||p.x>0.))q")
r("if(l.top===10)l={...l,bag:0};","if(l.top===10)l={...l,bag:0,head:l.head<HATS?l.head:0};")
# a card shows a pin the way it sits on the long hair, where it faces the front
r("const n=wearOf(k==='hair'?'head':k,l),","const n=wearOf(k==='hair'?'head':k,k==='head'&&l.hair>2?{...l,hair:0}:l),")
# --- things to wear
r("for(const k of ['PinStar0',","for(const k of [...[3,4,5,6,7].flatMap(n=>['PinStar'+n,'PinBow'+n,'Mask'+n,'JarLid'+n]),'HatBon','HatWin','BagBunny','PinStar0',")
r("...[1,2,3].flatMap(b=>[0,1,2,3,4]","...[1,2,3,4].flatMap(b=>[0,1,2,3,4]")
r("'Mask'+l.hair],bag:['','BagLips','BagHeart','BagMoon']","'Mask'+l.hair,'HatBon','HatWin'],bag:['','BagLips','BagHeart','BagMoon','BagBunny']")
r("...[1,2,3].map(b=>'Chain'","...[1,2,3,4].map(b=>'Chain'")
r("strands(WEAR.Shearling,'cream-1.webp');","strands(WEAR.Shearling,'cream-1.webp');for(const[k,f,...rgb]of[['HatBon','bon',222,164,52],['HatWin','win-2',58,98,98],['BagBunny','bun',230,204,178]])WEAR[k].pic={f:`hairs/${f}.webp`,rgb};/* rgb: until the picture is there *//* the gift kit waits for the pictures it needs */DRpics=l=>Promise.all([HAIR[l.hair],WEAR[wearOf('head',l)],WEAR[wearOf('bag',l)]].map(m=>m?.pic&&picOf(m.pic)));")
r("const WEAR={};for(","let DRpics;const WEAR={};for(")
r("DR.shot=shot;","DR.shot=shot;DR.pics=DRpics;")
r("[.15,1.59,.39,.84]]","[.15,1.59,.39,.84],...HAIRS.berry.map(b=>[...b,1])]")
open(d+'/index.html','w').write(s)
