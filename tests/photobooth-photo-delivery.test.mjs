import assert from 'node:assert/strict';
import { deliverPhoto, photoHint, deliveryHint } from '../public/jjim/photobooth/photo-delivery.js';
const file=new File([new Uint8Array([1,2,3])],'sweet-seoul.png',{type:'image/png'});
const url='blob:finished',calls=[];
const download=(f,u)=>{assert.equal(f,file);assert.equal(u,url);calls.push('download')};
const openInstagram=()=>{calls.push('instagram');return 'instagram-composer-requested'};
let shareCalls=0;
const share=()=>{shareCalls++;throw Error('OS share sheet must never be used')};
const run=async(nav,share,expected,events)=>{
  calls.length=0;
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:nav});
  const result=deliverPhoto(file,url,{share,download,openInstagram});
  assert.deepEqual(calls,events,'download and Instagram opening must run within the click');
  assert.equal(await result,expected);
};
for(const nav of [
  {userAgent:'Android',canShare:()=>true,share},
  {userAgent:'iPhone',canShare:()=>true,share},
  {platform:'MacIntel',maxTouchPoints:5,canShare:()=>true,share},
  {}
]){
  await run(nav,false,'download-requested',['download']);
  await run(nav,true,'instagram-composer-requested',['download','instagram']);
}
assert.equal(shareCalls,0);
calls.length=0;
assert.equal(await deliverPhoto(file,url,{share:true,download:()=>{throw Error('unsupported')},openInstagram}),'manual');
assert.deepEqual(calls,[]);
assert.equal(await deliverPhoto(file,url,{share:true,download,openInstagram:()=>{throw Error('blocked')}}),'instagram-manual');
assert.deepEqual(calls,['download']);
assert.equal(await deliverPhoto(null,url,{download,openInstagram}),'unavailable');
assert.equal(await deliverPhoto(file,'',{download,openInstagram}),'unavailable');
assert.match(photoHint(),/다운로드한 사진을 직접 선택/);
assert.match(deliveryHint('download-requested',false),/다운로드를 요청/);
assert.doesNotMatch(deliveryHint('download-requested',false),/저장되었습니다/);
assert.match(deliveryHint('instagram-composer-requested',true),/다운로드한 사진을 선택/);
assert.match(deliveryHint('instagram-manual',true),/Instagram 열기/);
assert.match(deliveryHint('manual',false),/길게 눌러 저장/);

// Exercise the real default DOM actions without opening a share sheet.
const domCalls=[];
globalThis.document={
  createElement(tag){assert.equal(tag,'a');return {click(){assert.equal(this.href,url);assert.equal(this.download,file.name);domCalls.push('click')},remove(){domCalls.push('remove')}}},
  body:{append(){domCalls.push('append')}}
};
globalThis.window={
  open(...args){assert.deepEqual(args,['https://www.instagram.com/','_blank','noopener,noreferrer']);domCalls.push('web')},
  location:{assign(href){domCalls.push(href)}}
};
for(const [nav,destination] of [
  [{userAgent:'iPhone'},'instagram://camera'],
  [{userAgent:'iPad'},'instagram://camera'],
  [{platform:'MacIntel',maxTouchPoints:5},'instagram://camera'],
  [{userAgent:'Android'},'intent://camera#Intent;scheme=instagram;package=com.instagram.android;end'],
  [{platform:'MacIntel',maxTouchPoints:0},'web'],
  [{userAgent:'Windows'},'web']
]){
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:nav});
  domCalls.length=0;
  assert.equal(await deliverPhoto(file,url),'download-requested');
  assert.deepEqual(domCalls,['append','click','remove']);
  domCalls.length=0;
  const result=deliverPhoto(file,url,{share:true});
  assert.deepEqual(domCalls,['append','click','remove',destination],'same-click download and platform destination');
  assert.equal(await result,destination==='web'?'instagram-web-requested':'instagram-composer-requested');
}
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{userAgent:'iPhone'}});
window.location.assign=()=>{throw Error('unsupported')};
assert.equal(await deliverPhoto(file,url,{share:true}),'instagram-manual');
assert.match(deliveryHint('instagram-web-requested',true),/만들기/);
assert.match(deliveryHint('instagram-composer-requested',true),/작성 화면의 갤러리/);

// Exercise both production result handlers with their real click bindings.
const { readFileSync }=await import('node:fs');
const { runInNewContext }=await import('node:vm');
for(const legacy of [false,true]){
  const pathname='../public/jjim/photobooth/'+(legacy?'fourcut.js':'booth.js');
  const src=readFileSync(new URL(pathname,import.meta.url),'utf8');
  const start=src.indexOf('async function deliverResult(share)');
  const end=src.indexOf(legacy?"$('again').onclick":"const wait = ms =>",start);
  assert.ok(start>=0&&end>start);
  const elements={};
  const get=id=>elements[id]??=( {hidden:true,textContent:'',addEventListener(type,fn){assert.equal(type,'click');this.onclick=fn}} );
  const alerts=[], actions=[];
  runInNewContext(src.slice(start,end),{
    $:get, photoFile:file,photoUrl:url,resultFile:file,resultUrl:url,deliveryPending:null,
    app:{dataset:{screen:'result'}},photoHint,deliveryHint,toast:()=>{},
    window:{alert:msg=>alerts.push(msg)},
    deliverPhoto:async(f,u,{share})=>{assert.equal(f,file);assert.equal(u,url);actions.push(share);return share?'instagram-composer-requested':'download-requested'}
  });
  const prefix=legacy?'':'#';
  await get(prefix+'save').onclick();
  assert.equal(alerts.length,1);
  assert.match(alerts[0],/다운로드를 요청했습니다/);
  assert.equal(get(prefix+'instagram-fallback').hidden,true);
  await get(legacy?'share':'#insta').onclick();
  assert.equal(alerts.length,1,'Instagram must not open a save dialog');
  assert.equal(get(prefix+'instagram-fallback').hidden,false);
  assert.deepEqual(actions,[false,true]);
}
console.log('PASS: iOS, iPadOS, Android, desktop; exact original file; no OS share sheet; direct Instagram navigation request; failure and honest status.');
