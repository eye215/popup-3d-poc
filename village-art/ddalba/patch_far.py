# what is too far away to be made out is not worked out. Two parts:
# 1. trees, lamps and benches far off are pictures of themselves, taken once from all sides when the map has opened (FAR)
# 2. painting people: what does not show is skipped. Up to 18 m from the camera nothing changes; from there on things smaller than a dot of the screen go
d='w/make'
s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]);s=s.replace(a,b)
# ---- 1. pictures ----
r("vec3 haze(vec3 c,vec3 w){","uniform float bare0;vec3 haze(vec3 c,vec3 w){if(bare0>.5)return c*.75;") # the bare colour, before the air and the lamps: those come with the picture's place
r("function render(){try{render_()}finally{lodE=null;LOD.last=tris}}",r"""/* kinds: tree, lamp, bench. from: metres from the camera; n: from how many sides; w, h, y: half the width, half the height and the middle of the picture in metres; to: how far its depth is moved to the camera; e: how high the camera stood above its middle, 30 m away */
const FAR={on:true,ready:0,k:0,d:new Float32Array(200*5),list:[],kind:[{from:28,n:12,to:1,up:0,g:.12,e:1.2},{from:24,n:8,to:.3,up:3,g:.45,e:1.2},{from:24,n:12,to:.5,up:2,g:.45,e:2.9}],
 add(i,x,z,yaw,s,e){const q=FAR.kind[i],l=hypot(x-e[0],z-e[2]);if(!FAR.ready||!FAR.on||!LOD.on||!lodE||S.view!=='walk'||l<q.from||abs(e[1]-q.y*s)>l*.3||document.body.classList.contains('photo'))return false;FAR.list.push([l,x,z,yaw,s,i]);return true},
 take(){const SZ=256,ms=[far,lamp,bench],all=FAR.kind.reduce((a,q)=>a+q.n,0),t=FAR.t=gl.createTexture(),keep=[gl.getParameter(gl.FRAMEBUFFER_BINDING),gl.getParameter(gl.VIEWPORT)],ph=pxH;gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t);gl.texStorage3D(gl.TEXTURE_2D_ARRAY,7,gl.RGBA8,SZ,SZ,all);
 /* twice as large, then halved: soft edges. Several samples a dot come out empty with this painting program */const rb=f=>{const b=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorage(gl.RENDERBUFFER,f,SZ*2,SZ*2);return b},c=rb(gl.RGBA8),z=rb(gl.DEPTH_COMPONENT24),f=gl.createFramebuffer(),o=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,c);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
 gl.activeTexture(gl.TEXTURE0);pxH=SZ*2;let at=0;FAR.kind.forEach((q,i)=>{const m=ms[i],[A,B]=m.box,R=hypot(max(-A[0],B[0]),max(-A[2],B[2])),lo=A[1],hi=B[1];q.w=R*1.04;q.h=(hi-lo)*.5*1.06+.03;q.y=(hi+lo)/2;q.at=at;const D=30;
 for(let v=0;v<q.n;v++,at++){const a=v/q.n*TAU,e=[sin(a)*D,q.y+q.e,cos(a)*D],P=ortho(q.w,q.h,1,60),vp=mul(P,look(e,[0,q.y,0],[0,1,0]));gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,SZ*2,SZ*2);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.enable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 use(mesh,vp,e,0);const u=mesh.u;for(const n of['doll','me','kit','berry','rosy','blush','mapAvatar'])gl.uniform1f(u[n],0);gl.uniform1f(u.bare0,1);gl.uniform1i(u.mode,0);gl.uniform1f(u.gloss,q.g);dye(q.up);m.k=0;put(m,0,0,0,0,1);upload(m);gl.bindVertexArray(m.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);m.k=0;if(i===1){const m=lampLit;gl.uniform1i(u.mode,3);m.k=0;put(m,0,0,0,0,1);upload(m);gl.bindVertexArray(m.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);m.k=0;gl.uniform1i(u.mode,0)}gl.uniform1f(u.bare0,0);dye(0);
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,o);gl.framebufferTextureLayer(gl.DRAW_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,at);gl.blitFramebuffer(0,0,SZ*2,SZ*2,0,0,SZ,SZ,gl.COLOR_BUFFER_BIT,gl.LINEAR)}});
 gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,keep[0]);gl.viewport(...keep[1]);pxH=ph;gl.deleteFramebuffer(f);gl.deleteFramebuffer(o);gl.deleteRenderbuffer(c);gl.deleteRenderbuffer(z);
 gl.activeTexture(gl.TEXTURE13);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D_ARRAY,k,v);gl.activeTexture(gl.TEXTURE0);
 const p=FAR.p=prog(`layout(location=0)in vec4 a;layout(location=1)in float i;uniform mat4 vp;uniform vec3 eye;uniform vec4 box[3],how[3];out vec3 W;out vec2 T;flat out vec3 L;flat out vec3 F;flat out float U;void main(){int k=int(i+.5);vec4 b=box[k],o=how[k];vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1),d=normalize(eye.xz-a.xy),c=q*2.-1.;
W=vec3(a.x+d.y*c.x*b.x*a.w,(b.z+c.y*b.y)*a.w,a.y-d.x*c.x*b.x*a.w);T=q;float g=fract((atan(d.x,d.y)-a.z)/6.2831853+2.)*o.y,f=floor(g);L=vec3(o.x+mod(f,o.y),o.x+mod(f+1.,o.y),g-f);F=normalize(vec3(d.x,.6,d.y));U=o.z;gl_Position=vp*vec4(W,1);vec4 z=vp*vec4(W+vec3(d.x,0.,d.y)*o.w,1);gl_Position.z=z.z/z.w*gl_Position.w;}`,
`in vec3 W;in vec2 T;flat in vec3 L;flat in vec3 F;flat in float U;precision mediump sampler2DArray;uniform vec2 pane;uniform sampler2DArray pics;out vec4 o;${FOG.replace('uniform float fog,upal;','uniform float fog;float upal=0.;')}
void main(){upal=U;LN=F;float w=smoothstep(.2,.8,L.z);vec4 c=mix(texture(pics,vec3(T,L.x)),texture(pics,vec3(T,L.y)),w);if(c.a<.4)discard;vec3 k=c.rgb/c.a/.75;/* taken in the lavender corner: here comes the colour of the corner it stands in */if(U>1.5){float q=k.r/.80;k=mix(k,pow(zone(W.xz),vec3(1.+.6*clamp(1.-q,0.,1.)))*q,smoothstep(-.10,-.02,(k.b-k.r)/max(k.b,.01)));}float g=U>2.5?smoothstep(.28,.42,k.r-k.b)*step(pane.x,T.y)*step(T.y,pane.y):0.;vec3 x=haze(k,W);if(g>0.){LN=vec3(0);x=mix(x,haze(k,W)*(lampOn>.01?2.:1.),g);}/* the panes shine by themselves, at night twice */o=vec4(x,smoothstep(.35,.75,c.a));}`);
 const V=FAR.v=gl.createVertexArray();gl.bindVertexArray(V);FAR.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,FAR.b);gl.bufferData(gl.ARRAY_BUFFER,FAR.d.byteLength,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,20,0);gl.vertexAttribDivisor(0,1);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,16);gl.vertexAttribDivisor(1,1);gl.bindVertexArray(null);
 gl.useProgram(p.p);gl.uniform1i(p.u.pics,13);if(p.u.lampMap)gl.uniform1i(p.u.lampMap,gl.getUniform(mesh.p,mesh.u.lampMap));gl.uniform4fv(p.u['box[0]'],FAR.kind.flatMap(q=>[q.w,q.h,q.y,0]));{const q=FAR.kind[1],[a,b]=lampLit.box,f=y=>((y-q.y)/q.h+1)/2;gl.uniform2f(p.u.pane,f(a[1]),f(b[1]))}gl.uniform4fv(p.u['how[0]'],FAR.kind.flatMap(q=>[q.at,q.n,q.up,q.to]));FAR.ready=1},
 draw(vp,e,fog){const l=FAR.list;if(!l.length)return;l.sort((a,b)=>b[0]-a[0]);const n=min(200,l.length);for(let i=0;i<n;i++)FAR.d.set(l[i].slice(1),i*5);use(FAR.p,vp,e,fog);gl.bindVertexArray(FAR.v);gl.bindBuffer(gl.ARRAY_BUFFER,FAR.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,FAR.d,0,n*5);gl.activeTexture(gl.TEXTURE13);gl.bindTexture(gl.TEXTURE_2D_ARRAY,FAR.t);gl.activeTexture(gl.TEXTURE0);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);tris+=n*2;M.calls++}};
let farT=0;function render(){try{render_()}finally{lodE=null;LOD.last=tris}if(!FAR.t&&FAR.on&&LOD.at&&!studio&&++farT>20)try{FAR.take()}catch(x){FAR.on=false;console.warn('far',x)}}""")
r("for(const q of trees)if(!SM.winter.clearsTree(q.x,q.z)&&seen(q.x,q.z,4)&&!blocks(q,2.3*q.s)){put(","FAR.list.length=0;for(const q of trees)if(!SM.winter.clearsTree(q.x,q.z)&&seen(q.x,q.z,4)&&!blocks(q,2.3*q.s)){if(!FAR.add(0,q.x,q.z,q.y,q.s,e))put(")
r("seen(b.x,b.z,2)){put(bench,","seen(b.x,b.z,2)){if(!FAR.add(2,b.x,b.z,b.yaw,1.1,e))put(bench,")
r("&&!blocks(l,.75)){put(lamp,","&&!blocks(l,.75)){if(!FAR.add(1,l.x,l.z,l.yaw,1.1,e)){put(lamp,")
r("put(lampLit,l.x,0,l.z,l.yaw,1.1);","put(lampLit,l.x,0,l.z,l.yaw,1.1)}")
r("if(!top&&!DR.on)tris+=FP.draw(","if(!room)FAR.draw(vp,e,fog);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);if(!top&&!DR.on)tris+=FP.draw(")
r("window.village={LOD,","window.village={LOD,FAR,")
# ---- 2. painting people ----
r("vec3 locks(vec3 n,vec3 V){","float farK(){return smoothstep(18.,24.,1./gl_FragCoord.w);}\nvec3 locks(vec3 n,vec3 V){") # 0 near, 1 far from the camera
# the same picture for less, at any distance: an answer that would be thrown away is not worked out
r("float ring=(1.-smoothstep(.044,.058,length(a0-vec2(.006,-.002))));","if(dot(a,a)>.0100)return c;float ring=(1.-smoothstep(.044,.058,length(a0-vec2(.006,-.002))));") # beside the eye
i=s.index("if(away>0.){float J2=");j=s.index("keep=mix(keep,max(keep0*(1.-o*ring),J2),away);}return c;}",i);plain=s[i+len("if(away>0.){"):j]
r("c=mix(c,sn,o*ring);\n","if(away>=1.){"+plain+"keep=max(keep0*(1.-o*ring),J2);return c;}\nc=mix(c,sn,o*ring);\n")
r("vec3 mouth(vec3 c,vec2 a){","vec3 mouth(vec3 c,vec2 a){if(abs(a.x)>6.||abs(a.y)>5.)return c;")
r("cl+=(c*.30+.035)*f*f*f*smoothstep(.25,.9,d);\n","cl+=(c*.30+.035)*f*f*f*smoothstep(.25,.9,d);if(g<=0.&&me<=0.&&gl<=0.)return cl;\n") # plain cloth is no metal, enamel or glass
r("float cable(vec2 q,float w){","float cable(vec2 q,float w){if(w>.0345)return 1.;")
r("vec3 bump(vec3 n,vec2 q,float kind,float z,float px){","vec3 bump(vec3 n,vec2 q,float kind,float z,float px){float K=farK();if(K>=1.||kind>4.5&&kind<5.5||kind>6.5&&px*54.>.9||kind>2.5&&kind<3.5&&px*181.>.9)return n;")
r("return normalize(n-X*g.x-Y*g.y);}","return normalize(n-(X*g.x+Y*g.y)*(1.-K));}")
# far off: knees, knuckles and toes are smaller than a dot
r("float side=dot(n,normalize(.42*V+vec3(0.,.42,0.)-.80*normalize(cross(vec3(0.,1.,0.),V)))),low=","{float K=1.-farK();sh*=K;bl*=K;hi*=K;}float side=dot(n,normalize(.42*V+vec3(0.,.42,0.)-.80*normalize(cross(vec3(0.,1.,0.),V)))),low=")
r("if(y<.50){float lx=ax-.112,","if(farK()>=1.);else if(y<.50){float lx=ax-.112,")
open(d+'/index.html','w').write(s)
