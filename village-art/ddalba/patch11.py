# printed hoodies, skirts and pajamas, on top of patch10.py's output. Pictures come from prints.py, only the ones that are worn or shown are fetched
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("uniform vec3 inks[13];","uniform vec3 inks[33];")
r("c.a<.1?tk.r:0.);K2=c.rgb;","c.a<.1?tk.r:0.);if(tk.r>19.5)K1=vec4(tk.gb,c.a<.1?1.:0.,tk.r);K2=c.rgb;")
r("if(tk.b>.5&&c.a>.5&&","if(tk.b>.5&&tk.r<59.5&&c.a>.5&&")
r("in vec4 B;in vec3 K2;flat in vec4 K1;","in vec4 B;in vec3 K2;flat in vec4 K1;precision highp sampler2DArray;uniform sampler2DArray cloth,pocket;uniform vec4 hood[60],ground[30];uniform vec3 inks[33];")
# how much cloth one pixel covers comes from the distance. Comparing neighbouring pixels (fwidth) smeared the patterns along the triangles on some devices
r("vec3 ink(","uniform float pxk;float pix(){return pxk/gl_FragCoord.w;}\nvec3 ink(")
r("max(fwidth(q.x)+fwidth(q.y),.002)","max(2.*pix(),.002)")
r("max(fwidth(q.x),.002)*13.3","max(1.3*pix(),.002)*13.3")
r("const use=(p,vp,e,fog)=>{gl.useProgram(p.p);","let pxH=0;const use=(p,vp,e,fog)=>{gl.useProgram(p.p);if(p.u.pxk)gl.uniform1f(p.u.pxk,2/(hypot(vp[1],vp[5],vp[9])*(pxH||h)));")
# a smoothie made in the shop is carried; there is nothing else to put in the hand
r("FP.step(dt,S,SM.held,","DR.L.hand=SM.held?1:0;FP.step(dt,S,SM.held,")
# cards: the frill skirt is cut above its seam, the part that is tucked away when it is worn
r("uniform mat4 vp;uniform float me;","uniform mat4 vp;uniform float me,cut;")
r("vec3 q=p,nn=n.xyz;","vec3 q=p,nn=n.xyz;if(cut>0.){q.y=min(q.y,cut);B.y=q.y;}")
r("p.forEach((q,i)=>{a[i%3]","p.forEach((q,i)=>{if(n==='BotFrill'&&i%3===1)q=min(q,.65);a[i%3]")
r("  use(mesh,vp,e,0);gl.activeTexture","  pxH=N;use(mesh,vp,e,0);pxH=0;gl.uniform1f(mesh.u.cut,n==='BotFrill'?.65:0);gl.activeTexture")
r("gl.uniform1f(mesh.u.doll,0);gl.disable(gl.SCISSOR_TEST);","gl.uniform1f(mesh.u.doll,0);gl.uniform1f(mesh.u.cut,0);gl.disable(gl.SCISSOR_TEST);")
r("vec3 wear(vec3 c,vec3 raw){","""float ribs(float u){float f=fract(u)-.5;return sqrt(max(0.,1.-4.*f*f));}
float knit(vec2 q){vec2 k=vec2(q.x*150.9+64.,(1.04-q.y)*152.4);float u=abs(fract(k.x)-.5),v=fract(k.y+u*1.1);return sqrt(max(0.,1.-pow(abs(u-.25)/.25,2.)))*(.55+.45*sin(v*3.14159));}
vec4 front(vec2 q,float z,float px){return textureGrad(cloth,vec3(q.x*1.1789+.5,(1.04-q.y)/.42,z),vec2(px*1.1789,0.),vec2(0.,px/.42));}
/* how far the cloth stands out at q, in metres. kind: 1 print, 2 fleece print, 3 stitches, 4 ribs, 5 smooth, 6 fleece, 7 ribbed sleeve */
float relief(vec2 q,float kind,float z,float px){float fa=1.-smoothstep(.35,.9,px*(kind>2.5&&kind<3.5?181.:54.));if(kind>6.5)return .0028*fa*ribs(q.x*46.7);if(kind>5.5)return .0014*(noise(q*240.)+noise(q.yx*120.));if(kind>4.5)return 0.;if(kind>2.5&&kind<3.5)return .0022*fa*knit(q);
float h=(1.-front(q,z,px).a)*2.;if(kind>3.5){float o=smoothstep(0.,.25,h);return .0028*max(fa,o)*mix(ribs(q.x*42.44)*.55,h+.4,o);}return .004*(h+(kind>1.5?.35*(noise(q*300.)+noise(q.yx*140.)):0.));}
/* tilts n by the slope of the cloth, measured on the cloth and not between pixels */
vec3 bump(vec3 n,vec2 q,float kind,float z,float px){float d=max(px*.6,.0004);vec3 r=vec3(0.);for(int j=0;j<3;j++)r[j]=relief(q+vec2(j==1?d:0.,j==2?d:0.),kind,z,px);vec2 g=(r.yz-r.x)/d;vec3 X=normalize(cross(vec3(0.,1.,.001),n)),Y=cross(n,X);return normalize(n-X*g.x-Y*g.y);}
vec3 along(vec3 p,out float t){float s=sign(p.x);vec3 v=p-vec3(.18*s,.925,.155),U=normalize(vec3(.616*s,-.779,.113)),X=normalize(cross(U,vec3(0,0,1)));t=dot(v,U);return vec3(dot(v,X),dot(v,cross(U,X)),s);} // round and down the sleeve
/* another colour: Dy is its number, 0 none */
int Dy=0;
vec3 tone(float k){vec3 c=inks[24+Dy];return k>.5&&k<1.5?mix(c,vec3(1.,.975,.95),.62):k>1.5&&k<2.5?c*c*.75:k>2.5&&k<3.5?c*.84:c;}
vec3 dye(vec3 c,int i){if(Dy<1)return c;vec4 g=ground[i];float k=floor(g.w*.1),R=g.w-10.*k,a=clamp((R<.36?2.:1.06)*(1.-distance(c,g.rgb)/R),0.,1.);if(k>3.5)a*=1.-clamp((min(c.r,c.g)-c.b)/.2,0.,1.);vec3 T=tone(k);return clamp(mix(c,T+(c-g.rgb)*max(T.r,max(T.g,T.b))*mix(.5,1.,step(.7,T.g+T.b)),a),0.,1.);}
vec3 part(vec3 e,float k){return Dy<1||min(e.r,min(e.g,e.b))>.8?e:tone(k);}
/* K1: is the picture there + 2 x the other colour, which one (skirt), is this cloth, 20 + hoodie or 40 + pajamas or 60 skirt */
void printed(inout vec3 c,inout vec3 n){vec3 p=B.xyz;float b=abs(B.w),g=K2.g/max(K2.r,.01),t,h=0.,kind=0.,px=pix()/max(abs(dot(n,normalize(eye-W))),.35),rd=atan(p.x/.27,(p.z-.15)/.20)/6.28319;vec2 bq=vec2(rd*1.6965,p.y);vec3 m=K2;int at=-1;Dy=int(K1.x*.5+.01);bool on=mod(K1.x,2.)>.5,cl=K1.z>.5,arm=b>63.&&b<125.;
if(K1.w>59.5){if(on){c=textureGrad(cloth,vec3(rd*4.,p.y/.42,K1.y),vec2(px*2.36,0.),vec2(0.,px*2.38)).rgb;at=int(K1.y+.5);}}
else if(K1.w>39.5){float i=K1.w-41.;if(!on)return;if(p.y>.785&&p.y<.889&&p.x>.053&&p.x<.150&&p.z>.2&&(cl||g<.44||g>1.)){c=textureGrad(pocket,vec3(clamp((vec2(p.x,-p.y)-vec2(.102,-.837))/.092+.5,.02,.98),i),vec2(px/.092,0.),vec2(0.,px/.092)).rgb;at=int(11.5+i);m=cl?K2:vec3(1.);}
else if(!cl)return;else{vec2 q=vec2(rd*3.,-p.y/.5655);if(b>63.){vec3 a=along(p,t);q=vec2(atan(a.x*a.z,a.y)*.105,t)/.5655;}else if(p.y<.635)q.x=atan(p.x-.14*sign(p.x),p.z-.15)/6.28319*2.;c=textureGrad(cloth,vec3(q,11.+i),vec2(px*1.77,0.),vec2(0.,px*1.77)).rgb;at=int(11.5+i);}}
else{int i=int(K1.w-20.5)*5;vec4 hem=hood[i],sl=hood[i+1];int lay=int(K1.w-20.5);bool dp=lay<11&&abs(floor(ground[lay].w*.1)-2.)<.5;float hk=dp?2.:3.;hem.rgb=part(hem.rgb,hk);sl.rgb=part(sl.rgb,dp?2.:lay>10?3.:0.);vec3 hd=part(hood[i+4].rgb,lay>10?0.:hk);
if(cl){if(p.y>mix(.95+.44*abs(p.x),1.018+.12*abs(p.x),smoothstep(.145,.235,p.z))){c=hd*K2;kind=6.;}
else if(on){vec2 q=vec2(rd*1.6965,p.y);if(hem.w>4.5){float z=noise(q*5.+3.)*1.3+noise(q.yx*9.+vec2(7.,1.))*.5+dot(normalize(eye-W),n)*.9+p.y*1.4;c=mix(vec3(.80,.74,.93),mix(vec3(.72,.68,.94),vec3(1.,.93,.96),.5+.5*cos(6.2832*(z+vec3(.02,.36,.68)))),.75);c+=.10*pow(noise(q*7.+z),2.);if(Dy>0)c=mix(c,tone(0.),.35)*mix(vec3(1.),tone(0.),.35)*1.08;c*=K2;}
else{vec4 x=front(q,K1.w-21.,px);c=x.rgb;at=lay;h=(1.-x.a)*2.;kind=hem.w;
if(hem.w>3.5){float fa=1.-smoothstep(.35,.9,px*54.),k=ribs(q.x*42.44),o=smoothstep(.0,.25,h);m*=mix(vec3(1.),mix(vec3(.95,.90,.85),vec3(1.02),k),fa*(1.-o));}
else if(hem.w>2.5)m*=mix(1.,mix(.84,1.04,knit(q)),1.-smoothstep(.35,.9,px*181.));}}}
else if(g<.42){vec3 a=along(p,t);if(!arm&&p.y<.68||arm&&t>.269)c=hem.rgb*K2.r/.86;else if(!arm&&p.y>1.035&&abs(p.x)<.17)c=hd*K2.r/.86;
else{c=sl.rgb*K2.r/.86;vec2 k=vec2(atan(a.x,a.y)*.075,-t);bq=k;if(sl.w>1.5){kind=7.;c*=mix(vec3(1.),mix(vec3(.95,.90,.85),vec3(1.02),ribs(k.x*46.7)),1.-smoothstep(.35,.9,px*54.));}else{kind=6.;c*=.95+.05*(noise(k*230.)+noise(k.yx*110.));}}}
else{c=g<.75?part(hood[i+2].rgb,3.)*min(K2.r/.96,1.05):part(hood[i+3].rgb,1.)*K2.r;c+=.22*pow(max(dot(n,normalize(normalize(eye-W)+normalize(vec3(-.35,.8,.5)))),0.),14.);return;}}
if(at>=0)c=dye(c,at)*m;if(K1.w>39.5&&K1.w<59.5)return;if(kind>.5)n=bump(n,bq,kind,K1.w-21.,px);c*=clamp(.93+.17*dot(n,normalize(vec3(-.25,.8,.5))),.7,1.08);}
vec3 wear(vec3 c,vec3 raw){""")
r("if(K1.w>.5&&T.x<0.)c=pyjama(c);","if(K1.w>19.5&&T.x<0.)printed(c,n);else if(K1.w>.5&&T.x<0.)c=pyjama(c);")
r("DR.INKS.flat());","""DR.INKS.flat());gl.uniform4fv(gl.getUniformLocation(mesh.p,'hood'),DR.HOODS);gl.uniform4fv(gl.getUniformLocation(mesh.p,'ground'),DR.GROUND);
/* pictures for the printed clothes: fetched when first worn or shown, plain cloth until then */
{const TA=gl.TEXTURE_2D_ARRAY,has=[],unit=(n,u)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(TA,t);gl.uniform1i(gl.getUniformLocation(mesh.p,n),u);gl.texImage3D(TA,0,gl.RGBA,1,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));gl.texParameteri(TA,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.activeTexture(gl.TEXTURE0);return{u,t,on:0}},cloth=unit('cloth',5),pocket=unit('pocket',6);
const at=(o,n,num,f)=>{gl.activeTexture(gl.TEXTURE0+o.u);if(!o.on){o.on=1;gl.deleteTexture(o.t);gl.bindTexture(TA,o.t=gl.createTexture());gl.texStorage3D(TA,Math.floor(Math.log2(n))+1,gl.RGBA8,n,n,num);gl.texParameteri(TA,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(TA,a.TEXTURE_MAX_ANISOTROPY_EXT,4)}f();gl.activeTexture(gl.TEXTURE0)};
const lay=(im,sx,n,i)=>{const c=document.createElement('canvas'),g=c.getContext('2d');for(let l=0,z=n;z>=1;l++,z>>=1){c.width=c.height=z;g.imageSmoothingQuality='high';g.drawImage(im,sx,0,n,n,0,0,z,z);gl.texSubImage3D(TA,l,0,0,i,z,z,1,gl.RGBA,gl.UNSIGNED_BYTE,c)}};
const get=k=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src='prints/'+k+'.webp'});let pk=null;
const fetchIt=i=>{has[i]=1;const f=DR.FILES[i];if(f[0]==='p')pk=pk||get('pocket').then(im=>at(pocket,96,12,()=>{for(let n=0;n<12;n++)lay(im,n*96,96,n)}),e=>{pk=null;throw e});
Promise.all([get(f),f[0]==='p'?pk:0]).then(([im])=>{at(cloth,512,DR.FILES.length,()=>lay(im,0,512,i));has[i]=2},()=>{has[i]=3;setTimeout(()=>has[i]=0,8000)})};
DR.ready=i=>{if(!has[i])fetchIt(i);return has[i]===2};DR.wait=i=>{if(i<0)return false;if(!has[i])fetchIt(i);return has[i]===1}}""")
r("const n=wearOf(k==='hair'?'head':k,l),","const n=wearOf(k==='hair'?'head':k,l),")
open(d+'/index.html','w').write(s)
