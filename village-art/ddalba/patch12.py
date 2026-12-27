# the truck's buttons and the gift kit: gift.js, and pictures of single items with nothing behind them
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-35.js"></script>','<script src="dress-35.js"></script><script src="gift-40.js"></script>')
r("function shot(c,k,l){if(","function shot(c,k,l,big){if(")
r("N=min(176,w,h);let v=VIEW[k];","N=big?big*FINE:min(176,w,h),film=big&&reel(N);gl.useProgram(mesh.p);gl.uniform1f(mesh.u.kit,big?1:0);let v=VIEW[k];")
r("  const D=v[3]/2/Math.tan(.2),e=[v[0]+D*.10,v[1]+D*.16,v[2]+D]", "  const D=v[3]*(big&&k==='top'?1.45:1)/2/Math.tan(.2),e=big?kitEye(v,D):[v[0]+D*.10,v[1]+D*.16,v[2]+D]")
r("function shot(c,k,l,big){", """// The studio camera and lights are shared. Pose parts around their own center.
const radians=Math.PI/180;
const kitPitch={doll:-4,top:-10,bot:-4,shoe:6,bag:-6,head:-6,lid:5,jar:6};
function kitEye([x,y,z],distance){return [x,y,z+distance]}
function poseKitPart([x,y,z],kind){
  const pitch=(kitPitch[kind]||0)*radians;
  const roll=(kind==='doll'||kind==='head'?2:0)*radians;
  gl.uniform3f(mesh.u.kitPivot,x,y,z);
  gl.uniform4f(mesh.u.kitPose,pitch,roll,kind==='doll'?-.075:0,kind==='doll'?8*radians:0);
}
const kitRoughness={skin:.62,hair:.34,knit:.95,pajamas:.84,bag:.28,shoe:.24,jar:.28,head:.24,hand:.14};
function setKitMaterial(material){gl.uniform1f(mesh.u.kitSoft,material==='hair'?.45:material==='skin'?.25:0);gl.uniform1f(mesh.u.kitRoughness,kitRoughness[material]??.65)}
function resetKitPose(){gl.uniform4f(mesh.u.kitPose,0,0,0,0)}
function shot(c,k,l,big){""")
r("gl.clearColor(.992,.937,.957,1);gl.clear(","if(big)gl.clearColor(0,0,0,0);else gl.clearColor(.992,.937,.957,1);gl.clear(")
r("  gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,N,N);","  if(big){poseKitPart(v,n==='JarSuit'?'jar':k);setKitMaterial(n==='JarSuit'||k==='lid'?'jar':k==='top'?l.top>=6&&l.top<10?'pajamas':'knit':k==='bot'?'knit':k);{const deep=k==='shoe'?2.6:k==='head'||k==='lid'?2.1:k==='bag'?1.65:.78;gl.uniform2f(mesh.u.kitHeight,v[2],deep);film.rise=N/FINE/(2*Math.tan(.2)*D*deep);}const cloth=n==='JarSuit'?0:k==='top'?(l.top>=6&&l.top<10?2:1):k==='bot'?2:0;gl.uniform2f(mesh.u.kitWeave,cloth,(cloth>1?52:38)/v[3]);}\n  gl.enable(gl.SCISSOR_TEST);gl.viewport(0,0,N,N);")
r("const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}","gl.uniform1f(mesh.u.kit,0);if(film){resetKitPose();return film(c)}const g=c.getContext('2d');g.drawImage(cv,0,h-N,N,N,0,0,c.width,c.height)}\n"+"""/* Render color and packed surface data from the same visible fragments. */
const FINE=2;
function reel(N){
  const F=gl.FRAMEBUFFER,R=gl.RENDERBUFFER,views=[gl.createFramebuffer(),gl.createFramebuffer()];
  const buffers=[0,1,2,3].map(()=>gl.createRenderbuffer());
  const samples=N>1024?0:min(4,gl.getParameter(gl.MAX_SAMPLES));
  const attachments=[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT0];
  for(let i=0;i<buffers.length;i++){
    gl.bindFramebuffer(F,views[i===3?1:0]);
    gl.bindRenderbuffer(R,buffers[i]);
    gl.renderbufferStorageMultisample(R,i===3?0:samples,i===1?gl.DEPTH_COMPONENT24:gl.RGBA8,N,N);
    gl.framebufferRenderbuffer(F,attachments[i],R,buffers[i]);
  }
  gl.bindFramebuffer(F,views[0]);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);

  function resolve(attachment){
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,views[0]);
    gl.readBuffer(attachment);
    gl.blitFramebuffer(0,0,N,N,0,0,N,N,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,views[1]);
    const data=new Uint8Array(N*N*4);
    gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,data);
    return data;
  }

  function downsample(data,canvas){
    const size=N/FINE,high=canvas.kitSurface?null:canvas.kitHigh=new Float32Array(size*size);
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d',{willReadFrequently:true}),out=ctx.createImageData(size,size);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      let red=0,green=0,blue=0,alpha=0;
      for(let v=0;v<FINE;v++)for(let u=0;u<FINE;u++){
        const i=((N-1-y*FINE-v)*N+x*FINE+u)*4;
        red+=data[i];green+=data[i+1];blue+=data[i+2];alpha+=data[i+3];
      }
      if(!alpha)continue;
      const i=(y*size+x)*4;
      if(high)high[y*size+x]=(red+green/255)/alpha;
      out.data[i]=red*255/alpha;
      out.data[i+1]=green*255/alpha;
      out.data[i+2]=blue*255/alpha;
      out.data[i+3]=alpha/(FINE*FINE);
    }
    ctx.putImageData(out,0,0);
    return canvas;
  }

  const develop=canvas=>{
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,views[1]);
    const color=resolve(gl.COLOR_ATTACHMENT0),surface=resolve(gl.COLOR_ATTACHMENT1);
    gl.bindFramebuffer(F,null);
    views.forEach(view=>gl.deleteFramebuffer(view));
    buffers.forEach(buffer=>gl.deleteRenderbuffer(buffer));
    canvas.kitSurface=downsample(surface,document.createElement('canvas'));
    canvas.kitRise=develop.rise; // how many pixels high one full step of the height is
    return downsample(color,canvas);
  };
  return develop;
}
/* one thing of look l, or for 'doll' the chosen hair on the plain body (kit/base-3) in the clothes of the map's plain look (base-2.js), for the gift kit */
let plain=null,paint=null;function picture(k,l,N){const c=document.createElement('canvas');if(k!=='doll')return shot(c,k,l,N);if(!plain){plain=['BaseSkin','BaseTop','BaseSlv','BaseBot'].map(k=>load(k,1));paint=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,paint);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,MODELS.BasePaint);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}N*=FINE;const film=reel(N),hair=[chLong,chHair,chBraid][l.hair],all=[hair,...plain],o={x:0,z:0},q=DR.paint(l);
  all.forEach((m,i)=>{m.k=0;put(m,0,0,0,0,1,0,i===0?DR.hue(l):undefined);limbs(m,o,0)});hair.d[15]=l.hair<2?-1.25:-1.05;all.forEach(upload);const D=1.16/Math.tan(.13),target=[0,1.03,0],e=kitEye(target,D),vp=mul(persp(.26,1,D*.5,D*2),look(e,target,[0,1,0]));
  gl.viewport(0,0,N,N);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);use(mesh,vp,e,0);gl.uniform2f(mesh.u.kitHeight,.15,.65);film.rise=N/FINE/(2*Math.tan(.13)*D*.65);gl.uniform2f(mesh.u.kitWeave,0,1);poseKitPart(target,'doll');gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1i(mesh.u.tex,0);gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);gl.disable(gl.CULL_FACE);
  gl.uniform1f(mesh.u.kit,1);gl.bindTexture(gl.TEXTURE_2D,paint);setKitMaterial('hair');draw(hair);setKitMaterial('knit');for(const m of plain.slice(1))draw(m);gl.uniform2f(mesh.u.kitWeave,0,1);setKitMaterial('skin');gl.uniform1f(mesh.u.me,1);wearIt({...q,hide:[0,0,0,0]});draw(plain[0]);gl.bindTexture(gl.TEXTURE_2D,chTex);gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.kit,0);resetKitPose();all.forEach(m=>m.k=0);return film(c)}""")
