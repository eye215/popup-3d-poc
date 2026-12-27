# the character moves with the skeleton of originals/body-rigged.glb (rig-5.js, made by wear/rig.py): body, hair, clothes and bags follow the same bones.
# Runs last. The test crowd and the shop's guests keep the older, lighter way of moving
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="base-2.js"></script>','<script src="base-2.js"></script><script src="rig-5.js"></script>')
# --- shader: gv 100 + row says which row of the bone picture this person has
r("layout(location=8)in vec2 uv;\n","layout(location=8)in vec2 uv;layout(location=9)in vec4 bj;layout(location=10)in vec4 bw;uniform highp sampler2D bones;\n")
r("gt=t.w;bool wd=gv>=40.;","gt=t.w;bool rg=gv>99.5;int row=int(gv-99.5);if(rg)gv=0.;bool wd=gv>=40.;")
# hair makes room behind a raised arm: s is the side, a the bones of the forearm and the hand. The fringe stays where it is, there is a head behind it
r("void main(){T=uv;","uniform ivec2 armAt[2];vec3 bone(int k,int row,vec3 p){vec4 v=vec4(p,1);k*=3;return vec3(dot(texelFetch(bones,ivec2(k,row),0),v),dot(texelFetch(bones,ivec2(k+1,row),0),v),dot(texelFetch(bones,ivec2(k+2,row),0),v));}\nvoid part(inout vec3 q,ivec2 a,int row,float s){vec3 e=bone(a.x,row,vec3(.262*s,.822,.170)),h=bone(a.y,row,vec3(.415*s,.640,.200)),d=h-e;float up=smoothstep(.86,1.02,h.y);if(up<=0.)return;float t=clamp(dot(q.xy-e.xy,d.xy)/max(dot(d.xy,d.xy),1e-4),0.,1.);vec3 c=e+d*t;float w=up*(1.-smoothstep(.07,.19,distance(q.xy,c.xy)))*mix(1.,smoothstep(.25,.34,abs(q.x)),smoothstep(1.08,1.16,q.y)),b=c.z-.13;if(q.z>b)q.z=mix(q.z,b+.075*(1.-exp(-(q.z-b)/.11)),w);}\nvoid main(){T=uv;")
r("if(am+gv>0.){ // am:","if(rg){if(abs(n.w*127.)>125.5)q=vec3(sign(n.w)*.320,.750,.180);if(c.a>.1&&c.a<.4){float lo=clamp((1.35-p.y)/.8,0.,1.),wa=min(am,1.);q.x+=lo*sin(ph-.7)*.03*wa;q.z-=lo*.03*am*(1.+.5*sin(ph*2.-.8));}}else if(am+gv>0.){ // am:")
r("W=(m*vec4(q,1)).xyz;","if(rg){vec4 A=vec4(0),D=A,F=A;for(int i=0;i<4;i++)if(bw[i]>0.){int k=int(bj[i]+.5)*3;A+=bw[i]*texelFetch(bones,ivec2(k,row),0);D+=bw[i]*texelFetch(bones,ivec2(k+1,row),0);F+=bw[i]*texelFetch(bones,ivec2(k+2,row),0);}vec4 v=vec4(q,1);q=vec3(dot(A,v),dot(D,v),dot(F,v));nn=vec3(dot(A.xyz,nn),dot(D.xyz,nn),dot(F.xyz,nn));if(c.a>.1&&c.a<.4)for(int i=0;i<2;i++)part(q,armAt[i],row,i==0?1.:-1.);}\nW=(m*vec4(q,1)).xyz;")
# the bare arms are whole now, hand and all; the body's own go away
r("dot(vec3(abs(p.x),p.y,p.z)-vec3(.18,.925,.155),vec3(.617,-.779,.113))<.21)||","true)||")
# --- which bones a model follows: four per point, or one for all of it
r("const load=(k,cap)=>{const m=MODELS[k];return model(","""const tie=(m,w)=>{gl.bindVertexArray(m.v);const one=typeof w==='number',d=one?new Uint8Array([w,0,0,0,255,0,0,0]):bytes(w);buf(d);for(const i of[0,1]){gl.enableVertexAttribArray(9+i);gl.vertexAttribPointer(9+i,4,gl.UNSIGNED_BYTE,!!i,8,i*4);if(one)gl.vertexAttribDivisor(9+i,65535)}gl.bindVertexArray(null);return m};
const load=(k,cap)=>{const m=MODELS[k],o=model(""")
r("bytes(m.i),cap,m.u?bytes(m.u):null)};\nfunction put(","bytes(m.i),cap,m.u?bytes(m.u):null);return k in RIG.w?tie(o,RIG.w[k]):o};\nfunction put(")
r("  WEAR[key]=SM.berryPin(x,y,z,s);","  WEAR[key]=tie(SM.berryPin(x,y,z,s),RIG.names.indexOf('Head'));")
# --- the bones, once per person and frame
r("const limbs=(m,o,wk,dn=0)=>{","""const RG=(()=>{const N=RIG.names,n=N.length,ROWS=64,id=k=>N.indexOf(k),F32=s=>new Float32Array(bytes(s)),ib=F32(RIG.ib),tx=gl.createTexture(),out=new Float32Array(n*12*ROWS),q=new Float32Array(n*4),x=new Float32Array(n*3),G=new Float32Array(n*12),rq=RIG.q.flat(),rt=RIG.t.flat(),
under=k=>{const a=id(k);return N.map((_,j)=>{while(j>a)j=RIG.par[j];return j===a})},other=N.map(k=>k.endsWith('.L')?id(k.slice(0,-1)+'R'):k.endsWith('.R')?id(k.slice(0,-1)+'L'):id(k)),chest=id('Chest'),upper=under('Spine'),head=under('Head'),right=under('Clavicle.R'),clip={};
for(const k in RIG.clips){const c=RIG.clips[k];clip[k]={...c,q:Float32Array.from(new Int16Array(bytes(c.q)),v=>v/32767),m:F32(c.m)}}
gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tx);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,n*3,ROWS);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);gl.useProgram(mesh.p);gl.uniform1i(mesh.u.bones,7);gl.uniform2iv(mesh.u['armAt[0]'],[id('Forearm.L'),id('Hand.L'),id('Forearm.R'),id('Hand.R')]);
gl.vertexAttrib4f(9,chest,0,0,0);gl.vertexAttrib4f(10,1,0,0,0); // what has no bones of its own, like the drink, goes with the chest
/* adds the clip at time t with weight W; flip swaps left and right. calm: how much of it the legs take, so that knees stay under skirts and wide trousers */
const legs=N.map(k=>/Thigh|Shin|Foot|Toe/.test(k)),add=(c,t,W,flip,calm=1)=>{const f=clamp(t/c.t,0,1)*(c.n-1),a=min(f|0,c.n-2),u=f-a,J=c.j.length;
for(let i=0;i<J;i++){const j=flip?other[c.j[i]]:c.j[i],A=(a*J+i)*4,B=A+J*4,w=legs[j]?W*calm:W;let s=0;for(let k=0;k<4;k++)s+=c.q[A+k]*c.q[B+k];s=s<0?-1:1;let l=0,e=0;const v=[0,0,0,0];for(let k=0;k<4;k++){v[k]=c.q[A+k]*(1-u)+c.q[B+k]*u*s;if(flip&&(k===1||k===2))v[k]=-v[k];l+=v[k]*q[j*4+k]}l=l<0?-1:1;for(let k=0;k<4;k++){v[k]=q[j*4+k]*(1-w)+v[k]*w*l;e+=v[k]*v[k]}e=1/Math.sqrt(e);for(let k=0;k<4;k++)q[j*4+k]=v[k]*e}
const X=c.x.length;for(let i=0;i<X;i++)for(let k=0;k<3;k++){const j=c.x[i]*3+k,v=c.m[(a*X+i)*3+k]*(1-u)+c.m[((a+1)*X+i)*3+k]*u;x[j]=x[j]*(1-W)+(rt[j]+(flip&&!k?-v:v))*W}};
/* leans everything in list by a around the point y,z */
const lean=(list,o,a,y,z,back)=>{const c=cos(a),s=sin(a);for(let j=0;j<n;j++)if(list[j]){const b=o+j*12;for(let k=0;k<4;k++){const Y=out[b+4+k]-(k===3?y:0),Z=out[b+8+k]-(k===3?z:0);out[b+4+k]=Y*c-Z*s+(k===3?y:0);out[b+8+k]=Y*s+Z*c+(k===3?z-back:0)}}};
const arms=['.L','.R'].map(e=>under('UpperArm'+e)),FWD=[0,.45,.45,0,.45,.15];
/* swings the raised arms to the front around the upright line through the shoulder */
const turn=(o,a)=>{if(a)for(let i=0;i<2;i++){const j0=id('Hand'+(i?'.R':'.L'))*12+o,X=i?-1:1,hy=out[j0+4]*.37*X+out[j0+5]*.70+out[j0+6]*.19+out[j0+7],k=clamp((hy-.80)/.2,0,1),c=cos(a*k),s=-sin(a*k)*X,px=.17*X,pz=.15;if(k)for(let j=0;j<n;j++)if(arms[i][j])for(let r=0,b=o+j*12;r<4;r++){const x=out[b+r]-(r===3?px:0),z=out[b+8+r]-(r===3?pz:0);out[b+r]=x*c+z*s+(r===3?px:0);out[b+8+r]=-x*s+z*c+(r===3?pz:0)}}};
const M4=['','Wave','Cheer','','Peace','Cheek Heart'];let used=0;
return{begin(){used=0},rows:()=>used,out,n,names:N,
/* holds: the right arm keeps the shape it was modelled in, around the cup, and the left one greets */
set(o,wk,holds,l){if(used>=ROWS){o.row=-1;return}const row=o.row=used++,O=row*n*12,am=o.m||0,g=o.g&&o.gk?o.g:0,gk=g?o.gk*o.gk*(3-2*o.gk):0,ph=((wk/TAU)%1+1)%1;q.set(rq);x.set(rt);
if(am>0){add(clip.Walk,ph*clip.Walk.t,min(am,1),false);if(am>1)add(clip.Run,ph*clip.Run.t,am-1,false,l.bot===12?1:.12)}if(M4[g])add(clip[M4[g]],o.gt||0,gk,holds);
for(let j=0;j<n;j++){const a=q[j*4],b=q[j*4+1],c=q[j*4+2],w=q[j*4+3],L=[1-2*(b*b+c*c),2*(a*b-c*w),2*(a*c+b*w),x[j*3],2*(a*b+c*w),1-2*(a*a+c*c),2*(b*c-a*w),x[j*3+1],2*(a*c-b*w),2*(b*c+a*w),1-2*(a*a+b*b),x[j*3+2]],p=RIG.par[j]*12;
if(p<0)G.set(L,j*12);else for(let r=0;r<3;r++)for(let k=0;k<4;k++)G[j*12+r*4+k]=G[p+r*4]*L[k]+G[p+r*4+1]*L[4+k]+G[p+r*4+2]*L[8+k]+(k===3?G[p+r*4+3]:0);
for(let r=0;r<3;r++)for(let k=0;k<4;k++)out[O+j*12+r*4+k]=G[j*12+r*4]*ib[j*12+k]+G[j*12+r*4+1]*ib[j*12+4+k]+G[j*12+r*4+2]*ib[j*12+8+k]+(k===3?G[j*12+r*4+3]:0)}
if(g===3){lean(head,O,.14*gk,1.05,.12,0);lean(upper,O,.56*gk,.60,.12,.08*gk)}
turn(O,gk*FWD[g]);
if(holds)for(let j=0;j<n;j++)if(right[j])out.copyWithin(O+j*12,O+chest*12,O+chest*12+12)},
send(){if(!used)return;gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n*3,used,gl.RGBA,gl.FLOAT,out,0);gl.activeTexture(gl.TEXTURE0)}}})();
const limbs=(m,o,wk,dn=0)=>{""")
r("d[i+19]=o.gt||0};","d[i+19]=o.gt||0;if(o.row>=0)d[i+11]=100+o.row};")
r("  bench.k=lamp.k=lampLit.k=","  RG.begin();bench.k=lamp.k=lampLit.k=")
r("  {const R=nrm(crs(F,up));handM.k=0;","  RG.send();{const R=nrm(crs(F,up));handM.k=0;")
# the hop and sway come with the motions
r("hop=o.g===2?abs(sin((o.gt||0)*7))*.16*(o.gk||0):0,y=level(o.x,o.z)+foot(l)+abs(cos(o.walk))*.05*am+hop,t=sin(o.walk)*.035*min(am,1);","y=level(o.x,o.z)+foot(l),t=0;RG.set(o,o.walk,l.hand>0,l);")
r("function person(o,yaw,c,wk,e,long=c%2===1,hue=hairs[c]){const own=o===S,","function person(o,yaw,c,wk,e,long=c%2===1,hue=hairs[c]){const own=o===S;if(own)RG.set(S,wk,!!SM.held||DR.L.hand>0,DR.L);const ")
r("+(own?foot(DR.L):0)+abs(cos(wk))*.05*am+hop,l=sin(wk)*.035*min(am,1);","+(own?foot(DR.L):abs(cos(wk))*.05*am+hop),l=own?0:sin(wk)*.035*min(am,1);")
# --- bare arms, and this body's hands for every outfit, so that the fingers can move
r("'BaseL','BaseR','BaseLegs','BaseRUp','BaseSlv']","'RigArmL','RigArmR','BaseLegs','BaseRUp','BaseSlv','RigHandL','RigHandR']")
r("if(l.top===11){bare(2,","if(l.top!==11){bare(7,o,l,b===chMe,y,yaw,t,wk);if(down)bare(8,o,l,b===chMe,y,yaw,t,wk)}else{bare(2,")
# a bag swings a little ahead of the knees
r("dz=k==='bag'?BAGZ[n][outfit(l)]:0;","dz=k==='bag'?BAGZ[n][outfit(l)]+.035*(o.m||0):0;")
# --- greetings: as long as their motion, and two new ones
r("const act=(o,g,s=2.6)=>{","const act=(o,g,s=[0,2.8,2.5,2.6,2.6,3.4][g])=>{");r("act(S,1,1.7)","act(S,1,2.6)")
r('<button id="yay">만세</button>','<button id="yay">만세</button><button id="vee">브이</button><button id="heart">볼하트</button>')
r("$('bow').onclick=greet(3);","$('bow').onclick=greet(3);$('vee').onclick=greet(4);$('heart').onclick=greet(5);")
r('src="together-4.js"','src="together-7.js"')
# the smoothie and the cream: a light strawberry shade in the hollows, not a grey purple one
r("mode==9?vec3(.95,.90,.94):vec3(.74,.62,.74)","mode==9?vec3(.95,.90,.94):mode<8?vec3(.985,.885,.895):vec3(.74,.62,.74)")
open(d+'/index.html','w').write(s)
