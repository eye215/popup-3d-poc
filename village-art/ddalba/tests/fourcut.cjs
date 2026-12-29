// four cuts inside the photo booth, with the character. python3 -m http.server 8125 -d public ; node tests/fourcut.cjs [folder for pictures]
const {chromium}=require('playwright');const out=process.argv[2];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});let bad=0;const ok=(c,m)=>{console.log('fourcut',c?'ok  ':'FAIL',m);if(!c)bad=1};
const page=async()=>{const q=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,permissions:['camera'],deviceScaleFactor:out?2:1});q.setDefaultTimeout(90000);q.on('pageerror',e=>{bad=1;console.log('ERR',e.message)});return q};
const booth=async mode=>{const q=await page(),shot=n=>out&&q.screenshot({path:out+'/'+n+'.png'}),pick=i=>q.locator('.opt.four').nth(i).click();
await q.goto('http://127.0.0.1:8125/jjim/photobooth/');await shot('home');ok(await q.isHidden('#fourcut-entry')&&await q.locator('.mode-card:visible').count()===2,mode+': two ways to shoot on the first screen');
await q.evaluate(()=>{__booth.state.tracker={start(v,f){window.see=f},stop(){},close(){}}});
await q.tap(`[data-mode=${mode}]`);await q.waitForFunction(()=>__booth.stage&&window.see&&document.querySelector('#loading').hidden);
ok(await q.evaluate(()=>__booth.state.tracking&&__booth.state.pose==='auto'&&__booth.state.expression==='auto'),mode+': follows me from the start');
await q.tap('[data-cuts="1"]');await q.waitForTimeout(400);await shot(mode+'-one');
await q.tap('[data-cuts="4"]');await q.waitForSelector('.opt.four');ok(await q.locator('.opt.four').count()===6,mode+': six frames');
for(const i of[0,4]){await pick(i);await q.waitForTimeout(900);await shot(mode+'-frame'+i);
ok(await q.evaluate(()=>{const r=document.querySelector('#stage').getBoundingClientRect(),c=+getComputedStyle(document.querySelector('#stage')).getPropertyValue('--cut');return Math.abs(r.width/r.height-c)<.03}),mode+': the stage has the shape of the hole '+i);
for(const t of['frame','face','pose','place'])for(const h of[844,664,560]){await q.tap(`[data-tab=${t}]`);await q.setViewportSize({width:390,height:h});await q.waitForTimeout(150);const r=await q.evaluate(()=>{const b=document.querySelector('#shutter').getBoundingClientRect(),p=document.querySelector('#panel').getBoundingClientRect();return[b.bottom<=innerHeight-6,p.bottom<=b.top+1]});if(r.includes(false))ok(false,`the shutter fits, ${t} at ${h} ${r}`)}
await q.setViewportSize({width:390,height:844});
await q.tap('#shutter');await q.waitForFunction(()=>document.querySelectorAll('#shots canvas').length===2);await q.evaluate(()=>{__booth.state.pose='cheer'});await q.waitForTimeout(600);await shot(mode+'-taking'+i);
await q.waitForFunction(()=>document.querySelector('#app').dataset.screen==='result');await q.waitForTimeout(400);await shot(mode+'-result'+i);
const s=await q.evaluate(()=>{const p=document.querySelector('#photo');return[p.naturalWidth,p.naturalHeight,document.querySelector('#save').getBoundingClientRect().bottom<=innerHeight]});ok(s[0]===[1104,,,,1458][i]&&s[1]===[2985,,,,2487][i]&&s[2],mode+': one picture of four cuts '+s);
if(out)require('fs').writeFileSync(out+`/${mode}-photo${i}.jpg`,Buffer.from((await q.evaluate(async()=>{const r=await(await fetch(document.querySelector('#photo').src)).blob();return new Promise(k=>{const f=new FileReader();f.onload=()=>k(f.result.split(',')[1]);f.readAsDataURL(r)})})),'base64'));
ok(await q.evaluate(async()=>{navigator.canShare=()=>true;navigator.share=async d=>{window.shared=d.files[0]};for(let i=0;i<40&&!window.shared;i++){document.querySelector('#insta').click();await new Promise(r=>setTimeout(r,150))}const b=await createImageBitmap(shared);window.story=shared;window.shared=null;return b.width===1080&&b.height===1920}),mode+': a story picture goes to the share sheet');
await q.tap('#retake');ok(await q.isVisible('#cuts')&&await q.isHidden('#shots')&&!await q.evaluate(()=>__booth.state.busy),mode+': ready for another');await q.tap('[data-tab=frame]')}
// leaving in the middle takes nothing
await q.tap('#shutter');await q.waitForTimeout(1200);await q.tap('#exit');await q.waitForTimeout(4500);ok(await q.evaluate(()=>document.querySelector('#app').dataset.screen==='home'&&!__booth.state.busy&&!document.querySelector('#countdown').textContent),mode+': leaving stops the shooting');};
// the page for shooting with friends uses the same frames
const friends=async()=>{const q=await page();await q.goto('http://127.0.0.1:8125/jjim/photobooth/fourcut.html');await q.waitForSelector('.frame');await q.click('.frame >> nth=2');await q.click('#camera');await q.waitForSelector('#start:enabled');await q.click('#start');await q.waitForSelector('#result:not([hidden])');await q.waitForTimeout(400);ok(true,'the other four-cut page still works');out&&await q.screenshot({path:out+'/friends.png'})};
await Promise.all([booth('as'),booth('with'),friends()]);
await b.close();console.log('exit',bad);process.exitCode=bad})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
