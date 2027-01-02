import assert from 'node:assert/strict';
import { deliverPhoto, photoHint, deliveryHint, deliveryPlatform, canSharePhoto, instagramDestination, INSTAGRAM_WEB } from '../public/jjim/photobooth/photo-delivery.js';
const file=new File([new Uint8Array([1,2,3])],'sweet-seoul.png',{type:'image/png'}),url='blob:finished';
const calls=[];
const download=(f,u)=>{assert.equal(f,file);assert.equal(u,url);calls.push('download')};
const preview=(f,u,opts)=>{assert.equal(f,file);assert.equal(u,url);calls.push('preview');assert.equal(opts.download,download)};
for(const [nav,platform,savePath] of [
  [{userAgent:'Android'},'android','preview'],
  [{userAgent:'iPhone'},'ios','preview'],
  [{platform:'MacIntel',maxTouchPoints:5},'ios','preview'],
  [{userAgent:'Android KAKAOTALK'},'in-app','preview'],
  [{userAgent:'iPhone Instagram'},'in-app','preview'],
  [{},'desktop','download-requested']
]){
  assert.equal(deliveryPlatform(nav),platform);
  calls.length=0;
  assert.equal(await deliverPhoto(file,url,{nav,download,preview}),savePath);
  assert.deepEqual(calls,[savePath==='preview'?'preview':'download']);
  calls.length=0;
  const launch=destination=>{assert.equal(destination,instagramDestination(nav));calls.push('launch')};
  assert.equal(await deliverPhoto(file,url,{nav,download,preview,share:true,launch}),platform==='desktop'?'instagram-requested':'save-before-instagram');
  assert.deepEqual(calls,platform==='desktop'?['download','launch']:['preview'],'save first, do not launch mobile before user confirmation');
}
assert.match(instagramDestination({userAgent:'iPhone'}),/^instagram:\/\/library\?/);
assert.match(instagramDestination({userAgent:'Android'}),/^intent:\/\/library\?/);
assert.match(instagramDestination({userAgent:'Android KAKAOTALK'}),/package=com.instagram.android/);
assert.equal(instagramDestination({}),INSTAGRAM_WEB);
assert.equal(canSharePhoto(file,{share(){},canShare:()=>true}),true);
assert.equal(canSharePhoto(file,{share(){},canShare:()=>{throw Error()}}),false);
assert.equal(canSharePhoto(file,{}),false);
calls.length=0;
const shareNav={userAgent:'iPhone',canShare:()=>true,share(){throw Error('must not call native share')}};
assert.equal(await deliverPhoto(null,null,{nav:shareNav,share:true,launch:()=>calls.push('launch')}),'unavailable');
assert.deepEqual(calls,[]);
assert.equal(await deliverPhoto(file,url,{nav:shareNav,share:true,download,preview,launch:()=>{throw Error('must not launch until confirmed')}}),'save-before-instagram');
assert.deepEqual(calls,['preview']);
assert.equal(await deliverPhoto(file,url,{nav:{},share:true,download,launch:()=>{throw Error('blocked')}}),'instagram-unavailable');
let fallback=false;
assert.equal(await deliverPhoto(file,url,{nav:{},download:()=>{throw Error('blocked')},preview:()=>fallback=true}),'preview');
assert.equal(fallback,true);
assert.equal(await deliverPhoto(null,url,{nav:{}}),'unavailable');
assert.match(photoHint(),/완성 사진/);
assert.match(deliveryHint('download-requested'),/다운로드를 요청/);
assert.doesNotMatch(deliveryHint('download-requested'),/저장되었습니다/);
assert.match(deliveryHint('preview'),/기기에서 확인/);
console.log('PASS: mobile gallery save first, desktop download before launch, explicit web fallback, honest save status');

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
    deliverPhoto:async(f,u,{share})=>{assert.equal(f,file);assert.equal(u,url);actions.push(share);return share?'save-before-instagram':'preview'}
  });
  await get(legacy?'save':'#save').onclick();await new Promise(r=>setImmediate(r));
  await get(legacy?'share':'#insta').onclick();await new Promise(r=>setImmediate(r));
  assert.deepEqual(actions,[false,true]);
  assert.equal(get(legacy?'instagram-fallback':'#instagram-fallback').hidden,true);
}
console.log('PASS: main and legacy result action bindings');
