# printed hoodies, skirts and pajamas, on top of patch10.py's output. Pictures come from prints.py, only the ones that are worn or shown are fetched
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("uniform vec3 inks[13];","uniform vec3 inks[25];")
r("c.a<.1?tk.r:0.);K2=c.rgb;","c.a<.1?tk.r:0.);if(tk.r>19.5)K1=vec4(tk.gb,c.a<.1?1.:0.,tk.r);K2=c.rgb;")
r("if(tk.b>.5&&c.a>.5&&","if(tk.b>.5&&tk.r<59.5&&c.a>.5&&")
r("in vec4 B;in vec3 K2;flat in vec4 K1;","in vec4 B;in vec3 K2;flat in vec4 K1;precision highp sampler2DArray;uniform sampler2DArray cloth,pocket;uniform vec4 hood[60];")
r("vec3 wear(vec3 c,vec3 raw){","""vec3 bump(vec3 n,float h){vec3 a=dFdx(W),b=dFdy(W),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);return normalize(abs(d)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));}
vec3 along(vec3 p,out float t){float s=sign(p.x);vec3 v=p-vec3(.18*s,.925,.155),U=normalize(vec3(.616*s,-.779,.113)),X=normalize(cross(U,vec3(0,0,1)));t=dot(v,U);return vec3(dot(v,X),dot(v,cross(U,X)),s);} // round and down the sleeve
/* K1: is the picture there, which one (skirt), is this cloth, 20 + hoodie or 40 + pajamas or 60 skirt */
void printed(inout vec3 c,inout vec3 n){vec3 p=B.xyz;float b=abs(B.w),g=K2.g/max(K2.r,.01),t,h=0.,amp=0.,rd=atan(p.x/.27,(p.z-.15)/.20)/6.28319;bool on=K1.x>.5,cl=K1.z>.5,arm=b>63.&&b<125.;
if(K1.w>59.5){if(on)c=texture(cloth,vec3(rd*4.,p.y/.42,K1.y)).rgb*K2;}
else if(K1.w>39.5){float i=K1.w-41.;if(!on)return;if(p.y>.785&&p.y<.889&&p.x>.053&&p.x<.150&&p.z>.2&&(cl||g<.44||g>1.)){c=texture(pocket,vec3(clamp((vec2(p.x,-p.y)-vec2(.102,-.837))/.092+.5,.02,.98),i)).rgb*(cl?K2:vec3(1.));return;}
if(!cl)return;vec2 q=vec2(rd*3.,-p.y/.5655);if(b>63.){vec3 a=along(p,t);q=vec2(atan(a.x*a.z,a.y)*.105,t)/.5655;}else if(p.y<.635)q.x=atan(p.x-.14*sign(p.x),p.z-.15)/6.28319*2.;c=texture(cloth,vec3(q,11.+i)).rgb*K2;return;}
else{int i=int(K1.w-20.5)*5;vec4 hem=hood[i],sl=hood[i+1];
if(cl){if(p.y>mix(.95+.44*abs(p.x),1.018+.12*abs(p.x),smoothstep(.145,.235,p.z))){c=hood[i+4].rgb*K2;vec2 q=vec2(rd*1.6965,p.y);h=noise(q*260.)+noise(q.yx*130.);amp=.0012;}
else if(on){vec2 q=vec2(rd*1.6965,p.y);if(hem.w>4.5){vec3 V=normalize(eye-W);float z=noise(q*5.+3.)*1.3+noise(q.yx*9.+vec2(7.,1.))*.5+dot(V,n)*.9+p.y*1.4;c=mix(vec3(.80,.74,.93),mix(vec3(.72,.68,.94),vec3(1.,.93,.96),.5+.5*cos(6.2832*(z+vec3(.02,.36,.68)))),.75);c+=.10*pow(noise(q*7.+z),2.);c*=K2;}
else{vec4 x=texture(cloth,vec3(rd*2.+.5,(1.04-p.y)/.42,K1.w-21.));c=x.rgb*K2;h=(1.-x.a)*2.;amp=.004;
if(hem.w>3.5){float u=rd*72.,fr=fract(u)-.5,fa=1.-smoothstep(.35,.9,fwidth(u)),k=sqrt(max(0.,1.-4.*fr*fr)),o=smoothstep(.0,.25,h);h=mix(k*.55,h+.4,o);c*=mix(vec3(1.),mix(vec3(.95,.90,.85),vec3(1.02),k),fa*(1.-o));amp=.0028*max(fa,o);}
else if(hem.w>2.5){vec2 k=vec2((rd*2.+.5)*128.,(1.04-p.y)/.42*64.),f=fract(k);float u=abs(f.x-.5),v=fract(f.y+u*1.1),fa=1.-smoothstep(.35,.9,fwidth(k.x));h=sqrt(max(0.,1.-pow(abs(u-.25)/.25,2.)))*(.55+.45*sin(v*3.14159));amp=.0022*fa;c*=mix(1.,mix(.84,1.04,h),fa);}
else if(hem.w>1.5)h+=.35*(noise(q*300.)+noise(q.yx*140.));}}}
else if(g<.42){vec3 a=along(p,t);if(!arm&&p.y<.68||arm&&t>.269)c=hem.rgb*K2.r/.86;else if(!arm&&p.y>1.035&&abs(p.x)<.17)c=hood[i+4].rgb*K2.r/.86;
else{c=sl.rgb*K2.r/.86;vec2 k=vec2(atan(a.x,a.y)*.075,-t);if(sl.w>1.5){float u=k.x/.4712*22.,fr=fract(u)-.5,fa=1.-smoothstep(.35,.9,fwidth(u));h=sqrt(max(0.,1.-4.*fr*fr));amp=.0028*fa;c*=mix(vec3(1.),mix(vec3(.95,.90,.85),vec3(1.02),h),fa);}else{h=noise(k*230.)+noise(k.yx*110.);amp=.0016;c*=.95+.05*h;}}}
else{c=g<.75?hood[i+2].rgb*min(K2.r/.96,1.05):hood[i+3].rgb*K2.r;c+=.22*pow(max(dot(n,normalize(normalize(eye-W)+normalize(vec3(-.35,.8,.5)))),0.),14.);return;}}
if(amp>0.)n=bump(n,h*amp);c*=clamp(.93+.17*dot(n,normalize(vec3(-.25,.8,.5))),.7,1.08);}
vec3 wear(vec3 c,vec3 raw){""")
r("if(K1.w>.5&&T.x<0.)c=pyjama(c);","if(K1.w>19.5&&T.x<0.)printed(c,n);else if(K1.w>.5&&T.x<0.)c=pyjama(c);")
r("DR.INKS.flat());","""DR.INKS.flat());gl.uniform4fv(gl.getUniformLocation(mesh.p,'hood'),DR.HOODS);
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
