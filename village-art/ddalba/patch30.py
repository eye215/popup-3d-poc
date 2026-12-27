# picking fruit and making the drink: a lilac evening instead of the dark of the night (EVE in fireworks/daylight.js), and the shop's dark reds turn into a light pink. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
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
r('<script src="hairs-1.js"></script>','<script src="hairs-1.js"></script><script src="soft-1.js"></script>') # round snowy trees: soft.js
r('q.z-e[2])<19?tree:far','q.z-e[2])<12?tree:far')
open(d+'/index.html','w').write(s)
