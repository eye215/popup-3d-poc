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
s=s[:i]+"vec3 mm=marble((mode==6?vec2(1.7,.9):vec2(0.))+p*(mode==6?1.55:mode==10?2.1:mode==9&&W.y>3.3&&dot(W.xz,W.xz)>225.?1.:1.9));if(mode==9&&W.y>4.62&&dot(W.xz,W.xz)>225.)mm=mix(vec3(1.,.95,.93),vec3(1.,.74,.80),smoothstep(.3,.9,sin(W.y*16.+W.x*3.)));"+s[j:]
r("vec3 haze(vec3 c,vec3 w){","""vec3 haze(vec3 c,vec3 w){if(berry<-.5)c=c*vec3(1.10,.99,1.02)+vec3(.05,.01,.025);if(berry>.5){float q=smoothstep(.20,.38,c.r-max(c.g,c.b))*(1.-smoothstep(.03,.14,c.g-c.b)),l=dot(c,vec3(.4,.35,.25));c=mix(c,mix(vec3(.88,.17,.43),vec3(1.,.44,.63),smoothstep(.12,.55,l)),q);}""")
r("deep,rosy,blush;","deep,rosy,blush,berry;")
r("void main(){vec3 tx=texture(tex,T).rgb;","""vec3 marble(vec2 p){vec2 w=vec2(noise(p*.8+3.7),noise(p*.8+17.3))-.5;p+=w*1.5;float a=noise(p*.9+31.),b=noise(p*.8+5.);vec3 c=mix(vec3(1.,.40,.50),vec3(1.,.56,.62),smoothstep(.25,.75,b));c=mix(c,vec3(1.,.80,.27),smoothstep(.54,.76,a));float d=(a-.53)/.085;return mix(c,vec3(1.,.93,.87),exp(-d*d)*smoothstep(.25,.7,noise(p*.7+44.))*.9);}
void main(){vec3 tx=texture(tex,T).rgb;""")
# wine red things become strawberry pink (fruit keeps its red)
r("shopSet('Bowl',0,.1,PL.bowl,{two:true})","shopSet('Bowl',0,.1,PL.bowl,{two:true,red:true})")
r("&&!(p.roof&&noRoof)){","&&!(p.roof&&noRoof)){gl.uniform1f(mesh.u.berry,p.haze?2:p.mode||p.red?0:1);")
r("draw(p.m)}gl.enable(gl.CULL_FACE)}","draw(p.m)}gl.uniform1f(mesh.u.berry,0);gl.enable(gl.CULL_FACE)}")
r("if(!room)[tree,far,mound,bench,lamp].forEach(draw);","if(!room){[tree,far,mound].forEach(draw);gl.uniform1f(mesh.u.gloss,.45);[bench,lamp].forEach(draw)}")
r("draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}","draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}gl.uniform1f(mesh.u.berry,0);")
# the new counters, lamps and lanterns bring their own colours; the lanterns hang along the awning
r("shopSet('Counter',0,.06,PL.ct,{two:true})","shopSet('Counter',0,.38,PL.ct,{two:true,red:true})")
r("shopSet('PLamp',0,.06,l,o)","shopSet('PLamp',0,.4,l,{...o,red:true})")
r("[[0,5.72,0,.3,1]],{roof:true})","[],{roof:true});shopSet('RoofCup',9,.14,PL.ct.map(([x,,z,a])=>[x,3.16,z,a+.3,.98]))")
r("rework('Lamp',","0&&rework('Lamp',")
i=s.index("for(const[l,o]of[[small,");s=s[:i]+"small.forEach(l=>{l[0]+=sin(l[3])*.86;l[2]+=cos(l[3])*.86;l[1]=1.68;l[4]=.72});"+s[i:]
# softer, pinker shade: no grey brown walls on the side away from the sun
r("a*.80+vec3(.46,.41,.35)*d","a*mix(vec3(1.08,1.06,1.03),vec3(.80),smoothstep(0.,.6,d))+vec3(.46,.41,.35)*d")
# the new greenhouse (houses.js) has a square plan; the big cup moves on to the counters
r("rework('GhRoof',","0&&rework('GhRoof',")
r("shopSet('GhWall',0,.05,one,{two:true});shopSet('GhRoof',0,.05,one,{two:true,roof:true});","SHOP.walls=GH_WALLS;shopSet('GhWall',0,.38,one,{two:true,red:true});shopSet('GhRoof',0,.38,one,{two:true,roof:true,red:true});")
r("shopSet('GhGlass',4,0,one,{two:true});","shopSet('GhGlass',4,0,one,{two:true});shopSet('GhTop',4,0,one,{two:true,roof:true,haze:true});")
# the new boutique (houses.js) stands on the same spot
i=s.index("HB.load();if(!studio){const im=new Image,js=")+10;j=s.index("boutique-1.webp",i);j=s.index("}",j)+1
s=s[:i]+"if(!studio){for(const k of['Boutique','BoutiqueLit']){const m=load(k,1);put(m,BQ.x,0,BQ.z,BQ.yaw,1);upload(m);if(k==='Boutique')BQ.m=m;else BQ.lit=m}}"+s[j:]
r("gl.uniform1f(mesh.u.gloss,.10);gl.bindTexture(gl.TEXTURE_2D,BQ.t);gl.disable(gl.CULL_FACE);draw(BQ.m);gl.enable(gl.CULL_FACE);gl.bindTexture(gl.TEXTURE_2D,chTex)}","gl.disable(gl.CULL_FACE);gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.38);draw(BQ.m);gl.uniform1i(mesh.u.mode,3);draw(BQ.lit);gl.enable(gl.CULL_FACE);gl.uniform1i(mesh.u.mode,7)}")
r("mix(mix(.09+.24*f,.34,hi),.40,g));","mix(mix(.09+.24*f,.34,hi),.40,g)+(berry>1.5?.24:0.));")
# pinker paving, and a night that stays pink and lavender
r("mix(vec3(.955,.765,.79),vec3(.975,.83,.835)","mix(vec3(.965,.70,.775),vec3(.99,.785,.84)",2)
r("vec3(.40,.37,.62),vec3(.84,.66,.60)","vec3(.62,.54,.76),vec3(.97,.80,.76)")
r('<script src="hairs-1.js"></script>','<script src="hairs-1.js"></script><script src="soft-1.js"></script><script src="cosy-1.js"></script><script src="houses-1.js"></script>') # round snowy trees: soft.js
r('q.z-e[2])<19?tree:far','q.z-e[2])<12?tree:far')
open(d+'/index.html','w').write(s)
