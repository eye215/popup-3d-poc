# fireworks (fireworks/fireworks.js) and a sky that follows the clock in Korea (fireworks/daylight.js). Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="booth-2.js"></script>','<script src="booth-2.js"></script><script src="daylight-1.js"></script>')
r('<script src="together-6.js"></script>','<script src="together-6.js"></script><script src="fireworks-1.js"></script>')
# --- the button above 모션; beside 달리기 where the screen is low
r('<button class="ib" id="mv" ','<button class="ib" id="fw" aria-label="폭죽 다섯 발"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21v-7M12 3v3M12 9.500v.1M5 10h3M16 10h3M7 5l2 2M17 5l-2 2M7 15l2-2M17 15l-2-2"/></svg>폭죽</button><button class="ib" id="mv" ')
r('#truck,#pbtag{','#fw:disabled{opacity:.8}@media(max-height:480px){#fw{position:absolute;left:64px;bottom:0}}#truck,#pbtag{')
r("const flip=(b,p,on=","let FW=null,SKY=null;const flip=(b,p,on=")
# --- the sky takes its colours from the hour; stars and a moon come out
r("uniform vec3 F,R,U;uniform vec2 k;${FOG}\nvoid main(){vec3 d=","uniform vec3 F,R,U,zen,hor,lit;uniform vec2 k;uniform float dark;${FOG}\nvoid main(){vec3 d=")
r("mix(vec3(1.,.86,.90),vec3(.53,.72,.97),smoothstep(.02,.50,h));","mix(hor,zen,smoothstep(.02,.50,h));")
r("c=mix(c,vec3(1.,.95,.98),smoothstep(.8,1.25,cl)*smoothstep(.05,.2,h)*.75);","""float cv=smoothstep(.8,1.25,cl)*smoothstep(.05,.2,h);c=mix(c,mix(vec3(1.,.95,.98),hor,min(dark*2.,1.)),cv*mix(.75,.4,dark));
if(dark>.01){vec3 g=d*46.,i=floor(g),v=fract(g)-.5;vec3 e=fract(sin(vec3(dot(i,vec3(12.9,78.2,37.7)),dot(i,vec3(39.3,11.1,83.1)),dot(i,vec3(73.1,52.2,9.1))))*43758.5);c+=vec3(1.,.95,1.)*step(.86,e.x)*smoothstep(.13,.02,length(v-(e-.5)*.6))*(.35+.9*e.y)*dark*smoothstep(.06,.25,h)*(1.-cv);
float m=dot(d,normalize(vec3(.42,.50,-.76)));c=mix(c,vec3(1.,.96,.88),smoothstep(.99885,.99905,m)*dark);c+=vec3(.55,.45,.55)*pow(max(m,0.),420.)*dark*.55;}""")
r("c=mix(c,mix(FC,vec3(.80,.78,.93),smoothstep(0.,.1,h)),g);o=vec4(mix(c,FC,smoothstep(.02,-.02,h)),1);}`);","c=mix(c,mix(FC,vec3(.80,.78,.93),smoothstep(0.,.1,h))*lit,g);o=vec4(mix(c,FC*lit,smoothstep(.02,-.02,h)),1);}`);")
r("if(!top){use(sky,vp,e,fog);","if(!top){use(sky,vp,e,fog);SKY.sky(sky.u);")
r("function render(){tris=0;","function render(){SKY.begin(DR.on||SM.on||S.view==='top');tris=0;")
r("if(!top)[e,t]=DR.on?","if(!top&&S.view==='walk'&&!DR.on)FW.eye(e,t,k);if(!top)[e,t]=DR.on?")
r("gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);","gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);if(!top)SKY.shade(FW.flash);")
# --- lamps: lit glass again on top of the dark, a wider glow and warm light on the ground
r("gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lamps.length);","const dk=SKY.tone.dark;gl.uniform1f(halo.u.dark,dk);gl.uniform1f(halo.u.pool,0);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lamps.length);if(dk>.01){gl.uniform1f(halo.u.pool,1);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lamps.length);use(mesh,vp,e,fog);gl.uniform1i(mesh.u.mode,3);gl.depthFunc(gl.LEQUAL);draw(lampLit);gl.depthFunc(gl.LESS)}")
r("const halo=prog(`uniform mat4 vp;uniform vec3 eye,R,U;","const halo=prog(`uniform mat4 vp;uniform vec3 eye,R,U;uniform float dark,pool;")
r("gl_Position=vp*vec4(s.xyz+(R*q.x+U*q.y)*s.w,1);}`,`in vec2 q;in float f;out vec4 o;void main(){float d=length(q);o=vec4(1.,.80,.50,pow(max(0.,1.-d),2.2)*.62*f);}`);","f=mix(f,1.,dark);gl_Position=vp*vec4(pool>.5?vec3(s.x+q.x*6.5,.05,s.z+q.y*6.5):s.xyz+(R*q.x+U*q.y)*s.w*(1.+dark*.9),1);}`,`in vec2 q;in float f;out vec4 o;uniform float dark,pool;void main(){float d=max(0.,1.-length(q));o=pool>.5?vec4(1.,.66,.42,d*d*.62*dark*f):vec4(1.,.80,.50,pow(d,2.2)*.62*f);}`);")
r("gl.drawArrays(gl.POINTS,0,420)}gl.depthMask(true);","gl.drawArrays(gl.POINTS,0,420)}if(!top&&!DR.on&&!SM.on)tris+=FW.draw(vp,as);gl.depthMask(true);")
r("WI.step(dt);FP.step(","WI.step(dt);FW.step(dt);FP.step(")
r("window.village={booth:","SKY=window.setupDaylight({gl,prog,use,night:()=>FW.night});\nwindow.village={FW,SKY,booth:")
r("WE=window.setupTogether(","FW=window.setupFireworks({gl,prog,use,S,still,busy:()=>DR.on||SM.on||S.view==='top',ready:()=>!DR.on&&!SM.on&&!document.hidden,cheer:()=>{if(S.view!=='walk')view(S.view);act(S,2)}});\nWE=window.setupTogether(")
open(d+'/index.html','w').write(s)
