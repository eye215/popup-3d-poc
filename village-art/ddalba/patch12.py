# the truck's buttons and the gift kit: gift.js, and pictures of single items with nothing behind them
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-27.js"></script>','<script src="dress-27.js"></script><script src="gift-11.js"></script>')
r("function shot(c,k,l){if(","function shot(c,k,l,big){if(")
r("N=min(176,w,h);let v=VIEW[k];","N=big?big*FINE:min(176,w,h),film=big&&reel(N);gl.useProgram(mesh.p);gl.uniform1f(mesh.u.kit,big?(k==='top'&&l.top>4&&l.top!==10||k==='bot'&&l.bot===6?.7:1):0);/* .7: cloth, no shine */let v=VIEW[k];")
r("  const D=v[3]/2/Math.tan(.2),e=","  const D=v[3]*(big&&k==='top'?1.45:1)/2/Math.tan(.2),e=") # room for wide sleeves
r("gl.clearColor(.992,.937,.957,1);gl.clear(","if(big)gl.clearColor(0,0,0,0);else gl.clearColor(.992,.937,.957,1);gl.clear(")
r("const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}","gl.uniform1f(mesh.u.kit,0);if(film)return film(c);const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}\n"+"""/* a see-through square to draw into, away from the screen; the returned function copies it into a canvas */
const FINE=2;function reel(N){const f=[gl.createFramebuffer(),gl.createFramebuffer()],b=[0,1,2].map(()=>gl.createRenderbuffer()),n=N>1024?0:min(4,gl.getParameter(gl.MAX_SAMPLES)),R=gl.RENDERBUFFER,F=gl.FRAMEBUFFER;[gl.RGBA8,gl.DEPTH_COMPONENT24,gl.RGBA8].forEach((t,i)=>{gl.bindRenderbuffer(R,b[i]);gl.renderbufferStorageMultisample(R,i<2?n:0,t,N,N);gl.bindFramebuffer(F,f[i>>1]);gl.framebufferRenderbuffer(F,i===1?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,R,b[i])});gl.bindFramebuffer(F,f[0]);
return c=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f[0]);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f[1]);gl.blitFramebuffer(0,0,N,N,0,0,N,N,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(F,f[1]);const d=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.bindFramebuffer(F,null);f.forEach(x=>gl.deleteFramebuffer(x));b.forEach(x=>gl.deleteRenderbuffer(x));
  /* drawn FINE times too big: the outermost line of dots goes (its colours are off); then every FINE x FINE dots become one, so edges are smooth */
  const rim=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4+3;if(d[i]&&(!x||!y||x===N-1||y===N-1||!d[i-4]||!d[i+4]||!d[i-N*4]||!d[i+N*4]))rim.push(i)}for(const i of rim)d[i]=0;
  const M=N/FINE,g=(c.width=c.height=M,c.getContext('2d')),q=g.createImageData(M,M);for(let y=0;y<M;y++)for(let x=0;x<M;x++){let R=0,G=0,B=0,a=0;for(let v=0;v<FINE;v++)for(let u=0;u<FINE;u++){const i=((N-1-y*FINE-v)*N+x*FINE+u)*4;if(d[i+3]){R+=d[i];G+=d[i+1];B+=d[i+2];a+=d[i+3]}}if(a){const j=(y*M+x)*4;q.data[j]=min(255,R*255/a);q.data[j+1]=min(255,G*255/a);q.data[j+2]=min(255,B*255/a);q.data[j+3]=a/FINE/FINE}}g.putImageData(q,0,0);return c}}
/* one thing of look l, or for 'doll' the chosen hair on the plain body (kit/base-2), for the gift kit */
let plain=null,paint=null;function picture(k,l,N){const c=document.createElement('canvas');if(k!=='doll')return shot(c,k,l,N);if(!plain){plain=[load('BaseSkin',1),load('BaseWear',1)];paint=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,paint);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,MODELS.BasePaint);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}N*=FINE;const film=reel(N),hair=[chLong,chHair,chBraid][l.hair],all=[hair,...plain],o={x:0,z:0},q=DR.paint(l);
  all.forEach((m,i)=>{m.k=0;put(m,0,0,0,0,1,0,i===0?DR.hue(l):undefined);limbs(m,o,0)});hair.d[15]=l.hair<2?-1.25:-1.05;all.forEach(upload);const D=1.16/Math.tan(.13),e=[0,1.35,D],vp=mul(persp(.26,1,D*.5,D*2),look(e,[0,1.0,0],[0,1,0]));
  gl.viewport(0,0,N,N);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);use(mesh,vp,e,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1i(mesh.u.tex,0);gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);gl.disable(gl.CULL_FACE);
  gl.uniform1f(mesh.u.kit,.7);gl.bindTexture(gl.TEXTURE_2D,paint);draw(hair);draw(plain[1]);gl.uniform1f(mesh.u.kit,1);gl.uniform1f(mesh.u.me,1);wearIt({...q,hide:[0,0,0,0]});draw(plain[0]);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.kit,0);all.forEach(m=>m.k=0);return film(c)}""")
