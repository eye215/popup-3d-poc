# in the snow: the sled run, the snowman, the hidden outfit and the aurora (play.js shapes, playing.js what one does with them), and one kind of fruit everywhere (fruit.py). Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="cosy-3.js"></script>','<script src="fruit-1.js"></script><script src="cosy-3.js"></script>')
r('<script src="shop-2.js"></script>','<script src="shop-2.js"></script><script src="play-1.js"></script>')
r('<script src="photo-1.js"></script>','<script src="photo-1.js"></script><script src="playing-1.js"></script>')
r("const $=i=>document.getElementById(i),cv=","const PG={},$=i=>document.getElementById(i),cv=")
# nothing grows or lies on the run and round the snowman
r("const posts=[","for(let i=lamps.length;i--;)if(hypot(lamps[i].x-PLAY.SNOW.x,lamps[i].z-PLAY.SNOW.z)<3)lamps.splice(i,1);\nconst posts=[")
r("// the way in ends at the woods\n","// the way in ends at the woods\nfor(let i=trees.length;i--;)if(PLAY.keep(trees[i].x,trees[i].z)||hypot(trees[i].x-PLAY.SNOW.x,trees[i].z-PLAY.SNOW.z)<5)trees.splice(i,1);\n")
r("||z>0&&abs(x)<L.path+1.5)continue;const r=.95","||PLAY.keep(x,z)||z>0&&abs(x)<L.path+1.5)continue;const r=.95")
r("||z>0&&abs(x)<5.5)continue;const r=1.2","||PLAY.keep(x,z)||z>0&&abs(x)<5.5)continue;const r=1.2")
# how high the snow is, for whoever is on the run
r("const level=(x,z)=>{if(ARR.on&&x===S.x&&z===S.z)return ARR.y;","const level=(x,z)=>{if(ARR.on&&x===S.x&&z===S.z)return ARR.y;const up=PG.height?.(x,z);if(up!=null)return up;")
# the sled run and the snowman are drawn with the houses
r("if(AP.on&&seen(-8,AP.z,16)){","if(PG.items&&!room){gl.disable(gl.CULL_FACE);gl.uniform1i(mesh.u.mode,0);PG.items(seen);gl.uniform1i(mesh.u.mode,3);gl.uniform1f(mesh.u.gloss,.83);if(seen(...PG.at(54),40))PG.lights();gl.uniform1f(mesh.u.gloss,.38);gl.enable(gl.CULL_FACE);gl.uniform1i(mesh.u.mode,7)}if(AP.on&&seen(-8,AP.z,16)){")
r("shade(PB.x,PB.z,2.5);","shade(PB.x,PB.z,2.5);PG.shades?.(shade,seen);")
r("else PB.eye(e,t);","else if(PG.cam){e=PG.cam.slice(0,3);t=PG.cam.slice(3)}else PB.eye(e,t);")
r("if(d<7.8&&e[1]<8.5){","if(!PG.cam&&d<7.8&&e[1]<8.5){")
r("P[9]=PH.on?0:","P[9]=PH.on||PG.cam?0:")
r("if(SM.on||DR.on||WI?.on)x=y=0;","if(SM.on||DR.on||WI?.on||PG.mode)x=y=0;")
r("FP.step(dt,S,SM.held,SM.on||SM.fp>.3,WE.list)}","PG.step?.(dt);FP.step(dt,S,SM.held,SM.on||SM.fp>.3||!!PG.mode,WE.list)}")
r("near=ok&&!shopping&&q<5.2","near=ok&&!shopping&&!PG.near&&q<5.2")
r("window.village={","setupPlay({S,PG,DR,SM,act,load,put,upload,draw,still,solid,gloss:v=>gl.uniform1f(mesh.u.gloss,v),sky:()=>SKY.tone,fire:()=>FW.night,others:()=>WE.list,busy:()=>!!(GF.open||WI.on||PH.on||ARR.on||window.openingOn)});window.village={PG,")
# on the plan
r("pic(1,shop.x,shop.z,13)}","pic(1,shop.x,shop.z,13);{const q=PG.at(33);tile(...q,Math.atan2(PLAY.dir[0],PLAY.dir[1]),6,17,'#fff8fa','#fbdbe3')}disc(PLAY.SNOW.x,PLAY.SNOW.z,1.5,'#fff');disc(PLAY.SNOW.x,PLAY.SNOW.z-1.7,1.05,'#fff')}")
r("['비행기',8.500,38]","['비행기',8.500,38],['눈썰매',...PG.at(27)],['눈사람',PLAY.SNOW.x-5,PLAY.SNOW.z+1]")
# the aurora: three hanging curtains, pink at the foot, lavender and mint above, and a shooting star now and then. aur: how much of it, aut: its clock, 0 when nothing should move
r("uniform vec3 F,R,U,zen,hor,lit;","uniform vec3 F,R,U,zen,hor,lit;uniform float aur,aut;")
r("float m=.05+.055*noise(g2*4.+20.)","""if(aur>.01){float T=aut*.22;vec2 rd=vec2(cos(a),sin(a));vec3 A=vec3(0);for(int i=0;i<3;i++){float f=float(i),w=.20+f*.13+.075*sin(a*3.+T*.6+f*2.1)+.035*sin(a*7.-T*.4+f*1.3),y=(h-w)/(.30+.07*sin(a*2.+f)),e=max(y,0.);float ray=.50+.50*noise(rd*26.+f*9.+T*.3);ray*=.55+.75*noise(rd*75.-f*5.+T*.5);float pt=smoothstep(.12,.75,noise(rd*2.6+f*7.3+T*.1));float c1=smoothstep(-.045,.05,y)*(exp(-e*2.2)+.7*exp(-e*e*160.))*ray*pt;vec3 q=mix(vec3(1.,.36,.62),mix(vec3(.80,.50,1.),vec3(.45,.95,.88),smoothstep(.45,1.2,y)),smoothstep(.05,.6,y));A+=q*c1*(1.25-f*.22);}
c=1.-(1.-c)*(1.-clamp(A*.95*dark*aur,0.,.94));
for(int i=0;i<6;i++){float f=float(i),n0=aut/9.+f*.1667,ph=fract(n0)*8.,sd=floor(n0)+f*17.;if(aut<=0.||ph>1.)continue; // a shooting star every second and a half, all round the sky, so that one comes into view now and then
vec2 dr=normalize(vec2(fract(sd*.37)<.5?1.:-1.,-.55)),o0=vec2(fract(sd*.618)*6.283-3.1416,.55+.2*fract(sd*.77)),v=vec2(a,h)-o0;v.x=mod(v.x+3.1416,6.2832)-3.1416;v-=dr*ph*.45;float t0=-dot(v,dr),e0=abs(dot(v,vec2(-dr.y,dr.x))),L0=.17,on=smoothstep(0.,.15,ph)*smoothstep(1.,.7,ph)*dark*aur;c+=vec3(1.,.93,.96)*smoothstep(.0045*clamp(1.-t0/L0,0.,1.)+.0004,0.,e0)*smoothstep(L0,0.,t0)*step(0.,t0)*on+vec3(1.,.8,.9)*.9*exp(-dot(v,v)*9000.)*on;}}
float m=.05+.055*noise(g2*4.+20.)""")
r("SKY.sky(sky.u);","SKY.sky(sky.u);gl.uniform1f(sky.u.aur,PG.aur||0);gl.uniform1f(sky.u.aut,still?0:S.time+3);")
open(d+'/index.html','w').write(s)
