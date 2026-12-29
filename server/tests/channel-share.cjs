// Disposable local server, no Supabase, real map button and captured native share.
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const pair=await require('./isolated.cjs')({CHANNEL_CAPACITY:'2',VITE_ROOM_URL:'',VITE_SUPABASE_URL:'',VITE_SUPABASE_PUBLISHABLE_KEY:''});
 let browser;
 try{
  browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await context.addInitScript(()=>{
   window.sharedLinks=[];
   Object.defineProperty(navigator,'share',{configurable:true,value:async data=>window.sharedLinks.push(data.url)});
  });
  async function open(query,shared){
   const p=await context.newPage();
   const entry=new URL(shared||pair.url+'/?net=1'+query);entry.searchParams.set('intro','0');
   await p.goto(entry.href,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>window.village?.GF&&window.village?.WE.live&&!window.openingOn);
   await p.evaluate(()=>{if(village.DR.on)document.querySelector('#dr .ok').click()});
   await p.waitForFunction(()=>!village.DR.on);
   return p;
  }
  const a=await open(''),b=await open('');
  const c=await open('&channel=999'); // stale requested channel falls back to actual channel 2
  await c.waitForFunction(()=>window.villageShareUrl(location.origin+'/').includes('channel=2'));
  await c.evaluate(()=>{const S=village.S,a=Math.atan2(-13.4,9.6);Object.assign(S,{x:-13.4-Math.sin(a)*6,z:9.6-Math.cos(a)*6,yaw:a+.3,face:a+.3,dist:9,pitch:.3})});
  const button=c.getByRole('button',{name:'친구에게 공유하기',exact:true});
  await button.click();
  const shared=await c.evaluate(()=>window.sharedLinks.at(-1));
  assert.equal(shared,pair.url+'/?net=1&channel=2');
  assert.equal(await c.locator('#village-net').count(),0,'works outside debug mode');
  // A friend who uses the actual shared link joins the same room.
  const d=await open('',shared);
  await d.waitForFunction(()=>window.villageShareUrl(location.origin+'/').includes('channel=2'));
  assert.deepEqual((await (await fetch(pair.url+'/health')).json()).channels.map(r=>[r.channel,r.players]),[[1,2],[2,2]]);
  await Promise.all([a,b,c,d].map(p=>p.close()));
  console.log('CHANNEL SHARE OK');
 }finally{await browser?.close();await pair.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
