# picking fruit and making the drink: a lilac evening instead of the dark of the night (EVE in fireworks/daylight.js), and the shop's dark reds turn into a light pink. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("if(p.truck&&!TK.on)continue;","if(p.truck&&!TK.on)continue;gl.uniform1f(mesh.u.berry,p.m===parts[0].m||p.m===parts[1].m?-1:0);")
r("SKY.begin(DR.on||S.view==='top')","const cosy=max(SM.on?SM.cam:SM.out||0,SM.fp||0);SKY.begin(DR.on||S.view==='top',cosy)")
r("uniform float lampOn,deep;","uniform float lampOn,deep,rosy,blush;")
r("vec3 haze(vec3 c,vec3 w){c=lamplit(c,w);","vec3 haze(vec3 c,vec3 w){if(blush>.01){float l=dot(c,vec3(.36,.36,.28)),n=1.-smoothstep(.25,.45,c.r-max(c.g,c.b));c=mix(c,mix(vec3(.74,.36,.52),vec3(1.05,.86,.875),smoothstep(.05,.98,l)),n*blush);}if(rosy>.01){float q=smoothstep(.22,.5,c.r-max(c.g,c.b)),l=dot(c,vec3(.45,.35,.2));c=mix(c,mix(c+(1.-c)*c*.55,mix(vec3(.98,.47,.65),vec3(1.,.70,.80),smoothstep(.18,.55,l)),q),rosy);}c=lamplit(c,w);")
r("if(shopOn)partsOf(false);","if(shopOn){gl.uniform1f(mesh.u.rosy,S.view==='walk'||SM.on?min(1,cosy)*(SM.on||SM.out?1:0):0);gl.uniform1f(mesh.u.blush,SM.on||S.view!=='walk'?0:SM.fp||0);partsOf(false);gl.uniform1f(mesh.u.rosy,0);gl.uniform1f(mesh.u.blush,0)}")
# the garden of the greenhouse comes from smoothie.js: planters, leaves, palms and bananas. The two hands of bananas hang at the front of each palm
r("shopSet('Planter',0,0,PL.pot,{two:true});","")
r("upload(m);shopParts.push({m,mode:0,g:.06,two:true});\n  P.length","\n  P.length")
r("shopParts.push({m:handM,mode:0,g:.06,two:true})}","}")
r("for(let r=0;r<2;r++)hands.push({x:X+.17*k*cos(w),y:shop.y+y+(1.39-r*.15)*k,z:Z-.17*k*sin(w),yaw:w+r*.5,k:k*(1+.1*r),pot:[X,Z]})","for(let r=0;r<2;r++){const b=shop.yaw+a-PI/2+(r?1.15:-1.05);hands.push({x:X+.13*k*cos(b),y:shop.y+y+(1.36-r*.05+(y>.03?.20:0))*k,z:Z-.13*k*sin(b),yaw:b,k:k*1.05,pot:[X,Z]})}")
r("  const partsOf=glass=>","  SM.shopOn=shopOn&&(top||seen(shop.x,shop.z,12));const partsOf=glass=>")
r("gl.bufferSubData(gl.ARRAY_BUFFER,0,sd,0,ns*4);use(blob","if(SM.shade){const[x,z,q]=SM.shade;sd.set([x,z,q,shop.y+.04],ns*4);ns++}gl.bufferSubData(gl.ARRAY_BUFFER,0,sd,0,ns*4);use(blob")
# one marbling for every smoothie (blender, cup, the big cup on the roof): strawberry, banana and cream run into each other with soft edges
i=s.index("float ba=smoothstep(.45,.53");j=s.index("c=mode>=9?mm*c:",i)
s=s[:i]+"vec3 mm=marble((mode==6?vec2(1.7,.9):mode==10&&dot(W.xz,W.xz)>225.?vec2(3.1,1.2):vec2(0.))+p*(mode==6?1.08:mode==10?dot(W.xz,W.xz)>225.?W.y>3.3?2.3:9.:2.1:1.9));"+s[j:]
r("vec3 haze(vec3 c,vec3 w){","""vec3 haze(vec3 c,vec3 w){if(berry<-.5)c=c*vec3(1.10,.99,1.02)+vec3(.05,.01,.025);if(berry>.5){float q=smoothstep(.20,.38,c.r-max(c.g,c.b))*(1.-smoothstep(.03,.14,c.g-c.b)),l=dot(c,vec3(.4,.35,.25));c=mix(c,mix(vec3(.88,.17,.43),vec3(1.,.44,.63),smoothstep(.12,.55,l)),q);}""")
r("deep,rosy,blush;","deep,rosy,blush,berry;")
r("void main(){vec3 tx=texture(tex,T).rgb;","""vec3 marble(vec2 p){vec2 w=vec2(noise(p*.8+3.7),noise(p*.8+17.3))-.5;p+=w*1.5;float a=noise(p*.9+31.),b=noise(p*.8+5.);vec3 c=mix(vec3(1.,.40,.50),vec3(1.,.56,.62),smoothstep(.25,.75,b));c=mix(c,vec3(1.,.80,.27),smoothstep(.53,.79,a));float d=(a-.51)/.139;return mix(c,vec3(1.,.93,.87),exp(-d*d)*smoothstep(.25,.7,noise(p*.7+44.))*.9);}
void main(){vec3 tx=texture(tex,T).rgb;""")
# wine red things become strawberry pink (fruit keeps its red)
r("&&!(p.roof&&noRoof)){","&&!(p.roof&&noRoof)){gl.uniform1f(mesh.u.berry,p.haze?2:p.mode||p.red?0:1);")
r("draw(p.m)}gl.enable(gl.CULL_FACE)}","draw(p.m)}gl.uniform1f(mesh.u.berry,0);gl.enable(gl.CULL_FACE)}")
r("if(!room)[tree,far,mound,bench,lamp].forEach(draw);","if(!room){[tree,far,mound].forEach(draw);gl.uniform1f(mesh.u.gloss,.45);[bench,lamp].forEach(draw)}")
r("draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}","draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}gl.uniform1f(mesh.u.berry,0);")
r("shopSet('PLamp',0,.06,l,o)","shopSet('PLamp',0,.4,l,{...o,red:true})")
r("rework('Lamp',","0&&rework('Lamp',")
# the smoothie shop (shop.js): one horseshoe counter in place of each stall; the player's place is the middle seat of the right one
r("const shop={x:sin(PI*.78)","{const P=SHOP.place,keep=P.lamp.filter(l=>l[1]>=2);P.ct=STORE.one;P.blend=STORE.blend;P.cup=STORE.cupAt;P.bowl=STORE.bowl;P.lamp=[...STORE.lamp,...keep];SHOP.arc=STORE.rings;SHOP.cust=STORE.cust;P.pot[4][0]=P.cap[3][0]=2.9;P.pot[0][0]=P.cap[0][0]=-2.9;P.pot[0][2]=P.cap[0][2]=P.pot[4][2]=P.cap[3][2]=10.3}\nconst shop={x:sin(PI*.78)")
r("shopSet('Counter',0,.06,PL.ct,{two:true});","shopSet('Store',0,.38,PL.ct,{two:true,red:true});shopSet('StoreLit',3,0,PL.ct,{two:true});shopSet('BigDrink',10,.14,PL.ct);")
r("const STATION=PL.blend[5],","const STATION=PL.blend[2],")
r("shopSet('Mixer',0,.12,mixers,{two:true});shopSet('CupIn2',9,.1,PL.cup);shopSet('MixIn',9,.1,mixers);shopSet('RoofCup',9,.14,[[0,5.72,0,.3,1]],{roof:true});shopSet('Bowl',0,.1,PL.bowl,{two:true});","shopSet('Mixer',0,.4,mixers,{two:true,red:true});shopSet('CupIn2',10,.1,PL.cup);shopSet('MixIn',10,.1,mixers);shopSet('CupTop',0,.3,PL.cup,{two:true,red:true});shopSet('Bowl',0,.3,PL.bowl,{two:true,red:true});")
r("shopSet('CupGlass',4,0,PL.cup,{two:true});","shopSet('CupGlass',4,0,PL.cup,{two:true});shopSet('BigGlass',4,0,PL.ct,{two:true});")
r("rework('Mixer',","0&&rework('Mixer',")
r("[1,3,2,0,3,1,0,2][i]","[1,3,2,0,2,0,3][i]")
r("x=shop.x,y=shop.y+7,z=shop.z,cw","[x,z]=toWorld(...STORE.cup),y=shop.y+6.4,cw")
# softer, pinker shade: no grey brown walls on the side away from the sun
r("a*.80+vec3(.46,.41,.35)*d","a*mix(vec3(1.08,1.06,1.03),vec3(.80),smoothstep(0.,.6,d))+vec3(.46,.41,.35)*d")
# the new greenhouse (houses.js) has a square plan; the big cup moves on to the counters
r("rework('GhRoof',","0&&rework('GhRoof',")
r("shopSet('GhWall',0,.05,one,{two:true});shopSet('GhRoof',0,.05,one,{two:true,roof:true});","SHOP.walls=GH_WALLS;shopSet('GhWall',0,.38,one,{two:true,red:true});shopSet('GhRoof',0,.38,one,{two:true,roof:true,red:true});")
r("shopSet('GhGlass',4,0,one,{two:true});","shopSet('GhGlass',4,0,one,{two:true,haze:true});shopSet('GhTop',4,0,one,{two:true,roof:true,haze:true});")
# the new boutique (houses.js) stands on the same spot
i=s.index("HB.load();if(!studio){const im=new Image,js=")+10;j=s.index("boutique-1.webp",i);j=s.index("}",j)+1
s=s[:i]+"if(!studio){for(const k of['Boutique','BoutiqueLit']){const m=load(k,1);put(m,BQ.x,0,BQ.z,BQ.yaw,1);upload(m);if(k==='Boutique')BQ.m=m;else BQ.lit=m}}"+s[j:]
r("gl.uniform1f(mesh.u.gloss,.10);gl.bindTexture(gl.TEXTURE_2D,BQ.t);gl.disable(gl.CULL_FACE);draw(BQ.m);gl.enable(gl.CULL_FACE);gl.bindTexture(gl.TEXTURE_2D,chTex)}","gl.disable(gl.CULL_FACE);gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.38);draw(BQ.m);gl.uniform1i(mesh.u.mode,3);draw(BQ.lit);gl.enable(gl.CULL_FACE);gl.uniform1i(mesh.u.mode,7)}")
r("mix(mix(.09+.24*f,.34,hi),.40,g));","mix(mix(.09+.24*f,.34,hi),.40,g)+(berry>1.5?.24:0.));")
r("mode<8?vec3(.985,.885,.895):vec3(.74,.62,.74)","mode<8?vec3(.985,.885,.895):dot(W.xz,W.xz)>225.?vec3(.96,.88,.91):vec3(.74,.62,.74)")
# by day the lamps glow less, so the colours stay
r("mix(.62,.46,dark)","mix(.30,.46,dark)")
# small bricks, as on the board
r("b=p/vec2(1.,.5)","b=p/vec2(.62,.31)");r("b=W.xz/vec2(1.,.5)","b=W.xz/vec2(.62,.31)")
# pinker paving, and a night that stays pink and lavender
r("mix(vec3(.955,.765,.79),vec3(.975,.83,.835)","mix(vec3(.935,.70,.80),vec3(.965,.765,.85)",2)
r("vec3(.40,.37,.62),vec3(.84,.66,.60)","vec3(.62,.54,.76),vec3(.97,.80,.76)")
r('<script src="hairs-1.js"></script>','<script src="hairs-1.js"></script><script src="soft-1.js"></script><script src="cosy-1.js"></script><script src="houses-1.js"></script><script src="shop-1.js"></script>') # round snowy trees: soft.js
r('q.z-e[2])<19?tree:far','q.z-e[2])<12?tree:far')
# Soft directional key, cool fill and a narrow reflection along clear edges.
r("vec3(.985,.885,.895)","vec3(.83,.69,.79)")
r("float l=dot(n,normalize(V+vec3(0,1.1,0)))*.5+.5;","float l=dot(n,normalize(V+vec3(-.74,1.15,.22)))*.5+.5;")
r(".16+.5*f+.45*hi",".085+.62*f+.62*hi+.28*pow(abs(dot(n,normalize(V+vec3(-.62,.08,.24)))),52.)")
r("k,1.22),0.,1.2)","k,1.08),0.,1.2)")
r("vec3(.86,.70,.76),vec3(.84,.83,.95)","vec3(.75,.62,.76),vec3(.83,.82,.97)")
# Cream highlights and recessed seams fade out with distance.
r("br=mix(br,br*mix(.90,1.,j),det);","""float bevel=(smoothstep(.0,.06,f.x)-smoothstep(.06,.14,f.x))+
(smoothstep(.0,.10,f.y)-smoothstep(.10,.20,f.y));
br=mix(br,br*mix(.85,1.,j)+vec3(.049,.041,.031)*bevel,det);""",2)
r("vec3(.935,.70,.80),vec3(.965,.765,.85)","vec3(.935,.735,.79),vec3(.985,.83,.845)",2)
# View-relative studio lighting on enamel; preserve the village lighting elsewhere.
r("if(mode>=6){float l=", """if(mode==7&&abs(gloss-.72)<.001){
  vec3 m=faceforward(n,-V,n);
  float x=dot(m,cross(vec3(0.,1.,0.),V)),y=m.y;
  float key=smoothstep(-.85,.65,-x*.74+y*.6);
  float edge=1.-abs(dot(m,V));
  float strip=exp(-50.*(x+.54)*(x+.54))*smoothstep(-.24,.38,y+.25);
  float glint=pow(max(dot(m,normalize(V+vec3(0.,.54,0.)-cross(vec3(0.,1.,0.),V)*.38)),0.),48.);
  vec3 enamel=c*mix(vec3(.79,.56,.69),vec3(1.07,1.02,.98),key);
  enamel+=vec3(1.,.89,.85)*(.17*strip+.34*glint+.19*edge*edge);
  o=vec4(haze(enamel,W),1.);return;
}
if(mode>=6){float l=""")
r("if(mode==8){float f=", """if(mode==8){
float side=dot(n,cross(vec3(0.,1.,0.),V));
float windowLight=exp(-170.*pow(abs(side+.73),2.))+.65*exp(-260.*pow(abs(side-.84),2.));
float f=""")
r(".085+.62*f+.62*hi",".06+.49*f+.49*hi+.34*windowLight")
r("vec3(.93,.90,.98),vec3(1),max(f,hi)","vec3(.84,.61,.71),vec3(1.,.97,.95),clamp(hi+windowLight+.4*f,0.,1.)")
r("vec3 mm=marble(", """if(mode==6)p=q.xy*vec2(.54,.48)+q.zy*vec2(.31,.18)+vec2(wa,wb)*1.82;
vec3 mm=marble(""")
# Light moves in room artwork coordinates so the glass stays registered when zoomed.
r('uniform sampler2D pic;uniform vec4 at;', 'uniform sampler2D pic;uniform vec4 at;uniform float shimmer;')
r('o=vec4(texture(pic,u).rgb,1);', '''o=vec4(texture(pic,u).rgb,1);
vec2 glass=u*vec2(370.,510.)-vec2(97.,232.);
glass.x-=.057*glass.y;
float frame=max(abs(glass.x)-24.,max(length(vec2(glass.x,min(glass.y+44.,0.)))-24.,glass.y-84.));
if(frame<1.){
  float stripe=glass.x+.55*glass.y-70.*sin(shimmer*.54);
  float gleam=.18*exp(-stripe*stripe*.007)+.21*exp(-abs(stripe-14.)*.6);
  vec2 a=abs(glass-vec2(-12.,-38.));
  float star=exp(-min(a.x*1.6+a.y*.23,a.y*1.6+a.x*.23));
  vec3 tint=mix(vec3(.68,.78,1.),vec3(1.,.85,.89),smoothstep(-65.,75.,glass.y));
  vec3 reflection=mix(o.rgb,tint,.28)+vec3(.22,.29,.30)*(gleam+star*(.7+.3*sin(shimmer*2.)));
  o.rgb=mix(o.rgb,reflection,1.-smoothstep(-2.,1.,frame));
}''')
r('gl.uniform1i(backdrop.u.pic,11);','gl.uniform1i(backdrop.u.pic,11);gl.uniform1f(backdrop.u.shimmer,still?0:S.time);')
# Use the existing skin matrices, keeping feet planted and gestures in control.
r('if(g===3){lean(head,O,', '''if(o===S&&!still&&!studio&&!ARR.on&&!o.mix&&!o.aim){
  const idle=(1-min(1,am))*(1-gk),t=S.time;
  const breath=sin(t*2.08+.23*sin(t*.73))*idle;
  lean(upper,O,.016*breath,.62,.08,0);
  lean(head,O,-.012*breath+.035*idle*sin(t*1.37),1.05,.12,0);
  const roll=.054*idle*sin(t*1.13)*(.5+.5*cos(t*.69)),cr=cos(roll),sr=sin(roll);
  for(let j=0;j<n;j++)if(head[j])for(let k=0;k<4;k++){
    const b=O+j*12+k,pivot=k===3?1.05:0,X=out[b],Y=out[b+4]-pivot;
    out[b]=cr*X-sr*Y;out[b+4]=pivot+sr*X+cr*Y;
  }
}
if(g===3){lean(head,O,''')
# Local avatar secondary motion, disabled in the studio and during scripted poses.
r('uniform float me,cut;', 'uniform float me,cut,sip,flutter;')
r('if(rg){vec4 A=', '''if(rg&&flutter>0.){
 float hem=1.-smoothstep(.32,.71,p.y);
 if(c.a>.1&&c.a<.4)q.x+=.022*sin(flutter*2.2+p.y*3.)*(1.-smoothstep(.65,1.36,p.y));
 else if(uv.x<0.&&abs(n.w*127.)<30.&&p.y>.30&&p.y<.71)
   q.xz+=(p.xz-vec2(0.,.15))*hem*(.035*sin(flutter*2.3+8.*p.x)+.09*min(am,1.)*sin(ph*2.+p.x*6.));
}
if(rg){vec4 A=''')
r('W=(m*vec4(q,1)).xyz;', '''if(sip>0.&&n.w*127.<-65.&&n.w*127.>-125.){
 float grip=abs(n.w*127.+124.)<.5?1.:smoothstep(70.,119.,-n.w*127.);
 q+=vec3(.27,.11,.07)*grip*sip;
}
W=(m*vec4(q,1)).xyz;''')
r('ARR.face();gl.uniform1f(mesh.u.me,1);','ARR.face();gl.uniform1f(mesh.u.sip,SM.sip||0);gl.uniform1f(mesh.u.me,1);')
r('if(ARR.on)gl.uniform1f(mesh.u.mood,0);','gl.uniform1f(mesh.u.mood,0);gl.uniform1f(mesh.u.sip,0);')
r('if(p.u.pxk)', 'if(p.u.flutter)gl.uniform1f(p.u.flutter,still||studio||!fog?0:S.time);if(p.u.pxk)')
r("if(!tex)tex=['happy','joy']", "loadFaces()};const loadFaces=()=>{if(!tex)tex=['happy','joy']")
r('A.face=()=>{if(!A.on||!tex[0].ok', '''A.face=()=>{
    if(!A.on&&(studio||still||SM.on))return;
    loadFaces();
    const phase=S.time%8.7,blink=max(0,1-min(abs(phase-3.1),abs(phase-7.8))/.14);
    const grin=.16*max(0,sin(S.time*1.25))**4;
    if(!A.on&&!blink&&!grin&&!SM.sip)return;
    if(!tex[0].ok''')
