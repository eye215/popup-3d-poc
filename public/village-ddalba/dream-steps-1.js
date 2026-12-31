/* Glass fruit footprints: after the smoothie mission every step leaves a strawberry or a banana in a ring of light,
   with a trail of sparkles between them. Four small draw calls, at most 16 prints per person. */
window.setupSteps=({gl,prog,level,still})=>{
const{sin,cos,PI,min,max,hypot,abs}=Math,TAU=PI*2,LIFE=2,EACH=16,CAP=128,DUST=1400;
/* ---- glass shapes: an outline puffed up into a faceted cushion, plus gold seeds and leaves. y is up, +z is forward ---- */
const P=[],C=[];const tri=(a,b,c,col)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)C.push(...col)}; // colour, then kind: 0 glass, 1 gold, 2 clear leaf, 3 bright edge
const cushion=(line,mid,h,cols,kind=0)=>{const n=line.length,R=[1,.93,.66,.34],H=[0,.42,.86,1],at=(i,k,s)=>{const[x,z]=line[i%n],[mx,mz]=mid(i%n),f=k<4?R[k]:0;return[mx+(x-mx)*f,(k<4?H[k]:1.03)*h*s+h,mz+(z-mz)*f]};
  for(const s of[-1,1])for(let k=0;k<4;k++)for(let i=0;i<n;i++){const a=at(i,k,s),b=at(i+1,k,s),c=at(i,k+1,s),d=at(i+1,k+1,s),col=[...cols((a[2]+d[2])/2,i),k?kind:3];const f=(p,q,r)=>s>0?tri(p,q,r,col):tri(p,r,q,col);if((i+k)%2){f(a,b,c);if(k<3)f(b,d,c)}else if(k<3){f(a,b,d);f(a,d,c)}else f(a,b,c)}};
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*max(0,min(1,t)));
const gem=(x,y,z,a,b,ang,col,kind)=>{const c=cos(ang),s=sin(ang),q=(u,v,w)=>[x+(u*c+v*s)*a,y+w,z+(-u*s+v*c)*b],n=6;for(let i=0;i<n;i++){const t=i/n*TAU,r=(i+1)/n*TAU;tri(q(cos(t),sin(t),0),q(cos(r),sin(r),0),q(0,0,a*.9),[...col,kind])}};
/* strawberry, about 1 unit long, the leaves point forward */
const berry=Array.from({length:20},(_,i)=>{const t=i/20*TAU,s=sin(t),c=cos(t);return[.43*s*(1-.30*max(0,-c)*abs(s)-.10*max(0,-c)),c>0?.36*Math.pow(c,.75)-.04*Math.exp(-s*s*18):-.60*Math.pow(-c,1.12)]});
cushion(berry,()=>[0,-.04],.11,z=>mixc([1,.72,.45],[1,.36,.62],(z+.55)/.6));
for(const[x,z]of[[-.2,.16],[.02,.2],[.23,.13],[-.1,-.03],[.13,-.05],[-.19,-.16],[.03,-.24],[.17,-.21],[-.03,-.42]])gem(x,.205-.09*hypot(x,z+.04),z,.026,.045,x*1.4,[1,.74,.25],1);
for(let k=0;k<5;k++){const a=(k-2)*.72,c=cos(a),s=sin(a),q=(u,y,v)=>[u*c+v*s,y,.30-u*s+v*c],col=[1,.93,.80,2],L=k===2?.30:.27;for(const m of[-1,1]){const A=q(0,.20,0),B=q(m*.075,.21,L*.5),D=q(0,.25,L*.5),E=q(0,.20,L);m>0?(tri(A,D,B,col),tri(D,E,B,col)):(tri(A,B,D,col),tri(D,B,E,col))}}
const nBerry=P.length/3;
/* banana: a crescent */
const spine=t=>{const a=(t-.5)*2.0;return[sin(a)*.60,.30-cos(a)*.60+.12]},wid=t=>.135*Math.pow(sin(PI*min(1,max(0,t*.93+.035))),.5),side=(t,s)=>{const a=(t-.5)*2.0,[x,z]=spine(t),w=wid(t)*s;return[x+sin(a)*w,z-cos(a)*w]},M=11,ban=[];
for(let i=0;i<=M;i++)ban.push(side(i/M,1));for(let i=M;i>=0;i--)ban.push(side(i/M,-1));
cushion(ban,i=>spine((i<=M?i:2*M+1-i)/M),.10,(z,i)=>mixc([1,.82,.40],[1,.90,.58],((i*7)%5)/4));gem(...[spine(0)[0],.10,spine(0)[1]],.05,.06,0,[1,.78,.35],1);gem(...[spine(1)[0],.10,spine(1)[1]],.05,.06,0,[1,.78,.35],1);
const nBan=P.length/3-nBerry;
// Shared triangle buffer, glass shading, step timing and sparkle system.
const nFruit=P.length/3;
for(const shade of [[1,.46,.67],[1,.81,.32]]) {
  const sole=Array.from({length:24},(_,i)=>{
    const a=i*TAU/24;
    return [.29*sin(a)*(1+.19*cos(a)),.41*cos(a)-.1];
  });
  cushion(sole,()=>[0,-.1],.065,z=>mixc(shade,[1,.97,.9],.27+.46*z));
  for(let i=-1;i<=1;i++)gem(i*.18,.08,.42-.04*abs(i),.08,.105,-i*.24,shade,0);
  for(const a of [0,PI/2])gem(0,.145,-.04,.055,.17,a,[1,.98,.82],1);
}
const nFoot=(P.length/3-nFruit)/2;