# in the kit the light comes from the top left, like on the case, and follows the shape; faces get less of it
r("uniform float doll,me;","uniform float doll,me,kit;")
r("c+=G*pow(max(dot(n,normalize(vec3(-.3,.75,.6)+V)),0.),26.)","if(kit>.5){vec3 m=normalize(N);if(dot(m,V)<0.)m=-m;vec3 L=normalize(vec3(-.55,.62,.56));float cl=step(kit,.9),a=me>.5?.5:1.-.42*cl,e=1.-max(dot(m,V),0.),w=smoothstep(.70,.95,lum(c));if(me<.5&&abs(kit-.95)>.01)c=mix(c,c/max(max(c.r,max(c.g,c.b)),.01),.45*(1.-smoothstep(.45,.95,max(c.r,max(c.g,c.b)))));c*=mix(vec3(1),mix(mix(vec3(.88,.62,.70),vec3(.93,.80,.85),w),mix(vec3(1.17,1.13,1.11),vec3(1.0,.985,.98),w),smoothstep(mix(.22,.30,w),mix(.92,1.02,w),dot(m,L)*.5+.5)),a);c+=a*(1.-.6*w)*(1.-cl)*(vec3(1.,.94,.95)*(.07*pow(max(dot(m,normalize(L+V)),0.),9.)+.07*pow(max(dot(m,normalize(L+V)),0.),40.))+vec3(1.,.90,.94)*.14*e*e*e*smoothstep(0.,.7,dot(m,normalize(vec3(-.7,.7,.1)))));}\nc+=G*pow(max(dot(n,normalize(vec3(-.3,.75,.6)+V)),0.),26.)")
# grey left in the painted cloth: shade keeps the cloth's own colour, and the specks at the skirt's waist go
r("vec3 wear(vec3 c,vec3 raw){","vec3 shade(vec3 k,float s){s=min(s,1.);return pow(max(k,vec3(.001)),vec3(1.+1.1*(1.-s)))*mix(1.,s,.35);}\nvec3 wear(vec3 c,vec3 raw){")
r("if(part==9.&&!(c.g>c.b+.03&&p.z>.3)&&mSkirt.x>=0.)","if(part==9.&&!(c.g>c.b+.03&&p.z>.3&&p.y<.66)&&mSkirt.x>=0.)")
r("return ink(mSkirt,mSink,mPat.y,vec2(an*.35,p.y),p)*pow(clamp(lum(c)/.72,.30,1.45),.42);","float sh=pow(clamp(lum(c)/.72,.50,1.45),.42);sh=mix(sh,1.,.8*smoothstep(.64,.70,p.y));return shade(ink(mSkirt,mSink,mPat.y,vec2(an*.35,p.y),p),sh)*max(sh,1.);")
r("k=to*pow(clamp(lum(c)/.94,.35,1.06),.38);}","float sh=pow(clamp(lum(c)/.94,.50,1.06),.38);k=shade(to,sh)*max(sh,1.);}else k=mix(c,vec3(1.,.965,.915)*max(lum(c),.93),.65*(1.-smoothstep(.10,.22,sa)));")
r("const start=d=>{","const GF=window.setupGift({S,DR,TK,SM,act,picture,still});window.village.GF=GF;\nconst start=d=>{")
r("if(!d)DR.open(true);","if(!d&&!GF.arrive())DR.open(true);")
r("  {const x=TK.x,y=4.6,","  {GF.step(0);DR.names(vp,WE.list,!top&&S.view==='walk'&&!DR.on&&!SM.on&&!(SM.fp>.3),level);const x=TK.x,y=4.6,")
r("WE.step(dt);FP.step(","WE.step(dt);GF.step(dt);FP.step(")
r("  {GF.step(0);DR.names(","  {GF.step(0);DR.signs(vp,WE.list,!top&&S.view==='walk'&&!DR.on&&!SM.on&&!(SM.fp>.3),level);DR.names(")
# somebody standing where I look into the blender or the plant steps out of the picture, like the guests
r("if(!DR.on)for(const o of WE.list)if(seen(o.x,o.z,2))","if(!DR.on)for(const o of WE.list)if(!SM.near(o.x,o.z)&&seen(o.x,o.z,2))")
# a smoothie somebody else made looks like mine
r("if(!far)wear(o,l,b,h,y,o.face,t,o.walk,false);","if(!far){const own=l.hand===1&&SM.room();wear(o,l,b,h,y,o.face,t,o.walk,own);if(own)SM.give(b)}")
r("<style>","<meta property=\"og:title\" content=\"LANEIGE 딸바 빌리지\"><meta property=\"og:description\" content=\"딸기 바나나 스무디를 만들고 친구에게 의상세트를 선물해요\"><meta property=\"og:image\" content=\"https://eye215.github.io/popup-3d-poc/village-ddalba/kit/share-2.jpg\">\n<style>")
# Render the same finished drink as the smoothie counter.
r('const one=(m,t)=>{m.k=0;', 'const one=(m,t,flag)=>{m.k=0;')
r('limbs(m,at,0);if(k===', 'limbs(m,at,0);if(flag)m.d[15]=flag;if(k===')
r('if(!own){one(WEAR[n]',"if(k==='hand'&&l.hand===1)SM.pictureDrink(one);else if(!own){one(WEAR[n]")
r('hand:[-.21,.90,.35,.42]', 'hand:[-.215,.93,.36,.52]')
r("'PinBerry0','PinBerry1','PinBerry2',",'')
r('const GF=window.setupGift', '''// Match the clip position and thumbnail camera to each hairstyle.
[[.31,1.59,.35,1],[.25,1.57,.41,1],[.15,1.59,.39,.84]].forEach(([x,y,z,s],i)=>{
  const key='PinBerry'+i;
  boxes[key]=[x,y,z,.275*s];
  WEAR[key]=SM.berryPin(x,y,z,s);
  wears.push(WEAR[key]);
});
const GF=window.setupGift''')
open(d+'/index.html','w').write(s)
