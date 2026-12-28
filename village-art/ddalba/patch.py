import shutil,os
src='w/tree';dst='w/make'
shutil.rmtree(dst,ignore_errors=True);shutil.copytree(src,dst);shutil.copy('sm/smoothie.js',dst+'/mission.js')
s=open(dst+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("{antialias:true,powerPreference","{alpha:false,antialias:true,powerPreference")
r('<title>Snowy Smoothie Village 온실 테스트</title>','<title>딸바 스무디 만들기 맵 테스트</title>')
r('<h1>온실 테스트</h1><p>마을 지도 복사본</p>','<h1>딸바 만들기</h1><p>온실 맵 복사본</p>')
r('<script src="test-2.js"></script>','<script src="test-2.js"></script><script src="mission.js"></script>')
# shader: marble drink, and hiding the ready-made cup once the player holds their own
r('if(m[3].w>1.5){float b0','if(m[3].w>3.)E=p*(m[3].w-4.);else if(abs(m[3].w)>1.5){float b0')
r('W=(m*vec4(q,1)).xyz;N=mat3(m)*nn;','if(m[3].w<0.&&uv.x<0.&&abs(n.w*127.+124.)<.5)q=vec3(-.27,.80,.24); // holding a home-made drink: tuck the ready-made cup away\nW=(m*vec4(q,1)).xyz;N=mat3(m)*nn;')
r('uniform float gloss;uniform sampler2D tex;','uniform float gloss,mixk,spin;uniform sampler2D tex;')
r('float d=max(dot(n,S),0.);vec3 a=mix','if(mode>=6){float l=dot(n,normalize(V+vec3(0,1.1,0)))*.5+.5;vec3 k=c*mix(vec3(.74,.62,.74),vec3(1.04),smoothstep(.25,.95,l))+gloss*pow(max(dot(n,normalize(V+vec3(-.3,1.3,0))),0.),40.);o=vec4(haze(k,W),1);return;}\nfloat d=max(dot(n,S),0.);vec3 a=mix')
r('if(showGuests)for(const g of guests)if(','if(showGuests)for(const g of guests)if(!SM.near(g.x,g.z)&&')
r('if(mode==4){float f=pow','''if(mode==6){float a=spin;vec3 q=E*8.;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;float wa=noise(q.xy*.5+q.z*.35+9.)-.5,wb=noise(q.zy*.5+q.x*.35+31.)-.5;vec2 p=q.xy*.6+q.zy*vec2(.55,.3)+vec2(wa,wb)*3.;
float ba=smoothstep(.45,.53,noise(p+31.)),mi=1.-smoothstep(.02,.09,abs(noise(p*.95+11.)-.5));vec3 mm=mix(mix(vec3(1.,.50,.64),vec3(1.,.83,.36),ba),vec3(1.,.96,.92),mi*.92);c=mix(vec3(1.,.96,.93),mm,smoothstep(.05,.6,mixk));} // strawberry, banana, milk ribbons
if(mode==8){float f=pow(1.-abs(dot(n,V)),1.5),hi=step(2.95,c.r+c.g+c.b);o=vec4(haze(mix(vec3(.93,.90,.98),vec3(1),max(f,hi)),W),.16+.5*f+.45*hi);return;} // clear cup and jar
if(mode==4){float f=pow''')
# bananas become separate hands so they can be picked
i=s.index("  for(let r=0;r<2;r++)for(let k=0;k<6;k++){const a=k/6*TAU");j=s.index("  tube([[.07,1.62,0,.02]",i);s=s[:i]+s[j:]
r("{ // small banana trees growing","const hands=[];let handM;{ // small banana trees growing")
r("trees.forEach(([x,y,z,a,q],i)=>{const[X,Z]=toWorld(x,z);put(m,X,shop.y+y,Z,shop.yaw+a+i*1.9,q*(.92+.05*(i%3)))});upload(m);shopParts.push({m,mode:0,g:.06,two:true})}",
"""trees.forEach(([x,y,z,a,q],i)=>{const[X,Z]=toWorld(x,z),w=shop.yaw+a+i*1.9,k=q*(.92+.05*(i%3));put(m,X,shop.y+y,Z,w,k);for(let r=0;r<2;r++)hands.push({x:X+.17*k*cos(w),y:shop.y+y+(1.39-r*.15)*k,z:Z-.17*k*sin(w),yaw:w+r*.5,k:k*(1+.1*r),pot:[X,Z]})});upload(m);shopParts.push({m,mode:0,g:.06,two:true});
  P.length=N.length=C.length=I.length=0; // one hand of bananas, placed twice on every tree
  for(let k=0;k<6;k++){const a=k/6*TAU;tube(Array.from({length:8},(_,i)=>{const t=i/7,d=.05+.13*sin(t*2.1);return[cos(a)*d,.17*t*t,sin(a)*d,.038*Math.pow(sin(PI*min(1,t*.9+.06)),.5)]}),6,t=>t>.97?[132,96,56]:[255,214,86])}
  handM=model(new Float32Array(P),new Int8Array(N),new Uint8Array(C),new Uint16Array(I),hands.length);shopParts.push({m:handM,mode:0,g:.06,two:true})}""")
r("shopSet('Mixer',0,.12,PL.blend,{two:true})","const STATION=PL.blend[5],mixers=PL.blend.filter(b=>b!==STATION);shopSet('Mixer',0,.12,mixers,{two:true})")
r("shopSet('MixerGlass',4,0,PL.blend,{two:true})","shopSet('MixerGlass',4,0,mixers,{two:true})")
r("cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);","cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(SM.on){SM.pointer.down(e);return}if(SM.tap(e))return;")
r("cv.onpointermove=e=>{const p","cv.onpointermove=e=>{if(SM.on){SM.pointer.move(e);return}const p")
r("cv.onpointerup=cv.onpointercancel=e=>{","cv.onpointerup=cv.onpointercancel=e=>{SM.pointer.up(e);")
r("e.preventDefault();zoom(Math.exp","e.preventDefault();if(!SM.on)zoom(Math.exp")
r("function step(dt){S.time+=dt;","function step(dt){S.time+=dt;SM.step_(dt);")
r("  const l=min(1,hypot(x,y));\n  if(l>.12)" if "  const l=min(1,hypot(x,y));\n  if(l>.12)" in s else "const l=min(1,hypot(x,y));","if(SM.on)x=y=0;{const go=SM.auto(x,y);if(go!==null){const q=S.run||K('ShiftLeft','ShiftRight')?.53:1;basis=S.yaw;x=sin(basis-go)*q;y=cos(basis-go)*q}}"+("  const l=min(1,hypot(x,y));\n  if(l>.12)" if "  const l=min(1,hypot(x,y));\n  if(l>.12)" in s else "const l=min(1,hypot(x,y));"))
r("  const V=look(e,t,up)","  if(!top)[e,t]=SM.camera_(e,t,as);\n  const V=look(e,t,up)")
r("  person(S,S.face,","  if(!SM.hideMe()){person(S,S.face,")
r("shade(S.x,S.z,.8,lv+(lv>.2?.07:0));","shade(S.x,S.z,.8,lv+(lv>.2?.07:0));if(SM.held)chBody.d[chBody.k*20-5]*=-1}")
r("  const mine=toShop","  {const R=nrm(crs(F,up));handM.k=0;SM.build({e,F,R,U:crs(R,F),k},vp);upload(handM)}\n  const mine=toShop")
r("  gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.12);[tree","  SM.opaque();gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.12);[tree")
r("if(shopOn){use(mesh,vp,e,fog);partsOf(true);gl.disable(gl.CULL_FACE)}","use(mesh,vp,e,fog);if(shopOn)partsOf(true);SM.glass();")
r("window.village={S,","const SM=window.setupSmoothie({gl,S,PL,shop,toWorld,toShop,inShop,inGlass,model,put,upload,draw,mul,nrm,crs,mesh,still,station:STATION,hands,side:1,segs,view,hand:[-.215,.735,.36,.62],putHand:(f,s)=>put(handM,f.x,f.y,f.z,f.yaw,f.k*s),folk0:()=>chBody.d.subarray((chBody.k-1)*20,chBody.k*20),act});\nwindow.village={SM,S,")
import re
r('const at0=toWorld(0,17.5);','const at0=toWorld(0,12.8);')
s,n=re.subn(r'(<meta name="claude:search" content=")[^"]*','\\1A walkable 3D winter village map with a playable smoothie game in it: walk into the greenhouse, pick strawberries and bananas, blend them with milk at the counter, pour a three-colour marble smoothie, pipe cream on top with a finger and carry the cup around. On-screen joystick or WASD, pastel pink look. A mobile 3D world prototype.',s,count=1);assert n==1
open(dst+'/index.html','w').write(s)
