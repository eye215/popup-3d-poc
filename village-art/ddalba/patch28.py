# photo booth: the drawn face can push out its lips, lift its brows one by one and frown. lips = (pout 0..1, brow left and right in the picture: 1 up, -1 a frown). Nothing new is drawn, the character's own picture is pulled into shape
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("uniform vec4 eyes;uniform float mood;","uniform vec4 eyes;uniform vec3 lips;uniform float mood;")
r("if(r)q.x=800.-q.x;return mix(texture(expressionMap,q/vec2(800.,500.)).rgb,texture(closedMap,uv).rgb,smoothstep(.70,.86,c)*W);}",
"""if(r)q.x=800.-q.x;vec2 m=q-vec2(401.,424.);q=vec2(401.,424.)+m/mix(vec2(1),vec2(.78,1.5),lips.x*(1.-smoothstep(.66,1.,length(m/vec2(104.,80.)))));q.y=max(q.y,2.);
return brows(mix(texture(expressionMap,q/vec2(800.,500.)).rgb,texture(closedMap,clamp(uv,.004,.996)).rgb,smoothstep(.70,.86,c)*W),uv*vec2(800.,500.));}""")
# the brow is lifted off the picture (skin from above and below it takes its place) and laid down again higher or lower; the eye under it stays as it is
r("vec3 drawnFace(vec2 uv){","""vec3 plate(float x,float y){return texture(expressionMap,vec2(x,y)/vec2(800.,500.)).rgb;}
vec3 bare(vec2 p){return mix(plate(p.x,38.),plate(p.x,130.),smoothstep(40.,130.,p.y));}
float browAt(vec2 p){float a=abs(p.x-400.);return smoothstep(100.,112.,a)*(1.-smoothstep(322.,334.,a))*smoothstep(40.,50.,p.y)*(1.-smoothstep(118.,128.,p.y));}
vec3 brows(vec3 c,vec2 p){if(abs(lips.y)+abs(lips.z)<.01)return c;float b=p.x<400.?lips.y:lips.z,s=1.-smoothstep(120.,300.,abs(p.x-400.));vec2 f=p+vec2(0.,b>0.?(58.+14.*s)*b:(10.+52.*s)*b);
c=mix(c,bare(p),browAt(p));return c*mix(vec3(1),min(plate(f.x,f.y)/bare(f),1.),browAt(f));}
vec3 drawnFace(vec2 uv){""")
r("gl.uniform4fv(mesh.u.eyes,a.eyes?","gl.uniform3fv(mesh.u.lips,a.lips?[a.lips[0],a.lips[2],a.lips[1]]:[0,0,0]);gl.uniform4fv(mesh.u.eyes,a.eyes?")
r("smoothstep(.0,.08,min(edge.x,edge.y))","smoothstep(.0,.08,min(edge.x,min(1.-uv.y,(uv.y+max(0.,max(lips.y,lips.z))*.15)*mix(1.,2.2,step(.01,abs(lips.y)+abs(lips.z))))))") # a lifted brow goes past the top edge of the picture
open(d+'/index.html','w').write(s)
