# photo booth: the drawn face can push out its lips and lift its brows. lips = (pout, brows up), 0..1. Nothing new is drawn, the character's own picture is pulled into shape
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("uniform vec4 eyes;uniform float mood;","uniform vec4 eyes;uniform vec2 lips;uniform float mood;")
r("if(r)q.x=800.-q.x;return mix(texture(expressionMap,q/vec2(800.,500.))","if(r)q.x=800.-q.x;q.y+=24.*lips.y*smoothstep(28.,62.,q.y)*(1.-smoothstep(96.,134.,q.y));vec2 m=q-vec2(401.,424.);q=vec2(401.,424.)+m/mix(vec2(1),vec2(.78,1.5),lips.x*(1.-smoothstep(.66,1.,length(m/vec2(104.,80.)))));return mix(texture(expressionMap,q/vec2(800.,500.))")
r("gl.uniform4fv(mesh.u.eyes,a.eyes?","gl.uniform2fv(mesh.u.lips,a.lips||[0,0]);gl.uniform4fv(mesh.u.eyes,a.eyes?")
open(d+'/index.html','w').write(s)
