/* Fireworks over the village: 11 kinds, after originals/fireworks.webp. The streaks are drawn live on the graphics chip; fruit, crown and snowflake are cut
   from the picture (sprites.py). One press sends up five different ones, picked at random, one after another; each opens slowly, stays three seconds and slowly
   goes out. While one is up the sky turns to a purple evening. Whoever is on the map sees it in their own sky. */
(()=>{ // daylight.js holds the sky itself
// others learn of a launch through the same small message that carries where everyone walks: f:[the five kinds as one number, how many so far]
let heard=()=>{},send=()=>{};const mine=[0,0];
window.withFireworks=connectRoom=>async map=>{const r=await connectRoom(map);if(!r||map!=='ddalba3')return r;let last=null;const seen=new Map;send=()=>{if(last)r.presence({...last,f:mine})};
  return Object.create(r,{presence:{value:d=>{last=d;return r.presence(mine[1]?{...d,f:mine}:d)}},onPeers:{value:(f,g)=>r.onPeers(c=>{for(const q of c.peers){const b=q.presence?.f,p=q.presence?.p,k=Array.isArray(b)?Math.round(+b[0])||0:0,n=Array.isArray(b)?+b[1]||0:0,was=seen.get(q.peer);seen.set(q.peer,n);
    if(was!==undefined&&n!==was&&k>=0&&k<MANY&&Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))heard(k,Math.max(-90,Math.min(90,p[0])),Math.max(-90,Math.min(90,p[1])))}f(c)},g)}})};
const SHOTS=5,pick=()=>{const l=KINDS.map((_,i)=>i),o=[];while(o.length<SHOTS)o.push(l.splice(Math.random()*l.length|0,1)[0]);return o.sort((a,b)=>(a===10)-(b===10))}, // the grand finale comes last
KINDS=['스위트 블룸','딸기 팡팡','바나나 문라이트','딸바 듀엣','프리즘 크리스탈','로열 딸바','딸바 폭포','미니 폭죽 페스티벌','크리스탈 눈꽃','프리즘 버스트','딸바 그랜드 피날레'],MANY=KINDS.length**SHOTS,pack=l=>l.reduce((n,k)=>n*KINDS.length+k,0),unpack=n=>Array.from({length:SHOTS},(_,i)=>Math.floor(n/KINDS.length**(SHOTS-1-i))%KINDS.length);
window.setupFireworks=({gl,prog,use,S,busy,cheer,still,ready})=>{
const TAU=Math.PI*2,RISE=1.6,OPEN=2.8,STAY=3,OUT=2.4,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),PINK=[1,.17,.50],ROSE=[1,.40,.64],GOLD=[1,.62,.16],CREAM=[1,.86,.55],PRISM=[-1,0,0];
/* ---- what each kind is made of. The unit is its own radius ---- */
const FLAKE=0,ROYAL=1,BERRY=2,MOON=3,STRAW=4,BANANA=5,GEMB=6,GEMY=7,STAR=8,PSTAR=9,SNOW=10,PDOT=11,GDOT=12,FLASH=13,CORE=14;
function make(kind){const ray=[],spr=[];let end=0;
  const streak=(ox,oy,n,R,col,o={})=>{const{t=0,m=1.5,g=.05,trail=.9,w=.027,from=0,to=TAU,drag=2.1,flat=.35,near=.86}=o;for(let i=0;i<n;i++){const a=from+(to-from)*(i+rnd(.8))/n,z=rnd(-flat,flat),l=rnd(near,1.04)*R,c=typeof col==='function'?col(i):col;ray.push(Math.cos(a),Math.sin(a),z,l,...c,rnd(),RISE+t+rnd(.05),m,g*rnd(.8,1.2),trail*rnd(.8,1.15),ox,oy,w*rnd(.8,1.25),drag)}end=Math.max(end,t)};
  const put=(id,x,y,size,o={})=>{const{t=.08,m=1.5,g=.03,ox=0,oy=0,rot=0,spin=0,drag=2.6}=o;spr.push(x,y,1,id,size,rot,spin,rnd(),RISE+t,m,g,drag,ox,oy,0,0);if(id<STAR||id>SNOW)end=Math.max(end,t)};
  const burst=(ox,oy,R,col,o={})=>{streak(ox,oy,Math.round((o.n||90)*.62),R,col,o);streak(ox,oy,Math.round((o.n||90)*.38),R*.62,o.inner||col,o);put(FLASH,0,0,R*1.5,{t:(o.t||0)-.03,ox,oy,g:0});put(CORE,0,0,R*.62,{t:o.t||0,ox,oy,g:0})};
  const twinkles=(n,a=.6,b=1.1,ids=[STAR],t=.2)=>{for(let i=0;i<n;i++){const q=rnd(TAU),r=rnd(a,b);put(ids[i%ids.length],Math.cos(q)*r,Math.sin(q)*r*.9,rnd(.06,.15),{t:t+rnd(.9),g:0})}};
  const around=(n,r,size,ids,o={})=>{for(let i=0;i<n;i++){const a=(o.a||0)+TAU*i/n+rnd(-.08,.08),q=r*rnd(.95,1.05);put(ids[i%ids.length],Math.cos(a)*q,Math.sin(a)*q*(o.sy||1),size*rnd(.85,1.15),{...o,rot:rnd(-.45,.45),spin:rnd(-.35,.35)})}};
  const two=(a,b)=>i=>i%2?a:b;
  if(kind===0){burst(0,0,1,PINK,{n:150,inner:GOLD});for(let i=0;i<90;i++){const a=TAU*i/90;put(PDOT,Math.cos(a)*.8,Math.sin(a)*.8,.075,{t:.02})}around(12,.8,.19,[STRAW,BANANA,STRAW],{a:.3})}
  if(kind===1){streak(0,-.02,90,1.12,PINK,{near:.8});put(FLASH,0,0,1.8,{g:0});put(BERRY,0,0,1.28,{t:.05,g:.012});around(5,.98,.24,[STRAW,STRAW,BANANA],{a:.5,t:.2});twinkles(10,.7,1.1,[PSTAR])}
  if(kind===2){burst(-.1,.05,1.05,GOLD,{n:110,inner:CREAM});put(MOON,.12,0,1.2,{t:.05,g:.012});around(5,.95,.22,[BANANA],{a:.9,t:.2});twinkles(16,.5,1.1)}
  if(kind===3){burst(-.42,.12,.62,PINK,{n:80});burst(.42,0,.62,GOLD,{n:80,t:.28});for(let i=0;i<150;i++){const a=TAU*i/150,q=1/(1+Math.sin(a)**2);put(i%3?PDOT:GDOT,0,0,.085,{t:.7+i*.011,ox:Math.cos(a)*q*.98,oy:Math.sin(a)*Math.cos(a)*q*.98+.03-.1*Math.cos(a)*q,g:.01})}around(11,.82,.2,[STRAW,BANANA,STRAW,STRAW],{t:.35,sy:.8});twinkles(8,.8,1.1)}
  if(kind===4){burst(0,0,1,PRISM,{n:120,w:.03,trail:.8,g:.02});around(8,.66,.36,[GEMB,GEMY,GEMB],{a:.4,t:.12});twinkles(18,.4,1.1,[STAR,PSTAR])}
  if(kind===5){burst(0,-.1,1.12,i=>i%5<3?PINK:GOLD,{n:190,near:.72,trail:.5});put(ROYAL,0,0,1.25,{t:.15,g:.01});twinkles(12,.8,1.15)}
  if(kind===6){for(let k=0;k<2;k++)streak(0,.35,70,.95,two(ROSE,PINK),{t:k*.4,m:2.5,g:.105,trail:1,from:-.1,to:Math.PI+.1,w:.022,near:.35});streak(0,.35,44,.72,two(GOLD,CREAM),{t:.2,m:2.6,g:.12,trail:1,from:-.1,to:Math.PI+.1,near:.3});put(FLASH,0,0,1.4,{oy:.35,g:0});for(let i=0;i<14;i++)put(i%3?STRAW:BANANA,(i/13-.5)*1.8,rnd(.0,.25)+.3*Math.sin(i/13*Math.PI),.17,{oy:.35,t:.3,m:2.4,g:.115,rot:rnd(-.4,.4),spin:rnd(-.5,.5)});twinkles(8,.6,1)}
  if(kind===7){[[.0,.5,.42,1],[-.62,.48,.32,0],[.72,.2,.4,0],[-.72,-.12,.32,1],[-.28,-.45,.38,0],[.34,-.5,.42,1]].forEach(([x,y,r,b],i)=>{const t=i*.45;burst(x,y,r,b?PINK:GOLD,{n:56,t,w:.018});put(b?STRAW:BANANA,0,0,r*.72,{t:t+.05,ox:x,oy:y,g:.01})});twinkles(18,.2,1.1,[STAR],.4)}
  if(kind===8){put(FLASH,0,0,1.9,{g:0});put(FLAKE,0,0,2.02,{t:.02,g:.006,spin:.09});streak(0,0,60,1.05,[.78,.66,1],{w:.018,trail:.8,g:.02});for(let i=0;i<46;i++){const a=rnd(TAU),r=rnd(.4,1.15);put(SNOW,Math.cos(a)*r,Math.sin(a)*r,rnd(.05,.13),{t:rnd(.5),g:.03,spin:rnd(-1,1)})}twinkles(10,.8,1.15,[STAR,PSTAR])}
  if(kind===9){burst(0,0,1.12,PRISM,{n:210,w:.03,trail:.86,near:.66,g:.03});streak(0,0,50,.8,PINK,{});around(4,.98,.22,[STRAW,BANANA],{a:.75,t:.2});twinkles(12,.7,1.15)}
  if(kind===10){[[-.62,.05,.55,0],[.62,.05,.55,.3],[-.3,.5,.35,.7],[.35,.52,.35,.95]].forEach(([x,y,r,t])=>burst(x,y,r,two(PINK,GOLD),{n:72,t}));burst(0,-.05,1.12,i=>i%5<3?PINK:GOLD,{n:190,t:1.5,near:.7});put(STRAW,-.2,0,.62,{t:1.55,g:.01,rot:.06,oy:-.02});put(BANANA,.22,0,.62,{t:1.62,g:.01,oy:-.02});streak(0,-.05,60,1.2,PRISM,{t:2.3,w:.02});twinkles(26,.3,1.2,[STAR,PSTAR],1.4)}
  for(let i=0;i<5;i++)ray.push(0,0,0,0,...(i%2?GOLD:PINK),rnd(),-1,RISE,0,rnd(.28,.55),(i-2)*.05,0,.02,0);
  return{ray:new Float32Array(ray),spr:new Float32Array(spr),end}}
/* ---- drawing ---- */
const HEAD=`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;layout(location=3)in vec4 d;uniform mat4 vp;uniform vec3 A,C,X,Y,Z;uniform float T,F;float go(float t){return c.y*(1.-exp(-t*.40/c.y))+F*F*1.2;}float left(float r){return smoothstep(0.,1.,clamp((1.-F-r*.4)/.6,0.,1.));}`;
const rays=prog(HEAD+`uniform vec2 asp;out vec2 q;out vec3 k;out float f,sd;
vec3 at(float t){if(c.x<0.){float r=t/c.y,s=1.-(1.-r)*(1.-r);return mix(A,C,s)+X*(sin(t*9.+b.w*6.)*d.x*.25*(1.-r));}
 t=max(t,0.);float s=a.w*(1.-exp(-d.w*t));return C+X*(d.x+a.x*s)+Y*(d.y+a.y*s-c.z*t*t)+Z*a.z*s;}
void main(){float t=T-max(c.x,0.),s=float(gl_VertexID>>1)/15.,e=float(gl_VertexID&1)*2.-1.;q=vec2(e,s);k=b.xyz;sd=b.w;f=t<0.?0.:c.x<0.?step(t,c.y):smoothstep(0.,.35,t)*left(b.w);float m=c.x<0.?t:go(t);if(f<=0.){gl_Position=vec4(2,2,2,1);return;}
 float u=c.x<0.?max(t-s*c.w,0.):m*(1.-s*min(c.w,1.)*mix(1.,.45,F));vec4 p=vp*vec4(at(u),1),r=vp*vec4(at(u+.012),1);vec2 v=(r.xy/r.w-p.xy/p.w)*asp;float l=length(v);v=l>1e-6?v/l:vec2(0,1);
 float w=d.z*length(Y)*(1.-s*.75);p.xy+=vec2(-v.y,v.x)*e*w*asp.y/asp*abs(vp[1][1]/max(length(vec3(vp[0][1],vp[1][1],vp[2][1])),.01))*length(vec3(vp[0][1],vp[1][1],vp[2][1]));gl_Position=p;}`,
`in vec2 q;in vec3 k;in float f,sd;out vec4 o;uniform float T;float h(float x){return fract(sin(x*91.7)*4373.1);}
void main(){float s=q.y,x=q.x*q.x,core=exp(-x*11.)*(1.-x),glow=exp(-x*2.6)*(1.-x);vec3 c=k;if(k.x<0.){float u=s*2.2+sd*3.;c=clamp(abs(fract(vec3(u,u+.667,u+.333))*6.-3.)-1.,0.,1.)*.75+.3;}
 float bead=.5+.75*step(.42,h(floor(s*34.+sd*70.-T*7.))),fall=pow(1.-s,.8);float tip=smoothstep(.09,0.,s);
 vec3 l=c*glow*.85+mix(c,vec3(1.,.95,.9),.42)*core*(.9*bead+tip*1.5);o=vec4(l,glow*.75)*fall*f;}`);
const sprs=prog(HEAD+`out vec2 q;out vec2 uv;out float f;flat out int id;
void main(){float t=T-c.x;id=int(a.w+.5);q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;f=t<0.?0.:smoothstep(0.,.9,t)*left(b.w);float mo=go(t);if(f<=0.){gl_Position=vec4(2,2,2,1);return;}
 float u=1.-min(t/3.,1.),pop=id>=8?1.:1.-u*u*u,z=b.x*.5*pop;if(id>=8&&id<13)f*=.45+.55*abs(sin(T*5.+b.w*20.));if(id==13){f=exp(-t*3.)*smoothstep(0.,.12,t);z*=.6+t*.5;}
 float s=1.-exp(-c.w*mo),r=b.y+b.z*mo,n=sin(r),m=cos(r);vec2 g=vec2(q.x*m-q.y*n,q.x*n+q.y*m)*z+d.xy+a.xy*s-vec2(0,c.z*mo*mo);
 vec4 R[8]=vec4[8](vec4(0,0,512,512),vec4(512,0,512,512),vec4(0,512,384,384),vec4(384,512,384,384),vec4(768,512,256,256),vec4(768,768,256,256),vec4(0,896,128,128),vec4(128,896,128,128));
 vec4 w=R[min(id,7)];uv=(w.xy+(vec2(q.x,-q.y)*.5+.5)*w.zw)/1024.;gl_Position=vp*vec4(C+X*g.x+Y*g.y,1);}`,
`in vec2 q;in vec2 uv;in float f;flat in int id;out vec4 o;uniform sampler2D tex;uniform float on;
void main(){float r=length(q);if(id<8){vec4 c=texture(tex,uv);o=vec4(c.rgb*1.08,c.a)*f*on;return;}
 if(id==14){float g=pow(max(1.-r,0.),3.);o=vec4(vec3(1.,.72,.62)*g*1.1*f+vec3(1.)*exp(-r*r*60.)*f,0.);return;}
 if(id==13){float g=pow(max(1.-r,0.),2.4);o=vec4(vec3(1.,.86,.92)*g*1.5*f,0.);return;}
 if(id==10){float a=atan(q.y,q.x),k=abs(fract(a/1.0472+.5)-.5)*1.0472*r;float l=smoothstep(.1,.02,k)*step(r,.9)+smoothstep(.1,.02,abs(k-.18*step(.45,r)*(1.-r)))*step(r,.8)*.6;o=vec4(vec3(.86,.82,1.)*l*f*.9,0.);return;}
 if(id>=11){float g=exp(-r*r*7.);o=vec4((id==11?vec3(1.,.36,.70):vec3(1.,.74,.34))*g*1.1*f+vec3(1.)*exp(-r*r*40.)*f,0.);return;}
 float x=max(1.-r,0.);float g=x*x*.35+x*(.028/(abs(q.x)+.028)+.028/(abs(q.y)+.028));o=vec4(min(g,1.6)*(id==8?vec3(1.,.92,.78):vec3(1.,.72,.90))*f,0.);}`);
const up=(d)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return{v,b,n:d.length/16}};
const tex=gl.createTexture();let has=0,asked=false;
const fetchArt=()=>{if(asked)return;asked=true;const im=new Image;im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);has=1};im.onerror=()=>{asked=false};im.src='fireworks-1.webp'};
/* ---- one after another in the sky ---- */
const shows=[];const queue=[];let own=null,night=0,lift=0,look=false,flash=0,walks=0,walked=S.walk,k=[.3,.58];
const free=s=>{for(const p of[s.r,s.p]){gl.deleteBuffer(p.b);gl.deleteVertexArray(p.v)}};
function launch(kind,x=S.x,z=S.z){if(shows.length>=5)return false;fetchArt();const m=make(kind),raise=!still&&!busy()&&walks<=0;if(raise)look=true;
  // everyone gets it in the part of the sky they are looking at
  const y=S.yaw,D=40,a=raise?.46:.19,dx=Math.sin(y),dz=Math.cos(y),spread=shows.length?rnd(-.5,.5)*k[0]*D:0,R=Math.min(k[0]*D*.65,k[1]*D*(raise?.30:.17)),ex=S.x-dx*S.dist,ez=S.z-dz*S.dist,C=[ex+dx*D*Math.cos(a)-dz*spread,1.6+D*Math.sin(a),ez+dz*D*Math.cos(a)+dx*spread];
  const s={kind,t:0,f:0,rest:RISE+m.end+OPEN+STAY,r:up(m.ray),p:up(m.spr),A:[x,1.4,z],C,X:[-dz*R,0,dx*R],Y:[-Math.sin(a)*dx*R,Math.cos(a)*R,-Math.sin(a)*dz*R],Z:[dx*R,0,dz*R]};shows.push(s);return s}
