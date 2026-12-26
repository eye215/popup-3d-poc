# Runs after patch25. After the film: out of the plane door, a wave and a smile, down the stairs, then the wardrobe. The wardrobe keeps the hour too
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
hide=','.join('body.arriving '+q for q in'.top .bar .side #joy #quest #mi #go #tag #stop #tp #truck #pbtag #snap .nick'.split())
i=s.index('</style>');s=s[:i]+hide+'{display:none!important}#fadeover{position:fixed;inset:0;z-index:3;background:#fff4f7;opacity:0;pointer-events:none;transition:opacity .4s}'+s[i:]
r("SKY.begin(DR.on||S.view==='top')","SKY.begin(S.view==='top')")
# floor of the stairs under the visitor, a camera of its own, and nothing in between is hidden
r("const level=(x,z)=>{","const level=(x,z)=>{if(ARR.on&&x===S.x&&z===S.z)return ARR.y;")
r("if(!top)[e,t]=DR.on?DR.camera(as):SM.camera_(e,t,as);","if(!top)[e,t]=ARR.on?ARR.camera(as):DR.on?DR.camera(as):SM.camera_(e,t,as);")
r("const blocks=(q,r)=>{if(S.view!=='walk'||top)","const blocks=(q,r)=>{if(S.view!=='walk'||top||ARR.on)")
r("function step(dt){S.time+=dt;if(DR.on)DR.step(dt);else SM.step_(dt);","function step(dt){S.time+=dt;if(DR.on)DR.step(dt);else SM.step_(dt);if(ARR.on)return ARR.step(dt);")
r("away:()=>DR.on,","away:()=>DR.on||ARR.on,")
r("busy:()=>DR.on||SM.on||S.view==='top',ready:()=>!DR.on&&","busy:()=>ARR.on||DR.on||SM.on||S.view==='top',ready:()=>!ARR.on&&!DR.on&&")
r("cv.onpointerdown=e=>{","cv.onpointerdown=e=>{if(ARR.on){ARR.end();return}")
# the smiling pictures of the character's own expressions: `happy` with open eyes, `joy` with laughing ones (public/jjim/assets/basic-body-expressions.glb)
r("tx=mix(tx,drawnFace(uv),smoothstep(","tx=mix(tx,drawnFace(uv),min(mood,1.)*smoothstep(")
r("  gl.uniform1f(mesh.u.me,1);wearIt(DR.paint());draw(chMe);draw(myArm);draw(myNeck);if(myLeg.k)","  ARR.face();gl.uniform1f(mesh.u.me,1);wearIt(DR.paint());draw(chMe);if(ARR.on)gl.uniform1f(mesh.u.mood,0);draw(myArm);draw(myNeck);if(myLeg.k)")
r("let land=0;const landing=","""// the door stands at x 0; the sill, the first step and the foot of the stairs come from landmark/plane.cjs
const ARR=(()=>{const SILL=2.448,Z0=2.03,RUN=.36,N=9,DY=SILL/N,ez=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},A={on:false,y:0};let t=0,cy=0,smile=0,laugh=0,over=null,home=null,done=null,tex=null;
  const slope=q=>SILL*(1-clamp((q-Z0+.18)/(RUN*N),0,1)),feet=q=>{const u=(q-Z0)/RUN;if(u<=0)return SILL;const i=min(N,Math.floor(u));return i===N?0:SILL-DY*(i+ez((u-i-.35)/.65))};
  // seconds: out of the door, a wave, down the stairs, along the carpet
  const at=t=>t<1.2?.8+ez(t/1.2):t<3.9?1.8:t<7?1.8+3.4*(t-3.9)/3.1:5.2+1.15*(t-7);
  A.begin=f=>{done=f;home={x:S.x,z:S.z,face:S.face,yaw:S.yaw,pitch:S.pitch};t=-.5;smile=laugh=0;A.on=true;Object.assign(S,{x:0,z:AP.z-.8,face:PI,m:0,g:0,gk:0});A.y=SILL;cy=SILL;document.body.classList.add('arriving');
    over=document.createElement('div');over.id='fadeover';document.body.append(over);
    if(!tex)tex=['happy','joy'].map((n,i)=>{const o={t:gl.createTexture(),ok:false},im=new Image;im.onload=()=>{gl.activeTexture(i?gl.TEXTURE9:gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,o.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);o.ok=true};im.src='face-'+n+'-1.webp';return o})};
  A.end=()=>{t=max(t,8)};
  A.step=dt=>{const q0=AP.z-S.z,go=t<1.1||t>3.9;t+=dt;const q=at(t),dq=q-q0;S.z=AP.z-q;A.y=feet(q);cy+=(slope(q)-cy)*min(1,dt*6);S.walk+=dq*(q>Z0&&q<Z0+RUN*N?PI/RUN:4.4);
    if(t>1.15&&t-dt<=1.15)act(S,1,2.7);pose(S,go?1:0,dt);smile=ez((t-.8)/.5);laugh=ez((t-1.9)/.22)*(1-ez((t-3.3)/.25));
    if(t>=8&&over.style.opacity!=='1')over.style.opacity=1;if(t>=8.45){A.on=false;Object.assign(S,home,{m:0,g:0,gk:0});document.body.classList.remove('arriving');const o=over;over=null;done();setTimeout(()=>{o.style.opacity=0;setTimeout(()=>o.remove(),500)},120)}};
  A.camera=as=>{const near=ez((t-.3)/3),dn=ez((t-3.9)/3),d=(as<1?5.6:5)-near*1.3+dn*1.1,z=AP.z-max(1.8,at(t)),e=[1.15-near*.5-dn*.5,cy+.75+dn*.55,z-d];return[e,[0,cy+1.02,z]]};
  A.face=()=>{if(!A.on||!tex[0].ok||!tex[1].ok)return;tex.forEach((o,i)=>{gl.activeTexture(i?gl.TEXTURE9:gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,o.t)});gl.activeTexture(gl.TEXTURE0);gl.uniform1i(mesh.u.expressionMap,3);gl.uniform1i(mesh.u.closedMap,9);gl.uniform4f(mesh.u.eyes,laugh,laugh,0,0);gl.uniform1f(mesh.u.mood,smile)};
  Object.defineProperty(A,'t',{get:()=>t});return A})();
let land=0;const landing=""")
r("DR.open(true);land=1}requestAnimationFrame(loop);","const go=()=>{DR.open(true);land=1};if(window.openingOn&&!still)ARR.begin(go);else go()}requestAnimationFrame(loop);")
r("GF=window.setupGift(","window.village.ARR=ARR;GF=window.setupGift(")
open(d+'/index.html','w').write(s)
