const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  try{
    const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    await c.route(/googleapis|gstatic|hivemq|mosquitto|emqx/,r=>r.abort());
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    const url='http://127.0.0.1:8125/village-ddalba/?intro=0';
    const ready=async()=>{await p.goto(url);await p.waitForFunction(()=>window.village?.boutique.m&&!village.DR.on,null,{timeout:60000});await p.evaluate(()=>{window.villageStop=1})};
    await ready();
    const state=()=>p.evaluate(()=>{const {S,DR,boutique:B}=village;return {distance:Math.hypot(S.x-B.door.x,S.z-B.door.z),look:DR.pack(),top:DR.L.top,bot:DR.L.bot,shoe:DR.L.shoe,hand:DR.L.hand,head:DR.L.head,bag:DR.L.bag,arriving:document.body.classList.contains('arriving'),dressing:DR.on}});
    const initial=await state();assert(initial.distance>1&&initial.distance<4.6);assert(!initial.arriving&&!initial.dressing);assert(initial.top!==11&&initial.bot!==12&&initial.shoe!==3&&initial.head&&initial.bag&&!initial.hand);
    console.log('ok random clothed visitor starts in front of boutique',initial);
    if(process.env.ENTRY_SHOT)await p.screenshot({path:process.env.ENTRY_SHOT});
    await p.evaluate(()=>{village.DR.open()});await p.waitForFunction(()=>village.DR.on);await p.evaluate(()=>village.DR.set('hair',5));await p.tap('#dr .ok');
    const saved=(await state()).look;
    await ready();assert.deepEqual((await state()).look,saved);console.log('ok returns with saved look');
    await p.evaluate(()=>{const S=village.S;S.x=0;S.z=9;village.step(1/30);village.render()});
    assert(!await p.isVisible('#dr'));console.log('ok other map interactions remain available without forced dressing');
    // from the photo booth, when it could not close itself: no opening, the same look, in front of the booth
    const q=await c.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto('http://127.0.0.1:8125/jjim/photobooth/');await q.tap('#to-map');await q.waitForURL(/village-ddalba\/\?intro=0&at=booth$/);
    await q.waitForFunction(()=>window.village?.boutique.m,null,{timeout:60000});assert(await q.evaluate(()=>Math.hypot(village.S.x+8.9,village.S.z-13.2)<4));assert(!await q.locator('#opening').count());assert.deepEqual(await q.evaluate(()=>village.DR.pack()),saved);
    if(process.env.ENTRY_SHOT)await q.screenshot({path:process.env.ENTRY_SHOT.replace('.png','-booth.png')});console.log('ok back from the photo booth without the opening');
    assert.deepEqual(errors,[]);console.log('ok no page errors');
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
