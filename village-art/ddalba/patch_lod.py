# lighter versions of the models, made by lod/bake.mjs (lod/lods-N.json: only other triangles over the same points). Each frame every thing takes the lightest one
# that is less than a pixel off from where the eye stands. The models themselves stay as they are; one that has changed since the bake is drawn in full. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("function model(p,n,c,i,cap=1,uv=null){","""/* lodE: where the eye is and how many pixels a metre has at a distance of one metre; null: everything in full */
const LOD={on:true,px:.9,by:4,ease:1,near:1,most:6e5,last:0,slow:20,t:0,hid:new Map,all:[],at:null};let lodE=null;
const lodMark=(m,p,i)=>{if(i.length<300)return;let h=2166136261;for(let k=0;k<i.length;k++)h=Math.imul(h^i[k],16777619);m.id=[p.length/3,i.length,h>>>0].join('.');let R=0;for(let k=0;k<p.length;k+=3)R=max(R,p[k]*p[k]+p[k+1]*p[k+1]+p[k+2]*p[k+2]);m.r=Math.sqrt(R);const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let k=0;k<p.length;k++){const a=k%3;if(p[k]<lo[a])lo[a]=p[k];if(p[k]>hi[a])hi[a]=p[k]}m.wide=hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);m.box=[lo,hi];m.mid=lo.map((v,k)=>(v+hi[k])/2);let q=0;for(let k=0;k<p.length;k+=3)q=max(q,hypot(p[k]-m.mid[0],p[k+1]-m.mid[1],p[k+2]-m.mid[2]));m.rad=q;/* a long thing like the plane: some of its own points say better than its box whether it is in the picture and how near it is */if(q>4){const V=p.length/3,o=[],st=max(1,V/160|0);for(let k=0;k<V;k+=st)o.push([p[k*3],p[k*3+1],p[k*3+2]]);let g=0;for(let k=0;k<V;k+=3){let n=9e9;for(const a of o)n=min(n,(a[0]-p[k*3])**2+(a[1]-p[k*3+1])**2+(a[2]-p[k*3+2])**2);g=max(g,n)}m.pts=o;m.gap=Math.sqrt(g)+.3}if(LOD.at)lodPut(m);else LOD.all.push(m)};
/* the middle of thing k of m in the village, and its size there */
const midOf=(m,k)=>{const d=m.d,o=k*20,[a,b,c]=m.mid,f=i=>d[o+i]*a+d[o+4+i]*b+d[o+8+i]*c+d[o+12+i];return[f(0),f(1),f(2),m.rad*max(hypot(d[o],d[o+1],d[o+2]),hypot(d[o+4],d[o+5],d[o+6]),hypot(d[o+8],d[o+9],d[o+10]))]};
/* true when thing k of m cannot be in this picture: all corners of its box, a little grown, lie beyond the same edge. The very picture's own camera decides, so nothing comes late when one turns quickly */
const farOff=(m,k)=>{const d=m.d,o=k*20,[x,y,z]=lodE[0];let q=9e9;for(const a of m.pts)q=min(q,hypot(d[o]*a[0]+d[o+4]*a[1]+d[o+8]*a[2]+d[o+12]-x,d[o+1]*a[0]+d[o+5]*a[1]+d[o+9]*a[2]+d[o+13]-y,d[o+2]*a[0]+d[o+6]*a[1]+d[o+10]*a[2]+d[o+14]-z));const s=hypot(d[o],d[o+1],d[o+2])||1;return max(.2,q/s-m.gap)};
const outAt=(m,k)=>{if(m.pts){const v=lodE[2],d=m.d,o=k*20,s=m.gap*(hypot(d[o],d[o+1],d[o+2])||1),V=[0,1,3].map(i=>[v[i],v[4+i],v[8+i],v[12+i]]),L=[[1,0],[-1,0],[0,1],[0,-1],[0,0]].map(([a,b])=>{const e=V[2].map((w,j)=>w+a*V[0][j]+b*V[1][j]),l=hypot(e[0],e[1],e[2]);return[e,l*s]});let all=31;for(const a of m.pts){const p=[0,1,2].map(i=>d[o+i]*a[0]+d[o+4+i]*a[1]+d[o+8+i]*a[2]+d[o+12+i]);L.forEach(([e,l],i)=>{if(e[0]*p[0]+e[1]*p[1]+e[2]*p[2]+e[3]>-l)all&=~(1<<i)});if(!all)return false}return true}const v=lodE[2],d=m.d,o=k*20,[lo,hi]=m.box;let all=31;for(let c=0;c<8;c++){const a=c&1?hi[0]+.25:lo[0]-.25,b=c&2?hi[1]+.25:lo[1]-.25,q=c&4?hi[2]+.25:lo[2]-.25,f=i=>d[o+i]*a+d[o+4+i]*b+d[o+8+i]*q+d[o+12+i],x=f(0),y=f(1),z=f(2),g=i=>v[i]*x+v[4+i]*y+v[8+i]*z+v[12+i],X=g(0),Y=g(1),w=g(3);all&=(X<-w?1:0)|(X>w?2:0)|(Y<-w?4:0)|(Y>w?8:0)|(w<0?16:0);if(!all)return false}return true};
/* things that stand still; figures swing their arms and are looked at one by one before */
const still_=m=>lodE&&LOD.on&&m.box&&!wornPx(m);
const lodOut=m=>{if(!still_(m))return false;for(let k=0;k<m.k;k++)if(!outAt(m,k))return false;return true};
/* the version for thing k among several that stand still, -3: not in the picture */
const lodOne=(m,k)=>{if(outAt(m,k))return-3;if(!m.lv)return-1;const[X,Y,Z,R]=midOf(m,k),[x,y,z]=lodE[0];return lodStep(m,m.pts?farOff(m,k):max(.2,(hypot(X-x,Y-y,Z-z)-R)/(R/m.rad)),LOD.px*min(2,LOD.ease))};
const lodRead=f=>{const u=new Uint8Array(bytes(f.i)),b=new Uint16Array(f.n);let at=0,was=0;for(let i=0;i<f.n;i++){let z=0,k=0,c;do{c=u[at++];z|=(c&127)<<k;k+=7}while(c>127);const g=i%3?b[i-1]:was;b[i]=g+(z&1?-(z+1)/2:z/2);if(i%3===0)was=b[i]}return b};
const lodPut=m=>{const f=LOD.at[m.id];if(!f)return;const grown=max(1,m.wide/f.w);const b=lodRead(f);gl.bindVertexArray(null);m.lb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.lb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);m.lv=f.l.map(([a,n,off])=>[a,n,off*grown])};
/* the body model also holds the clothes, shoes, bag and cup it came with. Of what somebody's own clothes replace (hide, as in the shader) no triangle is sent at all: four fifths of the body in most cases */
const BODY={set:{},of:null},bodyOf=()=>{const m=MODELS.ChBody,p=new Float32Array(bytes(m.p)),n=new Int8Array(bytes(m.n)),c=new Uint8Array(bytes(m.c)),u=new Float32Array(bytes(m.u)),V=p.length/3,o=new Uint8Array(V);for(let i=0;i<V;i++){const a=c[i*4+3]/255,T=u[i*2],b=n[i*4+3],y=p[i*3+1],q=abs(b);o[i]=T>=0&&(a>.56&&a<.61||a>.09&&a<.41)?0:T>=0?T<.5?0:T<.75?1:u[i*2+1]>.5?2:3:abs(b+124)<.5?0:q<.5&&y>.785?8:q<30&&y>.35&&y<.80?9:0}return o};
const bodyUse=(m,v)=>{const h=m.hide,g=[h[1]>0&&2,h[3]%2>.5&&1,h[3]>1.55&&9,h[0]>.5&&3,h[0]>1.5&&8],k=v+' '+g;let q=BODY.set[k];if(!q){BODY.of??=bodyOf();const t=v<0?new Uint16Array(bytes(MODELS.ChBody.i)):lodRead(LOD.at[m.id]).slice(m.lv[v][0],m.lv[v][0]+m.lv[v][1]),o=[];for(let i=0;i<t.length;i+=3){const a=BODY.of[t[i]];if(!(a&&a===BODY.of[t[i+1]]&&a===BODY.of[t[i+2]]&&g.includes(a)))o.push(t[i],t[i+1],t[i+2])}q=BODY.set[k]=[gl.createBuffer(),o.length];gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q[0]);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(o),gl.STATIC_DRAW)}
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,q[0]);m.at=0;return q[1]};
/* a mask or a hatted head is the same model moved to fit each hair: the same triangles do, and what they are off by grows with its size */
/* binds the triangles for the things a to b of m, says how many; m.at is where they begin */
const lodN=(m,a,b,px=LOD.px)=>{let v=null;if(m.lv&&lodE&&LOD.on){let q=1e9;const[x,y,z]=lodE[0];for(let k=a;k<b;k++){if(m.pts){q=min(q,farOff(m,k));continue}const[X,Y,Z,R]=midOf(m,k);q=min(q,(hypot(X-x,Y-y,Z-z)-R)/(R/m.rad))}q=max(q,.2);for(const l of m.lv)if(l[2]*lodE[1]/q<px)v=l}
if(m.hide)return bodyUse(m,v?m.lv.indexOf(v):-1);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,v?m.lb:m.ib);m.at=v?v[0]*2:0;return v?v[1]:m.n};
/* what other people wear, in the order it may be simplified: small things on the head most, the face least. The number is how many pixels it may be off.
   One's own character and the ones standing next to it keep LOD.px, and so does everyone near while a photo is taken. Up to 12 m from oneself all look like the original, from 18 m on they get simpler little by little; only a picture that is too heavy asks for more */
