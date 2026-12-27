# the world in the colours of the figures: cream with a breath of pink nearly everywhere, and one touch of colour on each thing. Matte vinyl with wide soft light,
# shade that turns to peach rose and never to violet, light that is cream, a soft shade baked into joints and folds (shade/bake.py).
# The four corners of the village have a colour each (zone), on a few stones, bench seats and the foot and collar of the lamps. People, clothes, fruit, drinks, the product and the Olive Young truck keep their own colours. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# upal says whose colours a thing takes: -2 its own, but the strawberry planters cream, -1 its own, 0 the calmer world, 1 boutique, 2 bench, 3 street lamp, 4 greenhouse, 5 photo booth, 6 fountain, 7 smoothie shop, 8 the cosmetics booth: its own, only the snow on it less violet, 9 planters: all cream
MOOD="""// the four corners of the village, each with its colour: banana at the greenhouse, strawberry at the boutique, lavender at the photo booth, mint at the sled run
vec3 zone(vec2 p){vec4 d=vec4(distance(p,vec2(20.,-20.)),distance(p,vec2(10.6,21.)),distance(p,vec2(-8.9,13.2)),distance(p,vec2(-20.6,-12.5)));float m=min(min(d.x,d.y),min(d.z,d.w));return m==d.x?vec3(.995,.835,.520):m==d.y?vec3(.965,.600,.640):m==d.z?vec3(.800,.720,.930):vec3(.640,.845,.765);}
vec3 milky(vec3 c){c=max(c,0.);float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),ch=hi-lo,sa=ch/max(hi,.01),l=dot(c,vec3(.35,.50,.15)),e=max(ch,.02);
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
# floor: rose stones, each a soft cushion: cream light on the sides towards the sun, peach shade on the others, no hard line between them. Far away only the mean colour is left
r("mix(vec3(1.,.82,.80),vec3(1.,.905,.86),mix(.5,hash(id),det))","mix(vec3(.955,.845,.822),vec3(.992,.905,.878),mix(.5,hash(id),det));br=mix(br,mix(vec3(1.),zone(W.xz),zone(W.xz).b<.6?.36:.55)*vec3(.985,.96,.95),step(.86,hash(id+7.3))*(1.-smoothstep(.2,.9,w)))",2)
r("br=mix(br,mix(vec3(.965,.705,.71),br,j)+vec3(.049,.041,.031)*bevel,det);","""det=1.-smoothstep(.05,.42,w);{vec4 q=vec4(f.x*.62,(1.-f.x)*.62,(1.-f.y)*.31,f.y*.31),up=smoothstep(.075,.022,q);br*=1.+.045*((1.-f.x)+f.y-1.)*det;
br=mix(br,mix(br*vec3(.965,.835,.815),br*vec3(1.012,1.028,1.024)+.022,clamp(.5+.5*max(up.x,up.z)-.5*max(up.y,up.w),0.,1.)),max(max(up.x,up.y),max(up.z,up.w))*.85*det);br=mix(br,mix(vec3(.900,.735,.712),br,j),det*.8);}""",2)
r("mix(vec3(.975,.885,.90),vec3(1.,.965,.955),nn+.15)","mix(vec3(.955,.888,.875),vec3(1.,.980,.968),nn+.15)");r("mix(sn*vec3(.98,.91,.92),sn,smoothstep(0.,1.1,s))","mix(sn*vec3(.955,.865,.845),sn,smoothstep(0.,.9,s))") # snow: whiter, and shade where it meets the stones
r("o=vec4(.42,.25,.45,","o=vec4(.60,.34,.33,") # the shadow under feet and trees
WORLD="""centroid in vec3 Q;uniform mediump sampler3D seams;uniform vec4 seamAt;uniform vec3 seamLo,seamSize;
float wall(){return upal>.5&&upal<1.5||upal>4.5&&upal<5.5||upal>7.5&&upal<8.5?1.:0.;}
// joints and folds, wide and soft on buildings, narrow on benches and tables: how near the next surface is, a little way out from this one. seamSize.x 0: nothing baked for this thing
float seam(vec3 w,vec3 n,vec3 V){if(seamSize.x<.01)return 0.;n=faceforward(n,-V,n);vec2 a=w.xz-seamAt.xy;vec3 q=vec3(a.x*seamAt.z-a.y*seamAt.w,w.y,a.x*seamAt.w+a.y*seamAt.z),m=vec3(n.x*seamAt.z-n.z*seamAt.w,n.y,n.x*seamAt.w+n.z*seamAt.z);if(seamAt.w>9.){q=B.xyz*seamAt.z;m=normalize(Q)*(dot(n,N)<0.?-1.:1.);} // things that stand in many places: their own box, around their own middle
float s=0.,big=seamAt.w>9.&&seamSize.x<4.8?.6:1.15;for(int i=0;i<4;i++){float h=big*(i==0?.09:i==1?.19:i==2?.38:.76),d=texture(seams,(q+m*h-seamLo)/seamSize).r*.9;s+=(i==0?.40:i==3?.34:.42)*smoothstep(.10,.82,1.-d/h);}return min(s,1.);}
vec3 grooves(vec3 k,vec3 n,vec3 V){float s=seam(W,n,V);return mix(k,pow(max(k,vec3(.01)),vec3(1.45))*vec3(.92,.79,.76),s*.88);}
// as much form as a figure's face has: its side keeps .98 of the red and .79 of the green and blue (it warms, it does not darken), under the hair .80 and .60
vec3 vinyl(vec3 c,vec3 n,vec3 V,vec3 k){c=min(c,1.);vec3 m=faceforward(n,-V,n);float d=dot(m,normalize(vec3(-.42,.74,.52)))*.5+.5,f=1.-max(dot(m,V),0.),hi=max(c.r,max(c.g,c.b)),sa=(hi-min(c.r,min(c.g,c.b)))/max(hi,.01);
float sh=(1.-smoothstep(.16,.88,d))*.78+f*f*.20+max(-m.y,0.)*.18;if(wall()>.5)sh=(1.-smoothstep(.02,.62,d))*.8+max(-m.y,0.)*.3; // a large wall stays cream, its shade lies under the eaves and in the corners
vec3 own=pow(max(c,vec3(.01)),vec3(1.36,1.46,1.50))*vec3(.95,.87,.865),milk=c*mix(vec3(.955,.880,.872),vec3(.970,.790,.785),step(.5,upal));
vec3 v=mix(c,mix(milk,own,smoothstep(.08,.26,sa)),min(sh,.92));
// the light on it: a wide cream glow, a small clear window as on a vinyl figure, and a thin edge on the side of the sun. The colour under it stays below white, or none of this would show
vec3 L=normalize(vec3(-.42,.74,.52)),R=reflect(-V,m);float hl=max(dot(m,normalize(L+V)),0.),snow=upal<.5&&sa<.12?.35:1.,win=smoothstep(.93,.985,dot(R,L)),rim=pow(f,3.)*smoothstep(.45,.95,d);
v+=(1.-v*.55)*vec3(1.,.95,.90)*(.30*pow(hl,10.)+.34*win+.30*rim)*snow;return mix(k,v*vec3(1.035,1.012,.995)+.006,.88);}
// where a thing stands on the ground
vec3 foot(vec3 k,vec3 n){return k*mix(vec3(1),mix(vec3(.94,.86,.835),vec3(.91,.80,.77),step(.5,upal)),max(smoothstep(.42,-.02,W.y),wall()*.55*smoothstep(2.1,.0,W.y))*smoothstep(.98,.55,n.y));} // on the large walls it climbs higher and softer
// everything pink turns to cream with a breath of pink, but for one touch of colour on each thing; where snow lies on it, it is always cream
vec3 palette(vec3 c){float hi=max(c.r,max(c.g,c.b)),lo=min(c.r,min(c.g,c.b)),ch=hi-lo,l=dot(c,vec3(.35,.5,.15));if(upal<-.5)return upal<-1.5&&W.y<.95?mix(c,vec3(.985,.900,.880)*clamp(.78+.38*l,0.,1.),smoothstep(.12,.2,ch)*smoothstep(.24,.32,(c.b-c.g)/max(ch,.02))*step(c.b,c.r)):c;
c=mix(c,vec3(.945,.920,.918)*clamp(.72+.32*l,0.,1.),smoothstep(.72,.82,l)*step(c.g,c.b+.004)*smoothstep(.24,.15,ch)); // snow: no violet
if(upal<.5||upal>7.5&&upal<8.5)return c;float q=smoothstep(.05,.16,ch)*smoothstep(.09,.20,(c.b-c.g)/max(ch,.02))*step(c.b,c.r)*(upal>4.5&&upal<5.5||upal>8.5?1.:smoothstep(.25,.30,c.g))*(upal>3.5&&upal<4.5?smoothstep(.21,.25,(c.b-c.g)/max(ch,.02)):1.),deep=smoothstep(.76,.68,l),keep=0.;
vec2 a=W.xz-seamAt.xy;vec3 p=vec3(a.x*seamAt.z-a.y*seamAt.w,W.y,a.x*seamAt.w+a.y*seamAt.z),t=vec3(.945,.560,.620);
if(upal<1.5)keep=max(step(abs(p.x),.78)*step(p.y,3.5)*step(1.2,p.z)*(1.-smoothstep(.455,.485,c.g)),step(2.95,p.x)); // boutique: ribbon, door, sign
else if(upal<2.5){keep=1.-deep;t=zone(W.xz);} // bench: the seat
else if(upal<3.5)q=max(q,smoothstep(.10,.2,ch)*step(c.g,c.r)*step(c.g-.08,c.b)),keep=max(step(B.y,.50),step(2.25,B.y)*step(B.y,2.62)),t=zone(W.xz); // street lamp: foot and collar
else if(upal<4.5){keep=deep;t=vec3(.990,.825,.505);} // greenhouse: door, panels, ring of the sign
else if(upal<5.5){keep=deep;t=vec3(.815,.715,.925);q=max(q,smoothstep(.62,.74,l)*smoothstep(.05,.12,ch)*step(c.b,c.r)*(1.-deep));} // photo booth: curtain
else if(upal<6.5)q=smoothstep(.04,.14,ch)*step(c.g,c.r)*step(c.g-.06,c.b); // fountain
else if(upal<7.5){keep=step(2.75,p.y)*(1.-step(4.32,p.y)*step(p.y,4.95));q=max(q,step(p.y,.95)*step(.45,ch)*step(.3*ch,c.b-c.g));} // smoothie shop: awning
return mix(c,mix(vec3(.985,.900,.880),t,keep)*clamp(.74+.38*l,0.,1.04),q);}
"""
r("void main(){vec3 tx=texture(tex,T).rgb;",WORLD+"void main(){vec3 tx=texture(tex,T).rgb;")
r("float d=max(dot(n,S),0.);vec3 a=mix(vec3(1.,.78,.77)","c=palette(c);float d=max(dot(n,S),0.);vec3 a=mix(vec3(1.,.78,.77)")
r("k+=gloss*(sp*.6+","k+=gloss*(upal<-.5?1.:.45)*(sp*.6+")
r("+pow(1.-max(dot(n,V),0.),3.)*.05);o=vec4(haze(k,W),1);}","+pow(1.-max(dot(n,V),0.),3.)*.05);if(doll<.5&&upal>-.5)k=foot(grooves(vinyl(c,n,V,k),n,V),n);o=vec4(haze(k,W),1);}")
i=s.index("if(mode>=6){float l=dot(n,normalize(V+");j=s.index("o=vec4(haze(k,W),1);return;}",i)
s=s[:i]+"if(mode>=6){c=palette(c);"+s[i+len("if(mode>=6){"):j]+"if(upal>4.5&&upal<6.5)k=mix(k,vinyl(c,n,V,k),.8);if(upal>-.5)k=foot(grooves(k,n,V),n);"+s[j:]
r("c=mix(c,vec3(1.,.82,.45),.4)+vec3(.16,.10,.035)","c=mix(c,vec3(1.,.83,.56),.78)+vec3(.04,.04,.03)") # lit windows: candle cream, not lemon
# who takes which colours
r("gl.useProgram(p.p);if(p.u.flutter)","gl.useProgram(p.p);if(p.u.upal)gl.uniform1f(p.u.upal,0);if(p.u.seamSize)gl.uniform3f(p.u.seamSize,0,0,0);if(p.u.flutter)")
r("const draw=m=>{","""const seams={},dye=(u,k)=>{gl.uniform1f(mesh.u.upal,u);const f=seams[k],o=k==='boutique'?BQ:k==='shop'?shop:k==='booth'?PB:null;gl.uniform4f(mesh.u.seamAt,o?o.x:0,o?o.z:0,o?cos(o.yaw):1,o?sin(o.yaw):0);if(!f){gl.uniform3f(mesh.u.seamSize,0,0,0);return}gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,f.t);gl.activeTexture(gl.TEXTURE0);gl.uniform3fv(mesh.u.seamLo,f.lo);gl.uniform3fv(mesh.u.seamSize,f.size)};
{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,t);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,1,1,1,0,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array([255]));gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);gl.useProgram(mesh.p);gl.uniform1i(mesh.u.seams,14);
// each picture holds one box of distances, its layers side by side; without them the map only lacks the soft shade in the joints
if(!studio)setTimeout(()=>fetch('shade/seams-1.json').then(q=>q.json()).then(all=>{for(const[k,f]of Object.entries(all)){const im=new Image;im.onload=()=>{const[x,y,z]=f.n,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const p=g.getImageData(0,0,c.width,c.height).data,o=new Uint8Array(x*y*z);for(let l=0;l<z;l++){const X=l%f.cols*x,Y=(l/f.cols|0)*y;for(let j=0;j<y;j++)for(let i=0;i<x;i++)o[(l*y+j)*x+i]=p[((Y+j)*c.width+X+i)*4]}
const t=gl.createTexture();gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,x,y,z,0,gl.RED,gl.UNSIGNED_BYTE,o);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_3D,a,b);gl.activeTexture(gl.TEXTURE0);seams[k]={t,lo:f.lo,size:f.size,scale:f.scale}};im.src='shade/'+k+'-1.png'}}).catch(()=>{}),1200)}
const box=f=>{gl.activeTexture(gl.TEXTURE14);gl.bindTexture(gl.TEXTURE_3D,f.t);gl.activeTexture(gl.TEXTURE0);gl.uniform4f(mesh.u.seamAt,0,0,f.scale,99);gl.uniform3fv(mesh.u.seamLo,f.lo);gl.uniform3fv(mesh.u.seamSize,f.size)},draw=m=>{const own=m.key&&seams[m.key];if(own?.scale){box(own);draw0(m);gl.uniform3f(mesh.u.seamSize,0,0,0)}else draw0(m)},draw0=m=>{""")
r("m.u?bytes(m.u):null);const b=","m.u?bytes(m.u):null);o.key=k;const b=")
r("out vec3 hU,hT;","out vec3 hU,hT;centroid out vec3 Q;");r("N=mat3(m)*nn;vec3 hc=","N=mat3(m)*nn;Q=nn;vec3 hc=")
r("[['Tier1',0,.05]","[['Tier1',0,.05,0,'fountain']");r("['Tier2',0,.08]","['Tier2',0,.08,0,'fountain']");r(".map(([k,mode,g,y])=>{",".map(([k,mode,g,y,shade])=>{");r("return{m,mode,g,two:k==='Flowers'}});","return{m,mode,g,two:k==='Flowers',shade,dye:shade?6:0,own:/^(Jar|Lid|Cream)/.test(k)}});")
r("upload(m);parts.push({m,mode:9,g:.22,two:true})}","upload(m);parts.push({m,mode:9,g:.22,two:true,shade:'booth',dye:5})}")
r("parts.push({m,mode:9,g:.16,two:true,truck:k==='OyTruck'})","parts.push({m,mode:9,g:.16,two:true,own:true,truck:k==='OyTruck'})")
r("parts.push({m:buns,mode:0,g:.2,two:true})","parts.push({m:buns,mode:0,g:.2,two:true,own:true})")
r("draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}gl.uniform1f(mesh.u.berry,0);","dye(p.own?-1:p.dye||0,p.shade);draw(p.m);if(p.two)gl.enable(gl.CULL_FACE)}dye(0);gl.uniform1f(mesh.u.berry,0);")
r("shopParts.push({m,mode,g,","shopParts.push({m,mode,g,dye:/^(Mix|Cup|Big|Bowl)/.test(k)?-1:/^Gh(Wall|Roof)/.test(k)?4:/^Planter/.test(k)?9:k==='Store'?7:0,")
r("if(p.two)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);draw(p.m)}","dye(p.dye,glass?'':'shop');if(p.two)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);draw(p.m)}dye(0);")
r("draw(BQ.m);","dye(1,'boutique');draw(BQ.m);dye(0);");r("draw(JB.m);","dye(8);draw(JB.m);dye(0);")
r("[bench,lamp].forEach(draw)","dye(2);draw(bench);dye(3);draw(lamp);dye(0)")
r("if(!room)SM.opaque();","dye(-2);if(!room)SM.opaque();dye(0);");r("if(!room)SM.glass();","dye(-1);if(!room)SM.glass();dye(0);")
# the dressing room picture: the same colours, its large pinks towards peach cream
i=s.index("const backdrop=prog(");j=s.index("out vec4 o;",i);s=s[:j]+"out vec4 o;"+MOOD+s[j+11:]
r("o=vec4(texture(pic,u).rgb,1);","vec3 pc=milky(texture(pic,u).rgb);float ph=max(pc.r,max(pc.g,pc.b)),pq=smoothstep(.06,.24,(ph-min(pc.r,min(pc.g,pc.b)))/ph)*smoothstep(-.02,.08,pc.b-pc.g+.05)*smoothstep(.0,.08,pc.r-pc.b),pl=dot(pc,vec3(.35,.5,.15));o=vec4(mix(pc,vec3(.998,.925,.895)*clamp(.74+.30*pl,0.,1.03),pq*.74),1);")
# Carry the daytime sky colour into distant hills and cloud shadows only.
r("vec3 c=mix(hor,zen,smoothstep(.02,.50,h));","float clearDay=smoothstep(.045,.11,hor.b-hor.r)*(1.-smoothstep(.02,.30,dark));vec3 c=mix(hor,zen,smoothstep(.02,.50,h));")
r("mix(hor,vec3(.93,.83,.97),.55)","mix(mix(hor,vec3(.93,.83,.97),.55),hor,clearDay)")
r("mix(vec3(.97,.80,.80),vec3(.80,.76,.92),min(dark*2.,1.))","mix(mix(vec3(.97,.80,.80),vec3(.80,.76,.92),min(dark*2.,1.)),mix(zen,hor,.65),clearDay)")
r("daylight-5.js","daylight-7.js")
# The long course starts from the existing sled gate and uses its own camera and height.
r("function step(dt){S.time+=dt;", """function step(dt){S.time+=dt;
if(SM.winter.mode){
  SM.winter.tick(dt,Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')));
  return;
}""")
r("SKY.begin(DR.on||S.view==='top',cosy);", """const worldHour=SKY.at;
if(SM.winter.ride())SKY.at=22;
SKY.begin(DR.on||S.view==='top',cosy);SKY.at=worldHour;""")
r("gl.uniform1f(sky.u.aur,PG.aur||0);", "gl.uniform1f(sky.u.aur,SM.winter.ride()?1:PG.aur||0);")
r("const V=look(e,t,up),vp=mul(P,V),F=", """const raceCam=SM.winter.camera(as);
if(raceCam){[e,t]=raceCam;P[9]=0}
const V=look(e,t,up),vp=mul(P,V),F=""")
r("if(seen(q.x,q.z,4)&&!blocks", "if(!SM.winter.clearsTree(q.x,q.z)&&seen(q.x,q.z,4)&&!blocks")
r("if(ARR.on&&x===S.x&&z===S.z)return ARR.y;", "if(x===S.x&&z===S.z){if(SM.winter.ride())return SM.winter.height;if(ARR.on)return ARR.y;}")
r("if(g===3){lean(head,O,", """if(o===S&&SM.winter.ride())lean(legs,O,-1.28,.58,.12,0);
if(g===3){lean(head,O,""")
# Replay is composited as transparent geometry with the rest of the glass.
r("if(mode>=6){c=palette(c);", """if(mode==11){
  float rim=pow(1.-max(0.,dot(n,V)),2.);
  vec3 ice=mix(vec3(.69,.84,1.),vec3(.99,.95,1.),.37+.45*rim);
  o=vec4(haze(ice,W),.45+.24*rim);return;
}
if(mode>=6){c=palette(c);""")
# Nearby characters keep their material contrast in the outdoor map.
r("uniform float doll,me,kit,fab;", "uniform float doll,me,kit,fab,mapAvatar;")
r("return mix(c,FC,fog*(1.-exp(-d*d*.000040)));", """float mist=min(.91,1.-exp(-d*d*.00012)+.10*smoothstep(3.2,9.5,d));
#ifdef PEOPLE
if(mapAvatar>.5&&doll>.5)mist*=mix(.18,1.,smoothstep(10.,20.,d));
#endif
return mix(c,vec3(.846,.794,.927),fog*mist);""")
r("void main(){vec3 tx=texture(tex,T).rgb;", """vec3 mapCharacterShade(vec3 c,vec3 n,vec3 V){
  if(mapAvatar<.5||doll<.5)return c;
  bool skin=T.x>=0.&&T.x<.5;
  if(skin&&abs(B.w)<.5&&B.y>1.0)return c; // preserve the authored face shading
  float d=distance(W,eye);
  float detail=smoothstep(4.8,8.3,d)*(1.-smoothstep(14.,21.,d));
  vec3 m=faceforward(n,-V,n);
  float side=1.-smoothstep(-.25,.67,dot(m,normalize(vec3(-.42,.74,.52))));
  float edge=1.-smoothstep(.12,.60,max(dot(m,V),0.));
  float amount=skin?.11:abs(fab-1.02)<.005?.30:fab>.5?.17:.23;
  if(!skin&&hU.z>.5&&fab<.5)amount+=.065*side;
  vec3 shade=skin?vec3(.96,.79,.77):vec3(.94,.82,.83);
  return mix(c,c*shade,detail*min(1.,(side*.72+edge*.28)*amount*3.));
}
void main(){vec3 tx=texture(tex,T).rgb;""")
r("c=min(c,1.);c=form(c,V);o=vec4(haze(c,W),1);return;}",
  "c=min(c,1.);c=form(c,V);o=vec4(haze(mapCharacterShade(c,n,V),W),1);return;}")
r("gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)",
  "gl.uniform1f(mesh.u.mapAvatar,room||top?0:1);gl.uniform1f(mesh.u.gloss,.03);gl.uniform1f(mesh.u.doll,1);gl.uniform1f(mesh.u.me,0);for(const m of folk)")
r("drawPals();drawArms();gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);",
  "drawPals();drawArms();gl.uniform1f(mesh.u.mapAvatar,0);gl.uniform1f(mesh.u.me,0);gl.uniform1f(mesh.u.doll,0);")
r("float a=noise(p*.9+31.),b=noise(p*.8+5.);", "float a=noise(p*.9+31.),b=noise(p*.8+5.);if(mode==6){vec3 berries=mix(vec3(1.,.43,.56),vec3(1.,.65,.71),smoothstep(.12,.84,b));vec3 fruit=mix(berries,vec3(1.,.846,.44),smoothstep(.40,.80,a));float d=(a-.48)/.14;return mix(fruit,vec3(1.,.964,.88),exp(-d*d)*(.32+.27*b));}")
for asset in ("mission-24.js","playing-1.js","shop-2.js","dress-32.js"):
    r(f'src="{asset}"',f'src="{asset}?v=sled-race-1"')
open(d+'/index.html','w').write(s)
