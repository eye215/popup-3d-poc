// opening.cjs full|gift|skip|reduced|none [folder for screenshots]
const {chromium}=require('playwright');const[,,mode='full',out]=process.argv;let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad=1};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:390,height:780},deviceScaleFactor:+process.env.DPR||1,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
p.on('pageerror',e=>ok(false,e.message));await p.route(/wss?:|googleapis/,r=>r.abort());const shot=async n=>out&&p.screenshot({path:`${out}/m-${mode}-${n}.png`});
const gift=mode==='gift', flight=gift||mode==='full';
const code='11126070403030200011';
const t0=Date.now();await p.goto('http://127.0.0.1:8125/village-ddalba/'+(gift?'gift/?k='+code+'&name='+encodeURIComponent('딸바스무디요정님'):mode==='none'?'?intro=0':''));
if(mode==='none'){await p.waitForFunction(()=>window.village&&document.body.classList.contains('dress'));ok(!await p.$('#opening'),'?intro=0 goes straight to the dress-up screen');await b.close();process.exit(bad)}
const f=await(await p.waitForSelector('#opening')).contentFrame();const phase=x=>f.waitForFunction(x=>window.__opening?.phase===x,x,{timeout:60000});
await f.waitForFunction(()=>window.__opening,null,{timeout:60000});ok(await p.evaluate(()=>window.openingReady&&window.openingStarted),'film starts once the map is ready, '+(Date.now()-t0)+' ms');
const made=()=>f.evaluate(()=>[__opening.renderer.info.programs.length,__opening.renderer.info.memory.textures].join());const before=await made();
if(mode==='skip'){await f.click('#skip')}else{if(flight){await f.evaluate(()=>__opening.seek(3));await p.waitForTimeout(900)};await phase('invite');await shot('invite');await f.click('#seal',{force:true});await f.click('#depart',{timeout:30000});if(flight){await f.waitForFunction(()=>__opening.leave>4,null,{timeout:90000});await shot('plane');
if(gift)ok(await p.isHidden('#thanks'),'gift stays hidden during flight');
ok(await made()===before,'nothing new is prepared while the film plays, '+before)}}
await p.waitForSelector('#opening',{state:'detached',timeout:60000});ok(true,'opening uncovers the map');if(gift){
  await p.waitForSelector('#parcel .unwrap',{timeout:30000});
ok(await p.isHidden('#thanks'),'waits for unwrapping');
await p.click('#parcel .unwrap');
await p.waitForSelector('#parcel .case-well canvas.kit-tray',{timeout:90000});
await p.click('#parcel .wear');
await p.waitForSelector('#thanks',{timeout:5000});
  ok(await p.evaluate(k=>!window.openingOn && village.DR.pack().at(-1)==='딸바스무디요정님' && !village.SM.held && !village.FP.on && village.S.z===28 && !village.DR.on && village.DR.codeOf({...village.DR.L,hand:1})===k,code),'land in the gifted outfit without the dressing room');
  await shot('gift');
  await b.close();process.exit(bad);
}
if(mode==='reduced')ok(await p.evaluate(()=>!village.ARR.on),'no walk for reduced motion');else{
  ok(await p.evaluate(()=>village.ARR.on&&document.body.classList.contains('arriving')&&village.S.z>38),'the visitor comes out of the plane');
  await p.waitForFunction(()=>village.ARR.t>2.3,null,{timeout:60000});ok(await p.evaluate(()=>village.S.g===1&&village.ARR.y>2.4),'waves at the top of the stairs');await shot('wave');
  if(mode==='skip')await p.mouse.click(190,300);else{await p.waitForFunction(()=>village.ARR.t>6.9,null,{timeout:60000});ok(await p.evaluate(()=>village.ARR.y<.5&&village.S.z<37.3),'walks down to the carpet')}}
await p.waitForFunction(()=>village.DR.on,null,{timeout:60000});ok(await p.waitForFunction(()=>!document.body.classList.contains('arriving')&&!document.querySelector('#fadeover')&&!village.ARR.on,null,{timeout:15000}).then(()=>true,()=>false),'the walk is over and nothing covers the screen');await p.waitForTimeout(800);await shot('dress');
ok(await p.evaluate(()=>document.body.classList.contains('dress')&&document.querySelector('#dr .ok').textContent==='완료'),'dress-up screen is waiting');
await p.click('#dr .ok');await p.waitForTimeout(800);ok(await p.evaluate(()=>!document.body.classList.contains('dress')),'start goes into the map');await shot('map');
await b.close();process.exit(bad)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