# Transform the same vertices and normals for color, height and the shadow masks.
r("uniform mat4 vp;uniform float me,cut;","uniform mat4 vp;uniform float me,cut;uniform vec4 kitPose;uniform vec3 kitPivot;")
r("W=(m*vec4(q,1)).xyz;N=mat3(m)*nn;", """if(kitPose.z!=0.){
  float head=smoothstep(.98,1.19,p.y);
  bend(q,nn,vec3(0.,1.06,.13),kitPose.z*head,0.);
}
if(kitPose.w!=0.){
  float c=cos(kitPose.w),s=sin(kitPose.w);
  mat3 turn=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
  vec3 axis=vec3(0.,0.,.13);
  q=axis+turn*(q-axis);
  nn=turn*nn;
}
if(kitPose.x!=0.||kitPose.y!=0.)bend(q,nn,kitPivot,kitPose.x,kitPose.y);
W=(m*vec4(q,1)).xyz;N=mat3(m)*nn;""")
# in the kit the light comes from the top left, like on the case, and follows the shape; faces get less of it
r("uniform float doll,me;","uniform float doll,me,kit;uniform float kitRoughness,kitSoft;uniform vec2 kitHeight,kitWeave;")
r("out vec4 o;uniform float time;uniform int mode;uniform float gloss,mixk,spin;","layout(location=0) out vec4 o;layout(location=1) out vec4 kitSurface;uniform float time;uniform int mode;uniform float gloss,mixk,spin;")
r("vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;","""vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
if(kit>.5){
  // The items lie face up along +Z. Keep their height for the composite shadows.
  float rise=clamp(.5+(W.z-kitHeight.x)*kitHeight.y,0.,.9999)*255.;
  kitSurface=vec4(floor(rise)/255.,fract(rise),gl_FrontFacing?0.:1.,1.); // blue: the inside of a thing, seen through a gap
}""")

