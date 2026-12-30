// Offline asset validation: execute the same plain JS assets in order and decode
// the exact binary loader buffers without a WebGL context.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const D='public/village-ddalba/',V='public/village/';
const ctx=vm.createContext({console,atob,btoa,TextDecoder,TextEncoder,Uint8Array,Int8Array,Uint16Array,Float32Array,ArrayBuffer,DataView,Math,JSON,Object,Number,Set,Map});
ctx.window=ctx;
function run(path){vm.runInContext(fs.readFileSync(path,'utf8'),ctx,{filename:path});}
for(const f of ['models.js','props.js','shop.js','people-2.js','hair2.js'])run(V+f);
for(const f of ['wear-13.js','legs-2.js','suit-1.js','base-2.js','rig-6.js','shoes-2.js','cream-1.js','hairs-1.js','boots-2.js','snow-2.js'])run(D+f);
for(const f of fs.readdirSync(D).filter(f=>/^garment-fit-data-2-\d+\.js$/.test(f)).sort())run(D+f);run(D+'garment-fit-1.js');
for(const file of ['hanbok/clothes-1.bin','cape/cape-2.bin','red/red-2.bin','mint/mint-1.bin']){
 const a=fs.readFileSync(D+file),n=a.readUInt32LE(0),h=JSON.parse(a.subarray(4,4+n)),cut=([o,l])=>Uint8Array.from(a.subarray(4+n+o,4+n+o+l)).buffer;
 for(const k of Object.keys(h)){
  if(!ctx.GARMENT_FIT_DATA[k])continue;
  const m=h[k],b=m.b,q=new Uint16Array(cut(m.p)),p=Float32Array.from(q,(x,i)=>b[i%3]+x/65535*b[3+i%3]);
  const model={p:p.buffer,n:cut(m.n),c:m.c?cut(m.c):new Uint8Array(q.length/3*4).map((x,i)=>i%4<3?255:150).buffer,i:cut(m.i),u:m.u&&Float32Array.from(new Uint16Array(cut(m.u)),(x,i)=>m.plain&&i>=m.plain*2?i%2-1:x/65535).buffer,w:cut(m.w)};
  ctx.MODELS[k]=ctx.GARMENT_FIT.apply(k,model);
 }
}
const bytes=x=>typeof x==='string'?Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer:x;
for(const [k,d] of Object.entries(ctx.GARMENT_FIT_DATA)){
 assert(ctx.GARMENT_FIT.loaded[k]===true,k+' fit skipped');const m=ctx.MODELS[k],p=new Float32Array(bytes(m.p)),i=new Uint16Array(bytes(m.i)),w=new Uint8Array(bytes(m.w||ctx.RIG.w[k]));
 assert.equal(p.length/3,d.nv);assert.equal(w.length,d.nv*8);assert(i.every(x=>x<d.nv));assert(p.every(Number.isFinite));
 for(let v=0;v<w.length;v+=8)assert(w[v+4]+w[v+5]+w[v+6]+w[v+7]===255);
 console.log('PASS',k,'vertices',d.nv,'faces',i.length/3);
}
const html=fs.readFileSync(D+'index.html','utf8');let n=0;for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(!m[1].trim())continue;new vm.Script(m[1],{filename:'inline-'+(++n)+'.js'});}
console.log('PASS inline scripts',n,'LOD aliases',Object.keys(ctx.GARMENT_FIT.lodAliases).length);
