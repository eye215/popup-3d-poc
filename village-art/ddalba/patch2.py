# character creation on top of patch.py's output
import shutil,re
d='w/make';shutil.copy('sm/dress.js',d+'/dress.js');shutil.copy('braid/hair3.js',d+'/hair3-4.js');s=open(d+'/index.html').read()
s=s.replace('<script src="hair2.js"></script>','<script src="hair2.js"></script><script src="hair3-4.js"></script>');assert 'hair3-4.js' in s
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r('<script src="mission.js"></script>','<script src="mission.js"></script><script src="dress.js"></script>')
r('<button id="hr">머리 바꾸기</button>','<button id="hr">꾸미기</button>')
r("out float G,H;void bend","out float G,H;out vec4 B;void bend")
r("void main(){T=uv;E=vec3(0);","void main(){T=uv;B=vec4(p,n.w*127.);E=vec3(0);")
r("in float G,H;uniform float doll;","""in float G,H;in vec4 B;uniform float doll,me;uniform vec3 mSkin,mEye,mTop,mTink,mSkirt,mSink,mAcc,mShoe;uniform vec2 mPat;""")
r("uniform sampler2D tex;${FOG}\nvoid main(){vec3 tx=","""uniform sampler2D tex;${FOG}
float lum(vec3 c){return dot(c,vec3(.3,.5,.2));}
vec3 ink(vec3 a,vec3 b,float k,vec2 q,vec3 p){float w=max(fwidth(q.x)+fwidth(q.y),.002),s=0.; // 1 stripes 2 dots 3 hearts 4 marble 5 gingham
if(k>4.5){vec2 g=smoothstep(.25-w*8.,.25+w*8.,abs(fract(q*8.)-.5));return mix(a,b,(g.x+g.y)*.42);}
if(k>3.5){vec2 m=q*9.+vec2(noise(q*7.),noise(q.yx*7.+9.))*2.2;vec3 c=mix(a,b,smoothstep(.44,.56,noise(m)));return mix(c,vec3(1.,.96,.92),1.-smoothstep(.03,.10,abs(noise(m*.8+21.)-.5)));}
if(k>.5&&k<1.5)s=smoothstep(.24-w*8.,.24+w*8.,abs(fract(q.y*15.)-.5));
else if(k>.5){vec2 g=q*(k>2.5?9.5:13.);g.x+=.5*mod(floor(g.y),2.);g=fract(g)-.5;float a2=w*10.;if(k>2.5){g*=2.9;g.y-=.12;g.y=g.y*1.1-.62*sqrt(abs(g.x));float dd=length(g);s=1.-smoothstep(.62-a2,.62+a2,dd);}else s=1.-smoothstep(.26-a2,.26+a2,length(g));}
return mix(a,b,s);}
vec3 wear(vec3 c,vec3 raw){float hi=max(raw.r,max(raw.g,raw.b)),sa=(hi-min(raw.r,min(raw.g,raw.b)))/max(hi,.01);vec3 p=B.xyz;float b=B.w;vec3 sk=mSkin/vec3(.992,.847,.804);
if(T.x>=0.){if(T.x<.5){vec2 a=vec2(abs(p.x),p.y)*.47582-vec2(.0626,.5852);float in1=p.z>0.?1.-smoothstep(.92,1.03,length(a/.029)):0.,near=p.z>0.?1.-smoothstep(.9,1.1,length(a/vec2(.043,.040))):0.;
 float keep=max(in1,near*(1.-smoothstep(.06,.13,sa)));if(mEye.x>=0.&&in1>0.)c=mix(c,mix(mEye*.42,mix(mEye,vec3(1),.72),smoothstep(.04,.92,c.g))*mix(.6,1.,smoothstep(.2,.75,c.r)),in1*smoothstep(.05,.16,sa));return c*mix(sk,vec3(1),keep);}
 bool up=T.y>.5;if(T.x<.75&&up){float ac=smoothstep(.22,.42,sa);vec3 k=c;if(mTop.x>=0.){vec3 to=ink(mTop,mTink,mPat.x,p.xy,p);k=c*to/vec3(1.,.94,.875);}if(mAcc.x>=0.)k=mix(k,mAcc*lum(c)/.50,ac);else k=mix(k,c,ac);return k;}
 if(up){float ac=smoothstep(.16,.32,sa);return mShoe.x>=0.?mix(c,mShoe*lum(c)/.70,ac):c;}
 return mAcc.x>=0.?mAcc*lum(c)/.62:c;}
if(b>126.5)return c*sk;
if(abs(b)<30.&&p.y>.35&&p.y<.73&&!(c.g>c.b+.03&&p.z>.3)&&mSkirt.x>=0.){float an=atan(p.x,p.z-.15);return ink(mSkirt,mSink,mPat.y,vec2(an*.35,p.y),p)*lum(c)/.70;}
return c;}
void main(){vec3 tx=""")
r("if(doll>.5){ // characters carry their own baked studio light\n","if(doll>.5){ // characters carry their own baked studio light\nif(me>.5)c=clamp(wear(c,tx),0.,1.);\n")
r("chLongFar=load('ChHair2Far',CROWD),folk=[chBody,chHair,chFar,chHairFar,chLong,chLongFar];let myHair=0; // 0 long pink, 1 long lavender, 2 short lavender, 3 short pink","""chLongFar=load('ChHair2Far',CROWD),chMe=load('ChBody',1),chBraid=load('ChHair3',1),folk=[chBody,chHair,chFar,chHairFar,chLong,chLongFar,chMe,chBraid];""")
r("$('hr').onclick=()=>{myHair=(myHair+1)%4};","$('hr').onclick=()=>DR.open();")
r("S.time+=dt;SM.step_(dt);","S.time+=dt;if(DR.on)DR.step(dt);else SM.step_(dt);")
r("if(SM.on)x=y=0;{const go=","if(SM.on||DR.on)x=y=0;if(!DR.on){const go=")
r("function person(o,yaw,c,wk,e,long=c%2===1,hue=hairs[c]){const n=o===S||","function person(o,yaw,c,wk,e,long=c%2===1,hue=hairs[c]){const own=o===S,n=own||")
r("put(n?chBody:chFar,o.x,y,o.z,yaw,1,l,tints[c]);limbs(n?chBody:chFar,o,wk);if(hue[2]===.925)","const bd=own?chMe:n?chBody:chFar;put(bd,o.x,y,o.z,yaw,1,l,tints[c]);limbs(bd,o,wk);if(!own&&hue[2]===.925)")
r("const h=long?n?chLong:chLongFar:n?chHair:chHairFar;","const h=own?[chLong,chHair,chBraid][DR.L.hair]:long?n?chLong:chLongFar:n?chHair:chHairFar;")
r("person(S,S.face,myHair%3?0:3,S.walk,e,myHair<2,myHair%3?hairs[0]:[1,.515,.62]);","person(S,S.face,3,S.walk,e,true,DR.hue());")
r("if(SM.held)chBody.d[chBody.k*20-5]*=-1}","if(SM.held)chMe.d[15]*=-1}")
r("if(!top)[e,t]=SM.camera_(e,t,as);","if(!top)[e,t]=DR.on?DR.camera(as):SM.camera_(e,t,as);")
r("for(const b of bots)if(seen(b.x,b.z,2)){person","if(!DR.on)for(const b of bots)if(seen(b.x,b.z,2)){person")
r("gl.disable(gl.CULL_FACE);folk.forEach(draw);gl.uniform1f(mesh.u.doll,0);","""gl.disable(gl.CULL_FACE);gl.uniform1f(mesh.u.me,0);for(const m of folk)if(m!==chMe)draw(m);
  {const q=DR.paint(),V=(k,v)=>gl.uniform3fv(mesh.u[k],v);gl.uniform1f(mesh.u.me,1);V('mSkin',q.skin);V('mEye',q.eye);V('mTop',q.top);V('mTink',q.tink);V('mSkirt',q.skirt);V('mSink',q.sink);V('mAcc',q.acc);V('mShoe',q.shoe);gl.uniform2fv(mesh.u.mPat,q.pat);draw(chMe);gl.uniform1f(mesh.u.me,0)}gl.uniform1f(mesh.u.doll,0);""")
r("folk0:()=>chBody.d.subarray((chBody.k-1)*20,chBody.k*20),act});","folk0:()=>chMe.d.subarray(0,20),act});\nconst DR=window.setupDress({S,view,still});")
r("window.village={SM,","window.village={SM,DR,")
r("if(SM.on){SM.pointer.down(e);return}if(SM.tap(e))return;","if(SM.on){SM.pointer.down(e);return}if(!DR.on&&SM.tap(e))return;")
r("if(SM.on){SM.pointer.move(e);return}const p","if(SM.on){SM.pointer.move(e);return}if(DR.on){const q=pts.get(e.pointerId);if(q){DR.turn(e.clientX-q[0]);q[0]=e.clientX}return}const p")
r("$('msg').hidden=true;requestAnimationFrame(loop)","$('msg').hidden=true;if(!d)DR.open(true);requestAnimationFrame(loop)")
open(d+'/index.html','w').write(s)

import os
for a,b in(('mission.js','mission-10.js'),('dress.js','dress-4.js')):os.replace(d+'/'+a,d+'/'+b);s=s.replace('src="'+a+'"','src="'+b+'"')
open(d+'/index.html','w').write(s)
