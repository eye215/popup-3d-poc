# finer materials on everything that has a picture: the picture's alpha says what it is made of (wear/meshy.py): cloth 1, satin .9, patent leather .78, metal .68, glass .56. Pictures without alpha are cloth. And the drink in the hand is always the strawberry banana smoothie. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
import re
s=re.sub(r"'(red|mint)/(coat|plaid|cherry|bow|cape|skirt|bag)\.webp'",r"'\1/\2-2.webp'",s)
r("['ShoePink','boot',240,110,130]","['ShoePink','boot-2',240,110,130]")
r("void main(){vec3 tx=texture(tex,T).rgb;","""// where one stands decides how the shade falls: lightTo = towards the light, shadeOf = its colour and its strength (SPOT below sets them). Pictures that set nothing get soft daylight
uniform vec3 lightTo;uniform vec4 shadeOf;vec3 sunTo(){return dot(lightTo,lightTo)<.1?normalize(vec3(-.45,.72,.55)):normalize(lightTo);}vec4 shadeIs(){return shadeOf.a<.01?vec4(1.,.835,.830,1.):shadeOf;}
vec3 fine(vec3 c,float al,vec3 n,vec3 V){float base=step(1.01,al)*step(al,1.03); // the white starting clothes: the shade of the place, never grey. All other clothes get their shade in patch_tone
vec3 m=faceforward(n,-V,n),L=base>.5?sunTo():normalize(vec3(-.5,.68,.54)),R=reflect(-V,m);float d=dot(m,L)*.5+.5,nv=max(dot(m,V),0.),f=1.-nv,g=smoothstep(1.,.79,al),me=smoothstep(.75,.69,al),gl=smoothstep(.65,.58,al);
vec3 deep=pow(max(c,vec3(.01)),vec3(1.22,1.30,1.26))*vec3(.86,.80,.84);
vec3 cl=mix(mix(deep,c*mix(vec3(1.),shadeIs().rgb*vec3(.985,.95,.95),.68*min(shadeIs().a,1.3))*vec3(.985,.985,1.),base*smoothstep(.70,.88,min(c.r,min(c.g,c.b)))),c*mix(1.05,.985,smoothstep(.82,.97,min(c.r,min(c.g,c.b)))),smoothstep(.18+.20*base,.92+.10*base,d));cl+=(c*.30+.035)*f*f*f*smoothstep(.25,.9,d);
float box=smoothstep(.80,.93,dot(R,L)),strip=smoothstep(.90,1.,dot(R,normalize(vec3(.80,.30,.52))));
vec3 en=mix(deep*.92,c*1.08,smoothstep(.12,.80,d))+vec3(1.,.95,.92)*(.40*box+.10*strip+.30*f*f*f*smoothstep(-.3,.6,R.y));
vec3 go=mix(c*.62,c*1.12,smoothstep(-.5,.55,R.y))+vec3(1.,.93,.76)*(.60*box+.22*strip);
vec3 ir=.5+.5*cos(6.283*(f*.9+m.y*.25)+vec3(0.,2.1,4.2)),gs=mix(c*1.04,vec3(1.,.985,1.),.62*smoothstep(.25,.95,f))+(ir-.5)*.10*smoothstep(.05,.6,f)+vec3(1.)*(.55*box+.20*strip);
return mix(mix(mix(cl,en,g),go,me),gs,gl);}
// for what is plain: cables, quilting, velvet, embroidered snowflakes
float cable(vec2 q,float w){float u=fract(q.x/.115)-.5,a=q.y/.115*6.2832,s=sin(a)*.13,o=step(0.,cos(a)),A=max(0.,1.-pow(abs(u-s)/.135,2.)),Bb=max(0.,1.-pow(abs(u+s)/.135,2.)),h=sqrt(max(A*mix(.72,1.,o),Bb*mix(1.,.72,o)));return mix(1.,mix(.76,1.06,h),smoothstep(.36,.27,abs(u))*(1.-smoothstep(.10,.30,w/.115)));}
float quilt(vec2 q,float w){vec2 f=vec2(q.x+q.y,q.x-q.y)/.105,g=abs(f-floor(f+.5));return mix(1.,.86+.16*smoothstep(0.,.42,min(g.x,g.y)),1.-smoothstep(.12,.4,w/.105));}
vec3 warm(float k){return pow(vec3(max(k,.01)),vec3(.62,1.04,1.10));}
float seg(vec2 p,vec2 a,vec2 b){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.));}
float flake(vec2 p,float w){float a=atan(p.x,p.y),k=1.0472;a=abs(mod(a+k*.5,k)-k*.5);vec2 q=length(p)*vec2(sin(a),cos(a));float d=min(seg(q,vec2(0.),vec2(0.,1.)),min(seg(q,vec2(0.,.52),vec2(.27,.80)),seg(q,vec2(0.,.27),vec2(.17,.44))));return 1.-smoothstep(.075-w*.5,.075+w*.8,d);}
// the eyes and the mouth, shaded like the figures: a full brown lash line, a shade of the lid on the white, an iris that is deep above and clear below, a soft shade round
// the lid and under the lip. In the units of the drawn face (800 wide), from the middle of the iris, x outwards, y down; it steps aside as the lid comes down
vec3 features(vec3 c,vec3 p,float red){bool rt=p.x>0.;float lid=mood>0.?(rt?eyes.y:eyes.x):0.,open=1.-smoothstep(.08,.45,lid);vec2 e=vec2((abs(p.x)-.1321)*1522.,(1.2320-p.y)*1522.);float w=max(fwidth(e.x),fwidth(e.y))*1.15+1.;
vec2 g=mood>0.?vec2(rt?eyes.z:-eyes.z,-eyes.w)*vec2(22.,14.):vec2(0.),o=(e-vec2(17.,-1.))/vec2(113.,93.);float L=length(o),d=(L-1.)*100.,th=atan(-o.y,o.x),up=smoothstep(-.10,.25,th)*(1.-smoothstep(2.25,2.75,th)),ri=length((e-g)/vec2(89.,88.)),
in0=1.-smoothstep(-w,w,d),iris=(1.-smoothstep(1.-w*.012,1.+w*.012,ri))*in0,lo=min(c.r,min(c.g,c.b)),pale=smoothstep(.42,.66,lo),v=(e.y-g.y)/88.;
// iris
vec3 ic=c*mix(vec3(1.),vec3(.74,.62,.68),(1.-smoothstep(-.95,.10,v))*(1.-pale));ic=mix(ic,mix(ic,vec3(1.,.93,.94),.42),smoothstep(.05,.95,v)*(1.-smoothstep(.80,1.,ri)));ic*=mix(vec3(1.),vec3(.84,.70,.74),smoothstep(.91,1.,ri)*(1.-.45*smoothstep(0.,.9,v)));c=mix(c,ic,iris*open);
// the white of the eye
float wh=in0*(1.-iris)*pale;c=mix(c,c*vec3(1.,.955,.94)*mix(vec3(1.),vec3(.90,.80,.80),1.-smoothstep(-80.,0.,e.y)),wh*open);
// round the lid
float out0=1.-in0;c*=mix(vec3(1.),vec3(.90,.62,.60),out0*open*(.07*up*exp(-max(d,0.)/3.)));
c=mix(c,mSkin*vec3(.80,.52,.56),.12*open*(1.-up)*smoothstep(-4.-w,-3.,d)*(1.-smoothstep(-2.,w,d)));
vec2 ic2=(e-vec2(-104.,28.))/vec2(9.,13.);c=mix(c,min(mSkin*1.18,vec3(1.,.965,.945)),.50*open*exp(-dot(ic2,ic2)));
// lashes: one smooth line, thin at the nose, fuller outwards, with three neat tips
vec3 tp=max(vec3(0.),1.-abs(vec3(th)-vec3(.16,.44,.74))/vec3(.13,.115,.10));tp*=tp;float th0=1.+mix(7.5,2.2,smoothstep(.30,1.60,th)),tip=dot(tp,vec3(20.,16.,11.)),lash=smoothstep(-5.-w,-5.+w,d)*(1.-smoothstep(th0+tip-w,th0+tip+w,d))*up;
c=mix(c,vec3(.53,.325,.295),lash*open*.88);
// the mouth
vec2 m=vec2(p.x*1522.,(1.1256-p.y)*1522.);float sh=1.-min(mood,1.),lip=red*exp(-dot(m/vec2(50.,34.),m/vec2(50.,34.)));vec2 u=(m-vec2(0.,34.))/vec2(34.,11.),k=(vec2(abs(m.x),m.y)-vec2(40.,-2.))/vec2(13.,10.);
c*=mix(vec3(1.),vec3(.95,.70,.68),sh*(.55*exp(-dot(u,u))+.40*exp(-dot(k,k)))*(1.-lip));c*=mix(vec3(1.),vec3(.96,.78,.82),lip*(1.-smoothstep(-22.,6.,m.y)));vec2 hl=(m-vec2(0.,13.))/vec2(13.,5.);c+=vec3(.16,.14,.14)*lip*sh*exp(-dot(hl,hl));return c;}
// skin like a fine figure: peach under the fringe, along the cheeks and the jaw, a clear blush. The shade runs on around the eyes
// (leaving them out drew white patches there); only what is white or drawn in the eye itself keeps its colour
vec3 skin(vec3 c,vec3 n,vec3 V){vec3 m=faceforward(n,-V,n),p=B.xyz;vec3 sun=sunTo();vec4 sh=shadeIs();float d=dot(m,sun)*.5+.5,f=1.-max(dot(m,V),0.);vec2 a=vec2(abs(p.x),p.y);bool head=p.y>1.03&&abs(B.w)<50.;vec3 k0=c*vec3(.992,.847,.804)/mSkin; // the picture as it is on the palest skin, to tell skin from lips and eyes
// the picture of the body has a stain in the skin round the mouth
if(head&&p.z>.2){vec2 q=vec2(p.x,p.y-1.131)*1522./vec2(86.,50.);c=mix(c,mSkin,(1.-min(mood,1.))*(1.-smoothstep(.72,1.1,length(q)))*(1.-smoothstep(.20,.32,k0.r-k0.g)));
// the thin scribbled lashes of the picture go, above and below: features() draws one clean line
float lid=mood>0.?(p.x>0.?eyes.y:eyes.x):0.,l=(length((vec2((abs(p.x)-.1321)*1522.,(1.2320-p.y)*1522.)-vec2(17.,-1.))/vec2(113.,93.))-1.)*100.;
vec3 clean=vec3(mSkin.r,mix(mSkin.gb,min(c.gb/max(c.r,.01)*mSkin.r,mSkin.gb),.55));
c=mix(c,clean,(1.-smoothstep(.08,.45,lid))*smoothstep(-2.,3.,l)*(1.-smoothstep(36.,48.,l))*max(1.-smoothstep(4.,14.,l),smoothstep(.02,.08,mSkin.r-c.r)));}
k0=c*vec3(.992,.847,.804)/mSkin;float own=smoothstep(.03,.12,k0.r-k0.b)*smoothstep(.45,.62,k0.g),s=(head?.95:.90)*(1.-smoothstep(.34,.94,d))+.60*smoothstep(.22,.92,f);
if(head&&p.z>0.)s=s*.85+.46*smoothstep(.14,.32,a.x)+(.28+.42*max(sun.y,0.))*smoothstep(1.125,1.03,p.y);
if(!head)s+=.75*smoothstep(.93,1.,p.y)*(1.-smoothstep(.10,.16,a.x))+.45*smoothstep(.30,.44,p.y)*(1.-smoothstep(.50,.56,p.y))*(1.-smoothstep(.20,.26,a.x));
if(head&&p.z>0.){vec2 q=(p.xy-vec2(0.,1.135))/vec2(.052,.040);s=mix(s,.10,exp(-dot(q,q)*dot(q,q)));}s=clamp(s*sh.a,0.,1.25)*own*(head?1.:.74);c*=mix(vec3(1.),sh.rgb*vec3(.965,.925,.915),s);
// the light itself: a soft pearl where the skin turns to it, on arms, legs and forehead alike
c=mix(c,mix(mSkin*vec3(1.10,1.13,1.14),vec3(1.,.97,.95),smoothstep(.45,.80,mSkin.g)),own*(head?.42:.62)*pow(max(dot(m,normalize(sun+V)),0.),head?16.:11.)*(1.-.6*min(s,1.)));
if(head&&p.z>.05){vec2 k=(a-vec2(.198,1.128))/vec2(.072,.046);c=mix(c,c*vec3(1.,.72,.77),.78*own*exp(-dot(k,k)));vec2 t=(p.xy-vec2(0.,1.165))/.017;
// highlighter: a pearl on the cheekbones, the bridge and tip of the nose, the middle of the brow and the chin
vec2 h1=a-vec2(.232,1.178);h1=vec2(dot(h1,vec2(.80,.60)),dot(h1,vec2(-.60,.80)))/vec2(.040,.013);vec2 h2=(p.xy-vec2(0.,1.205))/vec2(.0085,.036),h3=(p.xy-vec2(0.,1.345))/vec2(.085,.050),h4=(p.xy-vec2(0.,1.068))/vec2(.030,.013);t*=1.5;
float hi=own*(.62*exp(-dot(h1,h1))+.34*exp(-dot(h2,h2))+.72*exp(-dot(t,t))+.30*exp(-dot(h3,h3))+.34*exp(-dot(h4,h4)));c=mix(c,mix(mSkin*vec3(1.12,1.14,1.15),vec3(1.,.965,.945),smoothstep(.45,.80,mSkin.g)),min(hi,.8));if(p.z>.2)c=features(c,p,smoothstep(.16,.36,k0.r-k0.g));}
else if(!head)c=mix(c,c*vec3(1.,.86,.86),.25*own);return c;}
void main(){vec3 tx=texture(tex,T).rgb;""")
r("if(H>0.){float q=H*64.,","if(kit<.5&&hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);\nif(H>0.){float q=H*64.,")
r("shoe:'heart'}[k],v)","shoe:'patent'}[k],v)")
# the shearling's colours: its picture shared unit 9 with the laughing face, which painted every colour yellow. It gets a unit of its own
r("on=()=>{gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,t)}","on=()=>{gl.activeTexture(gl.TEXTURE12);gl.bindTexture(gl.TEXTURE_2D,t)}")
r("gl.uniform1i(mesh.u.coat,9)","gl.uniform1i(mesh.u.coat,12)")
# the drink
r("if(own)wear(o,DR.L,bd,h,y,yaw,l,wk,!!SM.held&&!both(S))}","if(own){const mine=!SM.held&&DR.L.hand===1&&!both(S)&&SM.room();wear(o,DR.L,bd,h,y,yaw,l,wk,mine||!!SM.held&&!both(S));if(mine)SM.give(bd)}}")
# what has no picture: the first clothes of the map. fab says what a worn thing is made of, the same numbers; on the body itself the part does
r("uniform float doll,me,kit;","uniform float doll,me,kit,fab;float PT=-1.;")
r("vec3 wear(vec3 c,vec3 raw){","vec3 wear(vec3 c,vec3 raw){PT=-1.;")
r("if(mHide.z==5.)return mSkin;","PT=part;if(mHide.z==5.)return mSkin;")
r("if(kit<.5&&hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);","""if(kit<.5&&hU.z>.5&&hU.z<1.5&&me<.5)c=fine(c,texture(strand,hU.xy).a,n,V);
else if(kit<.5&&me<.5&&fab>0.&&hU.z<.5){vec2 q=vec2(atan(B.x,B.z-.15)*.27,B.y);if(fab>1.15&&K1.w<.5)c*=warm(quilt(q,pix()));c=fine(c,fab,n,V);if(fab>1.05&&fab<1.15){float f=1.-max(dot(faceforward(n,-V,n),V),0.);c=c*mix(.80,1.,f)+(c*.9+.05)*f*f*.55;}}
else if(me>.5&&kit<.5){if(PT==1.){float w=pix();vec2 q=vec2(atan(B.x,B.z-.15)*.27,B.y)*.42;float hi=max(tx.r,max(tx.g,tx.b)),ac=smoothstep(.22,.42,(hi-min(tx.r,min(tx.g,tx.b)))/max(hi,.01)),kn=mix(1.,mix(.86,1.04,knit(q)),1.-smoothstep(.35,.9,w*76.));if(mPat.x<.5&&B.y<1.0)kn*=mix(cable(q/.42,w),1.,ac);c=fine(c*warm(mix(kn,1.,ac)),mix(1.,.9,ac),n,V);}
else if((PT==5.||PT==6.)&&T.x>=0.&&T.x<.5)c=skin(c,n,V);
else if(PT==9.){float fl=0.;if(mPat.y<.5&&mHide.w<.5){float an=atan(B.x,B.z-.15),k=6.2832/11.;fl=flake(vec2((mod(an,k)-k*.5)*.33,B.y-.60)/.066,pix()/.066);}c=fine(c,.95,n,V);c=mix(c,vec3(1.,.985,.975)*(.90+.10*dot(n,normalize(vec3(-.5,.68,.54)))),fl*.92);}else if(PT==2.){float hi=max(tx.r,max(tx.g,tx.b));c=mix(fine(c,1.,n,V),fine(c,.80,n,V),smoothstep(.16,.32,(hi-min(tx.r,min(tx.g,tx.b)))/max(hi,.01)));}}""")
r("wears.forEach(draw)","fabrics()",2)
r("function person(o,yaw,","""const FAB=[[/^Chain[45]/,1],[/^BotFrill/,1.1],[/^(Pj|SetPj)/,1.2],[/^Chain/,.68],[/^ShoeBoots|^BootsLow/,.80],[/^BagLips|^Pin(?!Bow)/,.80],[/^BagMoon/,.86],[/^PinBow/,.9],[/^BagHeart/,.58],[/^Hand(Berry|Banana)|^Jar/,.86]];let fabOf=null;
const fabrics=()=>{if(!fabOf||fabOf.size!==wears.length)fabOf=new Map(wears.map(m=>[m,(FAB.find(f=>f[0].test(Object.keys(WEAR).find(k=>WEAR[k]===m)||''))||[0,1])[1]]));for(const m of wears){if(!m.k)continue;gl.uniform1f(mesh.u.fab,fabOf.get(m)||1);draw(m)}gl.uniform1f(mesh.u.fab,0)};
function person(o,yaw,""")
# the light of each place: a high lamp in the dressing room, the sun outside, warm glass in the greenhouse, rose at night, a soft front light in the photo booth. It eases over when one walks in
r("function person(o,yaw,","""const SPOT={now:null,sun:[-.62,.62,.48,1,.82,.80,1.05],glass:[.15,.90,.40,1,.855,.81,.90],night:[-.35,.80,.48,.98,.80,.86,.90]};
const placeLight=(e,inside)=>{let g;const at=[e[0]-S.x,e[2]-S.z],l=hypot(...at)||1,front=(x,y,z,...c)=>[(at[0]*z+at[1]*x)/l,y,(at[1]*z-at[0]*x)/l,...c];
if(studio)g=front(-.22,.55,.83,1,.83,.83,.85);else if(DR.on)g=front(-.62,.72,.50,1,.80,.785,1.40);else{const k=(SKY?.tone.dark||0)*(inside?.35:1),a=inside?SPOT.glass:SPOT.sun,x=at[0]/l,z=at[1]/l;g=a.map((v,i)=>v+(SPOT.night[i]-v)*k);const[u,,w]=g;g[0]=x*w+z*u;g[2]=z*w-x*u}
SPOT.now=SPOT.now&&SPOT.room===DR.on&&!still?SPOT.now.map((v,i)=>v+(g[i]-v)*.12):g;SPOT.room=DR.on;const n=SPOT.now;gl.uniform3f(mesh.u.lightTo,n[0],n[1],n[2]);gl.uniform4f(mesh.u.shadeOf,n[3],n[4],n[5],n[6])};
const placeOff=()=>gl.uniform4f(mesh.u.shadeOf,0,0,0,0)+gl.uniform3f(mesh.u.lightTo,0,0,0);
function person(o,yaw,""")
r("gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)if(m!==chMe)draw(m);fabrics();","placeLight(e,inGlass(...mine));gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)if(m!==chMe)draw(m);fabrics();")
r("use(mesh,a.vp,a.eye,0);RG.send();gl.useProgram(mesh.p);","use(mesh,a.vp,a.eye,0);RG.send();gl.useProgram(mesh.p);placeLight(a.eye);")
r("pxH=N;use(mesh,vp,e,0);pxH=0;","pxH=N;use(mesh,vp,e,0);pxH=0;placeOff();")
r("use(mesh,vp,e,0);gl.uniform2f(mesh.u.kitHeight,","use(mesh,vp,e,0);placeOff();gl.uniform2f(mesh.u.kitHeight,",1)
open(d+'/index.html','w').write(s)
