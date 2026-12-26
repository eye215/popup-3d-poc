# more street lamps, light from the lamps on people and things beside them, and a glasshouse that is lit from inside at night. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# --- lamps: a ring between the benches, two more beside the plane's stairs, behind the truck and the photo booth, and around the glasshouse
r("lamp=load('Lamp',24),lampLit=load('LampLight',24)","lamp=load('Lamp',48),lampLit=load('LampLight',48)")
r("for(const z of[24.5,30.5])for(const m of[-1,1])lamps.push({x:m*4.1,z,yaw:-m*PI/2});","""for(const z of[24.5,30.5,36.5])for(const m of[-1,1])lamps.push({x:m*4.1,z,yaw:-m*PI/2});
for(let k=1;k<8;k++){const q=k*PI/4,x=sin(q)*13.6,z=cos(q)*13.6;if(!inShop(x,z,1.3))lamps.push({x,z,yaw:q+PI})}""")
r("<3.4)l.splice(i,1);","""<3.4)l.splice(i,1);
{const a=Math.atan2(TK.x,TK.z),b=Math.atan2(PB.x,PB.z);for(const q of[a-.24,(a+b)/2,b+.16])lamps.push({x:sin(q)*21.9,z:cos(q)*21.9,yaw:q+PI});
for(let k=0;k<8;k++){const q=(k+.5)*PI/4;let n=2;while(!inShop(...toWorld(sin(q)*n,cos(q)*n))===false)n+=.1;const[x,z]=toWorld(sin(q)*(n+.7),cos(q)*(n+.7));if(hypot(x,z)>L.plaza+.6)lamps.push({x,z,yaw:shop.yaw+q+PI})}}""")
r("// the way in ends at the woods","// the way in ends at the woods\nfor(let i=trees.length;i--;)if(lamps.some(l=>hypot(l.x-trees[i].x,l.z-trees[i].z)<2.2))trees.splice(i,1);")
# --- a small picture of the light on the ground: rg towards the lamp, b the glasshouse, a how strong. Every surface reads it by its place
r("const none=gl.createVertexArray(),hv=","""const lightMap=gl.createTexture();{const N=192,D=new Uint8Array(N*N*4),W=96;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=((i+.5)/N-.5)*W,z=((j+.5)/N-.5)*W;let dx=0,dz=0,dark=1;const add=(a,b,R,p)=>{const u=a-x,v=b-z,l=hypot(u,v),w=max(0,1-l/R)**1.6*p;if(w>0){dark*=1-w;dx+=u/(l+.4)*w;dz+=v/(l+.4)*w}};
for(const l of lamps)add(l.x,l.z,7.5,.85);const[u,v]=toShop(x,z),e=ell(u,v),g=clamp((1.45-e)/.6,0,1);add(shop.x,shop.z,15,.6);const n=max(1,hypot(dx,dz)),o=(j*N+i)*4;D[o]=127.5+dx/n*127;D[o+1]=127.5+dz/n*127;D[o+2]=g*255;D[o+3]=max(1-dark,g*.8)*255}
gl.activeTexture(gl.TEXTURE10);gl.bindTexture(gl.TEXTURE_2D,lightMap);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,D);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0);
for(const p of[mesh,ground]){gl.useProgram(p.p);gl.uniform1i(p.u.lampMap,10)}}
const none=gl.createVertexArray(),hv=""")
r("vec3 haze(vec3 c,vec3 w){float d=distance(w,eye);","""uniform sampler2D lampMap;uniform float lampOn,deep;vec3 LN=vec3(0);
vec4 lampAt(vec3 w){vec4 m=texture(lampMap,w.xz/96.+.5);m.a*=lampOn;m.b*=lampOn;return m;}
vec3 lamplit(vec3 c,vec3 w){if(lampOn<.01||dot(LN,LN)<.5)return c;vec4 m=lampAt(w);float k=m.a*(1.-smoothstep(4.,8.,w.y)*(1.-m.b)),ch=0.,q=max(dot(LN,normalize(vec3(m.r*2.-1.,.45+1.6*m.b,m.g*2.-1.))),0.);
 c=mix(c*mix(vec3(1),vec3(.90,.86,.93),lampOn*(1.-k)),c*vec3(1.10,1.0,.91),k);
#ifdef PEOPLE
ch=step(.5,doll);
#endif
if(ch>.5){c*=mix(vec3(1),mix(vec3(.90,.85,.95),vec3(1.10,.96,.84),smoothstep(.05,.75,q)),min(k*1.25,1.)*(1.-m.b*.6));}return c+(vec3(.30,.15,.08)*(1.+ch*.7)*q*q+vec3(.05,.03,.01))*k*(.45+.55*c)*(1.-m.b*.7)+vec3(.05,.025,.0)*m.b;}
vec3 haze(vec3 c,vec3 w){c=lamplit(c,w);if(deep>.01){vec4 m=lampAt(w);c*=mix(vec3(1),mix(vec3(.40,.37,.62),vec3(.84,.66,.60),m.a*m.a),deep*(1.-smoothstep(.0,.5,m.b)));}float d=distance(w,eye);""")
r("vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;","vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;LN=n;")
r("if(mode==3){o=vec4(haze(c*1.04,W),1);return;}","if(mode==3){LN=vec3(0);o=vec4(haze(c*1.04,W),1);return;}") # the lit glass itself
r("float hi=step(2.95,c.r+c.g+c.b);o=vec4(haze(c,W),mix(.09+.24*f,.34,hi));return;}","float hi=step(2.95,c.r+c.g+c.b),g=lampAt(W).b;o=vec4(mix(haze(c,W),vec3(1.,.88,.68),g*.8),mix(mix(.09+.24*f,.34,hi),.40,g));return;}") # the panes glow
r("c*=mix(.80,1.,smoothstep(6.7,9.6,d));o=vec4(haze(c,W),1);}`);","c*=mix(.80,1.,smoothstep(6.7,9.6,d));if(lampOn>.01){vec4 m=lampAt(W);c=c*mix(vec3(1),vec3(.93,.89,.96),lampOn*(1.-m.a))+vec3(1.,.66,.42)*m.a*m.a*.26*(1.-m.b*.5);}o=vec4(haze(c,W),1);}`);")
r("if(p.u.time)gl.uniform1f(p.u.time,S.time)};","if(p.u.time)gl.uniform1f(p.u.time,S.time);if(p.u.lampOn)gl.uniform1f(p.u.lampOn,fog?SKY?.tone.dark||0:0);if(p.u.deep)gl.uniform1f(p.u.deep,fog&&SM.on?(SKY?.tone.dark||0)*min(1,SM.cam||0):0)};")
# --- the light on the ground now comes from the picture above; the glasshouse gets a glow of its own
r("gl.uniform1f(halo.u.pool,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lamps.length);","gl.uniform1f(halo.u.pool,1);gl.bindVertexArray(sg);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,1+PL.lamp.length);")
r("const none=gl.createVertexArray(),hv=","const sg=gl.createVertexArray();gl.bindVertexArray(sg);const bulbs=[[shop.x,3,shop.z,11],...PL.lamp.map(([x,y,z,a,q])=>{const w=toWorld(x,z);return[w[0],shop.y+y-.02,w[1],q*1.25]})];buf(new Float32Array(bulbs.flat()));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);\nconst none=gl.createVertexArray(),hv=")
r("vec4(pool>.5?vec3(s.x+q.x*6.5,.05,s.z+q.y*6.5):s.xyz+(R*q.x+U*q.y)*s.w*(1.+dark*.9),1)","vec4(s.xyz+(R*q.x+U*q.y)*s.w*(pool>.5?1.:1.+dark*.65),1)")
r("vec4(1.,.66,.42,d*d*.34*dark*f)","vec4(1.,.76,.48,d*d*.30*dark*f)")
r("pow(d,2.2)*.62*f)","pow(d,2.2)*mix(.62,.46,dark)*f)")
r("f=mix(f,1.,dark);","f=mix(f,1.,dark);if(pool>.5)f=s.w<5.?2.8:1.;")
# the shader of people and things knows who is a person
r("uniform float doll,me,kit;","\n#define PEOPLE\nuniform float doll,me,kit;")
# --- settings, for testing: the clock, always day, always night (on this phone, until the page is opened again)
r('<button id="tt">렌더링 테스트</button></div>','<button id="tt">렌더링 테스트</button></div><h2>하늘</h2><div class="r"><button data-sky="" aria-pressed="true">시스템</button><button data-sky="12.75" aria-pressed="false">낮만</button><button data-sky="0.75" aria-pressed="false">밤만</button></div>')
r("document.querySelectorAll('[data-n]').forEach(b=>b.onclick=","document.querySelectorAll('[data-sky]').forEach((b,_,l)=>b.onclick=()=>{SKY.at=b.dataset.sky?+b.dataset.sky:null;l.forEach(o=>press(o,o===b))});\ndocument.querySelectorAll('[data-n]').forEach(b=>b.onclick=")
open(d+'/index.html','w').write(s)
