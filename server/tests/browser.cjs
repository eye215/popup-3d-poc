const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const pair=await require('./isolated.cjs')();
 const browsers=[];
 const errors=[],remote=[];
 try{
 const url=pair.url;

 const health=async()=>{
  const data=await (await fetch(url+'/health')).json();
  assert.equal(data.ok,true);
  return data;
 };
 await health();
 const panel=p=>p.locator('#village-net').innerText();
 async function setup(m){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
  browsers.push(browser);
  const ctx=await browser.newContext({viewport:m?{width:390,height:844}:{width:1200,height:800},hasTouch:m,isMobile:m});
  const p=await ctx.newPage();
  p.setDefaultTimeout(60000);
  p.on('pageerror',e=>{console.log('ERROR',e.message.slice(0,170));errors.push(e.message)});
  p.on('console',msg=>{
   if(msg.type()==='error'&&!msg.location().url.includes('/matchmake/'))errors.push(msg.text().slice(0,100));
  });
  p.on('response',r=>{
   const u=new URL(r.url());
   if(u.hostname.endsWith('.supabase.co')){
    remote.push([m,u.pathname,r.status()]);
    console.log('Supabase',m,u.pathname,r.status());
   }
  });
  p.on('websocket',w=>{console.log('socket',m,new URL(w.url()).pathname);w.on('close',()=>console.log('closed',m))});
  await p.goto((m&&process.env.TEST_LAN?url.replace('127.0.0.1',process.env.TEST_LAN):url)+'/?net=1&debug=1&intro=0',{waitUntil:'domcontentloaded'});
  await dress(p);
  return p;
 }
 async function dress(p){
  await p.waitForFunction(()=>window.village?.jarbooth?.m&&!village.S.land&&!window.openingOn);
  await p.evaluate(()=>{if(village.DR.on)document.querySelector('#dr .ok').click()});
  await p.waitForFunction(()=>!village.DR.on);

 }
 const [a,b]=await Promise.all([setup(false),setup(true)]);
 assert.equal((await health()).players,2);
 const sync=p=>p.waitForFunction(()=>village.WE.live&&village.WE.list.length===1,null,{timeout:9000});
 await Promise.all([sync(a),sync(b)]);
 const room=(await health()).room;
 for(const p of [a,b])assert.ok((await panel(p)).includes(room));
 assert.notEqual(await a.evaluate(()=>village.WE.list[0].id),await b.evaluate(()=>village.WE.list[0].id));
 console.log('synced',room);
 const place=async(p,x)=>p.evaluate(x=>Object.assign(village.S,{x,z:15,yaw:Math.PI,face:0,pitch:.18,dist:7.5}),x);
 await a.evaluate(()=>{village.DR.L.hue=2;village.DR.L.hair=2;village.DR.wearName('딸기구름')});
 await b.evaluate(()=>village.DR.wearName('우유별'));
 await Promise.all([place(a,-.68),place(b,.68)]);
 const verify=async(p,q)=>{
  const local=await p.evaluate(()=>({x:village.S.x,z:village.S.z,f:village.S.face,l:village.DR.pack()}));
  await q.waitForFunction(({x,z,f,l})=>{
   const o=village.WE.list[0];return o&&Math.hypot(x-o.x,z-o.z)<.04&&Math.cos(o.face-f)>.995&&o.look.nick===l.at(-1)&&o.look.top===l[4]&&o.look.hair===l[2]&&o.look.hue===l[3];
  },local,{timeout:6000})
 };
 await a.waitForTimeout(600);await verify(a,b);await verify(b,a);
 for(const p of [a,b])await p.waitForSelector('.nick:not(.me):not(.doing)');
 await a.waitForFunction(()=>document.querySelector('#village-net').innerText.includes('우유별'));
 await b.waitForFunction(()=>document.querySelector('#village-net').innerText.includes('딸기구름'));
 for(const p of [a,b]){
  assert.ok(await p.evaluate(()=>{
   const rect=id=>document.getElementById(id).getBoundingClientRect();
   const panel=rect('village-net');
   return panel.left>=rect('mp').right&&panel.right<=rect('st').left;
  }));
 }
 await a.evaluate(()=>document.querySelector('#hi').click());
 await b.waitForFunction(()=>village.WE.list[0].g===1,null,{timeout:4500});
 console.log('GESTURE OK');
 const shot=(p,n)=>process.env.SHOTS && p.screenshot({path:process.env.SHOTS+'/'+n+'.png'});
 await Promise.all([shot(a,'mac'),shot(b,'phone')]);
 for(const [p,q,k] of [[a,b,'a'],[b,a,'d']]){
  await p.keyboard.down(k);await q.waitForFunction(()=>village.WE.list[0].m>.2,null,{timeout:4000});
  await p.keyboard.up(k);await p.waitForTimeout(480);
  await verify(p,q);
 }
 console.log('MOVE OK');
 assert.equal(await a.evaluate(()=>village.FW.fire([1,1,1,1,1])),true);
 await b.waitForFunction(()=>village.FW.shows.some(s=>s.kind===1),null,{timeout:8000});
 console.log('FIREWORKS OK');
 const booth=async(p,u)=>p.evaluate(u=>{const j=village.jarbooth;Object.assign(village.S,j.at(u,1.3),{yaw:j.yaw+Math.PI,face:j.yaw+Math.PI})},u);
 await Promise.all([booth(a,-.33),booth(b,.33)]);
 await a.click('#lipStackGo');
 await b.waitForFunction(()=>village.WE.list[0].busy===3,null,{timeout:6000});
 await b.waitForFunction(()=>[...document.querySelectorAll('.nick.doing')].some(e=>e.textContent.includes('쌓는 중')));
 await b.tap('#lipStackGo');
 for(const p of [a,b]){
  const f=p.frameLocator('#lipStackModal iframe');
  await f.locator('[data-action=start]').click();
 }
 await a.waitForFunction(()=>village.WE.list[0].busy===3);
 await a.frameLocator('#lipStackModal iframe').locator('.ls-hud [data-action=exit]').click();
 assert.ok(await b.frameLocator('#lipStackModal iframe').locator('.ls-hud').isVisible());
 await b.frameLocator('#lipStackModal iframe').locator('.ls-hud [data-action=exit]').click();
 await a.waitForFunction(()=>village.WE.list[0].busy===0);
 console.log('STACK OK');
 await b.setViewportSize({width:844,height:390});
 await b.waitForTimeout(1100);
 await shot(b,'landscape');
 await b.tap('#village-net summary');assert.equal(await b.locator('#village-net').evaluate(e=>e.open),false);
 await b.tap('#village-net summary');assert.equal(await b.locator('#village-net').evaluate(e=>e.open),true);
 await b.setViewportSize({width:390,height:844});
 console.log('PANEL OK');
 const before=await a.evaluate(()=>village.WE.list[0].id);
 await b.reload({waitUntil:'domcontentloaded'});await dress(b);await sync(a);await sync(b);
 await a.waitForFunction(id=>village.WE.list.length===1&&village.WE.list[0].id!==id,before);
 assert.equal((await health()).players,2); console.log('RELOAD OK');
 await b.context().setOffline(true);
 await a.waitForFunction(()=>!village.WE.count,null,{timeout:15000});
 await b.context().setOffline(false);
 await sync(a);await sync(b);console.log('OFFLINE OK');
 await pair.stop();
 await a.waitForFunction(()=>!village.WE.live&&!village.WE.count);
 await b.waitForFunction(()=>!village.WE.live&&!village.WE.count);
 await booth(a,0);await a.click('#lipStackGo');
 const solo=a.frameLocator('#lipStackModal iframe');
 await solo.locator('[data-action=start]').click();
 await solo.locator('.ls-hud [data-action=exit]').click();
 await pair.start();await Promise.all([sync(a),sync(b)]);
 assert.notEqual(room,(await health()).room);
 console.log('SERVER RESTART + SOLO STACK OK');
 await b.close();await a.waitForFunction(()=>village.WE.list.length===0);
 console.log('LEAVE OK');
 const sibling=await a.context().newPage();await sibling.goto(url+'/?intro=0',{waitUntil:'domcontentloaded'});
 await sibling.waitForFunction(()=>window.village?.WE.live);
 assert.equal(await sibling.locator('#village-net').count(),0);assert.equal((await health()).players,2);
 await dress(sibling);
 await sync(sibling);await sync(a);
 if(process.env.TEST_SCORE==='1'){
  // Optional development DB write through actual gameplay. No debug bypass or seeded score.
  await sibling.evaluate(()=>village.DR.wearName('연결테스트'));
  await booth(sibling,.5);
  await sibling.click('#lipStackGo');
  const game=sibling.frameLocator('#lipStackModal iframe');
  const response=name=>sibling.waitForResponse(r=>r.url().endsWith('/rpc/'+name),{timeout:15000});
  const begin=response('lip_begin');
  await game.locator('[data-action=start]').click();
  await game.locator('.ls-hint.show').waitFor();
  await sibling.waitForTimeout(1150);
  await game.locator('.ls').press('Space');
  await game.locator('.ls-score strong:text-is("1")').waitFor({timeout:5000});
  assert.equal((await begin).ok(),true);
  const finish=response('lip_finish'),ranking=response('lip_today');
  await game.locator('.ls-hud [data-action=exit]').click();
  assert.equal((await finish).ok(),true);
  assert.equal((await ranking).ok(),true);
  console.log('NORMAL MODE SCORE + RANKING REFRESH OK');
 }
 await sibling.close();
 console.log('TAB OK');
 await a.waitForFunction(()=>village.WE.live);
 const board=a.waitForResponse(r=>r.url().endsWith('/rpc/wish_board'),{timeout:20000});
 await a.evaluate(()=>village.WI.openFeed());
 assert.ok(Array.isArray((await (await board).json()).items));
 for(const m of [false,true]){
  for(const path of ['/auth/v1/user','/rest/v1/rpc/lip_today']){
   assert.ok(remote.some(([mobile,name,status])=>mobile===m&&name===path&&status===200),path);
  }
 }
 assert.ok(!remote.some(([,name])=>name.endsWith('lip_begin')),'Debug mode should not post scores');
 assert.deepEqual(errors,[]);console.log('PASS anonymous auth, wishes, ranking and console');
 }finally{await Promise.all(browsers.map(b=>b.close()));await pair.close()}
})().catch(e=>{console.log(e.stack.slice(0,520));process.exitCode=1})
