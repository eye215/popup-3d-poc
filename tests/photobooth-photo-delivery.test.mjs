import assert from 'node:assert/strict';
import { deliverPhoto, photoHint, deliveryHint, deliveryPlatform, canSharePhoto } from '../public/jjim/photobooth/photo-delivery.js';
const file=new File([new Uint8Array([1,2,3])],'sweet-seoul.png',{type:'image/png'}),url='blob:finished';
const calls=[];
const download=(f,u)=>{assert.equal(f,file);assert.equal(u,url);calls.push('download')};
const preview=(f,u,opts)=>{assert.equal(f,file);assert.equal(u,url);calls.push('preview');assert.equal(opts.download,download)};
for(const [nav,platform,savePath] of [
  [{userAgent:'Android'},'android','download-requested'],
  [{userAgent:'iPhone'},'ios','download-requested'],
  [{platform:'MacIntel',maxTouchPoints:5},'ios','download-requested'],
  [{userAgent:'Android KAKAOTALK'},'in-app','download-requested'],
  [{userAgent:'iPhone Instagram'},'in-app','download-requested'],
  [{},'desktop','download-requested']
]){
  assert.equal(deliveryPlatform(nav),platform);
  calls.length=0;
  assert.equal(await deliverPhoto(file,url,{nav,download,preview}),savePath);
  assert.deepEqual(calls,[savePath==='preview'?'preview':'download']);
  calls.length=0;
  assert.equal(await deliverPhoto(file,url,{nav,download,preview,share:true}),'preview');
  assert.deepEqual(calls,['preview'],'never navigate away or open OS sheet before the user chooses');
}
assert.equal(canSharePhoto(file,{share(){},canShare:()=>true}),true);
assert.equal(canSharePhoto(file,{share(){},canShare:()=>{throw Error()}}),false);
assert.equal(canSharePhoto(file,{}),false);
calls.length=0;
const shareNav={canShare:({files})=>files[0]===file,share:async({files})=>{assert.equal(files[0],file);calls.push('native-share')}};
assert.equal(await deliverPhoto(file,url,{nav:shareNav,download,preview,share:true}),'file-shared');
assert.deepEqual(calls,['native-share']);
assert.equal(await deliverPhoto(file,url,{nav:{...shareNav,share:async()=>{throw Object.assign(Error(),{name:'AbortError'})}},download,preview,share:true}),'cancelled');
assert.equal(await deliverPhoto(file,url,{nav:{...shareNav,share:async()=>{throw Error('blocked')}},download,preview,share:true}),'preview');
let fallback=false;
assert.equal(await deliverPhoto(file,url,{nav:{},download:()=>{throw Error('blocked')},preview:()=>fallback=true}),'preview');
assert.equal(fallback,true);
assert.equal(await deliverPhoto(null,url,{nav:{}}),'unavailable');
assert.match(photoHint(),/완성 사진/);
assert.match(deliveryHint('download-requested'),/다운로드를 요청/);
assert.doesNotMatch(deliveryHint('download-requested'),/저장되었습니다/);
assert.match(deliveryHint('preview'),/기기에서 확인/);
console.log('PASS: mobile platform routing, native file share and Instagram fallback, exact original file and honest save status');

const {readFileSync}=await import('node:fs');
const {runInNewContext}=await import('node:vm');
for(const legacy of [false,true]){
  const src=readFileSync(new URL('../public/jjim/photobooth/'+(legacy?'fourcut.js':'booth.js'),import.meta.url),'utf8');
  const start=src.indexOf('async function deliverResult(share)');
  const end=src.indexOf(legacy?"$('again').onclick":"const wait = ms =>",start);
  const elements={};
  const get=id=>elements[id]??={hidden:true,textContent:'',addEventListener(type,fn){this.onclick=fn}};
  const actions=[];
  runInNewContext(src.slice(start,end),{
    $:get,photoFile:file,photoUrl:url,resultFile:file,resultUrl:url,deliveryPending:null,
    app:{dataset:{screen:'result'}},deliveryHint,
    deliverPhoto:async(f,u,{share})=>{assert.equal(f,file);assert.equal(u,url);actions.push(share);return share?'preview':'download-requested'}
  });
  await get(legacy?'save':'#save').onclick();await new Promise(r=>setImmediate(r));
  await get(legacy?'share':'#insta').onclick();await new Promise(r=>setImmediate(r));
  assert.deepEqual(actions,[false,true]);
  assert.equal(get(legacy?'instagram-fallback':'#instagram-fallback').hidden,false);
}
console.log('PASS: main and legacy result action bindings');
