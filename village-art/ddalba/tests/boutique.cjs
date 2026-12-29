// the strawberry boutique: its button, its walls, the camera. python3 -m http.server 8125 -d public ; node tests/boutique.cjs
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});let bad=0;const ok=(c,m)=>{console.log('boutique',c?'ok  ':'FAIL',m);if(!c)bad=1};
const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});p.on('pageerror',e=>{bad=1;console.log('ERR',e.message)});await p.route(/googleapis|gstatic|hivemq|mosquitto|emqx/,r=>r.abort());
await p.goto('http://127.0.0.1:8125/village-ddalba/?intro=0');await p.waitForFunction(()=>window.village?.DR);await p.waitForFunction(()=>village.boutique.m,null,{timeout:60000});ok(true,'the house arrives');
await p.evaluate(()=>{villageStop=1;for(let i=0;i<150;i++)village.step(1/30);village.render()});
const go=(x,z,yaw)=>p.evaluate(([x,z,yaw])=>{const S=village.S,B=village.boutique;S.x=x;S.z=z;S.yaw=S.face=yaw??Math.atan2(B.x-x,B.z-z);for(let i=0;i<9;i++)village.step(1/30);for(let i=0;i<14;i++)village.render()},[x,z,yaw]);
await go(-3,14);ok(await p.isHidden('#wear')&&await p.isVisible('#bqtag'),'from afar its name, no button');
await go(6,17.4);ok(await p.isHidden('#wear')&&await p.isHidden('#near'),'no button at the door');
await go(-7,10.4);ok(await p.isHidden('#snap')&&await p.isHidden('#near'),'no button at the booth');await go(-8,5.5);ok(await p.isHidden('#wear')&&await p.isVisible('#near'),'the truck buttons at the truck');
// walk at it from all round, with the key a visitor uses
await p.keyboard.down('KeyW');const inside=await p.evaluate(()=>{const S=village.S,B=village.boutique,c=Math.cos(B.yaw),n=Math.sin(B.yaw);let got=0,near=0,doors=0;for(let a=0;a<6.28;a+=.3){S.x=B.x+Math.sin(a)*6.5;S.z=B.z+Math.cos(a)*6.5;for(let i=0;i<75;i++){S.yaw=Math.atan2(B.x-S.x,B.z-S.z);village.step(1/30);if(village.DR.on){doors++;village.DR.close();break}const x=S.x-B.x,z=S.z-B.z,u=Math.abs(x*c-z*n),v=x*n+z*c;if(Math.hypot(x,z)<5)near++;if(u<.74*B.k&&v>-.74*B.k&&v<.68*B.k)got++}}return[got,near,doors]});await p.keyboard.up('KeyW');ok(inside[0]===0&&inside[1]>99&&inside[2]>0&&inside[2]<8,'nobody gets through the walls '+inside);
// one walks in at the door and the dressing room is there; '완료' leaves one standing in front of it, and it does not open again by itself
const walk=()=>p.evaluate(()=>{const S=village.S,B=village.boutique;let i=0;for(;i<90&&!village.DR.on;i++){S.yaw=Math.atan2(B.x-S.x,B.z-S.z);village.step(1/30)}village.render();return village.DR.on});
await go(4.6,16.4);await p.keyboard.down('KeyW');ok(await walk(),'walking in opens the dressing room');if(process.env.SHOT){await p.waitForTimeout(500);await p.screenshot({path:process.env.SHOT+'/in.png'})}
await p.evaluate(()=>{document.querySelector('#dr .ok').click();for(let i=0;i<60;i++)village.step(1/30);village.render()});const out=await p.evaluate(()=>{const S=village.S,B=village.boutique,x=S.x-B.x,z=S.z-B.z;return{on:village.DR.on,u:x*Math.cos(B.yaw)-z*Math.sin(B.yaw),v:x*Math.sin(B.yaw)+z*Math.cos(B.yaw)}});await p.keyboard.up('KeyW');
ok(!out.on&&Math.abs(out.u)<.1&&out.v>4&&out.v<5.5,'done: standing in front of the door '+JSON.stringify(out));if(process.env.SHOT){await p.evaluate(()=>{for(let i=0;i<20;i++)village.render()});await p.screenshot({path:process.env.SHOT+'/out.png'})}
await b.close();console.log('exit',bad);process.exitCode=bad})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
