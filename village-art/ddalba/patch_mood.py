# the world in the colours of the figures: cream with a breath of pink nearly everywhere, and one touch of colour on each thing. Matte vinyl with wide soft light,
# shade that turns to peach rose and never to violet, light that is cream, a soft shade baked into joints and folds (shade/bake.py).
# People, clothes, fruit, drinks, the product and the Olive Young truck keep their own colours. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# upal says whose colours a thing takes: -1 its own, 0 the calmer world, 1 boutique, 2 bench, 3 street lamp, 4 greenhouse, 5 photo booth, 6 fountain, 7 smoothie shop, 8 the cosmetics booth: its own, only the snow on it less violet
MOOD="""vec3 milky(vec3 c){c=max(c,0.);float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),ch=hi-lo,sa=ch/max(hi,.01),l=dot(c,vec3(.35,.50,.15)),e=max(ch,.02);
float grn=smoothstep(.0,.35,(c.g-c.r)/e)*smoothstep(.05,.15,ch)*smoothstep(.0,.3,(c.g-c.b)/e),pin=smoothstep(.08,.18,(c.b-c.g)/e)*smoothstep(.0,.4,(c.r-c.b)/e)*smoothstep(.12,.62,sa),yel=smoothstep(.45,.75,(min(c.r,c.g)-c.b)/e)*(1.-grn)*smoothstep(.2,.45,sa),pur=smoothstep(.0,.3,(c.b-c.r)/e)*smoothstep(.0,.3,(c.r-c.g)/e);
c=mix(c,mix(vec3(l),c,.52)*vec3(1.05,.97,.88),grn);
c.b=mix(c.b,c.g+.13*(c.r-c.g),.92*smoothstep(.0,.25,pin));c=mix(vec3(l),c,1.-.40*pin)+vec3(.150,.115,.115)*pin*smoothstep(.95,.62,l)*mix(.45,1.,smoothstep(.42,.60,l));
c=mix(c,mix(vec3(l),c,.72),yel*.8);c=mix(c,mix(vec3(l),c,.55)*vec3(1.03,1.,.97),pur);
return mix(c,vec3(l)*vec3(1.020,.998,.985),.62*smoothstep(.80,.93,l)*smoothstep(.16,.05,sa));}
"""
r("const FOG=`uniform vec3 eye;uniform float fog;const vec3 FC=vec3(1.,.925,.90)","const FOG=`uniform vec3 eye;uniform float fog,upal;const vec3 FC=vec3(.985,.925,.905)")
r("vec3 haze(vec3 c,vec3 w){",MOOD+"vec3 haze(vec3 c,vec3 w){")
r("float d=distance(w,eye);return mix(c,FC,","""float wo=1.;
#ifdef PEOPLE
wo=1.-step(.5,doll);
#endif
if(wo>.5&&abs(upal)<.5)c=milky(c);float d=distance(w,eye);return mix(c,FC,""")
# floor: pale rose stones, quieter joints
r("mix(vec3(1.,.82,.80),vec3(1.,.905,.86),mix(.5,hash(id),det))","mix(vec3(.972,.888,.868),vec3(.996,.926,.905),mix(.5,hash(id),det))",2)
r("vec3(.965,.705,.71)","vec3(.930,.790,.785)",2);r("vec3(.049,.041,.031)*bevel","vec3(.030,.026,.020)*bevel",2)
r("o=vec4(.42,.25,.45,","o=vec4(.60,.34,.33,") # the shadow under feet and trees
WORLD="""uniform mediump sampler3D seams;uniform vec4 seamAt;uniform vec3 seamLo,seamSize;
// joints and folds: how near the next surface is, a little way out from this one. seamSize.x 0: nothing baked for this thing
float seam(vec3 w,vec3 n,vec3 V){if(seamSize.x<.01)return 0.;n=faceforward(n,-V,n);vec2 a=w.xz-seamAt.xy;vec3 q=vec3(a.x*seamAt.z-a.y*seamAt.w,w.y,a.x*seamAt.w+a.y*seamAt.z),m=vec3(n.x*seamAt.z-n.z*seamAt.w,n.y,n.x*seamAt.w+n.z*seamAt.z);
float s=0.;for(int i=0;i<3;i++){float h=i==0?.10:i==1?.20:.38,d=texture(seams,(q+m*h-seamLo)/seamSize).r*.45;s+=(i==0?.40:.45)*smoothstep(.12,.80,1.-d/h);}return min(s,1.);}
vec3 grooves(vec3 k,vec3 n,vec3 V){float s=seam(W,n,V);return mix(k,pow(max(k,vec3(.01)),vec3(1.45))*vec3(.92,.79,.76),s*.88);}
vec3 vinyl(vec3 c,vec3 n,vec3 V,vec3 k){c=min(c,1.);vec3 m=faceforward(n,-V,n);float d=dot(m,normalize(vec3(-.42,.74,.52)))*.5+.5,f=1.-max(dot(m,V),0.),hi=max(c.r,max(c.g,c.b)),sa=(hi-min(c.r,min(c.g,c.b)))/max(hi,.01);
float sh=(1.-smoothstep(.18,.90,d))*.62+f*f*.22;vec3 own=pow(max(c,vec3(.01)),vec3(1.36,1.46,1.50))*vec3(.95,.87,.84),milk=c*vec3(.925,.815,.790);
vec3 v=mix(c*1.045+.012,mix(milk,own,smoothstep(.08,.26,sa)),min(sh,.8));v+=vec3(1.,.92,.85)*.100*pow(max(dot(m,normalize(normalize(vec3(-.42,.74,.52))+V)),0.),9.);return mix(k,v*vec3(1.05,1.02,.995)+.012,.82);}
// everything pink turns to cream with a breath of pink, but for one touch of colour on each thing; where snow lies on it, it is always cream
vec3 palette(vec3 c){if(upal<-.5)return c;float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),ch=hi-lo,l=dot(c,vec3(.35,.5,.15));
c=mix(c,vec3(.950,.912,.920)*clamp(.72+.32*l,0.,1.),smoothstep(.72,.82,l)*step(c.g,c.b+.004)*smoothstep(.24,.15,ch)); // snow: no violet
if(upal<.5||upal>7.5)return c;float q=smoothstep(.05,.16,ch)*smoothstep(.09,.20,(c.b-c.g)/max(ch,.02))*step(c.b,c.r)*(upal>4.5&&upal<5.5?1.:smoothstep(.25,.30,c.g))*(upal>3.5&&upal<4.5?smoothstep(.21,.25,(c.b-c.g)/max(ch,.02)):1.),deep=smoothstep(.76,.68,l),keep=0.;
vec2 a=W.xz-seamAt.xy;vec3 p=vec3(a.x*seamAt.z-a.y*seamAt.w,W.y,a.x*seamAt.w+a.y*seamAt.z),t=vec3(.945,.560,.620);
if(upal<1.5)keep=max(step(abs(p.x),.78)*step(p.y,3.5)*step(1.2,p.z)*(1.-smoothstep(.455,.485,c.g)),step(2.95,p.x)); // boutique: ribbon, door, sign
else if(upal<2.5){keep=1.-deep;t=vec3(.985,.775,.770);} // bench: the seat
else if(upal<3.5)q=max(q,smoothstep(.10,.2,ch)*step(c.g,c.r)*step(c.g-.08,c.b));
else if(upal<4.5){keep=deep;t=vec3(.990,.825,.505);} // greenhouse: door, panels, ring of the sign
else if(upal<5.5){keep=deep;t=vec3(.815,.715,.925);q=max(q,smoothstep(.62,.74,l)*smoothstep(.05,.12,ch)*step(c.b,c.r)*(1.-deep));} // photo booth: curtain
else if(upal<6.5)q=smoothstep(.04,.14,ch)*step(c.g,c.r)*step(c.g-.06,c.b); // fountain
else{keep=step(2.75,p.y)*(1.-step(4.32,p.y)*step(p.y,4.95));} // smoothie shop: awning
return mix(c,mix(vec3(.995,.922,.890),t,keep)*clamp(.74+.38*l,0.,1.04),q);}
"""
r("void main(){vec3 tx=texture(tex,T).rgb;",WORLD+"void main(){vec3 tx=texture(tex,T).rgb;")
r("float d=max(dot(n,S),0.);vec3 a=mix(vec3(1.,.78,.77)","c=palette(c);float d=max(dot(n,S),0.);vec3 a=mix(vec3(1.,.78,.77)")
r("k+=gloss*(sp*.6+","k+=gloss*(upal<-.5?1.:.45)*(sp*.6+")
r("+pow(1.-max(dot(n,V),0.),3.)*.05);o=vec4(haze(k,W),1);}","+pow(1.-max(dot(n,V),0.),3.)*.05);if(doll<.5&&upal>-.5)k=grooves(vinyl(c,n,V,k),n,V);o=vec4(haze(k,W),1);}")
i=s.index("if(mode>=6){float l=dot(n,normalize(V+");j=s.index("o=vec4(haze(k,W),1);return;}",i)
s=s[:i]+"if(mode>=6){c=palette(c);"+s[i+len("if(mode>=6){"):j]+"if(upal>-.5)k=grooves(k,n,V);"+s[j:]
r("c=mix(c,vec3(1.,.82,.45),.4)+vec3(.16,.10,.035)","c=mix(c,vec3(1.,.83,.56),.78)+vec3(.04,.04,.03)") # lit windows: candle cream, not lemon
# who takes which colours
r("gl.useProgram(p.p);if(p.u.flutter)","gl.useProgram(p.p);if(p.u.upal)gl.uniform1f(p.u.upal,0);if(p.u.seamSize)gl.uniform3f(p.u.seamSize,0,0,0);if(p.u.flutter)")
r("const draw=m=>{","""const seams={},dye=(u,k)=>{gl.uniform1f(mesh.u.upal,u);const f=seams[k],o=k==='boutique'?BQ:k==='shop'?shop:k==='booth'?PB:null;gl.uniform4f(mesh.u.seamAt,o?o.x:0,o?o.z:0,o?cos(o.yaw):1,o?sin(o.yaw):0);if(!f){gl.uniform3f(mesh.u.seamSize,0,0,0);return}gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,f.t);gl.activeTexture(gl.TEXTURE0);gl.uniform3fv(mesh.u.seamLo,f.lo);gl.uniform3fv(mesh.u.seamSize,f.size)};
{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,1,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]));gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);gl.useProgram(mesh.p);gl.uniform1i(mesh.u.seams,14);
// each picture holds one box of distances, its layers side by side; without them the map only lacks the soft shade in the joints
if(!studio)setTimeout(()=>fetch('shade/seams-1.json').then(q=>q.json()).then(all=>{for(const[k,f]of Object.entries(all)){const im=new Image;im.onload=()=>{const[x,y,z]=f.n,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const p=g.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(x*y*z);for(let l=0;l<z;l++){const X=l%f.cols*x,Y=(l/f.cols|0)*y;for(let j=0;j<y;j++)for(let i=0;i<x;i++)o[(l*y+j)*x+i]=p[((Y+j)*c.width+X+i)*4]}
const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,x,y,z,0,gl.RED,gl.UNSIGNED_BYTE,o);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_3D,a,b);gl.activeTexture(gl.TEXTURE0);seams[k]={t,lo:f.lo,size:f.size}};im.src='shade/'+k+'-1.png'}}).catch(()=>{}),1200)}
const draw=m=>{""")
r("[['Tier1',0,.05]","[['Tier1',0,.05,0,'fountain']");r("['Tier2',0,.08]","['Tier2',0,.08,0,'fountain']");r(".map(([k,mode,g,y])=>{",".map(([k,mode,g,y,shade])=>{");r("return{m,mode,g,two:k==='Flowers'}});","return{m,mode,g,two:k==='Flowers',shade,dye:shade?6:0,own:/^(Jar|Lid|Cream)/.test(k)}});")
r("upload(m);parts.push({m,mode:9,g:.22,two:true})}","upload(m);parts.push({m,mode:9,g:.22,two:true,shade:'booth',dye:5})}")
r("parts.push({m,mode:9,g:.16,two:true,truck:k==='OyTruck'})","parts.push({m,mode:9,g:.16,two:true,own:true,truck:k==='OyTruck'})")
r("parts.push({m:buns,mode:0,g:.2,two:true})","parts.push({m:buns,mode:0,g:.2,two:true,own:true})")
r("draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}gl.uniform1f(mesh.u.berry,0);","dye(p.own?-1:p.dye||0,p.shade);draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}dye(0);gl.uniform1f(mesh.u.berry,0);")
r("shopParts.push({m,mode,g,","shopParts.push({m,mode,g,dye:/^(Mix|Cup|Big|Bowl)/.test(k)?-1:/^(Gh(Wall|Roof)|Planter)/.test(k)?4:k==='Store'?7:0,")
r("if(p.two)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);draw(p.m)}","dye(p.dye,glass?'':'shop');if(p.two)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);draw(p.m)}dye(0);")
r("draw(BQ.m);","dye(1,'boutique');draw(BQ.m);dye(0);");r("draw(JB.m);","dye(8);draw(JB.m);dye(0);")
r("[bench,lamp].forEach(draw)","dye(2);draw(bench);dye(3);draw(lamp);dye(0)")
r("if(!room)SM.opaque();","dye(-1);if(!room)SM.opaque();dye(0);");r("if(!room)SM.glass();","dye(-1);if(!room)SM.glass();dye(0);")
# the dressing room picture: the same colours, its large pinks towards peach cream
i=s.index("const backdrop=prog(");j=s.index("out vec4 o;",i);s=s[:j]+"out vec4 o;"+MOOD+s[j+11:]
r("o=vec4(texture(pic,u).rgb,1);","vec3 pc=milky(texture(pic,u).rgb);float ph=max(pc.r,max(pc.g,pc.b)),pq=smoothstep(.06,.24,(ph-min(pc.r,min(pc.g,pc.b)))/ph)*smoothstep(-.02,.08,pc.b-pc.g+.05)*smoothstep(.0,.08,pc.r-pc.b),pl=dot(pc,vec3(.35,.5,.15));o=vec4(mix(pc,vec3(.998,.925,.895)*clamp(.74+.30*pl,0.,1.03),pq*.74),1);")
r("daylight-5.js","daylight-6.js")
open(d+'/index.html','w').write(s)