const buf=(d,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,u);return b};
const pb=buf(new Float32Array(P)),cb=buf(new Float32Array(C)),vao=(cap,geo)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);if(geo){gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,cb);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,0,0)}
  const d=new Float32Array(cap*8),b=buf(d,gl.DYNAMIC_DRAW);for(let k=0;k<2;k++){gl.enableVertexAttribArray(2+k);gl.vertexAttribPointer(2+k,4,gl.FLOAT,false,32,k*16);gl.vertexAttribDivisor(2+k,1)}gl.bindVertexArray(null);return{v,d,b,k:0}};
const V={pink:vao(CAP,1),gold:vao(CAP,1),berry:vao(CAP,1),ban:vao(CAP,1),ring:vao(CAP),dust:vao(DUST)};
/* instance: a = x,y,z,yaw  b = size, opacity, age, seed */
const IN='layout(location=2)in vec4 a;layout(location=3)in vec4 b;uniform mat4 vp;';
const glass=prog(`layout(location=0)in vec3 p;layout(location=1)in vec4 c;${IN}uniform vec3 eye;out vec3 W;out vec4 K;out vec2 A;out float Y;void main(){float s=sin(a.w),q=cos(a.w);vec3 v=p*b.x;W=a.xyz+vec3(v.x*q+v.z*s,v.y,-v.x*s+v.z*q);vec2 cd=normalize(a.xz-eye.xz);W.y+=(dot(W.xz-a.xz,cd)+.42*b.x)*.10;K=c;A=b.yz;Y=p.z;gl_Position=vp*vec4(W,1);}`,
`in vec3 W;in vec4 K;in vec2 A;in float Y;out vec4 o;uniform vec3 eye;uniform float time;void main(){vec3 n=normalize(cross(dFdx(W),dFdy(W))),V=normalize(eye-W);float f=pow(1.-abs(dot(n,V)),1.6),h=dot(n,V)*4.+W.x*3.+W.z*3.+time*.5;
float k1=.5+.5*sin(h),k2=.5+.5*sin(h*1.7+1.);vec3 ir=mix(mix(vec3(1.,.62,.90),vec3(1.,.90,.62),k1),vec3(.80,.80,1.),k2*.45),c=K.rgb;float al=.62;vec3 S=normalize(vec3(-.45,.75,.5));float sp=pow(max(dot(reflect(-V,n),S),0.),18.);
if(K.a>2.5){c=mix(c,vec3(1.,.95,.92),.62)*.96+(ir-.5)*.10;al=.95;}else if(K.a>1.5){c=mix(c,vec3(1),.35)*.72+ir*.28;al=.80;}else if(K.a>.5){c=c*(.75+.45*max(dot(n,S),0.))+sp*.8;al=1.;}else{c=c*(.92+.16*max(dot(n,S),0.));c=mix(c,ir,.20);c+=.07;c=mix(c,vec3(1.,.93,.96),f*.55);al=mix(.80,.95,f);}
c+=sp*.55+.10*exp(-A.y*3.);o=vec4(min(c,1.),al*A.x);}`);
const ring=prog(`${IN}out vec2 q;out vec4 B;void main(){q=(vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.)*1.25;B=b;gl_Position=vp*vec4(a.x+q.x*b.x,a.y,a.z+q.y*b.x,1);}`,
`in vec2 q;in vec4 B;out vec4 o;uniform float time;void main(){float r=length(q),t=atan(q.y,q.x),g=1.-exp(-B.z*4.),R=.95*g;float w=fwidth(r)*.8;float sw=.62+.38*sin(t*2.+B.w+time*.7);
float l=smoothstep(.052+w,0.,abs(r-R))*sw,l2=smoothstep(.030+w,0.,abs(r-R*.86+.03*sin(t+B.w)))*(1.1-sw)*.9,halo=exp(-abs(r-R)*7.)*.70,pool=smoothstep(R,0.,r);
float rp=R+.30*fract(B.z*.35);l2+=smoothstep(.02+w,0.,abs(r-rp))*(1.-fract(B.z*.35))*.35;
vec3 gold=vec3(1.,.80,.42),pk=vec3(1.,.55,.84),sky=vec3(.66,.72,1.);vec3 hc=mix(mix(gold,pk,.5+.5*sin(t+B.w+time*.4)),sky,.35*(.5+.5*sin(t*3.+B.w)));
vec3 c=vec3(.74,.56,.86);float al=pool*.55;c=mix(c,vec3(1.,.74,.62),pool*pool*.75);float hl=halo*(1.-l);c=mix(c,hc,clamp(hl*1.6,0.,1.));al=max(al,hl);float e=clamp(l+l2,0.,1.);c=mix(c,mix(hc,vec3(1.,.98,.92),.60),e);al=max(al,e);o=vec4(c,al*B.y*smoothstep(1.25,1.05,r));}`);
const star=prog(`${IN}uniform vec3 R,U;out vec2 q;out vec4 B;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;B=b;gl_Position=vp*vec4(a.xyz+(R*q.x+U*q.y)*b.x,1);}`,
`in vec2 q;in vec4 B;out vec4 o;void main(){vec2 z=abs(q);float r=length(q),core=exp(-r*r*26.),glow=exp(-r*r*7.)*.45*(1.-r),ray=B.w>0.?max(0.,1.-r)*(exp(-z.x*30.)+exp(-z.y*30.)):0.;float a=clamp(core+glow+ray,0.,1.);vec3 h=mix(vec3(1.,.72,.36),vec3(1.,.55,.86),fract(abs(B.w)*7.3));o=vec4(mix(h,vec3(1.,.99,.93),clamp(core+ray*.9,0.,1.)),a*B.y*smoothstep(1.,.8,r));}`);
/* ---- state ---- */
const prints=[],dust=[];let on=false,had=null,clock=0;const walkers=new Map; // per person: the last step counted and the print before this one
const spark=(x,y,z,s,wait,life,big,vy=.05)=>{if(dust.length>=DUST)dust.shift();dust.push({x,y,z,s,t:-wait,life,big,vy,w:Math.random()*6})};
function print(x,z,yaw,kind,wk,lite){const y=level(x,z)+(level(x,z)>.2?.085:.03),prev=wk.prev;prints.push({x,y,z,yaw,kind,wk,t:0,s:Math.random()*6.28});if(prints.length>CAP)prints.shift();const mine=prints.filter(p=>p.wk===wk);if(mine.length>EACH)prints.splice(prints.indexOf(mine[0]),1);if(lite){wk.prev={x,y,z};return}
  for(let i=0;i<9;i++){const a=i/9*TAU+Math.random()*.6,r=.30+Math.random()*.18;spark(x+sin(a)*r,y+.03+Math.random()*.08,z+cos(a)*r,i<3?.13+Math.random()*.06:.04+Math.random()*.03,Math.random()*.5,.7+Math.random()*.8,i<3)}
  if(prev&&hypot(prev.x-x,prev.z-z)<3.2){const dx=x-prev.x,dz=z-prev.z,l=hypot(dx,dz)||1,b=(kind?1:-1)*.22,n=20;for(let i=1;i<n;i++){const t=i/n,k=sin(t*PI),w=k*b+(Math.random()-.5)*.09;spark(prev.x+dx*t-dz/l*w,prev.y+.03+k*.05+Math.random()*.03,prev.z+dz*t+dx/l*w,i%7===3?.11:.03+Math.random()*.03,t*.25,.8+Math.random()*.8,i%7===3,.015)}}
  wk.prev={x,y,z}}
