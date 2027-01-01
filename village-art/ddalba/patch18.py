# the photo booth: the pink booth on the square with its button, and "#studio", where the booth page (public/jjim/photobooth) borrows this map's character. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
# --- the booth stands left of the truck, seen from the fountain, and faces it
r('<script src="truck-1.js"></script>','<script src="truck-1.js"></script><script src="booth-2.js"></script>')
r("#truck{","#snap{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:max-content;min-height:52px;padding:8px 26px;border-radius:99px;background:var(--berry);color:#fff;font:400 19px/1.2 Pretendard,sans-serif;box-shadow:0 2px 8px #a0406040}#snap[hidden]{display:none}@media(max-height:480px){#snap{top:14px;left:14px;right:auto;margin:0;min-height:44px}}\n#truck,#pbtag{")
r("#truck[hidden]{","#truck[hidden],#pbtag[hidden]{")
r("for(const k of['OyTruck','OyGifts'])","""const PB={x:-8.9,z:13.2,k:1.15,tag:document.createElement('div'),go:document.createElement('button')};PB.yaw=Math.atan2(-PB.x,-PB.z);PB.tag.id='pbtag';PB.tag.textContent='포토부스';PB.go.id='snap';PB.go.textContent='포토부스에서 사진 찍기';PB.tag.hidden=PB.go.hidden=true;document.body.append(PB.tag,PB.go);
{const m=load('PhotoBooth',1);put(m,PB.x,.02,PB.z,PB.yaw,PB.k);upload(m);parts.push({m,mode:9,g:.22,two:true})}
for(const k of['OyTruck','OyGifts'])""")
r("if(hypot(l[i].x-TK.x,l[i].z-TK.z)<5.2)l.splice(i,1);","if(hypot(l[i].x-TK.x,l[i].z-TK.z)<5.2||hypot(l[i].x-PB.x,l[i].z-PB.z)<3.4)l.splice(i,1);")
# the booth never disappears: when it would stand between the camera and me, the camera comes closer and looks from higher up
r("const d=hypot(e[0],e[2]);if(d<7.8&&e[1]<8.5)","PB.eye(e,t);const d=hypot(e[0],e[2]);if(d<7.8&&e[1]<8.5)")
r("function render(){","""PB.cam={p:0,d:0};PB.eye=(e,t)=>{const c=cos(PB.yaw),s=sin(PB.yaw),B=[1.2*PB.k+.2,3.4*PB.k+.35,1.1*PB.k+.2],D=S.dist,dir=p=>[-sin(S.yaw)*cos(p),sin(p),-cos(S.yaw)*cos(p)],
  hit=p=>{const v=dir(p),x=t[0]-PB.x,z=t[2]-PB.z,o=[x*c-z*s,1.1,x*s+z*c],v1=v[1]+(t[1]-1.1)/D,q=[v[0]*c-v[2]*s,v1,v[0]*s+v[2]*c];let a=0,b=D;for(let i=0;i<3;i++){const m=i===1?0:-B[i],k=1/(q[i]||1e-9),u=(m-o[i])*k,w=(B[i]-o[i])*k;a=max(a,min(u,w));b=min(b,max(u,w))}return a<b?a:D};
  let p=S.pitch,d=hit(p);while(d<min(D,3.4)&&p<1.42){p+=.03;d=hit(p)}const m=PB.cam;m.p+=(p-S.pitch-m.p)*.3;m.d+=(D-d-m.d)*.3;PB.at=[...e];if(m.p<.004&&m.d<.02)return;const v=dir(S.pitch+m.p),l=max(1.6,D-m.d);for(let i=0;i<3;i++)e[i]=t[i]+v[i]*l;PB.at=[...e]};
PB.clear=()=>{const e=PB.at,c=cos(PB.yaw),s=sin(PB.yaw);for(let i=0;i<=60;i++){const k=i/60,x=S.x+(e[0]-S.x)*k-PB.x,y=1.5+(e[1]-1.5)*k,z=S.z+(e[2]-S.z)*k-PB.z;if(abs(x*c-z*s)<1.2*PB.k&&abs(x*s+z*c)<1.1*PB.k&&y<3.4*PB.k)return false}return true};
function render(){""")
r("window.village={FP,","window.village={booth:()=>PB.clear(),FP,")
r("const posts=[","const posts=[...[-.75,0,.75].map(u=>({x:PB.x+cos(PB.yaw)*u,z:PB.z-sin(PB.yaw)*u,r:1.35})),")
r("  TK.on=![","  shade(PB.x,PB.z,2.5);\n  TK.on=![")
r("if(p.truck&&!TK.on)continue;","if(p.truck&&!TK.on)continue;")
r("  {GF.step(0);","  {const x=PB.x,y=4.5,z=PB.z,cw=vp[3]*x+vp[7]*y+vp[11]*z+vp[15],cx=(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/cw,cy=(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/cw,q=hypot(S.x-x,S.z-z),ok=!top&&S.view==='walk'&&!DR.on&&!SM.on&&!GF.open,near=ok&&q<5.2&&q<hypot(S.x-TK.x,S.z-TK.z),show=ok&&!near&&cw>1&&abs(cx)<.95&&abs(cy)<.95&&q<14;TK.quiet=near;PB.tag.hidden=!show;if(show)PB.tag.style.transform=`translate(-50%,-50%) translate(${(cx+1)*50}vw,${(1-cy)*innerHeight/2}px)`;if(PB.go.hidden===near)PB.go.hidden=!near;if(near){const e=$('quest'),b=e&&!e.hidden&&e.getBoundingClientRect(),t=b&&b.height&&innerHeight>480?b.bottom+8+'px':'';if(PB.go.style.top!==t)PB.go.style.top=t}}\n  {GF.step(0);")
r("g.fillText('입구',X(0),X(31));","g.fillText('입구',X(0),X(31));dotAt(PB.x,PB.z,16,'#e0487c');g.fillStyle='#5b2b45';g.fillText('포토부스',X(PB.x),X(PB.z+4.4));")
r('<button class="ib" id="st"','<button class="ib" id="photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="4"/></svg>사진</button><button class="ib" id="st"')
# --- the studio: only the renderer, clear background, no walking, nobody else
r("cv=$('gl'),gl=","cv=$('gl'),studio=parent!==window&&location.hash==='#studio',gl=");r('alpha:false,antialias:true','alpha:studio,antialias:true')
r('uniform float doll,me,kit;','''uniform sampler2D expressionMap,closedMap;uniform vec4 eyes;uniform float mood;
// the drawn face, with eyes that move: eyes = lids (0 open, 1 closed; picture left, right) and glance (right, up). An eye is pressed flat towards the line of its closed lashes, the last bit is the closed drawing; the iris is pushed about inside its white
vec3 drawnFace(vec2 uv){vec2 q=uv*vec2(800.,500.);bool r=q.x>400.;if(r)q.x=800.-q.x;float c=r?eyes.y:eyes.x,on=smoothstep(22.,44.,q.x)*(1.-smoothstep(300.,322.,q.x)),W=on*smoothstep(128.,146.,q.y)*(1.-smoothstep(368.,388.,q.y)),s=mix(1.,1.-.82*min(c/.8,1.),on),t=q.y-285.,H=t<0.?155.:98.,u=abs(t)/H,a=.92*s;if(u<1.)q.y=285.+sign(t)*H*(u<a?u/s:mix(.92,1.,(u-a)/(1.-a)));
vec2 g=vec2(r?-eyes.z:eyes.z,-eyes.w)*vec2(22.,14.),e=(q-vec2(200.,262.)-g)/vec2(94.,92.);q-=g*(1.-smoothstep(.62,1.18,length(e)));if(r)q.x=800.-q.x;return mix(texture(expressionMap,q/vec2(800.,500.)).rgb,texture(closedMap,uv).rgb,smoothstep(.70,.86,c)*W);}
uniform float doll,me,kit;''')
# same face projection as scripts/expressions/build.py, in village model units
r('vec3 tx=texture(tex,T).rgb;','''vec3 tx=texture(tex,T).rgb;
if(mood>0.&&me>.5&&T.x>=0.&&T.x<.5&&B.z>.2){vec2 uv=(vec2(465.,122.)+(B.xy*.47582-vec2(.02,.63))*vec2(3200.,-3200.))/vec2(800.,500.),edge=min(uv,1.-uv);tx=mix(tx,drawnFace(uv),smoothstep(.0,.08,min(edge.x,edge.y))*(1.-smoothstep(.248,.262,abs(B.x))));}''')
# --- bones: o.mix adds parts of motions, o.aim turns single bones; both only come from the studio
r("add=(c,t,W,flip,calm=1)=>{","add=(c,t,W,flip,calm=1,only)=>{");r("w=legs[j]?W*calm:W;","w=only&&!only[j]?0:legs[j]?W*calm:W;");r("const X=c.x.length;","const X=only?0:c.x.length;")
r("const M4=['','Wave'","""const GRIP=['.L','.R'].map(e=>N.map(k=>k.endsWith(e)&&/Index|Middle|Ring|Pinky|Thumb/.test(k))),MASK={L:under('Clavicle.L'),R:under('Clavicle.R'),l:GRIP[0],r:GRIP[1]},BEND={up:[id('UpperArm.L'),id('UpperArm.R')],fore:[id('Forearm.L'),id('Forearm.R')],thigh:[id('Thigh.L'),id('Thigh.R')],shin:[id('Shin.L'),id('Shin.R')],head:id('Head'),spine:id('Spine'),hand:[id('Hand.L'),id('Hand.R')]},HF=[[],[]];
/* a: {to,w} turns the bone so that it points to `to`, w how far; {ypr} turns it by yaw, pitch and roll. A hand {to,face}: fingers point to `to`, the thumb's side to `face`. A finger {rel,of}: direction seen from hand `of`: towards the thumb, along the fingers, out of the palm */
const spin=(j,a)=>{const g=j*12;let R;if(a.ypr){const[y,p,o]=a.ypr,cy=cos(y),sy=sin(y),cp=cos(p),sp=sin(p),cr=cos(o),sr=sin(o);R=[cy*cr+sy*sp*sr,-cy*sr+sy*sp*cr,sy*cp,cp*sr,cp*cr,-sp,-sy*cr+cy*sp*sr,sy*sr+cy*sp*cr,cy*cp]}
else if(a.face){const i=a.of,e=k=>{const b=id(k+(i?'.R':'.L'))*3;return[0,4,8].map(r=>G[g+r]*x[b]+G[g+r+1]*x[b+1]+G[g+r+2]*x[b+2])},I=e('Index.01'),K=e('Pinky.01'),fr=(f,l)=>{f=nrm(f);const d=f[0]*l[0]+f[1]*l[1]+f[2]*l[2];l=nrm(l.map((v,k)=>v-d*f[k]));return[l,f,crs(l,f)]},A=fr(I.map((v,k)=>v+K[k]),I.map((v,k)=>v-K[k])),mixed=(u,v)=>u.map((e,k)=>e*(1-a.w)+v[k]*a.w),B=fr(mixed(A[1],nrm(a.to)),mixed(A[0],nrm(a.face)));R=[];for(let r=0;r<3;r++)for(let c=0;c<3;c++)R.push(B[0][r]*A[0][c]+B[1][r]*A[1][c]+B[2][r]*A[2][c]);HF[i]=[B[0],B[1],B[2].map(v=>i?v:-v)]}
else{const c=RIG.par.indexOf(j)*3,v=a.rel?nrm([G[g+1],G[g+5],G[g+9]]):nrm([0,4,8].map(r=>G[g+r]*x[c]+G[g+r+1]*x[c+1]+G[g+r+2]*x[c+2])),to=a.rel?nrm([0,1,2].map(r=>HF[a.of][0][r]*a.rel[0]+HF[a.of][1][r]*a.rel[1]+HF[a.of][2][r]*a.rel[2])):a.to,t=nrm(v.map((e,i)=>e*(1-a.w)+to[i]*a.w)),k=crs(v,t),e=v[0]*t[0]+v[1]*t[1]+v[2]*t[2],h=1/(1+max(e,-.98)),[X,Y,Z]=k;R=[e+h*X*X,h*X*Y-Z,h*X*Z+Y,h*X*Y+Z,e+h*Y*Y,h*Y*Z-X,h*X*Z-Y,h*Y*Z+X,e+h*Z*Z]}
for(let c=0;c<3;c++){const A=G[g+c],B=G[g+4+c],D=G[g+8+c];for(let r=0;r<3;r++)G[g+r*4+c]=R[r*3]*A+R[r*3+1]*B+R[r*3+2]*D}};
const M4=['','Wave'""")
r("return{begin(){used=0},","return{MASK,BEND,clip,begin(){used=0},")
r("add(clip[M4[g]],o.gt||0,gk,holds);","add(clip[M4[g]],o.gt||0,gk,holds);if(o.mix)for(const[c,t,W,flip,k]of o.mix)add(clip[c],t,W,flip,1,MASK[k]);")
r("+(k===3?G[p+r*4+3]:0);\n","+(k===3?G[p+r*4+3]:0);if(o.aim&&o.aim[j])spin(j,o.aim[j]);\n")
r("turn(O,gk*FWD[g]);","turn(O,o.fwd||gk*FWD[g]);")
# the strawberry pins are made before the studio needs them
i=s.index("// Match the clip position and thumbnail camera");j=s.index("const GF=window.setupGift");pins=s[i:j];s=s[:i]+s[j:]
r("const FP=window.setupSteps",pins+"const FP=window.setupSteps")
r("const WE=window.setupTogether","WE=window.setupTogether");r("const GF=window.setupGift","GF=window.setupGift")
r("const FP=window.setupSteps","""let FP,WE,GF;
if(studio){const faces=new Map;gl.useProgram(mesh.p);gl.uniform1i(mesh.u.expressionMap,3);gl.uniform1i(mesh.u.closedMap,9);
const face=(im,unit=gl.TEXTURE3)=>{gl.activeTexture(unit);if(im&&!faces.has(im)){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);faces.set(im,t)}gl.bindTexture(gl.TEXTURE_2D,faces.get(im)||chTex);gl.uniform1f(mesh.u.mood,im?1:0);gl.activeTexture(gl.TEXTURE0)};
const all=[...folk,...wears,myArm,myNeck,myLeg,...jarArm];
/* actors: {vp,eye,expression,closed: the picture with closed eyes,eyes: [lid left, lid right, glance to the left, up] of the character,mix,aim:{up,fore,hand,head,spine},fwd,free: both hands are needed, so the cup is put away}. Draws them in the outfit `code` on a clear background */
window.photoRenderer=(code,actors)=>{const look=DR.lookOf(code||'');
gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,chTex);
for(const a of actors){if(look)Object.assign(DR.L,look);for(const m of all)m.k=0;if(a.free)DR.L.hand=0;const l=DR.L,y=foot(l),hair=[chLong,chHair,chBraid][l.hair],e=a.aim||{};
S.x=S.z=S.m=S.g=S.gk=0;S.mix=a.mix;S.fwd=a.fwd;S.aim=[];for(const i of[0,1])for(const k of['up','fore','thigh','shin'])if(e[k]?.[i])S.aim[RG.BEND[k][i]]=e[k][i];for(const i of[0,1]){const h=e.hand?.[i];if(h){S.aim[RG.BEND.hand[i]]={...h,of:i};for(const k in h.fingers||{})h.fingers[k].forEach((d,n)=>S.aim[RG.names.indexOf(k+'.0'+(n+1)+(i?'.R':'.L'))]={rel:d,of:i,w:h.w})}}for(const k of['head','spine'])if(e[k])S.aim[RG.BEND[k]]={ypr:e[k]};
RG.begin();RG.set(S,0,l.hand>0,l);put(chMe,0,y,0,0,1,0,tints[3]);limbs(chMe,S,0);put(hair,0,y,0,0,1,0,DR.hue());limbs(hair,S,0);wear(S,l,chMe,hair,y,0,0,0,false);
for(const m of all)if(m.k)upload(m);use(mesh,a.vp,a.eye,0);RG.send();gl.useProgram(mesh.p);if(a.closed)face(a.closed,gl.TEXTURE9);face(a.expression);gl.uniform4fv(mesh.u.eyes,a.eyes?[a.eyes[1],a.eyes[0],a.eyes[2],a.eyes[3]]:[0,0,0,0]);
gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);draw(hair);wears.forEach(draw);gl.uniform1f(mesh.u.me,1);wearIt(DR.paint());draw(chMe);draw(myArm);draw(myNeck);gl.uniform4f(mesh.u.mHide,0,0,0,0);draw(myLeg);drawArms()}return cv}}else{
// the outfit goes along in the address; the booth opens beside the map so that coming back finds everything as it was
PB.go.onclick=$('photo').onclick=()=>{window.open('../jjim/photobooth/index.html#'+DR.codeOf(DR.L),'_blank')};
FP=window.setupSteps""")
r('else start(hot?.data);','else start(hot?.data);\n}')
open(d+'/index.html','w').write(s)