const WORN=[[/^(Pin|Mask|EarMuff|BowRed|JarLid)/,3],[/^(Bag|Chain|HandB)/,2.8],[/^(Bot(?!sLow)|JeoSkirt|JeoBall|HanSkirt|HanDark|Pleat|Wrap|Plaid|MintSkirt|SuitBot|BaseBot|FrillSlim)/,2.5],[/^(Shoe|Fur|PinkLow|Boots|HanBoot|HanLow)/,1.6],[/^Hat(?!ted)/,2],[/^(SetPj|Pj|JarSuit)/,1.9],[/^(Top|Hood|Shearling|Jeo|Coat|Cape|MintCape|BaseTop|BaseTuck|BaseSlv)/,1.8],[/^(ChHair|ChLong|ChBraid|Hatted)/,1.7],[/^(Ch|Rig|Arm|Neck|Leg|Bare|Base|Ear)/,1.2]];
const wornPx=m=>m.worn??=(m.top=/^(ChHair|Hatted|ChBody|Hat|Pin|Mask|EarMuff|BowRed|JarLid|Ear)/.test(m.key||''),m.key&&WORN.find(w=>w[0].test(m.key))?.[1])||0;
/* which lighter version thing k of m takes, -1: the full one */
const lodAt=(m,k)=>{const o=k*20,d=m.d,X=d[o+12],Z=d[o+14],[x,y,z]=lodE[0],q=max(.2,hypot(X-x,d[o+13]+.9-y,Z-z)-.9);const far=hypot(X-S.x,Z-S.z);if(far<=LOD.by)return lodStep(m,q,LOD.px);
const w=wornPx(m),sm=(a,b)=>{const t=clamp((far-a)/(b-a),0,1);return t*t*(3-2*t)},px=LOD.px+(1.2-LOD.px)*sm(12,18)+max(0,w-1.2)*sm(18,36),more=1+(LOD.ease-1)*sm(12,20),hid=1+[0,m.top?.35:3,m.key==='ChBody'?4:m.top?1.5:9][LOD.hid.get(X*1024+Z)||0]*min(1,(LOD.ease-1)*2);return lodStep(m,q,px*more*hid*LOD.near)};
/* once a frame. by: how far from oneself people are drawn as well as oneself: 4 m, the nearest twelve at most, eight in a crowd; 10 m for a photo.
   ease: how much more the others may be off, so that the whole picture stays under LOD.most triangles; a phone that is slow all the same gets fewer. hid: who stands behind somebody: only head and hair keep their shape there, and behind two even those give way: no more than the crown shows */
