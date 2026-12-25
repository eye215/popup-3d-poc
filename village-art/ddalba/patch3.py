# the compact "Sweet Snow Village" plaza, on top of patch2's output
import shutil,re
d='w/make';shutil.copy('vil/village.js',d+'/village-4.js');s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="shop.js"></script>','<script src="shop.js"></script><script src="village-4.js"></script>')
# --- layout: one round plaza, a short way in from the south, woods all around
r("const L={plaza:31,ring:57,ringW:3,path:3.5,zone:11,edge:78};","const L={plaza:20.5,path:3.2,edge:33};")
i=s.index("function sdf(x,z){");j=s.index("return s}",i)+9
s=s[:i]+"function sdf(x,z){ // below 0: paved, above 0: snow\n  const s=hypot(x,z)-L.plaza;return z>0?min(s,max(abs(x)-L.path,z-L.edge)):s}"+s[j:]
i=s.index("float sdf(vec2 p){float d=length(p)");j=s.index("return s;}",i)+10
s=s[:i]+"float sdf(vec2 p){float s=length(p)-${L.plaza};if(p.y>0.)s=min(s,max(abs(p.x)-${L.path},p.y-${L.edge}.));return s;}"+s[j:]
r("${L.plaza}.;br=mix","${L.plaza};br=mix") if "${L.plaza}.;br=mix" in s else None
r("mix(vec3(.885,.875,.965),vec3(.97,.96,.995),nn+.15)","mix(vec3(.86,.87,.975),vec3(.975,.97,1.),nn+.15)")
# --- colour: clearer air, a bluer sky, richer pinks
r("exp(-d*d*.000075)","exp(-d*d*.000040)")
r("mix(vec3(.985,.86,.90),vec3(.66,.78,.96),smoothstep(.02,.55,h))","mix(vec3(1.,.86,.90),vec3(.53,.72,.97),smoothstep(.02,.50,h))")
r("vec3 k=c*(a*.86+vec3(.40,.36,.32)*d);","vec3 k=c*(a*.80+vec3(.46,.41,.35)*d);k=clamp(mix(vec3(dot(k,vec3(.3,.55,.15))),k,1.22),0.,1.2);")
# marble for the fountain jar and the cups: the same strawberry, banana and milk ribbons as the drink, fixed in the world
r("if(mode==6){float a=spin;vec3 q=E*8.;","if(mode==6||mode==10||mode==9&&T.y>.5){float a=mode>=9?0.:spin;vec3 q=mode>=9?W*(mode==9?T.y:1.45)*vec3(1.05,.95,1.05)+3.:E*8.;")
r("vec3(1.,.96,.92),mi*.92);c=mix(vec3(1.,.96,.93),mm,smoothstep(.05,.6,mixk));}","vec3(1.,.96,.92),mi*.92);if(mode>=9){mm=mix(vec3(1.,.60,.71),vec3(1.,.86,.50),smoothstep(mode==9?.52:.40,mode==9?.66:.60,noise(p+31.)));mm=mix(mm,vec3(1.,.96,.92),(1.-smoothstep(.02,.22,abs(noise(p*.95+11.)-.5)))*.85);}if(mode==9&&T.y>2.5&&T.y<3.5){float sw=sin(W.y*11.+W.x*2.2-W.z*1.6+noise(W.xz*3.)*1.5);mm=mix(vec3(1.,.60,.73),vec3(1.,.87,.50),smoothstep(.15,.65,sw));mm=mix(mm,vec3(1.,.96,.92),(1.-smoothstep(.0,.30,abs(sw-.4)))*.4);}if(mode==10){c*=1.07;float cr=length(W.xz);if(W.y>7.2&&cr<1.43){float sw=sin(atan(W.x,W.z)*2.+cr*4.2+(W.y-7.2)*3.+noise(W.xz*2.)*1.2);mm=mix(vec3(1.,.56,.70),vec3(1.,.84,.40),smoothstep(-.30,.30,sw));mm=mix(mm,vec3(1.,.95,.90),(1.-smoothstep(.0,.22,abs(sw)))*.45);c*=.93;}}c=mode>=9?mm*c:mix(vec3(1.,.96,.93),mm,smoothstep(.05,.6,mixk));}")
r("c=mix(c,vec3(1.,.93,.96),clamp(l*.55,0.,.85));","{float a=atan(q.x,q.y),k=noise(vec2(cos(a),sin(a))*1.7+r*.55-time*.05+noise(q*.6)*1.6);c=mix(vec3(1.,.62,.74),vec3(1.,.87,.52),smoothstep(.40,.60,k));c=mix(c,vec3(1.,.96,.93),(1.-smoothstep(.02,.16,abs(noise(q*.75+k*2.+time*.04)-.5)))*.85);}c=mix(c,vec3(1.,.98,.97),clamp(l*.45,0.,.8));")
r("c=mix(c,vec3(1.),smoothstep(.45,.9,s)*.8);o=vec4(haze(c,W),1);return;}","c=mix(mix(vec3(1.,.70,.79),vec3(1.,.89,.60),smoothstep(.42,.58,noise(vec2(atan(W.x,W.z)*5.,W.y*.5+time*1.2)))),vec3(1.),smoothstep(.45,.9,s)*.75);o=vec4(haze(c,W),1);return;}")
r("vec3 k=c*mix(vec3(.74,.62,.74),vec3(1.04),smoothstep(.25,.95,l))","vec3 k=c*mix(mode==9?vec3(.95,.90,.94):vec3(.74,.62,.74),vec3(1.04),smoothstep(.25,.95,l))")
# --- models
i=s.index("const parts=[['Tier1',0,.05]");j=s.index("two:k==='Flowers'}});",i)+len("two:k==='Flowers'}});")
NEW='''/* repaint or cut parts of a ready-made model: f(x,y,z,r,g,b) gives a colour, 0 to cut, or nothing to keep */
function rework(k,f){const m=MODELS[k],b=s=>bytes(s),P=new Float32Array(b(m.p)),C=new Uint8Array(b(m.c)),I=new Uint16Array(b(m.i)),cut=new Uint8Array(C.length/4),pack=a=>{const u=new Uint8Array(a.buffer);let t='';for(let i=0;i<u.length;i++)t+=String.fromCharCode(u[i]);return btoa(t)};
  for(let i=0;i<cut.length;i++){const q=f(P[i*3],P[i*3+1],P[i*3+2],C[i*4],C[i*4+1],C[i*4+2]);if(q===0)cut[i]=1;else if(q){const l=max(C[i*4],C[i*4+1],C[i*4+2])/255;for(let j=0;j<3;j++)C[i*4+j]=min(255,q[j]*l)}}
  const J=[];for(let i=0;i<I.length;i+=3)if(!(cut[I[i]]&&cut[I[i+1]]&&cut[I[i+2]]))J.push(I[i],I[i+1],I[i+2]);m.c=pack(C);m.i=pack(new Uint16Array(J))}
const BUN=[0,1,2,3,4,5,6,7].map(k=>(22.5+45*k+15)*PI/180),BUTTER=[255,241,204],redd=(r,g,b)=>r>130&&r-g>70;
for(const k of['Jar','Cream'])rework(k,(x,y,z,r,g,b)=>{const l=max(r,g,b)/255,q=255*(.72+.28*l)/l;return[q,q,q]});
const parts=[['Tier1',0,.05],['Tier2',0,.08],['Jar',10,.3],['Lid',0,.3],['Cream',10,.5],['Flowers',0,0],['Lights',3,0],['Water_Pool',1,0],['Water_Bowl',1,0],['Water_Streams',2,0]].map(([k,mode,g,y])=>{const m=load(k,1);put(m,0,y||0,0,0,1);upload(m);return{m,mode,g,two:k==='Flowers'}});
{const buns=load('JellyBanana',8);for(let k=0;k<BUN.length;k++)put(buns,sin(BUN[k])*6.25,1.12,cos(BUN[k])*6.25,BUN[k]+.3,.62);upload(buns);parts.push({m:buns,mode:0,g:.2,two:true})} // bananas beside the strawberries
rework('GhRoof',(x,y,z,r,g,b)=>hypot(x,z)<.95&&y>5.75&&(r-g>35||y>6.15)?0:null);
rework('Planter',(x,y,z,r,g,b)=>y<.62&&r>200&&r-g<75&&b>150&&(y>.44||y<.12)?BUTTER:null);
rework('Lamp',(x,y,z,r,g,b)=>b>150&&r-g>40&&r>220||y>3.6&&redd(r,g,b)?BUTTER:null);
rework('Mixer',(x,y,z,r,g,b)=>hypot(x,z)<.2&&y>.42&&y<.85&&!redd(r,g,b)?0:null);'''
s=s[:i]+NEW+s[j:]
r("shopSet('CupIn',0,.1,PL.cup,{two:true})","shopSet('CupIn2',9,.1,PL.cup);shopSet('MixIn',9,.1,mixers);shopSet('RoofCup',9,.14,[[0,5.72,0,.3,1]],{roof:true})")
r("sin(PI*.75)*59.9,z:cos(PI*.75)*59.9","sin(PI*.78)*28.4,z:cos(PI*.78)*28.4")
i=s.index("for(let k=0;k<8;k++){const a=(k+.5)*PI/4;benches.push");j=s.index("const posts=[",i)
s=s[:i]+"""for(let k=0;k<8;k++){const a=(k+.5)*PI/4,x=sin(a)*13.3,z=cos(a)*13.3;if(!inShop(x,z,1.6)&&k!==3)benches.push({x,z,yaw:a+PI})}
for(let k=0;k<12;k++){const q=(k+.5)*PI/6,x=sin(q)*18.4,z=cos(q)*18.4;if(!inShop(x,z,1.3))lamps.push({x,z,yaw:q+PI})}for(const z of[24.5,30.5])for(const m of[-1,1])lamps.push({x:m*4.1,z,yaw:-m*PI/2});
"""+s[j:]
i=s.index("for(let i=0;i<9000&&trees.length<150;i++)");j=s.index("upload(mound);",i)
s=s[:i]+"""for(let i=0;i<30000&&trees.length<74;i++){const a=rnd()*TAU,q=L.plaza+2.3+30*Math.pow(rnd(),1.5),x=sin(a)*q,z=cos(a)*q,s=sdf(x,z);if(s<2.2||inShop(x,z,2.3)||z>0&&abs(x)<6&&z<L.edge+6||trees.some(t=>hypot(t.x-x,t.z-z)<3.9+q*.03))continue;trees.push({x,z,s:.7+rnd()*.55+min(.45,(q-L.plaza)*.02),y:rnd()*TAU,r:.7})}
for(let i=0;i<4;i++)trees.push({x:-7.5+i*5,z:L.edge+4.4+(i%2)*1.6,s:1.05+rnd()*.3,y:rnd()*TAU,r:.9}); // the way in ends at the woods
for(let k=0;k<74;k++){const a=(k+rnd()*.5)/74*TAU,q=L.plaza+.55+rnd()*.7,x=sin(a)*q,z=cos(a)*q;if(inShop(x,z,.7)||z>0&&abs(x)<L.path+1.5)continue;const r=.95+rnd()*.75;put(mound,x,-.06,z,a+(rnd()-.5)*.7,r,0,[1,1,1],r*(.85+rnd()*.7))}
for(let z=22;z<L.edge;z+=2.1)for(const m of[-1,1])put(mound,m*(L.path+.75),-.06,z,PI/2,1+rnd()*.3);
for(let k=0;k<60;k++){const a=rnd()*TAU,q=L.plaza+3+rnd()*16,x=sin(a)*q,z=cos(a)*q;if(inShop(x,z,2)||z>0&&abs(x)<5.5)continue;const r=1.2+rnd()*1.3;put(mound,x,-.1,z,rnd()*TAU,r,0,[1,1,1],r*(.8+rnd()*.8))}
"""+s[j:]
i=s.index("const mound=model(");j=s.index("\n",i);s=s[:i]+"const mound=load('Bank',170);"+s[j:]
# warm halo around every lamp
r("const flake=prog(","""const halo=prog(`uniform mat4 vp;uniform vec3 eye,R,U;layout(location=0)in vec4 s;out vec2 q;out float f;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;f=1.-smoothstep(30.,70.,distance(eye,s.xyz));gl_Position=vp*vec4(s.xyz+(R*q.x+U*q.y)*s.w,1);}`,`in vec2 q;in float f;out vec4 o;void main(){float d=length(q);o=vec4(1.,.80,.50,pow(max(0.,1.-d),2.2)*.62*f);}`);
const flake=prog(""")
r("const none=gl.createVertexArray();","const none=gl.createVertexArray(),hv=gl.createVertexArray();gl.bindVertexArray(hv);buf(new Float32Array(lamps.flatMap(l=>[l.x,3.36,l.z,1.35])));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(0,1);")
r("  if(!top&&!still){gl.bindVertexArray(none);use(flake","  if(!top){gl.bindVertexArray(hv);use(halo,vp,e,0);const R_=nrm(crs(F,up));gl.uniform3fv(halo.u.R,R_);gl.uniform3fv(halo.u.U,crs(R_,F));gl.blendFunc(gl.SRC_ALPHA,gl.ONE);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lamps.length);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}\n  if(!top&&!still){gl.bindVertexArray(none);use(flake")
r("hypot(q.x-e[0],q.z-e[2])<34?tree:far","hypot(q.x-e[0],q.z-e[2])<19?tree:far")
# --- people, cameras and the map follow the new size
r("const at0=toWorld(0,12.8);","const at0=toWorld(0,12.8);")
r("gx:0,gz:26}","gx:0,gz:13.5}")
r("const x=(rnd()-.5)*130,z=(rnd()-.5)*130;","const x=(rnd()-.5)*2*L.plaza,z=(rnd()-.5)*2*L.plaza;")
r("{x:0,z:31,face:PI","{x:0,z:17.5,face:PI")
r("const r=84;P=ortho","const r=36;P=ortho")
r("n=160,im=g.createImageData(640,640),X=v=>(v+80)*4;","im=g.createImageData(640,640),X=v=>(v+38)*640/76;")
r("sdf(i/4-80,j/4-80)","sdf(i/8.42-38,j/8.42-38)")
r("dotAt(t.x,t.z,8,'#6f9a72')","dotAt(t.x,t.z,12,'#6f9a72')")
r("g.fillRect(-18,-14,36,26)","g.fillRect(-60,-40,120,76)")
r("dotAt(0,0,28,'#fff');dotAt(0,0,22,'#ee9abb');dotAt(0,0,9,'#cf4f73');","dotAt(0,0,60,'#fff');dotAt(0,0,48,'#ffe0a0');dotAt(0,0,24,'#f58fae');")
i=s.index("g.fillText('중앙 광장',");j=s.index("\n",i)
s=s[:i]+"g.fillText('크림 분수',X(0),X(9.6));g.fillStyle='#fff';g.fillText('스무디샵',X(shop.x),X(shop.z)+8);g.fillStyle='#5b2b45';g.fillText('입구',X(0),X(31));"+s[j:]
r("hypot(o.x-e[0],o.z-e[2])<nearD&&shown","S.view!=='top'&&hypot(o.x-e[0],o.z-e[2])<nearD&&shown")
r("hypot(q.x-e[0],q.z-e[2])<19?tree:far","!top&&hypot(q.x-e[0],q.z-e[2])<19?tree:far")
r("window.village={SM,","window.village={bots,sdf,SM,")
open(d+'/index.html','w').write(s)
f=d+'/dress-4.js';t=open(f).read();a="Object.assign(S,{x:0,z:45,face:0";assert t.count(a)==1;open(d+'/dress-5.js','w').write(t.replace(a,"Object.assign(S,{x:0,z:14.5,face:0"));__import__('os').remove(f)
r("  for(const q of trees)if(seen(q.x,q.z,4)){","  const blocks=(q,r)=>{if(S.view!=='walk'||top)return false;const dx=t[0]-e[0],dz=t[2]-e[2],l=dx*dx+dz*dz||1,k=clamp(((q.x-e[0])*dx+(q.z-e[2])*dz)/l,0,1);return hypot(q.x-e[0]-dx*k,q.z-e[2]-dz*k)<r}; // nothing big may stand between the camera and the player\n  for(const q of trees)if(seen(q.x,q.z,4)&&!blocks(q,2.3*q.s)){")
r("for(const l of lamps)if(seen(l.x,l.z,3)){","for(const l of lamps)if(seen(l.x,l.z,3)&&!blocks(l,.75)){")
s=s.replace('src="dress-4.js"','src="dress-5.js"');open(d+'/index.html','w').write(s)
