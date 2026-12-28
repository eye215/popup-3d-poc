# lighter versions of the models, made by lod/bake.mjs (lod/lods-N.json: only other triangles over the same points). Each frame every thing takes the lightest one
# that is less than a pixel off from where the eye stands. The models themselves stay as they are; one that has changed since the bake is drawn in full. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("function model(p,n,c,i,cap=1,uv=null){","""/* lodE: where the eye is and how many pixels a metre has at a distance of one metre; null: everything in full */
const LOD={on:true,px:.9,by:4,all:[],at:null};let lodE=null;
const lodMark=(m,p,i)=>{if(i.length<1500)return;let h=2166136261;for(let k=0;k<i.length;k++)h=Math.imul(h^i[k],16777619);m.id=[p.length/3,i.length,h>>>0].join('.');let R=0;for(let k=0;k<p.length;k+=3)R=max(R,p[k]*p[k]+p[k+1]*p[k+1]+p[k+2]*p[k+2]);m.r=Math.sqrt(R);const lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9];for(let k=0;k<p.length;k++){const a=k%3;if(p[k]<lo[a])lo[a]=p[k];if(p[k]>hi[a])hi[a]=p[k]}m.wide=hypot(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);if(LOD.at)lodPut(m);else LOD.all.push(m)};
const lodPut=m=>{const f=LOD.at[m.id];if(!f)return;const grown=max(1,m.wide/f.w);const u=new Uint8Array(bytes(f.i)),b=new Uint16Array(f.n);let at=0,was=0;for(let i=0;i<f.n;i++){let z=0,k=0,c;do{c=u[at++];z|=(c&127)<<k;k+=7}while(c>127);const g=i%3?b[i-1]:was;b[i]=g+(z&1?-(z+1)/2:z/2);if(i%3===0)was=b[i]}gl.bindVertexArray(null);m.lb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.lb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);m.lv=f.l.map(([a,n,off])=>[a,n,off*grown])};
/* a mask or a hatted head is the same model moved to fit each hair: the same triangles do, and what they are off by grows with its size */
/* binds the triangles for the things a to b of m, says how many; m.at is where they begin */
const lodN=(m,a,b,px=LOD.px)=>{let v=null;if(m.lv&&lodE&&LOD.on){let q=1e9;const d=m.d,[x,y,z]=lodE[0];for(let k=a;k<b;k++){const o=k*20,s=hypot(d[o],d[o+1],d[o+2])||1;q=min(q,(hypot(d[o+12]-x,d[o+13]-y,d[o+14]-z)-m.r*s)/s)}q=max(q,.2);for(const l of m.lv)if(l[2]*lodE[1]/q<px)v=l}
if(m.lb)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,v?m.lb:m.ib);m.at=v?v[0]*2:0;return v?v[1]:m.n};
/* what other people wear, in the order it may be simplified: small things on the head most, the face least. The number is how many pixels it may be off.
   One's own character and the ones standing next to it keep LOD.px, and so does everyone near while a photo is taken. The rest never need the full model: the first step is 2.5 mm off */