const spotOf=(x,z)=>Math.fround(x)*1024+Math.fround(z);
const lodBy=e=>{const all=[...WE.list,...bots],a=all.map(o=>hypot(o.x-S.x,o.z-S.z)).sort((p,q)=>p-q),n=a.length>60?8:12,t=performance.now(),d=t-LOD.t;LOD.t=t;
LOD.by=max(.05,min(document.body.classList.contains('photo')?10:4,a.length>n?a[n]-.01:10));
if(d<250){LOD.slow+=(d-LOD.slow)*.03;if(LOD.slow>36)LOD.most=max(25e4,LOD.most-900);else if(LOD.slow<27)LOD.most=min(6e5,LOD.most+900)}
/* first those far off and behind others, only then the near ones, and back in the other order */if(LOD.last>LOD.most){if(LOD.ease<3.5)LOD.ease=min(3.5,LOD.ease*1.05);else LOD.near=min(1.9,LOD.near*1.04)}else if(LOD.last<LOD.most*.85){if(LOD.near>1)LOD.near=max(1,LOD.near*.985);else LOD.ease=max(1,LOD.ease*.985)}
LOD.hid.clear();if(all.length>7){const v=all.map(o=>{const x=o.x-e[0],z=o.z-e[2];return[hypot(x,z)||1,x,z,o]}).sort((p,q)=>p[0]-q[0]);for(let i=1;i<v.length;i++){const[l,x,z,o]=v[i];let n=0;for(let k=i-1;k>=0&&l-v[k][0]<3;k--)if(l-v[k][0]>.35&&abs(v[k][1]*z-v[k][2]*x)<.42*l)if(++n>1)break;if(n)LOD.hid.set(spotOf(o.x,o.z),n)}}};
const lodStep=(m,q,px)=>{let v=-1;m.lv.forEach((l,i)=>{if(l[2]*lodE[1]/q<px)v=i});return v};
const lodUse=(m,v)=>{if(m.hide)return bodyUse(m,v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,v<0?m.ib:m.lb);m.at=v<0?0:m.lv[v][0]*2;return v<0?m.n:m.lv[v][1]};
const lodFrom=(m,i)=>{for(let k=0;k<5;k++)gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,i*80+k*16)};
/* one draw for neighbours in the list that take the same version, so one person near by does not make everyone in the same clothes heavy */
const lodRuns=m=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b);const at=wornPx(m)?lodAt:lodOne;let a=0,v=at(m,0);for(let k=1;k<=m.k;k++){const q=k<m.k?at(m,k):-2;if(q===v)continue;if(v===-3){a=k;v=q;continue}const N=lodUse(m,v);if(m.k>k-a)lodFrom(m,a);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,k-a);M.calls++;tris+=N/3*(k-a);a=k;v=q}lodFrom(m,0);M.calls--};
function model(p,n,c,i,cap=1,uv=null){""")
r("gl.bindVertexArray(null);return{v,n:i.byteLength/2,d,b,k:0}}","gl.bindVertexArray(null);const m={v,n:i.byteLength/2,d,b,k:0,ib,at:0};lodMark(m,p instanceof Float32Array?p:new Float32Array(p.buffer||p),i instanceof Uint16Array?i:new Uint16Array(i.buffer||i));return m}")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,m.k);tris+=m.n/3*m.k","if(lodE&&LOD.on&&(m.lv&&wornPx(m)||m.k>1&&still_(m))){lodRuns(m);return}const N=lodN(m,0,m.k);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,m.k);tris+=N/3*m.k")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3","const N=lodE&&LOD.on&&m.lv&&wornPx(m)?lodUse(m,lodAt(m,i)):lodN(m,i,i+1,1.8);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,1);tris+=N/3",2)
r("const V=look(e,t,up),vp=mul(P,V)","const V=look(e,t,up),vp=mul(P,V);lodE=top?null:[e,h/2/k[1],vp,[hypot(1,1/k[0]),hypot(1,1/k[1])]];lodBy(e)")
r("function render(){","function render(){try{render_()}finally{lodE=null;LOD.last=tris}}\nfunction render_(){")
r("if(!studio)setTimeout(()=>fetch('shade/seams-1.json')","if(!studio)setTimeout(()=>fetch('lod/lods-10.json').then(q=>q.json()).then(a=>{LOD.at=a;LOD.all.forEach(lodPut);LOD.all=[]}).catch(()=>{}),500);if(!studio)setTimeout(()=>fetch('shade/seams-1.json')")
r("window.village={","window.village={LOD,get tris(){return tris},")
r("for(const o of WE.list)if(!SM.near(o.x,o.z)&&seen(o.x,o.z,2)){pal(o,e)","for(const o of [...WE.list].sort((a,b)=>hypot(a.x-e[0],a.z-e[2])-hypot(b.x-e[0],b.z-e[2])))if(!SM.near(o.x,o.z)&&seen(o.x,o.z,2)){pal(o,e)") # near ones first: neighbours take the same version
# the old far model has no face and other colours: everyone keeps their own model at any distance
r("hypot(o.x-e[0],o.z-e[2])<nearD&&shown(o.x,o.z)","shown(o.x,o.z)")
r("function pal(o,e){const far=S.view==='top'||hypot","function pal(o,e){const far=S.view==='top'||false&&hypot")
# the people of the render test are drawn like real visitors, in the same clothes and with the same face: as heavy as the real thing. Past 150 of them (the room there is for visitors) the old light crowd fills up
r("if(!DR.on)for(const b of bots)if(!(PH.on&&PH.hides(b))&&seen(b.x,b.z,2)){person(b,b.a,b.c,b.w,e);","let free=150-WE.list.length;if(!DR.on)for(const b of bots.length>1?[...bots].sort((a,b)=>hypot(a.x-e[0],a.z-e[2])-hypot(b.x-e[0],b.z-e[2])):bots)if(!(PH.on&&PH.hides(b))&&seen(b.x,b.z,2)){if(!top&&free-->0){b.look??=guise(bots.indexOf(b));b.face=b.a;b.walk=b.w;M.near++;pal(b,e)}else person(b,b.a,b.c,b.w,e);")
r("function render(){","const guise=i=>{const p=(l,k)=>l[(i*k+(i>>2))%l.length],l=DR.lookOf(DR.codeOf({...DR.L,skin:i%5,hair:i%8,hue:p([0,1,2,3,4,5,6,7],3),top:p([0,1,2,3,5,13,14,15,16],5),bot:p([0,1,2,5,6,13,14,16],3),head:p([0,1,2,3,4,5,6],4),bag:p([0,1,2,3,4,5,6],2),shoe:p([0,1,2,3,4,5],5)}));DR.pics(l);return{...l,hand:0}};\nfunction render(){")
# a copy of a model in another colour shares its lighter versions
r("return{v,n:m.n,d,b,k:0}};","return{v,n:m.n,d,b,k:0,ib:m.ib,at:0,key:m.key,r:m.r,get lv(){return m.lv},get lb(){return m.lb}}};")
r("const ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);","const ib=m.ib;") # what is bound may be a lighter version
# room for 150 people: it was 60, and one more broke the picture
import re
s,k=re.subn(r"(load\((?:'\w+'|'ChHair'\+n|k|n)),6[0-2]\)",r"\1,152)",s);assert k>=14,k
r("ROWS=64","ROWS=156")
# from ten metres on an eye is a handful of pixels: lashes, white and star melted into a red smudge. It turns into a plain round brown eye with one light
r("vec3 drawEye(vec3 c,vec2 a0,vec2 a,float px,float o,float dark,inout float keep){","vec3 drawEye(vec3 c,vec2 a0,vec2 a,float px,float o,float dark,inout float keep){vec3 c0=c;float keep0=keep,away=smoothstep(.0072,.0108,px);")
r("keep*=1.-k;return c;}","keep*=1.-k;if(away>0.){float J2=o*(1.-smoothstep(-px*.8,px*.8,(length((a-vec2(.0005,-.0005))/vec2(.0285,.0315))-1.)*.030));vec3 q=mix(c0,sn,o*ring),i2=mix(mix(E,vec3(.86,.50,.46),.55),mix(vec3(.43,.22,.20),E*.5,.15),smoothstep(-.95,.15,a.y/.0315));i2=mix(i2,vec3(1.,.96,.94),.9*smoothstep(.0145,.0100,px)*(1.-smoothstep(.0085,.0085+px*1.2,length(a-vec2(.0085,.0125)))));c=mix(c,mix(q,i2,J2),away);keep=mix(keep,max(keep0*(1.-o*ring),J2),away);}return c;}")
r("draw0=m=>{if(!m.k)return;","draw0=m=>{if(!m.k||lodOut(m))return;")
# a phone skips what is hidden behind something else before painting it, but not with a painting program that can still say "discard". The parts of the body that clothes cover
# are therefore taken away one step earlier, point by point: such a point goes behind the end of the world
i=s.index("if((abs(mHide.w-1.5)<.05||abs(mHide.w-3.1)<.03)&&part==6.");j=s.index(")discard;",i);gone=s[i+3:j]
assert s.count(s[i:j])==1;s=s[:i]+s[j+len(")discard;"):]
i=s.index("float part=T.x>=0.?(T.x<.5?");kind=s[i:s.index(";",i)+1]
r("gl_Position=vp*vec4(W,1);}`,\n`centroid in vec3 W,N,C;","gl_Position=vp*vec4(W,1);if(me>.5){float b=n.w*127.;"+kind+"if(part==8.&&p.y<.785)part=9.;if(T.x<0.&&abs(b)<.5&&p.y>.70&&c.a>.9)part=8.;if("+gone+")gl_Position.z=gl_Position.w*90.;}}`,\n`centroid in vec3 W,N,C;")
r("wearIt(DR.paint(palLook[f][i]));M.calls++;","const look=DR.paint(palLook[f][i]);wearIt(look);m.hide=f?null:look.hide;M.calls++;")
r("wearIt(DR.paint());draw(chMe);","{const q=DR.paint();wearIt(q);chMe.hide=q.hide;draw(chMe);chMe.hide=null}",2)
open(d+'/index.html','w').write(s)
