// the sled run, the snowman, and the aurora. python3 -m http.server 8125 -d public ; node tests/play.cjs [folder for pictures]
const {chromium}=require('playwright'),O=process.argv[2];(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log('play',c?'ok  ':'FAIL',m);if(!c)bad=1};
const page=async(w,h,o={})=>{const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,...o}),p=await x.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>ok(false,e.message));p.on('console',m=>{if(/error/i.test(m.type())&&!/ERR_|Failed to load/.test(m.text()))ok(false,m.text().slice(0,200))});await p.route(/wss?:|googleapis/,r=>r.abort());return p};
const open=async p=>{await p.goto('http://127.0.0.1:8125/village-ddalba/?intro=0',{timeout:60000});await p.waitForFunction(()=>window.village?.boutique.m&&village.HB.ok,null,{timeout:60000});await p.evaluate(()=>{villageStop=1;village.DR.close();village.SKY.at=13;window.T=n=>{for(let i=0;i<n;i++)village.step(1/30);village.render()};window.near=k=>{const q=k==='sled'?village.PG.at(18):[-8.6,18];const y=k==='sled'?Math.atan2(PLAY.dir[0],PLAY.dir[1]):0;Object.assign(village.S,{x:q[0],z:q[1],yaw:y,face:y});T(3)};T(230)})};
const T=(p,n)=>p.evaluate(n=>T(n),n),shot=(p,n)=>O&&p.screenshot({path:`${O}/play-${n}.png`}),fits=(p,q)=>p.evaluate(q=>{const l=[...document.querySelectorAll(q)].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.getBoundingClientRect()).filter(r=>r.width);return l.length>0&&l.every((r,i)=>r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&l.every((q,j)=>i===j||r.right<=q.left||q.right<=r.left||r.bottom<=q.top||q.bottom<=r.top))},q);
const size=async([w,h])=>{const p=await page(w,h),N=`${w}x${h} `;await open(p);
await p.evaluate(()=>{Object.assign(village.S,{x:0,z:10});T(3)});ok(!await p.isVisible('#playgo'),N+'no button far away');
/* sled */
await p.evaluate(()=>near('sled'));ok(await p.isVisible('#playgo')&&await p.textContent('#playgo')==='눈썰매 타기',N+'button at the run');await shot(p,w+'-gate');ok(await fits(p,'#playgo'),N+'button fits');
const gate=await p.evaluate(()=>[village.S.x,village.S.z]);
await p.tap('#playgo');
ok(!await p.isVisible('#joy')&&await fits(p,'#winterUI .exit,#winterUI .primary'),N+'race controls fit');
/* Race with the desktop fallback; exercise a real pointer drag separately. */
const race=fast=>p.evaluate(fast=>{
 const {S,SM,step}=village,ui=document.querySelector('#winterUI');
 ui.querySelector('.primary').click();
 let boost=false,slip=false,n=0,far=0;
 const key=(type,code)=>window.dispatchEvent(new KeyboardEvent(type,{code,key:code,bubbles:true,cancelable:true}));
 while(SM.winter.mode==='ride'&&n++<4000){const dir=SM.winter.pilot(fast);key('keyup','ArrowLeft');key('keyup','ArrowRight');if(Math.abs(dir)>.1)key('keydown',dir<0?'ArrowLeft':'ArrowRight');step(1/30);far=Math.max(far,Math.hypot(S.x,S.z));const m=ui.querySelector('.feedback')?.textContent||'';boost||=/딸기/.test(m);slip||=/바나나/.test(m)}
 key('keyup','ArrowLeft');key('keyup','ArrowRight');T(2);
 const home=SM.winter.mode==='finish'&&Math.hypot(S.x,S.z)<19.5,said=ui.querySelector('.finish-result')?.textContent||'',shown=!!ui.querySelector('.quit');
 ui.querySelector('.quit')?.click();T(2);
 return{n,far,boost,slip,home,said,shown,save:JSON.parse(localStorage.getItem('ddalba-snow-v4'))};
},fast);
await p.tap('#winterUI .primary');await T(p,115);ok(await fits(p,'#winterUI .exit,#winterUI .hud')&&!await p.isVisible('#joy'),N+'progress and pause, no joystick');ok(await fits(p,'#winterUI .sled-steer button'),N+'two touch direction controls fit');await shot(p,w+'-ride');
const leftButton=await p.locator('[data-sled-dir="-1"]').boundingBox();await p.mouse.move(leftButton.x+leftButton.width/2,leftButton.y+leftButton.height/2);await p.mouse.down();await T(p,8);ok(await p.getAttribute('[data-sled-dir="-1"]','aria-pressed')==='true',N+'direction button held');await p.mouse.up();ok(await p.getAttribute('[data-sled-dir="-1"]','aria-pressed')==='false',N+'direction button released');
await p.mouse.move(w*.25,h*.6);await p.mouse.down();await p.mouse.move(w*.75,h*.6,{steps:5});await T(p,12);await p.mouse.up();
await p.tap('#winterUI .exit');ok(await p.isVisible('#winterUI .quit'),N+'pause menu');await p.tap('#winterUI .primary');
await p.keyboard.press('Escape');await T(p,3);
ok(await p.evaluate(([x,z])=>!village.SM.winter.mode&&Math.hypot(village.S.x-x,village.S.z-z)<.1,gate),N+'Escape restores the gate');
await p.evaluate(()=>village.SM.winter.openSled());
const first=await race(false);ok(first.home&&first.far>100&&first.slip&&first.shown&&/신기록/.test(first.said),N+'round the village and off the sled on the square: '+first.said);
ok(await p.isVisible('#joy')&&await p.isVisible('#playgo'),N+'one can walk on, or ride again');await T(p,45);await shot(p,w+'-home');
ok(await p.evaluate(()=>{const{S}=village,x=S.x,z=S.z,j=document.querySelector('#joy'),r=j.getBoundingClientRect(),go=(t,y)=>j.dispatchEvent(new PointerEvent(t,{pointerId:1,bubbles:true,clientX:r.left+r.width/2+20,clientY:r.top+r.height/2+y}));go('pointerdown',-20);T(20);go('pointerup',0);const d=Math.hypot(S.x-x,S.z-z);T(130);Object.assign(S,{x,z});T(3);return d>1&&document.querySelector('#sledDone').hidden}),N+'the joystick walks there, the result goes away');
await p.evaluate(()=>village.SM.winter.openSled());
const retry=await race(true);ok(retry.home&&retry.boost&&retry.save.bestTime<first.save.bestTime,N+'strawberries make it faster: '+retry.said);
/* snowman */
await p.evaluate(()=>near('snow'));await T(p,3);ok(await p.textContent('#playgo')==='눈사람 만들기'&&await p.isVisible('#playgo')&&!await p.isVisible('#snap'),N+'button at the snowman, not the photo booth\'s');await p.tap('#playgo');await T(p,20);await p.waitForTimeout(900);await T(p,1);ok(await fits(p,'#play .push,#play .x'),N+'rolling button fits');await shot(p,w+'-roll');
await p.mouse.move(w*.7,h*.45);await p.mouse.down();for(let k=0;k<14&&await p.evaluate(()=>village.PG.state().man.n)===0;k++){await p.mouse.move(k%2?w*.7:w*.25,h*.45,{steps:4});await T(p,2)}await p.mouse.up();await T(p,25);ok(await p.evaluate(()=>village.PG.state().man.n===1),N+'rubbing rolls the first ball');
await p.evaluate(()=>{const b=document.querySelector('#play .push'),ev=t=>b.dispatchEvent(new PointerEvent(t,{pointerId:1,bubbles:true}));ev('pointerdown');T(190);ev('pointerup');T(40)});ok(await p.evaluate(()=>village.PG.state().man.n===3)&&await p.isVisible('#play .choose'),N+'holding the button rolls the others');
ok(await fits(p,'#play .choose button'),N+'colours fit');await p.tap('#play .choose [aria-label="모자 색"] [aria-label="라벤더"]');await T(p,30);await shot(p,w+'-choose');ok(await p.evaluate(()=>village.PG.state().man.pick.join()==='1,2'),N+'hat colour');
await p.tap('#play .choose .ds-cta');await T(p,20);await shot(p,w+'-snowman');await p.waitForFunction(()=>!village.PG.mode,null,{timeout:6000});await T(p,3);ok(await p.evaluate(()=>localStorage.getItem('ddalba-snowman-v1')==='12'&&Math.hypot(village.S.x,village.S.z)<20.5),N+'it stays, and one is back on the paving');
if(w===390){
await p.evaluate(()=>{for(const[x,z]of[[0,17],[8,8],[0,-10],[-9,4],[10,-4]]){Object.assign(village.S,{x,z,m:0});T(2)}});
ok(await p.evaluate(()=>village.SM.pairs===undefined&&!localStorage.getItem('ddalba-pairs-v1')),'walking former fruit spots does not collect anything');
await open(p);await T(p,4);
ok(await p.evaluate(()=>!village.PG.mode&&village.PG.state().mine.join()==='1,2'),'snowman remains after reload');
/* aurora */
const sky=async(at,f)=>p.evaluate(([at])=>{village.SKY.at=at;Object.assign(village.S,{x:0,z:24,yaw:Math.PI,face:Math.PI,dist:9,pitch:-.05});T(4);T(2);return village.PG.aur},[at]);ok(await sky(13)===0,'no aurora by day');{const a=await sky(22.5);ok(a>.9,'aurora at night: '+a)};/* a shooting star straight ahead: the same sum as in the sky shader (patch32.py) */
ok(await p.evaluate(()=>{const G=village.gl,wrap=v=>v-2*Math.PI*Math.round(v/2/Math.PI),fr=v=>v-Math.floor(v);for(let k=1;k<400;k++)for(let f=0;f<6;f++){const a=fr((k+17*f)*.618)*6.283-3.1416,x=wrap(a-Math.PI);if(Math.abs(x)<.1){village.S.time=(k+.06-f*.1667)*9-3;village.render();return true}}return false}),'a shooting star comes past');await shot(p,'aurora')
/* somebody else on the run */
ok(await p.evaluate(()=>{const o=village.PG.at(50);return village.PG.height(...o)>5&&village.PG.height(0,10)===null}),'the run has a height, the plaza has none')}
await p.context().close()};
await Promise.all((process.argv[3]?[process.argv[3].split('x').map(Number)]:[[390,844],[360,640],[844,390]]).map(q=>size(q).catch(e=>ok(false,q+' '+e.message.split('\n')[0]))));await b.close();process.exit(bad)})()