r('gl.uniform4f(mesh.u.eyes,laugh,laugh,0,0);gl.uniform1f(mesh.u.mood,smile)', '''const shut=A.on?laugh:max(blink,SM.sip||0);
    gl.uniform4f(mesh.u.eyes,shut,shut,0,0);gl.uniform1f(mesh.u.mood,A.on?smile:max(grin,min(1,shut*3)))''')
r('a*.26);','a*(.24+.24*exp(-12.*dot(q,q))));')
r('draw(BQ.lit);','gl.uniform1f(mesh.u.gloss,.83);draw(BQ.lit);gl.uniform1f(mesh.u.gloss,.38);')
r('if(mode==3){LN=vec3(0);','''if(mode==3){LN=vec3(0);
 if(abs(gloss-.83)<.001)c=mix(c,vec3(1.,.82,.45),.4)+vec3(.16,.10,.035);''')
r('c=mix(c,vec3(1.,.98,.97),clamp(l*.45,0.,.8));','''float swirl=sin(2.*atan(q.y,q.x)+r*4.+v*3.-time*.85);
 c=mix(c,vec3(1.,.96,.84),.68*smoothstep(.45,.99,swirl));
 c=mix(c,vec3(1.,.98,.97),clamp(l*.33,0.,.65));''')
r('smoothstep(.45,.9,s)*.75','smoothstep(.36,.89,s)*.64+.19')
r('const flake=prog(','''const powder=prog(`uniform mat4 vp;uniform vec3 feet;uniform float px,walk;
void main(){
 float i=float(gl_VertexID),t=fract(walk/3.14159+floor(i/7.)*.5);
 float a=i*2.4,r=.06+.32*t;
 vec3 d=vec3(cos(a)*r,.035+.62*t*(1.-t),sin(a)*r);
 gl_Position=vp*vec4(feet+d,1.);
 gl_PointSize=max(1.,px*.041*(1.-t)/gl_Position.w);
}`,`out vec4 o;void main(){o=vec4(1.,.97,1.,.83*(1.-smoothstep(.12,.5,length(gl_PointCoord-.5))));}`);
const flake=prog(''')
r('use(flake,vp,e,fog);','''if(S.m>.12&&S.view==='walk'&&!SM.on&&!SM.fp&&!ARR.on&&level(S.x,S.z)<.05){
    use(powder,vp,e,fog);gl.uniform3f(powder.u.feet,S.x,0,S.z);gl.uniform1f(powder.u.px,h);gl.uniform1f(powder.u.walk,S.walk);gl.drawArrays(gl.POINTS,0,14);
  }use(flake,vp,e,fog);''')
r('const V=look(e,t,up),vp=mul(P,V),F=', '''if(SM.portrait){
  const d=max(2.7,1.05/k[0]),y=level(S.x,S.z)+1;
  e=[S.x+sin(S.face)*d,y+.15,S.z+cos(S.face)*d];t=[S.x,y,S.z];P[9]=0;
}
const V=look(e,t,up),vp=mul(P,V),F=''')
r('station:STATION,hands,','station:STATION,portrait:()=>{render();return cv},hands,')
open(d+'/index.html','w').write(s)
