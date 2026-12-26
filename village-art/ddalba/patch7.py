# accessories as separate pieces: hair pin, bag, shoes and something to hold, plus live pictures for the dressing cards
import os
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
os.replace(d+'/dress-6.js',d+'/dress-19.js')
r('<script src="dress-6.js"></script>','<script src="wear-11.js"></script><script src="dress-19.js"></script>')
r("mAcc,mShoe;uniform vec2 mPat;","mAcc,mShoe,mBag,mCup;uniform vec2 mPat;uniform vec4 mHide;")
# which piece of the character a point belongs to: 1 top 2 shoes 3 bag 4 cup 5 head 6 body 8 bag chain 9 skirt
r("vec3 p=B.xyz;float b=B.w;vec3 sk=","""vec3 p=B.xyz;float b=B.w;
float part=T.x>=0.?(T.x<.5?(abs(b)<.5&&p.y>1.?5.:6.):T.x<.75?1.:T.y>.5?2.:3.):abs(b+124.)<.5?4.:abs(b)<.5&&p.y>.74&&(p.y>.785||p.z>.36)?8.:abs(b)<30.&&p.y>.35&&p.y<.80?9.:6.;
if(mHide.x>.5&&part==3.||mHide.x>1.5&&part==8.||part==2.&&mHide.y>0.&&p.y<mHide.y+.12*smoothstep(.10,.26,p.z)||part==1.&&mod(mHide.w,2.)>.5||part==9.&&mHide.w>1.5||part==2.&&mHide.w>3.5&&p.y>.24||mHide.z>.5&&part!=mHide.z)discard;if(part==2.&&mHide.y>0.&&mHide.y<8.&&c.r-c.b>.10)return vec3(1.,.955,.91)*clamp(lum(c)/.62,.88,1.); // under slippers the shoe's straps turn into sock\nif(mHide.z==5.)return mSkin;
if(part==4.&&mCup.x>=0.)c=mix(c,mCup*lum(c)/.80,smoothstep(.15,.21,sa));if((mHide.x>.5||mHide.z>.5)&&part==9.&&p.z>.2)c=mix(c,vec3(1.,.60,.655)*max(lum(c),.66)/.735,(1.-smoothstep(.13,.24,length(p.xy-vec2(.16,.65))))*.85); // the lip bag's painted shadow goes with the bag
vec3 sk=""")
# clothes keep only a little of the shadow painted into them, so plain colours stay even
r("k=c*to/vec3(1.,.94,.875);}","k=to*pow(clamp(lum(c)/.94,.35,1.06),.38);}")
r("if(abs(b)<30.&&p.y>.35&&p.y<.73&&!(c.g>c.b+.03&&p.z>.3)&&mSkirt.x>=0.)","if(part==9.&&!(c.g>c.b+.03&&p.z>.3)&&mSkirt.x>=0.)")
r("vec2(an*.35,p.y),p)*lum(c)/.70;}","vec2(an*.35,p.y),p)*pow(clamp(lum(c)/.72,.30,1.45),.42);}")
r(" return mAcc.x>=0.?mAcc*lum(c)/.62:c;}"," return mBag.x>=0.?mBag*lum(c)/.62:c;}")
r("C=c.a<.1?c.rgb*t.rgb:c.a<.4?","vec3 hc=c.rgb;if(m[3].w<-1.1&&c.a<.4)hc=mix(hc,max(hc,vec3(.44,.42,.42)),1.-smoothstep(.16,.26,distance(p,vec3(.30,1.56,.30)))); // and so does the pin's\nC=c.a<.1?c.rgb*t.rgb:c.a<.4?")
i=s.index("mix(pow(t.rgb,vec3(1.+4.2*");j=s.index("smoothstep(.3,.42,t.r-t.g))",i);s=s[:i]+s[i:j].replace("c.rgb","hc")+s[j:]
r("else if(n.w*127.>126.5)q=vec3(.333,.732,.183);","else if(n.w*127.>126.5)q=vec3(.333,.732,.183);\nif(m[3].w<0.&&m[3].w>-.75&&n.w*127.<-69.5)q=vec3(-.16,.90,.12);")
r("if(m[3].w<0.&&uv.x<0.&&","if(m[3].w<-1.02&&c.a>.5&&p.y>1.2)q=vec3(0,1.2,0); // hair without its own pins\nif(m[3].w<0.&&uv.x<0.&&")
r("V('mAcc',q.acc);V('mShoe',q.shoe);","V('mAcc',q.acc);V('mShoe',q.shoe);V('mBag',q.bag);V('mCup',q.cup);gl.uniform4fv(mesh.u.mHide,q.hide);")
r("function pal(o,e){","""const WEAR={};for(const k of ['PinBerry0','PinBerry1','PinBerry2','PinStar0','PinStar1','PinStar2','PinBow0','PinBow1','PinBow2','Mask0','Mask1','Mask2','BagHeart','BagMoon','ShoeCloud','ShoeBoots','HandBerry','HandBanana','TopHood','HoodUp','HoodDown','BotFrill','BagLips','SetPj','PjUp','PjDown','BootsLow',...[1,2,3].flatMap(b=>[0,1,2,3,4].map(o=>'Chain'+b+o))])WEAR[k]=load(k,62);const myArm=load('ArmDown',1),palArm=load('ArmDown',60),armLook=[],myNeck=load('Neck',1),palNeck=load('Neck',60),neckLook=[],armUp=l=>l.top>5?'PjUp':'HoodUp';const wears=Object.values(WEAR);
const wearOf=(k,l)=>({head:['','PinBerry'+l.hair,'PinStar'+l.hair,'PinBow'+l.hair,'Mask'+l.hair],bag:['','BagLips','BagHeart','BagMoon'],arm:['','','','','',l.hand?'HoodUp':'HoodDown',...Array(4).fill(l.hand?'PjUp':'PjDown')],shoe:['','ShoeCloud',l.top>5?'BootsLow':'ShoeBoots'],chain:['',...[1,2,3].map(b=>'Chain'+b+outfit(l))],hand:['','','HandBerry','HandBanana'],top:['','','','','','TopHood','SetPj','SetPj','SetPj','SetPj'],bot:['','','','','','','BotFrill']})[k][l[k==='arm'?'top':k==='chain'?'bag':k]],outfit=l=>l.top>5?4:(l.top===5?2:0)+(l.bot===6?1:0);
/* puts on what body b and hair hh, both just placed, do not carry themselves */
function wear(o,l,b,hh,y,yaw,t,wk,busy){if(l.hair<2)hh.d[hh.k*20-5]=-1.25;else if(l.head)hh.d[hh.k*20-5]=-1.05; // braids lose their side bows when something else is worn there
const down=!l.hand&&!busy;if(l.hand!==1||busy)b.d[b.k*20-5]=down?-.5:-1;if(down){const a=b===chMe?myArm:palArm;if(a===palArm)armLook[a.k]=l;put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk)}if(l.top>5){const a=b===chMe?myNeck:palNeck;if(a===palNeck)neckLook[a.k]=l;put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk)}for(const k of ['top','arm','bot','head','bag','chain','shoe','hand']){const n=k==='arm'&&busy&&l.top>4?armUp(l):wearOf(k,l);if(!n||k==='hand'&&busy)continue;const m=WEAR[n],dz=k==='bag'?BAGZ[n][outfit(l)]:0;put(m,o.x+Math.sin(yaw)*dz,y,o.z+Math.cos(yaw)*dz,yaw,1,t,k==='chain'?[1,1,1]:DR.tint(k==='arm'?'top':k,l));limbs(m,o,wk)}}
/* a small picture of one item for its card, drawn in the corner of the screen just before the real frame covers it */
const VIEW={hair:[0,1.20,0,1.42],top:[0,.89,.1,.82],bot:[0,.63,.15,.80],bag:[.155,.67,.5,.36],shoe:[0,.20,.15,.66],hand:[-.21,.90,.35,.42]},boxes={PinStar0:[.41,1.52,.3,.42],PinStar1:[.38,1.49,.3,.42],PinStar2:[.27,1.53,.3,.38],SetPj:[0,.63,.15,1.12]};
function shot(c,k,l){if(k==='bot'&&l.bot>6)k='top'; // the set has one picture
const n=wearOf(k==='hair'?'head':k,l),own=k==='hair'||!n,N=min(176,w,h);let v=VIEW[k];
  if(!own)v=boxes[n]||(boxes[n]=(()=>{const p=new Float32Array(bytes(MODELS[n].p)),a=[9,9,9],b=[-9,-9,-9];p.forEach((q,i)=>{a[i%3]=min(a[i%3],q);b[i%3]=max(b[i%3],q)});return[...a.map((q,i)=>(q+b[i])/2),max(b[0]-a[0],b[1]-a[1])*1.16]})());
  const D=v[3]/2/Math.tan(.2),e=[v[0]+D*.10,v[1]+D*.16,v[2]+D],vp=mul(persp(.4,1,D*.2,D*3),look(e,v.slice(0,3),[0,1,0])),q=DR.paint(l),at={x:0,z:0};
  gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,N,N);gl.scissor(0,0,N,N);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(.992,.937,.957,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  use(mesh,vp,e,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1i(mesh.u.tex,0);gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);gl.disable(gl.CULL_FACE);
  const one=(m,t)=>{m.k=0;put(m,0,0,0,0,1,0,t);limbs(m,at,0);if(k==='hair'&&l.hair<2&&m!==chMe)m.d[15]=-1.25;upload(m);draw(m);m.k=0};
  if(!own){one(WEAR[n],DR.tint(k,l));if(k==='top')one(WEAR[l.top>5?'PjDown':armUp(l)],DR.tint(k,l))}else{q.hide=[0,0,{hair:5,top:1,bot:9,shoe:2,bag:3,hand:4}[k],0];wearIt(q);gl.uniform1f(mesh.u.me,1);one(chMe,[1,1,1]);gl.uniform1f(mesh.u.me,0);if(k==='hair')one([chLong,chHair,chBraid][l.hair],DR.hue(l))}
  gl.uniform1f(mesh.u.doll,0);gl.disable(gl.SCISSOR_TEST);const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}
function pal(o,e){""")
r("put(h,o.x,y,o.z,o.face,1,t,DR.hue(l));limbs(h,o,o.walk)}","put(h,o.x,y,o.z,o.face,1,t,DR.hue(l));limbs(h,o,o.walk);if(!far)wear(o,l,b,h,y,o.face,t,o.walk,false);else{if(l.hand!==1)b.d[b.k*20-5]=-1;for(const k of ['top','arm','bot']){const n=k==='arm'&&l.top>4?armUp(l):wearOf(k,l);if(n){const m=WEAR[n];put(m,o.x,y,o.z,o.face,1,t,DR.tint(k==='arm'?'top':k,l));limbs(m,o,o.walk)}}}}")
r("put(h,o.x,y,o.z,yaw,1,l,hue);limbs(h,o,wk)}","put(h,o.x,y,o.z,yaw,1,l,hue);limbs(h,o,wk);if(own)wear(o,DR.L,bd,h,y,yaw,l,wk,!!SM.held)}")
r("if(SM.held)chMe.d[15]*=-1}","}")
r("for(const m of pals)m.k=0;","for(const m of pals)m.k=0;for(const m of [...wears,myArm,palArm,myNeck,palNeck])m.k=0;")
r("...pals,bench,lamp,lampLit].forEach(upload)","...pals,...wears,myArm,palArm,myNeck,palNeck,bench,lamp,lampLit].forEach(upload)")
r("for(const m of folk)if(m!==chMe)draw(m);\n  gl.uniform1f(mesh.u.me,1);","for(const m of folk)if(m!==chMe)draw(m);wears.forEach(draw);\n  gl.uniform1f(mesh.u.me,1);")
r("wearIt(DR.paint());draw(chMe);","wearIt(DR.paint());draw(chMe);draw(myArm);draw(myNeck);")
r("gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}});","gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}});\nconst drawArms=()=>{for(const[m,looks]of[[palArm,armLook],[palNeck,neckLook]]){if(!m.k)continue;gl.bindVertexArray(m.v);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);for(let i=0;i<m.k;i++){for(let k=0;k<5;k++)gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,i*80+k*16);wearIt(DR.paint(looks[i]));M.calls++;gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}}};")
r("drawPals();gl.uniform1f(mesh.u.me,0)","drawPals();drawArms();gl.uniform1f(mesh.u.me,0)")
r("const DR=window.setupDress({S,view,still});","const DR=window.setupDress({S,view,still});DR.shot=shot;")
r("map:'ddalba'}","map:'ddalba3'}") # looks have more parts than before, so older open pages stay apart
# arms: a sleeve folds the short way at the shoulder, and a hanging left arm (+20 on the gesture value) moves as the right one mirrored
r("limbs=(m,o,wk)=>{","limbs=(m,o,wk,dn=0)=>{");r("o.gk?o.g*2+o.gk:0;d[i+19]","o.gk?o.g*2+o.gk:0;if(dn)d[i+11]+=20;d[i+19]")
r("put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk)}if(l.top>5)","put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk,1)}if(l.top>5)")
r("DR.tint(k==='arm'?'top':k,l));limbs(m,o,wk)}}","DR.tint(k==='arm'?'top':k,l));limbs(m,o,wk,n.endsWith('Down'))}}")
r("DR.tint(k==='arm'?'top':k,l));limbs(m,o,o.walk)}}","DR.tint(k==='arm'?'top':k,l));limbs(m,o,o.walk,n.endsWith('Down'))}}")
r("vec3(-.06,.46+.03*sin(gt*9.),.10)*cheer","vec3(-.04,.24+.03*sin(gt*9.),.05)*cheer")
# the arm is a bent tube: its middle line follows an arc from the shoulder and every ring stays square to it, so it keeps its thickness
r("void main(){T=uv;","""vec3 tube(vec3 q,inout vec3 n,vec3 o,vec3 U,vec3 K,float an,vec3 lift,float e){float t=dot(q-o,U);vec3 v=q-o-U*t;t=min(t,.05)+clamp(t-.05,0.,.21)*e+max(t-.26,0.);float L=.11,s=clamp(t-.05,0.,L),h=an*s/L,r=L/max(an,1e-4),c=cos(h),d=sin(h);vec3 W=cross(K,U);
v=v*c+cross(K,v)*d+K*dot(K,v)*(1.-c);n=n*c+cross(K,n)*d+K*dot(K,n)*(1.-c);return o+U*min(t,.05)+(U*d+W*(1.-c))*r+(U*c+W*d)*max(t-.05-L,0.)+v+lift*smoothstep(0.,1.,s/L);}
void main(){T=uv;""")
r("gv=m[2].w,gt=t.w;","gv=m[2].w,gt=t.w;bool dn=gv>=20.;if(dn)gv-=20.;")
r("if(arm>0.&&sd>0.){vec3 sh=","if(arm>0.&&(sd>0.||dn)){vec3 pp=p;if(dn){pp.x=-pp.x;q.x=-q.x;nn.x=-nn.x;sw=-sw;wave=0.;}vec3 sh=")
r("vec3 rd=q-sh;float tt=dot(rd,U);rd-=U*tt;q=sh+U*tt*k+rd*mix(1.,mix(.66,1.08,smoothstep(.13,.24,tt)),arm*up);bend(q,nn,sh,arm*ax,arm*az);q+=arm*up*of;","U=normalize(U);vec3 d1=U,o1=sh;bend(o1,d1,sh,ax,az);vec3 K=cross(U,d1);float sl=length(K),an=atan(sl,dot(U,d1)),ww=smoothstep(0.,.3,arm);if(sl>.002)K/=sl;else{K=normalize(cross(U,vec3(0,0,1)));}an=max(an,2e-3);vec3 n2=nn,n3=nn,cq=tube(cu,n3,sh,U,K,an,up*of,1.+up);q=mix(q,tube(q,n2,sh,U,K,an,up*of,1.+up),ww);nn=normalize(mix(nn,n2,ww));")
r("cu=sh+(cu-sh)*k;bend(cu,U,sh,ax,az);cu+=up*of;","bend(cu,U,sh,ax,az);cu=cq;")
r("q=cu+(U*(p.y-.010)+X*p.x+Z*p.z)*(.75+.35*up);nn=U*n.y+X*n.x+Z*n.z;}}}","q=cu+(U*(pp.y-.010)+X*pp.x+Z*pp.z)*(.75+.35*up);nn=U*n.y+X*(dn?-n.x:n.x)+Z*n.z;}}if(dn){q.x=-q.x;nn.x=-nn.x;sw=-sw;}}")
r("if(arm>0.&&sd<0.)q+=arm","if(arm>0.&&sd<0.&&!dn)q+=arm")
open(d+'/index.html','w').write(s)
