// the camera button: a photo of the character where it stands. python3 -m http.server 8125 -d public ; node tests/photo.cjs [folder for pictures]
const {chromium}=require('playwright'),O=process.argv[2];(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{console.log('photo',c?'ok  ':'FAIL',m);if(!c)bad=1};
for(const[w,h]of[[390,844],[360,640],[844,390]]){const x=await b.newContext({viewport:{width:w,height:h},hasTouch:true,acceptDownloads:true}),p=await x.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>ok(false,e.message));await p.route(/wss?:|googleapis/,r=>r.abort());
await p.goto('http://127.0.0.1:8125/village-ddalba/?intro=0');await p.waitForFunction(()=>window.village?.boutique.m,null,{timeout:60000});
const T=n=>p.evaluate(n=>{for(let i=0;i<n;i++)village.step(1/30);village.render()},n);
await p.evaluate(()=>{villageStop=1;village.DR.close();Object.assign(village.S,{x:0,z:15,yaw:Math.PI,face:Math.PI,dist:7,pitch:.2})});await T(20);
const at=()=>p.evaluate(()=>{const S=village.S;return[S.x,S.z,S.yaw,S.dist,S.pitch].map(v=>v.toFixed(2)).join()}),was=await at();await p.tap('#photo');await T(3);
ok(x.pages().length===1&&await p.isVisible('.take'),`${w}x${h} opens on the map, no new tab`);ok(!await p.isVisible('#joy')&&!await p.isVisible('#photo'),'the other buttons are away');
ok(await p.evaluate(()=>{const S=village.S;return Math.cos(S.yaw-S.face)<-.99&&Math.hypot(S.x,S.z-15)<.05}),'from the front, on the same spot');
ok(await p.evaluate(()=>{const l=[...document.querySelectorAll('#shoot button')].map(e=>e.getBoundingClientRect());return l.every((r,i)=>r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&l.every((q,j)=>i===j||r.right<=q.left||q.right<=r.left||r.bottom<=q.top||q.bottom<=r.top))}),'buttons large enough, on the screen and apart');
await p.tap('[aria-label="하트 포즈"]');await T(20);ok(await p.evaluate(()=>village.S.g===5),'a pose');if(O)await p.screenshot({path:`${O}/photo-${w}.png`});
await p.tap('.take');await p.waitForFunction(()=>document.querySelector('#shot img').naturalWidth>0);
ok(await p.evaluate(()=>{const i=document.querySelector('#shot img'),c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d');g.drawImage(i,0,0,40,40);const d=g.getImageData(0,0,40,40).data,s=new Set;for(let k=0;k<d.length;k+=4)s.add(d[k]>>4<<8|d[k+1]>>4<<4|d[k+2]>>4);return s.size>25}),'the picture is not empty');
ok(await p.evaluate(()=>{const r=document.querySelector('#shot .ds-panel').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}),'the picture and its button fit');if(O)await p.screenshot({path:`${O}/photo-${w}-shot.png`});
await p.evaluate(()=>{navigator.canShare=()=>false});const[d]=await Promise.all([p.waitForEvent('download'),p.click('#shot .ds-cta')]);ok(d.suggestedFilename()==='ddalba-photo.jpg','saved');
await p.tap('#shot .x');await p.tap('#shoot .x');await T(1);ok(await at()===was&&await p.isVisible('#joy'),'closing brings everything back');ok(!await p.evaluate(()=>village.gl.getError()),'no gl errors');await x.close()}
await b.close();console.log('exit',bad);process.exit(bad)})().catch(e=>{console.log('photo FAIL',e.message.slice(0,300));process.exit(1)});