let dream=false;return{get dream(){return dream},set dream(v){dream=v;if(v)on=true},get on(){return on},set on(v){on=v},prints,dust,
/* who: the player. busy: making a drink. held: the finished drink, a new one switches the footprints on */
step(dt,me,held,busy,others=[]){clock+=dt;if(held!==had){had=held;if(held)on=true}
  for(const p of prints)p.t+=dt;while(prints.length&&prints[0].t>LIFE)prints.shift();for(let i=dust.length;i--;){const d=dust[i];d.t+=dt;if(d.t>0)d.y+=d.vy*dt;if(d.t>d.life)dust.splice(i,1)}
  for(const k of walkers.keys())if(k!==me&&!others.includes(k))walkers.delete(k);
  const go=(who,lit)=>{const n=Math.floor(who.walk/PI+.5);let k=walkers.get(who);if(!k)walkers.set(who,k={last:n,prev:null});if(n===k.last)return;k.last=n;const m=who.m||0;if(!lit||m<=.35)return;
    const s=n%2?-1:1,f=.30+.10*min(2,m);print(who.x+sin(who.face)*f+cos(who.face)*.20*s,who.z+cos(who.face)*f-sin(who.face)*.20*s,who.face+s*.12,(n&1)+(who===me&&dream?2:0),k,who!==me&&hypot(who.x-me.x,who.z-me.z)>32)};
  go(me,on&&!busy);for(const o of others)go(o,o.on)},
draw(use,vp,e,F,up){if(!prints.length&&!dust.length)return 0;const fade=t=>min(1,t*6)*(1-max(0,t-LIFE+.8)/.8),pop=t=>still?1:t<.45?1+.22*sin(min(1,t/.45)*PI)-Math.pow(1-min(1,t/.22),3):1;for(const k in V)V[k].k=0;
  const add=(v,...q)=>{v.d.set(q,v.k++*8)};for(const p of prints){const f=fade(p.t),s=pop(p.t);add([V.berry,V.ban,V.pink,V.gold][p.kind],p.x,p.y,p.z,p.yaw,.40*s,f,p.t,p.s);add(V.ring,p.x,p.y,p.z,0,.46,f,still?9:p.t,p.s)}
  for(const d of dust)if(d.t>0){const k=d.t/d.life,tw=still?1:.65+.35*sin(clock*5+d.w*3);add(V.dust,d.x,d.y,d.z,0,d.s*(d.big?tw:1),min(1,d.t*5)*(1-k*k)*tw,d.t,d.big?d.w+.1:-d.w-.1)}
  for(const k in V){gl.bindBuffer(gl.ARRAY_BUFFER,V[k].b);gl.bufferSubData(gl.ARRAY_BUFFER,0,V[k].d,0,V[k].k*8)}
  gl.disable(gl.CULL_FACE);const flat=(p,v)=>{if(!v.k)return;gl.bindVertexArray(v.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,v.k)};use(ring,vp,e,0);flat(ring,V.ring);
  use(glass,vp,e,0);gl.enable(gl.CULL_FACE);for(const[v,o,n]of[[V.berry,0,nBerry],[V.ban,nBerry,nBan],[V.pink,nFruit,nFoot],[V.gold,nFruit+nFoot,nFoot]])if(v.k){gl.bindVertexArray(v.v);gl.cullFace(gl.FRONT);gl.drawArraysInstanced(gl.TRIANGLES,o,n,v.k);gl.cullFace(gl.BACK);gl.drawArraysInstanced(gl.TRIANGLES,o,n,v.k)}gl.disable(gl.CULL_FACE);
  use(star,vp,e,0);const l=hypot(F[0],F[2])||1,R=[-F[2]/l,0,F[0]/l],U=[R[1]*F[2]-R[2]*F[1],R[2]*F[0]-R[0]*F[2],R[0]*F[1]-R[1]*F[0]];gl.uniform3fv(star.u.R,R);gl.uniform3fv(star.u.U,U);flat(star,V.dust);return (V.pink.k+V.gold.k)*nFoot/3*2+V.berry.k*nBerry/3*2+V.ban.k*nBan/3*2}}};
