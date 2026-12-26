# the truck's buttons and the gift kit: gift.js, and pictures of single items with nothing behind them
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-10.js"></script>','<script src="dress-10.js"></script><script src="gift-1.js"></script>')
r("function shot(c,k,l){if(","function shot(c,k,l,big){if(")
r("N=min(176,w,h);let v=VIEW[k];","N=big||min(176,w,h),film=big&&reel(N);let v=VIEW[k];")
r("  const D=v[3]/2/Math.tan(.2),e=","  const D=v[3]*(big&&k==='top'?1.45:1)/2/Math.tan(.2),e=") # room for wide sleeves
r("gl.clearColor(.992,.937,.957,1);gl.clear(","if(big)gl.clearColor(0,0,0,0);else gl.clearColor(.992,.937,.957,1);gl.clear(")
r("const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}","if(film)return film(c);const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}\n"+"""/* a see-through square to draw into, away from the screen; the returned function copies it into a canvas */
function reel(N){const f=[gl.createFramebuffer(),gl.createFramebuffer()],b=[0,1,2].map(()=>gl.createRenderbuffer()),n=min(4,gl.getParameter(gl.MAX_SAMPLES)),R=gl.RENDERBUFFER,F=gl.FRAMEBUFFER;[gl.RGBA8,gl.DEPTH_COMPONENT24,gl.RGBA8].forEach((t,i)=>{gl.bindRenderbuffer(R,b[i]);gl.renderbufferStorageMultisample(R,i<2?n:0,t,N,N);gl.bindFramebuffer(F,f[i>>1]);gl.framebufferRenderbuffer(F,i===1?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,R,b[i])});gl.bindFramebuffer(F,f[0]);
return c=>{gl.bindFramebuffer(gl.READ_FRAMEBUFFER,f[0]);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,f[1]);gl.blitFramebuffer(0,0,N,N,0,0,N,N,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(F,f[1]);const d=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.bindFramebuffer(F,null);f.forEach(x=>gl.deleteFramebuffer(x));b.forEach(x=>gl.deleteRenderbuffer(x));
  c.width=c.height=N;const g=c.getContext('2d'),q=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=((N-1-y)*N+x)*4,j=(y*N+x)*4,a=d[i+3];if(a){for(let k=0;k<3;k++)q.data[j+k]=min(255,d[i+k]*255/a);q.data[j+3]=a}}g.putImageData(q,0,0);return c}}
/* one thing of look l, or for 'doll' the chosen hair on the plain body (kit/base-2), for the gift kit */
let plain=null,paint=null;function picture(k,l,N){const c=document.createElement('canvas');if(k!=='doll')return shot(c,k,l,N);if(!plain){plain=[load('BaseSkin',1),load('BaseWear',1)];paint=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,paint);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,MODELS.BasePaint);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}const film=reel(N),hair=[chLong,chHair,chBraid][l.hair],all=[hair,...plain],o={x:0,z:0},q=DR.paint(l);
  all.forEach((m,i)=>{m.k=0;put(m,0,0,0,0,1,0,i===0?DR.hue(l):undefined);limbs(m,o,0)});hair.d[15]=l.hair<2?-1.25:-1.05;all.forEach(upload);const D=1.16/Math.tan(.13),e=[0,1.35,D],vp=mul(persp(.26,1,D*.5,D*2),look(e,[0,1.0,0],[0,1,0]));
  gl.viewport(0,0,N,N);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);use(mesh,vp,e,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1i(mesh.u.tex,0);gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);gl.disable(gl.CULL_FACE);
  gl.bindTexture(gl.TEXTURE_2D,paint);draw(hair);draw(plain[1]);gl.uniform1f(mesh.u.me,1);wearIt({...q,hide:[0,0,0,0]});draw(plain[0]);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);all.forEach(m=>m.k=0);return film(c)}""")
r("const start=d=>{","const GF=window.setupGift({S,DR,TK,SM,act,picture,still});window.village.GF=GF;\nconst start=d=>{")
r("if(!d)DR.open(true);","if(!d&&!GF.arrive())DR.open(true);")
r("  {const x=TK.x,y=4.6,","  {GF.step(0);const x=TK.x,y=4.6,")
r("WE.step(dt);FP.step(","WE.step(dt);GF.step(dt);FP.step(")
r("<style>","<meta property=\"og:title\" content=\"LANEIGE 딸바 빌리지\"><meta property=\"og:description\" content=\"딸기 바나나 스무디를 만들고 친구에게 의상세트를 선물해요\"><meta property=\"og:image\" content=\"https://eye215.github.io/popup-3d-poc/village-ddalba/kit/share-1.jpg\">\n<style>")
r("else if(n.w*127.>126.5)q=vec3(.333,.732,.183);","else if(abs(n.w)*127.>126.5)q=vec3(sign(n.w)*.333,.732,.183);") # both open hands wait inside the resting one; the right one used to show between the shoes
r("max(hc,vec3(.44,.42,.42)),1.-smoothstep(.16,.26,distance(p,vec3(.30,1.56,.30))))","max(hc,vec3(.565,.545,.545)),1.-smoothstep(.20,.33,distance(p,vec3(.30,1.54,.30))))") # a lighter patch where the pin's shadow was painted
open(d+'/index.html','w').write(s)
