# finer materials on everything that has a picture: the picture's alpha says what it is made of (wear/meshy.py): cloth 1, satin .9, patent leather .78, metal .68, glass .56. Pictures without alpha are cloth. And the drink in the hand is always the strawberry banana smoothie. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
import re
s=re.sub(r"'(red|mint)/(coat|plaid|cherry|bow|cape|skirt|bag)\.webp'",r"'\1/\2-2.webp'",s)
r("['ShoePink','boot',240,110,130]","['ShoePink','boot-2',240,110,130]")
r("void main(){vec3 tx=texture(tex,T).rgb;","""// where one stands decides how the shade falls: lightTo = towards the light, shadeOf = its colour and its strength (SPOT below sets them). Pictures that set nothing get soft daylight
#define GLOW (kit>.5?1.:.12) // how much of the highlight is left: the gift kit's dolls, then hair, clothes, shoes, arms and legs in the map. The face keeps all of its own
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
// skin like a fine figure: shade away from the light of the place, a pearl towards it. Eyes, lashes, brows, lips and blush are drawn in patch_face.py
vec3 skin(vec3 c,vec3 n,vec3 V){vec3 m=faceforward(n,-V,n),p=B.xyz;vec3 sun=sunTo();vec4 sh=shadeIs();float d=dot(m,sun)*.5+.5,f=1.-max(dot(m,V),0.);vec2 a=vec2(abs(p.x),p.y);bool head=p.y>1.03&&abs(B.w)<50.;vec3 k0=c*vec3(.992,.847,.804)/mSkin; // the picture as it is on the palest skin, to tell skin from lips and eyes
float own=smoothstep(.03,.12,k0.r-k0.b)*smoothstep(.45,.62,k0.g),s=(head?.95:.90)*(1.-smoothstep(.34,.94,d))+.60*smoothstep(.22,.92,f);
if(head&&p.z>0.)s=s*.85+.46*smoothstep(.14,.32,a.x)+(.28+.42*max(sun.y,0.))*smoothstep(1.125,1.03,p.y);
if(!head)s+=.75*smoothstep(.93,1.,p.y)*(1.-smoothstep(.10,.16,a.x))+.45*smoothstep(.30,.44,p.y)*(1.-smoothstep(.50,.56,p.y))*(1.-smoothstep(.20,.26,a.x));
if(head&&p.z>0.){vec2 q=(p.xy-vec2(0.,1.135))/vec2(.052,.040);s=mix(s,.10,exp(-dot(q,q)*dot(q,q)));}s=clamp(s*sh.a,0.,1.25)*own*(head?.62:.74);c*=mix(vec3(1.),sh.rgb*vec3(.965,.925,.915),s);
// the light itself: a soft pearl where the skin turns to it, on arms, legs and forehead alike
c=mix(c,mix(mSkin*vec3(1.10,1.13,1.14),vec3(1.,.97,.95),smoothstep(.45,.80,mSkin.g)),own*(head?.42:.62*GLOW)*pow(max(dot(m,normalize(sun+V)),0.),head?16.:11.)*(1.-.6*min(s,1.)));
if(!head)c=mix(c,c*vec3(.985,.93,.87),.25*own);return c;}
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
# the light of each place: a high lamp in the dressing room, the same outside by day so that one looks there as one did when dressing, warm glass in the greenhouse, rose at night, a soft front light in the photo booth. It eases over when one walks in
r("function person(o,yaw,","""const SPOT={now:null,sun:[-.62,.72,.50,.975,.855,.80,1.40],glass:[.15,.90,.40,1,.855,.81,.90],night:[-.35,.80,.48,.98,.80,.86,.90]};
const placeLight=(e,inside)=>{let g;const at=[e[0]-S.x,e[2]-S.z],l=hypot(...at)||1,front=(x,y,z,...c)=>[(at[0]*z+at[1]*x)/l,y,(at[1]*z-at[0]*x)/l,...c];
if(studio)g=front(-.22,.55,.83,.98,.865,.835,.85);else if(DR.on)g=front(-.62,.72,.50,.975,.855,.80,1.40);else{const k=(SKY?.tone.dark||0)*(inside?.35:1),a=inside?SPOT.glass:SPOT.sun,x=at[0]/l,z=at[1]/l;g=a.map((v,i)=>v+(SPOT.night[i]-v)*k);const[u,,w]=g;g[0]=x*w+z*u;g[2]=z*w-x*u}
SPOT.now=SPOT.now&&SPOT.room===DR.on&&!still?SPOT.now.map((v,i)=>v+(g[i]-v)*.12):g;SPOT.room=DR.on;const n=SPOT.now;gl.uniform3f(mesh.u.lightTo,n[0],n[1],n[2]);gl.uniform4f(mesh.u.shadeOf,n[3],n[4],n[5],n[6])};
const placeOff=()=>gl.uniform4f(mesh.u.shadeOf,0,0,0,0)+gl.uniform3f(mesh.u.lightTo,0,0,0);
function person(o,yaw,""")
r("gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)if(m!==chMe)draw(m);fabrics();","placeLight(e,inGlass(...mine));gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)if(m!==chMe)draw(m);fabrics();")
r("use(mesh,a.vp,a.eye,0);RG.send();gl.useProgram(mesh.p);","use(mesh,a.vp,a.eye,0);RG.send();gl.useProgram(mesh.p);placeLight(a.eye);")
r("pxH=N;use(mesh,vp,e,0);pxH=0;","pxH=N;use(mesh,vp,e,0);pxH=0;placeOff();")
r("use(mesh,vp,e,0);gl.uniform2f(mesh.u.kitHeight,","use(mesh,vp,e,0);placeOff();gl.uniform2f(mesh.u.kitHeight,",1)
open(d+'/index.html','w').write(s)
