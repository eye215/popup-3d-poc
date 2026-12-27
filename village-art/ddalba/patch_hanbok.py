# the hanbok clothes: two jackets, two skirts and fur boots in several colours, and more colours for the bonnet, the winter hat, the rabbit bag and the heart boots.
# Files: hanbok/, made by wear/hanbok/pack.py. The shapes come after the map has started; until then the shearling jacket and the plain skirt stand in. Which colours there are: VAR in dress.js. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("const wearOf=(k,l)=>","const wear0=(k,l)=>")
r("\n/* puts on what body b and hair hh, both just placed,","""
/* one model in several colours: each colour is a drawing list of its own over the same shape, made the first time somebody wears it */
const twin=m=>{const v=gl.createVertexArray(),d=new Float32Array(m.d.length),b=gl.createBuffer(),P=gl.getVertexAttrib,all=[];gl.bindVertexArray(m.v);const ib=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);
for(const i of[0,1,2,8,9,10])if(P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_ENABLED))all.push([i,P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_SIZE),P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_TYPE),P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_NORMALIZED),P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_STRIDE),gl.getVertexAttribOffset(i,gl.VERTEX_ATTRIB_ARRAY_POINTER),P.call(gl,i,gl.VERTEX_ATTRIB_ARRAY_DIVISOR)]);
gl.bindVertexArray(v);for(const[i,q,n,t,z,st,at,dv]of all){gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,t,z,st,at);if(dv)gl.vertexAttribDivisor(i,dv)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d.byteLength,gl.DYNAMIC_DRAW);for(let k=0;k<5;k++){gl.enableVertexAttribArray(3+k);gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,k*16);gl.vertexAttribDivisor(3+k,1)}gl.bindVertexArray(null);return{v,n:m.n,d,b,k:0}};
const HB={ok:false,PICS:{},ready:null,base:{}},colourOf=(base,f,v)=>{const n=base+'_'+v;if(!WEAR[n]){const m=WEAR[n]=twin(WEAR[base]||HB.base[base]);m.pic=HB.PICS[f+v]||(HB.PICS[f+v]={f:`${f==='cape'?f:'hanbok'}/${f}-${v}.webp`,rgb:[238,206,196]});MODELS[n]=MODELS[base];if(BAGZ[base])BAGZ[n]=BAGZ[base];wears.push(m)}return n};
/* the shapes: places and picture corners as 16 bit numbers inside a box */
HB.load=()=>HB.ready||(HB.ready=Promise.all(['hanbok/clothes-1.bin','cape/cape-1.bin','bags/cup-1.bin'].map(f=>fetch(f).then(q=>{if(!q.ok)throw Error(q.status);return q.arrayBuffer()}).then(a=>{const n=new DataView(a).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,n))),cut=([o,l])=>a.slice(4+n+o,4+n+o+l);
for(const k in h){const m=h[k],b=m.b,q=new Uint16Array(cut(m.p)),p=Float32Array.from(q,(x,i)=>b[i%3]+x/65535*b[3+i%3]);MODELS[k]={p:p.buffer,n:cut(m.n),c:m.c?cut(m.c):new Uint8Array(q.length/3*4).map((x,i)=>i%4<3?255:150).buffer,i:cut(m.i),u:m.u&&Float32Array.from(new Uint16Array(cut(m.u)),(x,i)=>m.plain&&i>=m.plain*2?i%2-1:x/65535).buffer,w:m.w?cut(m.w):RIG.names.indexOf('Chest')};if(m.z)BAGZ[k]=m.z;HB.base[k]=load(k,62);if(!m.w){wears.push(WEAR[k]=HB.base[k]);if(m.z)WEAR[k].pic={f:'bags/cup-1.webp',rgb:[246,196,170]}};}}))).then(()=>{HB.ok=true;DR.again()}).catch(()=>{HB.ready=null;setTimeout(HB.load,8000)}));
/* where the cupcake hangs: like the other bags, but over a wide skirt, a hanbok or the cape it stays in front of the cloth */
const cupAt=l=>l.top>5&&l.top<11?4:(l.top===5?2:0)+(l.bot===6?1:0);
const wearOf=(k,l)=>{if(l.bag===5&&(k==='bag'||k==='chain'))return!HB.ok?'':k==='bag'?'BagCup':'Chain5'+cupAt(l);const v=k==='lid'||k==='arm'||k==='chain'||k==='hand'?-1:DR.variant(k,l);if(v<0)return wear0(k,l);
if(k==='top'&&l.top===15)return HB.ok?colourOf('Cape','cape',v):'Shearling';
if(k==='top'&&l.top>12)return HB.ok?colourOf(l.top===13?'Jeog':'Jeor',l.top===13?'jeog':'jeor',v):'Shearling';
if(k==='bot'&&l.bot>12){const u=l.top===5||l.top>11;return HB.ok?colourOf((l.bot===13?'Pleat':'Wrap')+(u?'U':''),l.bot===13?'pleat':'wrap',v):u?'SuitBot':'BaseBot'}
if(k==='shoe'&&l.shoe===5){const low=l.top>5&&l.top<10;return HB.ok?colourOf(low?'FurL':'Fur','fur',v):low?'BootsLow':'ShoeBoots'}
const n=wear0(k,l);if(k==='top')return n;return v||n==='HatBon'?colourOf(n,{head:l.head===5?'bon':'win',bag:'bun',shoe:'heart'}[k],v):n};
/* puts on what body b and hair hh, both just placed,""")
r("DRpics=l=>Promise.all([HAIR[l.hair],","DRpics=l=>(l.top>12||l.bot>12||l.shoe===5||l.bag===5?HB.load():Promise.resolve()).then(()=>Promise.all([HAIR[l.hair],WEAR[wearOf('top',l)],WEAR[wearOf('bot',l)],");r("WEAR[wearOf('shoe',l)]].map(m=>m?.pic&&picOf(m.pic)))","WEAR[wearOf('shoe',l)]].map(m=>m?.pic&&picOf(m.pic))))")
# what the jacket and the plain skirt need from the rest of the character, the hanbok needs too
r("k==='bot'&&l.top===12&&l.bot===6?'FrillSlim':k==='bot'&&(l.top===12||l.top===5)&&l.bot===12?","k==='bot'&&l.top>11&&l.bot===6?'FrillSlim':k==='bot'&&(l.top>11||l.top===5)&&l.bot===12?")
r("(l.bot===6||l.bot===12?1:0);","(l.bot===6||l.bot>11?1:0);")
r("const H=l.top===12&&around[j]","const H=l.top>11&&around[j]");r("l.bot===12?1:.12","l.bot>11?1:.12")
r("if(l.top===12)for(const i of[7,8,9])","if(l.top>11)for(const i of[7,8,9])")
r("&&o.look.bot!==12&&o.look.shoe!==3?1:0","&&o.look.bot<12&&o.look.shoe!==3&&o.look.shoe!==5?1:0")
r("const m=WEAR[l.shoe===4?'ShoePink':'ShoeCloud'];","const m=WEAR[wearOf('shoe',l)];")
r("if(k==='bot'&&l.bot>6){k='top'","if(k==='bot'&&l.bot>6&&l.bot<12){k='top'");r("||k==='bot'&&l.bot===6?.7:1","||k==='bot'&&(l.bot===6||l.bot>12)?.7:1")
r("DR.shot=shot;","DR.shot=shot;DR.lack=(k,l)=>!HB.ok&&(k==='top'||k==='bot'?l[k]>12:k==='shoe'&&l.shoe===5||k==='bag'&&l.bag===5);")
r("requestAnimationFrame(loop);if(!studio)","requestAnimationFrame(loop);HB.load();if(!studio)")
r("window.village={","window.village={HB,")
r("BAGZ[n][outfit(l)]","BAGZ[n][n==='BagCup'?cupAt(l):outfit(l)]")
open(d+'/index.html','w').write(s)
