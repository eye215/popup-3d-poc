# the soft things round the map (plump.js): round plane, fluffy snow, fruit round the fountain, snow on the booth and the truck, tea tables; puffy clouds. After patch30
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="shop-1.js"></script>','<script src="shop-1.js"></script><script src="plump-1.js"></script>')
r("cosy-1.js","cosy-2.js")
r("k==='OyTruck'})}","k==='OyTruck'})}\nfor(const[k,o,q]of[['BoothSnow',PB,PB.k],['TruckSnow',TK,1]]){const m=load(k,1);put(m,o.x,k==='BoothSnow'?.02:0,o.z,o.yaw,q);upload(m);parts.push({m,mode:0,g:.03,two:true,truck:k==='TruckSnow'})}")
# tea tables at the edge of the plaza, on the side away from the photo booth
r("const posts=[","const teas=[[13.9,11.6,.5],[-16.6,-7.6,1.9]].map(([x,z,yaw])=>({x,z,yaw}));for(const l of[benches,lamps])for(let i=l.length;i--;)if(teas.some(t=>hypot(l[i].x-t.x,l[i].z-t.z)<2.3))l.splice(i,1);{const m=load('TeaSet',teas.length);for(const t of teas)put(m,t.x,0,t.z,t.yaw,1.05);upload(m);parts.push({m,mode:0,g:.38,two:true})}\nconst posts=[...teas.map(t=>({...t,r:1.35})),")
# the plane is shorter now
r("[[-17,0,2],[-13.5,0,3],[-10,0,3.4],[-6.5,0,3.4],[-3,0,3.4],[.5,0,3.2],[3,0,2.2],[-6,-4,3],[-8,-7,2.4],[-6,4,3],[-8,7,2.4],[0,-3,1.4]]","[[-13,.5,1.8],[-10,.5,3],[-6.8,.5,3.6],[-3.4,.5,3.6],[0,.5,3.4],[2.6,.5,2.6],[-4.6,-3.8,2.6],[-6.6,-7,2.2],[-4.6,4.9,2.6],[-6.6,8,2.2],[0,-3,1.5]]")
r("gl.uniform1f(mesh.u.gloss,.22);gl.bindTexture(gl.TEXTURE_2D,AP.t)","gl.uniform1f(mesh.u.gloss,.36);gl.bindTexture(gl.TEXTURE_2D,AP.t)")
# puffy clouds instead of streaks: nine round the sky, each of six balls run together
i=s.index("vec2 g2=vec2(sin(a),cos(a));vec2 u=g2*3.+");j=s.index("if(dark>.01){vec3 g=d*46.",i)
s=s[:i]+"""vec2 g2=vec2(sin(a),cos(a));float ca=a/6.283185*9.,ci=mod(floor(ca)+9.,9.),h1=fract(sin(ci*12.99+4.)*43758.5),h2=fract(sin(ci*78.23+1.)*24634.6),cs=.42+.30*h1;vec2 cp=(vec2((fract(ca)-.5)*.698,h-(.17+.13*h2)))/cs;float cd=0.;
for(int i=0;i<6;i++){float t=float(i)-2.5;vec2 e=cp-vec2(t*.073,.030*cos(t*1.25)+.012*sin(t*5.+ci));float q=.050+.042*exp(-t*t*.35);cd+=exp(-(dot(e*vec2(1.,1.18),e*vec2(1.,1.18))/(q*q)-1.)*3.2);}
float cv=smoothstep(.72,1.25,cd)*smoothstep(.05,.13,h);c=mix(c,mix(mix(mix(hor,vec3(.93,.83,.97),.55),vec3(1.,.975,.99),smoothstep(-.055,.055,cp.y+.02*sin(cp.x*40.))),hor,min(dark*2.,1.)),cv*mix(.92,.4,dark));
"""+s[j:]
# shadows lie on the floor, under the feet: the ground and the shadows are drawn before the people, not over them
r("else{use(ground,vp,e,fog);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}","")
r("if(SM.shade){const[x,z,q]=SM.shade;sd.set([x,z,q,shop.y+.04],ns*4);ns++}gl.bufferSubData(gl.ARRAY_BUFFER,0,sd,0,ns*4);use(blob,vp,e,fog);if(!room)gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);","")
r("gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.disable(gl.CULL_FACE);gl.uniform1f(mesh.u.me,0);for(const m of folk)","""gl.disable(gl.CULL_FACE);if(!room){gl.bindVertexArray(none);use(ground,vp,e,fog);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindVertexArray(sv);gl.bindBuffer(gl.ARRAY_BUFFER,sb);if(SM.shade){const[x,z,q]=SM.shade;sd.set([x,z,q,shop.y+.04],ns*4);ns++}gl.bufferSubData(gl.ARRAY_BUFFER,0,sd,0,ns*4);use(blob,vp,e,fog);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);gl.depthMask(true);gl.disable(gl.BLEND);use(mesh,vp,e,fog)}
  gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)""")
open(d+'/index.html','w').write(s)