heard=(kind,x,z)=>{if(ready()&&queue.length<4)queue.push({l:unpack(kind),x,z,mine:false,at:0})};
const FW={KINDS,SHOTS,STAY,shows,queue,launch,unpack,get night(){return night},get flash(){return flash},get has(){return has},get left(){return own?own.l.length:0},
  fire(l=pick()){if(own)return false;own={l:[...l],x:null,mine:true,at:0};queue.push(own);mine[0]=pack(l);mine[1]=mine[1]%1e6+1;send();cheer();return true},
  step(dt){let on=0;flash*=Math.exp(-dt*4);if(S.walk!==walked){walked=S.walk;walks=1.2;look=false}else walks-=dt;
    for(let i=queue.length;i--;){const q=queue[i];q.at-=dt;if(q.at<=0){if(!q.l.length||busy()&&!q.mine){queue.splice(i,1);if(q===own)own=null}else{const s=launch(q.l[0],q.x??S.x,q.z??S.z);if(s){q.l.shift();q.at=q.l.length?s.rest-RISE+.5:s.rest+OUT-.5}else q.at=.5}}}
    for(let i=shows.length;i--;){const s=shows[i],was=s.t;s.t+=dt;if(was<RISE&&s.t>=RISE)flash=1;s.f=Math.max(0,Math.min(1,(s.t-s.rest)/OUT));if(s.f>=1){free(s);shows.splice(i,1)}else if(s.f<.55)on=1}
    if(!on||busy())look=false;const go=(v,to,r)=>v+(to-v)*Math.min(1,dt*r);night=go(night,on,on?1.6:.9);if(night<.004&&!on)night=0;lift=go(lift,look?1:0,look?1.8:1.4);if(lift<.002&&!look)lift=0;label()},
  eye(e,t,kk){k=kk;if(lift){t[1]+=2.9*lift;e[1]+=(1.75-e[1])*lift*.9}},
  draw(vp,asp){let n=0;if(!shows.length)return n;gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const at=(p,s)=>{use(p,vp);for(const u of'ACXYZ')if(p.u[u])gl.uniform3fv(p.u[u],s[u]);gl.uniform1f(p.u.T,s.t);gl.uniform1f(p.u.F,s.f)};
    for(const s of shows){at(rays,s);gl.uniform2f(rays.u.asp,asp,1);gl.bindVertexArray(s.r.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,32,s.r.n);n+=s.r.n*30}
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);for(const s of shows){at(sprs,s);gl.uniform1i(sprs.u.tex,0);gl.uniform1f(sprs.u.on,has);gl.bindVertexArray(s.p.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,s.p.n);n+=s.p.n*2}
    gl.bindVertexArray(null);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);return n}};
/* ---- the button: counts the shots while they go up ---- */
const btn=document.getElementById('fw'),text=btn.appendChild(document.createTextNode(''));let told='';const label=()=>{const t=own?`${SHOTS-own.l.length}/${SHOTS}`:'';if(t!==told){told=t;text.data=t;btn.disabled=!!own}};btn.onclick=()=>FW.fire();
return FW}})();
