// every button is reachable by a real tap, in portrait and landscape
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log(c?'ok  ':'FAIL',m)};
for(const [W,H] of [[390,780],[360,640],[780,390]]){const x=await b.newContext({viewport:{width:W,height:H},hasTouch:true,deviceScaleFactor:W===390?2:1});const p=await x.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>ok(false,'page error '+e.message));await p.route(/googleapis/,r=>r.abort());await p.goto('http://127.0.0.1:8125/village-ddalba/index.html?intro=0');await p.waitForFunction('window.village',null,{timeout:30000});await p.evaluate(()=>{village.DR.close();villageStop=1});
const T=()=>p.evaluate(()=>{for(let i=0;i<4;i++)village.step(1/30);village.render();const a=village.S.view==='walk';document.getElementById('back').hidden=a}),shot=n=>p.screenshot({path:`/tmp/ddalba-b_${W}_${n}.png`}),V=i=>p.isVisible(i),n=`${W}x${H} `;
await p.evaluate(()=>Object.assign(village.S,{x:0,z:17,yaw:Math.PI,face:Math.PI}));await T();await shot(0);
ok(!await V('#hi')&&!await V('#set')&&!await V('#map')&&!await V('#back'),n+'starts folded');
await p.tap('#mv');await shot(1);const r=await p.evaluate(()=>['yay','mv','run'].map(i=>document.getElementById(i).getBoundingClientRect()).map(r=>[r.left,r.top,r.bottom]));ok(r[0][2]<=r[1][1]&&r[1][2]<=r[2][1]&&r[1][0]<20,n+'motions open upward at the far left');
for(const [i,g] of [['hi',1],['bow',3],['yay',2],['vee',4],['heart',5]]){if(!await V('#'+i))await p.tap('#mv');await p.tap('#'+i);ok(await p.evaluate(()=>village.S.g)===g&&!await V('#hi'),n+i)}
await p.tap('#run');ok(await p.evaluate(()=>village.S.run),n+'run on');await p.tap('#run');ok(!await p.evaluate(()=>village.S.run),n+'run off');
for(const [i,v] of [['vf','fountain'],['vs','shop'],['vt','top']]){await p.tap('#mp');if(i==='vf')await shot(2);await p.tap('#'+i);await T();ok(await p.evaluate(()=>village.S.view)===v&&!await V('#map'),n+v);await p.tap('#back');await T();ok(await p.evaluate(()=>village.S.view)==='walk'&&!await V('#back'),n+'back')}
await p.tap('#mp');await p.tap('#home');await T();ok(await p.evaluate(()=>village.S.z)===17.5&&await p.evaluate(()=>village.S.view)==='walk',n+'home');
await p.tap('#mp');await p.tap('#mx');ok(!await V('#map'),n+'map closes');
await p.tap('#st');await shot(3);await p.tap('#cu');await p.tap('#q');await p.tap('[data-n="50"]');ok(await p.evaluate(()=>village.S.n)===49&&await V('#set'),n+'settings stay open');await p.tap('#sx');ok(!await V('#set'),n+'settings close');
await p.tap('#st');await p.tap('#tt');ok(await V('#tp')&&!await V('#set'),n+'render test');await p.tap('#tx');await p.tap('#hr');ok(await V('#dr')&&!await V('#mv'),n+'dress-up');await x.close()}
await b.close();process.exit(bad?1:0)})()
