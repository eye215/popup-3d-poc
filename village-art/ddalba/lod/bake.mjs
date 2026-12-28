// Lighter versions of every model of the running map: the same points with fewer triangles, each with how far (in the model's own metres) it is off.
// npm i meshoptimizer@1.3.0 ; python3 -m http.server 8125 -d public ; node lod/bake.mjs <out.json>. Run it again after models have changed and raise the number in patch_lod.py
import fs from 'fs';import{createRequire}from 'module';import{pathToFileURL}from 'url';const need=createRequire(process.cwd()+'/x.js'),{chromium}=need('playwright');
const{MeshoptSimplifier:M}=await import(pathToFileURL(need.resolve('meshoptimizer')).href);await M.ready;
const b=await chromium.launch(),p=await b.newPage();await p.routeWebSocket(/.*/,()=>{});p.on('pageerror',e=>console.log('page',e.message.slice(0,200)));
await p.route(/village-ddalba\/\?/,async q=>{const a=await q.fetch();let s=await a.text();const r=(x,y)=>{if(s.split(x).length!==2)throw Error('not found once: '+x);s=s.replace(x,()=>y)};r('lodMark(m,p instanceof','(window.GEO=window.GEO||[]).push([m,p,n,c,i,uv]);lodMark(m,p instanceof');r('o.key=k;','o.key=k;o.name=k;');await q.fulfill({response:a,body:s})});
await p.goto(`http://127.0.0.1:${process.env.PORT||8125}/village-ddalba/?intro=0`,{timeout:60000});await p.waitForFunction(()=>window.village?.boutique.m&&village.HB.ok,null,{timeout:60000});await p.waitForTimeout(3000);
const n=await p.evaluate(()=>{const seen=new Set;GEO=GEO.filter(g=>g[0].id&&!seen.has(g[0].id)&&seen.add(g[0].id));return GEO.length});console.log(n,'models');
const get=k=>p.evaluate(k=>{const[m,...a]=GEO[k],f=x=>{if(!x)return null;const u=x instanceof Uint8Array?x:new Uint8Array(x.buffer||x,x.byteOffset||0,x.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};return{id:m.id,r:m.r,wide:m.wide,name:m.name,a:a.map(f)}},k);
// triangles in the order of their points, smallest point first; written as steps from the point before, 7 bits a byte
const near=t=>{const q=[];for(let i=0;i<t.length;i+=3){let a=t[i],b=t[i+1],c=t[i+2];while(a>b||a>c)[a,b,c]=[b,c,a];q.push([a,b,c])}q.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);return q.flat()};
const pack=a=>{const o=[];let was=0;for(let i=0;i<a.length;i++){const base=i%3?a[i-1]:was,d=a[i]-base;if(i%3===0)was=a[i];let z=d<0?-d*2-1:d*2;while(z>127){o.push(z&127|128);z>>=7}o.push(z)}return Buffer.from(o).toString('base64')};
// what people wear and are: triangles may also be joined across the seams of the pictures, or clothes would stay at thousands however far away
const FIGURE=/^(Pin|Mask|EarMuff|BowRed|JarLid|Bag|Chain|Hand|Bot|Jeo|Han|Pleat|Wrap|Plaid|Mint|Suit|Base|Frill|Shoe|Fur|Pink|Boots|Hat|SetPj|Pj|JarSuit|Top|Hood|Shearling|Coat|Cape|Ch|Rig|Arm|Neck|Leg|Bare|Ear)/;
const out={},STEP=[.0025,.007,.018,.05],WORN=[.0025,.006,.011,.018,.030];let A=0,B=0,rows=[];
for(let k=0;k<n;k++){const g=await get(k);if(/^Jar(Text)?$/.test(g.name||''))continue;/* the product keeps every point of its own colours */const [P,N,C,I,U]=g.a.map(s=>s&&Buffer.from(s,'base64')),cut=(T,x)=>new T(x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength)),pos=cut(Float32Array,P),nor=cut(Int8Array,N),col=cut(Uint8Array,C),idx=Uint32Array.from(cut(Uint16Array,I)),uv=U&&cut(Float32Array,U),V=pos.length/3,at=new Float32Array(V*8);
for(let i=0;i<V;i++){for(let j=0;j<3;j++){at[i*8+j]=nor[i*4+j]/127;at[i*8+3+j]=col[i*4+j]/255}if(uv){at[i*8+6]=uv[i*2];at[i*8+7]=uv[i*2+1]}}
let from=idx,last=idx.length;const lv=[],all=[];const fig=FIGURE.test(g.name||'');
// where two points share a place but not their colour or their spot in the picture, the pattern has an edge: it stays an edge
let hold=null;if(fig){hold=new Uint8Array(V);const by=new Map;for(let i=0;i<V;i++){const k=pos[i*3].toFixed(5)+','+pos[i*3+1].toFixed(5)+','+pos[i*3+2].toFixed(5),l=by.get(k);if(l)l.push(i);else by.set(k,[i])}
for(const l of by.values())if(l.length>1){let far=0;for(const i of l)for(let j=3;j<8;j++)far=Math.max(far,Math.abs(at[i*8+j]-at[l[0]*8+j])*(j<6?.25:1));if(far>.012)for(const i of l)hold[i]=2}}
for(const[e,rough]of fig?[...WORN.map(e=>[e,0]),[.018,1],[.03,1]]:STEP.map(e=>[e,0])){if(rough&&last<2100)continue; // two last steps that do not mind the pattern, for what is still heavy: they count as three times as far off, so only someone far away or behind others gets them
const[t,err]=M.simplifyWithAttributes(from,pos,3,at,8,[.012,.012,.012,.12,.12,.12,.5,.5],rough?null:hold,0,e,['ErrorAbsolute',...(fig?['Permissive']:['Prune'])]);if(t.length>last*.75||t.length<36)continue;
const re=near(t);lv.push([all.length,re.length,+(Math.max(e,err)*(rough?3:1)).toFixed(5)]);for(const x of re)all.push(x);last=re.length}
if(lv.length){out[g.id]={w:+g.wide.toFixed(4),l:lv,n:all.length,i:pack(all)};A+=idx.length/3;B+=lv[0][1]/3}rows.push([idx.length/3,(g.name||'-')+' '+idx.length/3+' > '+lv.map(l=>l[1]/3+'@'+l[2]).join(' ')])}
await b.close();fs.writeFileSync(process.argv[2],JSON.stringify(out));rows.sort((a,b)=>b[0]-a[0]);console.log(rows.slice(0,40).map(r=>r[1]).join('\n'));console.log('full',A,'first step',B,'file',fs.statSync(process.argv[2]).size)
