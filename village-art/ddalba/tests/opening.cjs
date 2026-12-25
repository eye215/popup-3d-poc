// opening.cjs full|skip|reduced|none [folder for screenshots]
const {chromium}=require('playwright');const[,,mode='full',out]=process.argv;let bad=0;const ok=(c,m)=>{console.log(c?'ok  ':'FAIL',m);if(!c)bad=1};
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:390,height:780},deviceScaleFactor:+process.env.DPR||1,reducedMotion:mode==='reduced'?'reduce':'no-preference'});
p.on('pageerror',e=>ok(false,e.message));await p.route(/wss?:|googleapis/,r=>r.abort());const shot=async n=>out&&p.screenshot({path:`${out}/m-${mode}-${n}.png`});
const t0=Date.now();await p.goto('http://127.0.0.1:8125/village-ddalba/'+(mode==='none'?'?intro=0':''));
if(mode==='none'){await p.waitForFunction(()=>window.village&&document.body.classList.contains('dress'));ok(!await p.$('#opening'),'?intro=0 goes straight to the dress-up screen');await b.close();process.exit(bad)}
const f=await(await p.waitForSelector('#opening')).contentFrame();const phase=x=>f.waitForFunction(x=>window.__opening?.phase===x,x,{timeout:60000});
await f.waitForFunction(()=>window.__opening,null,{timeout:60000});ok(await p.evaluate(()=>window.openingReady&&window.openingStarted),'film starts once the map is ready, '+(Date.now()-t0)+' ms');
const made=()=>f.evaluate(()=>[__opening.renderer.info.programs.length,__opening.renderer.info.memory.textures].join());const before=await made();
if(mode==='skip'){await f.click('#skip')}else{if(mode==='full'){await f.evaluate(()=>__opening.seek(3));await p.waitForTimeout(900)};await phase('invite');await shot('invite');await f.click('#seal',{force:true});await f.click('#depart',{timeout:30000});if(mode==='full'){await f.waitForFunction(()=>__opening.leave>4);await shot('plane');ok(await made()===before,'nothing new is prepared while the film plays, '+before)}}
await p.waitForSelector('#opening',{state:'detached',timeout:60000});ok(true,'opening uncovers the map');await p.waitForTimeout(800);await shot('dress');
ok(await p.evaluate(()=>document.body.classList.contains('dress')&&document.querySelector('#dr .ok').textContent==='다 골랐어요'),'dress-up screen is waiting');
await p.click('#dr .ok');await p.waitForTimeout(800);ok(await p.evaluate(()=>!document.body.classList.contains('dress')),'start goes into the map');await shot('map');
await b.close();process.exit(bad)})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