const WORN=[[/^(Pin|Mask|EarMuff|BowRed|JarLid)/,3],[/^(Bag|Chain|HandB)/,2.8],[/^(Bot(?!sLow)|JeoSkirt|JeoBall|HanSkirt|HanDark|Pleat|Wrap|Plaid|MintSkirt|SuitBot|BaseBot|FrillSlim)/,2.5],[/^(Shoe|Fur|PinkLow|Boots|HanBoot|HanLow)/,1.6],[/^Hat(?!ted)/,2],[/^(SetPj|Pj|JarSuit)/,1.9],[/^(Top|Hood|Shearling|Jeo|Coat|Cape|MintCape|BaseTop|BaseTuck|BaseSlv)/,1.8],[/^(ChHair|ChLong|ChBraid|Hatted)/,1.7],[/^(Ch|Rig|Arm|Neck|Leg|Bare|Base|Ear)/,1.5]];
const wornPx=m=>m.worn??=(m.key&&WORN.find(w=>w[0].test(m.key))?.[1])||0;
/* which lighter version thing k of m takes, -1: the full one */
const lodAt=(m,k)=>{const o=k*20,d=m.d,X=d[o+12],Z=d[o+14],[x,y,z]=lodE[0],q=max(.2,hypot(X-x,d[o+13]+.9-y,Z-z)-.9);return hypot(X-S.x,Z-S.z)<=LOD.by?lodStep(m,q,LOD.px):max(0,lodStep(m,q,wornPx(m)))};
/* how far from oneself people are drawn as well as oneself: 4 m, the nearest twelve at most; 10 m for a photo */
const lodBy=()=>{const a=[...WE.list,...bots].map(o=>hypot(o.x-S.x,o.z-S.z)).sort((p,q)=>p-q);LOD.by=document.body.classList.contains('photo')?10:max(.05,min(4,a.length>12?a[12]-.01:4))};
const lodStep=(m,q,px)=>{let v=-1;m.lv.forEach((l,i)=>{if(l[2]*lodE[1]/q<px)v=i});return v};
const lodUse=(m,v)=>{gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,v<0?m.ib:m.lb);m.at=v<0?0:m.lv[v][0]*2;return v<0?m.n:m.lv[v][1]};
const lodFrom=(m,i)=>{for(let k=0;k<5;k++)gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,i*80+k*16)};
/* one draw for neighbours in the list that take the same version, so one person near by does not make everyone in the same clothes heavy */
const lodRuns=m=>{gl.bindBuffer(gl.ARRAY_BUFFER,m.b);let a=0,v=lodAt(m,0);for(let k=1;k<=m.k;k++){const q=k<m.k?lodAt(m,k):-2;if(q===v)continue;const N=lodUse(m,v);if(m.k>k-a)lodFrom(m,a);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,k-a);M.calls++;tris+=N/3*(k-a);a=k;v=q}lodFrom(m,0);M.calls--};
function model(p,n,c,i,cap=1,uv=null){""")
r("gl.bindVertexArray(null);return{v,n:i.byteLength/2,d,b,k:0}}","gl.bindVertexArray(null);const m={v,n:i.byteLength/2,d,b,k:0,ib,at:0};lodMark(m,p instanceof Float32Array?p:new Float32Array(p.buffer||p),i instanceof Uint16Array?i:new Uint16Array(i.buffer||i));return m}")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,m.k);tris+=m.n/3*m.k","if(lodE&&LOD.on&&m.lv&&wornPx(m)){lodRuns(m);return}const N=lodN(m,0,m.k);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,m.k);tris+=N/3*m.k")
r("gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3","const N=lodE&&LOD.on&&m.lv&&wornPx(m)?lodUse(m,lodAt(m,i)):lodN(m,i,i+1,1.8);gl.drawElementsInstanced(gl.TRIANGLES,N,gl.UNSIGNED_SHORT,m.at,1);tris+=N/3",2)
r("const V=look(e,t,up),vp=mul(P,V)","lodE=top?null:[e,h/2/k[1]];lodBy();const V=look(e,t,up),vp=mul(P,V)")
r("function render(){","function render(){try{render_()}finally{lodE=null}}\nfunction render_(){")
r("if(!studio)setTimeout(()=>fetch('shade/seams-1.json')","if(!studio)setTimeout(()=>fetch('lod/lods-3.json').then(q=>q.json()).then(a=>{LOD.at=a;LOD.all.forEach(lodPut);LOD.all=[]}).catch(()=>{}),500);if(!studio)setTimeout(()=>fetch('shade/seams-1.json')")
r("window.village={","window.village={LOD,get tris(){return tris},")
r("for(const o of WE.list)if(!SM.near(o.x,o.z)&&seen(o.x,o.z,2)){pal(o,e)","for(const o of [...WE.list].sort((a,b)=>hypot(a.x-e[0],a.z-e[2])-hypot(b.x-e[0],b.z-e[2])))if(!SM.near(o.x,o.z)&&seen(o.x,o.z,2)){pal(o,e)") # near ones first: neighbours take the same version
# the old far model has no face and other colours: once the lighter versions are here everyone keeps their own model at any distance
r("hypot(o.x-e[0],o.z-e[2])<nearD&&shown(o.x,o.z)","(LOD.at&&LOD.on&&O.lod||hypot(o.x-e[0],o.z-e[2])<nearD)&&shown(o.x,o.z)")
r("function pal(o,e){const far=S.view==='top'||hypot","function pal(o,e){const far=S.view==='top'||!(LOD.at&&LOD.on)&&hypot")
# the people of the render test are drawn like real visitors, in the same clothes and with the same face: as heavy as the real thing. Past 55 of them (the room there is for visitors) the old light crowd fills up
r("if(!DR.on)for(const b of bots)if(!(PH.on&&PH.hides(b))&&seen(b.x,b.z,2)){person(b,b.a,b.c,b.w,e);","let free=55-WE.list.length;if(!DR.on)for(const b of bots.length>1?[...bots].sort((a,b)=>hypot(a.x-e[0],a.z-e[2])-hypot(b.x-e[0],b.z-e[2])):bots)if(!(PH.on&&PH.hides(b))&&seen(b.x,b.z,2)){if(!top&&free-->0){b.look??=guise(bots.indexOf(b));b.face=b.a;b.walk=b.w;M.near++;pal(b,e)}else person(b,b.a,b.c,b.w,e);")
r("function render(){","const guise=i=>{const p=(l,k)=>l[(i*k+(i>>2))%l.length],l=DR.lookOf(DR.codeOf({...DR.L,skin:i%5,hair:i%8,hue:p([0,1,2,3,4,5,6,7],3),top:p([0,1,2,3,5,13,14,15,16],5),bot:p([0,1,2,5,6,13,14,16],3),head:p([0,1,2,3,4,5,6],4),bag:p([0,1,2,3,4,5,6],2),shoe:p([0,1,2,3,4,5],5)}));DR.pics(l);return{...l,hand:0}};\nfunction render(){")
# a copy of a model in another colour shares its lighter versions
r("return{v,n:m.n,d,b,k:0}};","return{v,n:m.n,d,b,k:0,ib:m.ib,at:0,key:m.key,r:m.r,get lv(){return m.lv},get lb(){return m.lb}}};")
r("const ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);","const ib=m.ib;") # what is bound may be a lighter version
# from ten metres on an eye is a handful of pixels: lashes, white and star melted into a red smudge. It turns into a plain round brown eye with one light
r("vec3 drawEye(vec3 c,vec2 a0,vec2 a,float px,float o,float dark,inout float keep){","vec3 drawEye(vec3 c,vec2 a0,vec2 a,float px,float o,float dark,inout float keep){vec3 c0=c;float keep0=keep,away=smoothstep(.0062,.0090,px);")
r("keep*=1.-k;return c;}","keep*=1.-k;if(away>0.){float J2=o*(1.-smoothstep(-px*.8,px*.8,(length((a-vec2(.0005,-.0005))/vec2(.0285,.0315))-1.)*.030));vec3 q=mix(c0,sn,o*ring),i2=mix(mix(E,vec3(.86,.50,.46),.55),mix(vec3(.43,.22,.20),E*.5,.15),smoothstep(-.95,.15,a.y/.0315));i2=mix(i2,vec3(1.,.96,.94),.9*smoothstep(.0145,.0100,px)*(1.-smoothstep(.0085,.0085+px*1.2,length(a-vec2(.0085,.0125)))));c=mix(c,mix(q,i2,J2),away);keep=mix(keep,max(keep0*(1.-o*ring),J2),away);}return c;}")
open(d+'/index.html','w').write(s)
