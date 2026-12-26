# picking fruit and making the drink: a lilac evening instead of the dark of the night (EVE in fireworks/daylight.js), and the shop's dark reds turn into a light pink. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("SKY.begin(DR.on||S.view==='top')","const cosy=max(SM.on?SM.cam:SM.out||0,SM.fp||0);SKY.begin(DR.on||S.view==='top',cosy)")
r("uniform float lampOn,deep;","uniform float lampOn,deep,rosy;")
r("vec3 haze(vec3 c,vec3 w){c=lamplit(c,w);","vec3 haze(vec3 c,vec3 w){if(rosy>.01){float q=smoothstep(.22,.5,c.r-max(c.g,c.b)),l=dot(c,vec3(.45,.35,.2));c=mix(c,mix(c+(1.-c)*c*.55,mix(vec3(.98,.47,.65),vec3(1.,.70,.80),smoothstep(.18,.55,l)),q),rosy);}c=lamplit(c,w);")
r("if(shopOn)partsOf(false);","if(shopOn){gl.uniform1f(mesh.u.rosy,S.view==='walk'||SM.on?min(1,cosy)*(SM.on||SM.out?1:0):0);partsOf(false);gl.uniform1f(mesh.u.rosy,0)}")
open(d+'/index.html','w').write(s)