# Soft directional lights are added only during the kit photograph.
r("c+=G*pow(max(dot(n,normalize(vec3(-.3,.75,.6)+V)),0.),26.)", """if(kit>.5){
  // cloth: knitted loops or a fine weave stand out of the surface
  float thread=1.;
  if(kitWeave.x>.5&&K1.w<79.5){
    vec2 q=W.xy*kitWeave.y,g;
    if(kitWeave.x<1.5){float side=fract(q.x)-.5,v=q.y*1.25+abs(side)*1.1;g=vec2(sin(6.2832*q.x)*.9,cos(6.2832*v));thread=.90+.10*sin(6.2832*v)*(1.-smoothstep(.30,.5,abs(side)))+.02;}
    else{g=vec2(cos(6.2832*q.x),cos(6.2832*q.y));thread=.96+.03*sin(6.2832*q.x)*sin(6.2832*q.y);}
    float fine=1.-smoothstep(.35,.9,max(fwidth(q.x),fwidth(q.y)));
    n=normalize(n+vec3(0.,0.,.30)); // folds a little calmer than the model has them
    n=normalize(n+vec3(g,0.)*(kitWeave.x<1.5?.14:.045)*fine);thread=mix(1.,thread,fine);
  }
  vec3 key=normalize(vec3(-.52,.64,.57));
  vec3 fill=normalize(vec3(.66,.18,.73));
  vec3 bounce=normalize(vec3(.12,-.86,.50));
  float keyLambert=smoothstep(-.12,.99,dot(n,key));
  float fillLambert=smoothstep(-.38,.95,dot(n,fill));
  float bounceLambert=smoothstep(-.15,.88,dot(n,bounce));
  // The legacy texture and vertex colors reach this branch in display space.
  // Light and expose once in linear space before writing the standard canvas color.
  vec3 albedo=pow(clamp(c,0.,1.),vec3(2.2));
  vec3 light=.065*vec3(1.,.96,.97)
    +1.0*mix(keyLambert,.5+.5*keyLambert,kitSoft)*vec3(1.,.935,.885)*(1.-.17*kitSoft)
    +.085*fillLambert*vec3(1.,.95,.93)
    +(me>.5?.08:.17)*bounceLambert*vec3(1.,.62,.76)
    +.060*pow(1.-abs(dot(n,V)),2.)*vec3(1.,.60,.76);
  // Skin glows: the shade on it stays light and peachy, down to the feet. White things keep a clean shade.
  float top=max(c.r,max(c.g,c.b)),grey=1.-smoothstep(.34,.56,(top-min(c.r,min(c.g,c.b)))/max(top,.01));
  float butter=smoothstep(.16,.42,min(c.r,c.g)-c.b)*step(.2,c.g-.45*c.r);
  albedo=mix(albedo,vec3(1.,.77,.33)*mix(.80,1.,top),.80*butter);
  if(me>.5){float skin=grey*smoothstep(.0,.05,c.r-c.b);albedo=mix(albedo,pow(albedo,vec3(.42))*vec3(1.,.86,.79),skin);light=mix(light,vec3(1.,.93,.92),.14*grey);}
  else light=mix(light,vec3(.93,.88,.92),.14*grey*smoothstep(.62,.90,top));
  float sharpness=mix(86.,8.,kitRoughness);
  float shine=pow(max(0.,dot(n,normalize(key+V))),sharpness)
    +.17*pow(max(0.,dot(n,normalize(fill+V))),sharpness);
  // what turns away from the camera sinks into the pink of the case
  float turned=smoothstep(.05,.80,abs(dot(n,V)));
  vec3 lit=albedo*thread*(light+.165)*mix(me>.5?vec3(.97,.82,.80):vec3(.90,.72,.78),vec3(1.),turned);
  vec3 photo=1.16*(lit+max(vec3(0.),1.-lit)*vec3(1.,.91,.88)*shine*mix(.82,.0,sqrt(kitRoughness)));
  // bring back the pastel: grey left by the shade goes, the light side stays as it is
  photo=max(vec3(0.),mix(vec3(dot(photo,vec3(.30,.59,.11))),photo,1.08));
  // a broad milky light from the top left
  photo+=(1.-photo)*vec3(1.,.95,.93)*.12*pow(max(0.,dot(n,normalize(vec3(-.60,.62,.50)))),7.);
  float peak=max(photo.r,max(photo.g,photo.b));
  float shoulder=min(peak,.74)+.21*(1.-exp(-max(0.,peak-.74)/.21));
  o=vec4(pow(photo*(shoulder/max(peak,.0001)),vec3(1./2.2)),1.);
  return;
}
c+=G*pow(max(dot(n,normalize(vec3(-.3,.75,.6)+V)),0.),26.)""")
# The kit shows the resting sleeve even when the sender selected a carried drink.
r("l.top>5?'PjDown':armUp(l)", "l.top>5?'PjDown':big&&l.top===5?'HoodDown':armUp(l)")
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
r("<style>","<meta property=\"og:title\" content=\"LANEIGE 딸바 빌리지\"><meta property=\"og:description\" content=\"딸기 바나나 스무디를 만들고 친구에게 의상세트를 선물해요\"><meta property=\"og:image\" content=\"https://eye215.github.io/popup-3d-poc/village-ddalba/kit/share-3.jpg\">\n<style>")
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
