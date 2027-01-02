// Browser geometry and screenshot QA for the production DOM/CSS. Uses real
// frame/background assets and existing UI renderers; camera/room/photo data are
// fixtures, so this does not certify device camera, tracking or network behavior.
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const src = fs.readFileSync('public/jjim/photobooth/booth.js', 'utf8');
const slice = (a,b) => src.slice(src.indexOf(a),src.indexOf(b));
const fixture = `
const $ = s => document.querySelector(s), app = $('#app');
let setupLayout='strip', setupBg=null, setupFrame=null, setupMode='as', setupParty='solo';
let byLink=false, hostSessionActive=false;
const room={code:'',joining:false,host:true,me:'me',members:[]};
const renderInvite=()=>$('#invite-content').replaceChildren(friendsPanel());
const base=new URL('./',location.href);
const brand=(await import(new URL('brands/ddalba.js',base))).default;
const four=await import(new URL('fourcut-frames.js',base));
const loadFour=async()=>{await four.loadFrames();return four;};
const toast=()=>{}, invite=()=>{};
const portrait=new URL('base-outfit.png',base).href; // fixture only; never a live visitor look
const choicePortraits={own:portrait};const peerPortraits=new Map([['friend',portrait]]);
` + slice('function chooseLayout(', '// A successfully opened room') + slice('function setupSquare','function toInvite') + slice('function friendsPanel()', 'const hole =') + slice('function mountChoiceCards(', '// Actual wardrobe thumbnails.') + `
await loadFour();
const sample = new Image();
if(portrait){sample.src=portrait;await sample.decode();choicePortraits.preview=sample;mountChoiceCards(portrait,portrait);}
for(const b of document.querySelectorAll('[data-layout]'))b.onclick=()=>chooseLayout(b.dataset.layout);
function shot(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle='#f6ccd9';ctx.fillRect(0,0,w,h);if(sample.naturalWidth){const k=Math.min(w/sample.naturalWidth,h/sample.naturalHeight);ctx.drawImage(sample,(w-sample.naturalWidth*k)/2,(h-sample.naturalHeight*k)/2,sample.naturalWidth*k,sample.naturalHeight*k);}return c;}
for(let i=0;i<8;i++){let b=document.createElement('button');b.className='pick-tile';b.setAttribute('aria-pressed',String(i<4));b.dataset.order=i<4?String(i+1):'0';b.append(shot(320,240));$('#pick-grid').append(b);}
$('#pick-next').disabled=false;
const sampleFrame=four.frames.findIndex(f=>four.layoutOf(f)==='strip'), scale=.45;
const picture=four.frameCanvas(sampleFrame,scale);
const image=document.createElement('canvas');image.width=picture.width;image.height=picture.height;
const pic=image.getContext('2d');for(const [x,y,w,h] of four.frames[sampleFrame].holes){pic.drawImage(shot(w,h),x*scale,y*scale,w*scale,h*scale);}pic.drawImage(picture,0,0);
$('#photo').src=image.toDataURL();$('#print-paper').src=$('#photo').src;
$('#save-hint').textContent='사진을 저장하거나 Instagram에서 공유해요.';
const bg=$('#bg');bg.width=320;bg.height=320;bg.getContext('2d').drawImage(shot(320,320),0,0);
$('#shutter').disabled=false;$('#countdown').textContent='3';
$('#capture-counter').hidden=false;$('#capture-counter').textContent='1 / 8';
window.setFixture=async name=>{
  const screen=name.startsWith('invite-')?'invite':name;
  app.dataset.screen=screen;
  if(screen==='invite'){room.code=name==='invite-create'?'':'ABC123';room.members=name==='invite-connected'?[{id:'me',ready:true},{id:'friend',ready:true},{id:'friend2'},{id:'friend3'}]:[{id:'me',ready:true}];renderInvite();$('#invite-next').disabled=!room.code;}
  if(screen==='layout')chooseLayout('strip');
  if(screen==='frame-setup'){await renderSetupFrames();}
  if(screen==='bg-setup'){setupFrame=defaultFrameChoice(four,setupLayout,setupFrame);renderSetupBackgrounds();}
  if(screen==='printing')app.dataset.printLayout='strip';
};
`;
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
  const screens=['intro','home','party','invite-create','invite-waiting','invite-connected','layout','frame-setup','bg-setup','booth','pick','printing','result'];
  const failures=[];
  fs.mkdirSync('kiosk-screenshots',{recursive:true});
  try{
    for(const [width,height] of [[390,844],[360,640],[320,568],[430,932],[844,390],[1024,768]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
      // No permission prompts, real room connection, or remote requests for a visual fixture.
      await page.route('**/booth.js?*',route=>route.fulfill({contentType:'application/javascript',body:fixture}));
      await page.goto('http://127.0.0.1:8765/jjim/photobooth/');
      await page.waitForFunction(()=>typeof window.setFixture==='function');
      for(const name of screens){
        await page.evaluate(name=>window.setFixture(name),name);
        await page.evaluate(()=>document.fonts.ready);
        if(name==='printing')await page.waitForTimeout(2100);
        if(name==='layout')await page.locator('#layout-preview .layout-print').waitFor({state:'visible',timeout:10000});
        const errors=await page.evaluate(()=>{
          const app=document.querySelector('#app'),screen=app.querySelector('[data-for="'+app.dataset.screen+'"]');
          const monitor=app.querySelector('.booth-display'),r=screen.getBoundingClientRect(),m=monitor.getBoundingClientRect(),out=[];
          const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden]');
          const outer=app.getBoundingClientRect(),left=m.left-outer.left,right=outer.right-m.right;
          if(left<5||right<5||left>12||right>12||Math.abs(m.width+left+right-outer.width)>2)out.push('thin cabinet bezel: '+left+'/'+right);
          if(!getComputedStyle(app).backgroundImage.includes('gradient'))out.push('missing casing marbling');
          if(getComputedStyle(app.querySelector('.booth-shell-top')).backgroundColor!=='rgba(0, 0, 0, 0)'||getComputedStyle(app.querySelector('.booth-shell-bottom')).backgroundColor!=='rgba(0, 0, 0, 0)')out.push('casing marbling obstructed');
          const heading=screen.querySelector('h1');
          // Approved campaign hero is deliberately larger than step titles.
          if(heading&&parseFloat(getComputedStyle(heading).fontSize)>(heading.classList.contains('campaign-hero')?62:25))out.push('oversize title');
          for(const label of screen.querySelectorAll('.campaign-title,.campaign-caption')){
            const box=label.getBoundingClientRect();
            if(box.left<r.left-2||box.right>r.right+2||box.top<r.top-2||box.bottom>r.bottom+2)out.push('campaign title clipped');
            if(parseFloat(getComputedStyle(label).fontSize)>30)out.push('oversize campaign step title');
          }
          if(document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth+1)out.push('page scroll');
          if(screen.scrollHeight>screen.clientHeight+2||screen.scrollWidth>screen.clientWidth+2)out.push('screen overflow');
          for(const e of screen.querySelectorAll('button,input,h1,.pick-tile,.invite-code,.invite-note,.result-preview')){
            if(!visible(e))continue;const b=e.getBoundingClientRect();
            if(b.width<=0||b.height<=0||b.bottom>r.bottom+2||b.top<r.top-2||b.left<r.left-2||b.right>r.right+2)out.push((e.id||e.textContent||e.className).trim().slice(0,70));
          }
          // Bounding-screen checks alone miss siblings that overlap or overflow
          // a constrained middle column (e.g. invite controls under the CTA).
          const controls=[...screen.querySelectorAll('button,input')].filter(visible);
          for(let i=0;i<controls.length;i++)for(let j=i+1;j<controls.length;j++){
            const a=controls[i],b=controls[j],ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();
            if(a.contains(b)||b.contains(a))continue;
            if(Math.min(ar.right,br.right)-Math.max(ar.left,br.left)>2&&Math.min(ar.bottom,br.bottom)-Math.max(ar.top,br.top)>2)out.push('control overlap: '+(a.id||a.textContent).trim().slice(0,25)+' / '+(b.id||b.textContent).trim().slice(0,25));
          }
          if(['intro','home','party'].includes(app.dataset.screen)){
            for(const art of screen.querySelectorAll('.mode-art.has-portrait')){if(!visible(art))continue;const b=art.getBoundingClientRect();if(b.height<24||b.width<24)out.push('portrait too small');}
            if(['home','party'].includes(app.dataset.screen)){
              const cards=[...screen.querySelectorAll('.mode-options .mode-card')].filter(visible).map(e=>e.getBoundingClientRect());
              if(cards.length!==2||Math.abs(cards[0].height-cards[1].height)>2||Math.abs(cards[0].top-cards[1].top)>2)out.push('choice card height/baseline mismatch');
            }
            if(app.dataset.screen==='home'&&!screen.querySelector('[data-mode="with"] .choice-person'))out.push('missing person guide');
            if(app.dataset.screen==='party'&&!screen.querySelector('[data-party="friends"] .choice-friend img'))out.push('missing friend example portrait');
          }
          if(app.dataset.screen==='layout'){
            const preview=screen.querySelector('#layout-preview'),paper=preview?.querySelector('.layout-paper');
            const art=paper?.getBoundingClientRect();
            if(!art||art.width<12||art.height<25)out.push('format preview too small');
            if(preview.dataset.previewLayout!=='strip'||paper?.querySelectorAll('i').length!==4)out.push('format preview invalid');
            const print=paper?.querySelector('.layout-print');if(!print||print.width===0||!paper.classList.contains('has-frame-preview'))out.push('missing existing frame print');
            const icon=screen.querySelector('.layout-card .layout-art img');if(icon&&getComputedStyle(icon).visibility!=='hidden')out.push('format icon is not a pictogram');
          }
          if(app.dataset.screen==='frame-setup'){
            const featured=screen.querySelector('.frame-choices button[data-featured="true"]:not([hidden])');
            if(!featured||featured.getAttribute('aria-pressed')!=='true')out.push('featured frame not selected');
            const vis=[...screen.querySelectorAll('.frame-choices button')].filter(visible);
            if(vis.length===3&&featured?.dataset.framePosition!=='center')out.push('featured frame not centered');
          }
          if(app.dataset.screen==='bg-setup'){const bgs=[...screen.querySelectorAll('.bg-choices button')].filter(visible);if(bgs.length!==6)out.push('missing background chip');for(const b of bgs){if(b.scrollWidth>b.clientWidth+2)out.push('color chip overflow '+b.textContent);}}
          const middle=screen.querySelector('.invite-content');if(middle){const mr=middle.getBoundingClientRect();for(const e of middle.querySelectorAll('button,input')){if(!visible(e))continue;const b=e.getBoundingClientRect();if(b.bottom>mr.bottom+2||b.top<mr.top-2)out.push('invite middle clipped: '+e.textContent.trim().slice(0,25));}}
          return out;
        });
        if(errors.length)failures.push({width,height,name,errors});
        if(width===390||width===320||width===844||errors.length)await page.screenshot({path:`kiosk-screenshots/${width}x${height}-${name}-fixture.png`});
      }
      // The printer turns only the physical multi-cut preview, never its source.
      await page.evaluate(()=>window.setFixture('result'));
      for(const layout of ['strip','grid','single']){
        const printed=await page.evaluate((layout)=>{
          const app=document.querySelector('#app'),paper=document.querySelector('#print-paper'),photo=document.querySelector('#photo');
          app.dataset.printLayout=layout;
          const matrix=new DOMMatrixReadOnly(getComputedStyle(paper).transform);
          return {a:matrix.a,b:matrix.b,src:paper.getAttribute('src'),photo:photo.getAttribute('src')};
        },layout);
        assert.equal(printed.src,printed.photo,'printer leaves original photo URL intact');
        assert.ok(layout==='single'?Math.abs(printed.a-1)<.01:Math.abs(printed.b-1)<.01,'only multi-cut paper exits sideways');
      }
      // Actual DOM interactions: live layout preview reflects each choice,
      // selection and page controls remain working on every viewport.
      await page.evaluate(()=>window.setFixture('layout'));
      for(const kind of ['single','grid','strip']){
        await page.locator('[data-layout="'+kind+'"]').click();
        const preview=page.locator('#layout-preview');
        await preview.locator('.layout-print').waitFor({state:'visible',timeout:10000});
        assert.equal(await preview.getAttribute('data-preview-layout'),kind);
        assert.equal(await preview.locator('.layout-paper i').count(),kind==='single'?1:4);
        assert.equal(await page.locator('#setup-start').isEnabled(),true);
        await page.evaluate(()=>window.setFixture('frame-setup'));
        assert.equal(await page.locator('#setup-frames button[aria-pressed="true"]').innerText(),'Hanok Paper');
        assert.equal(await page.locator('#frame-next').isEnabled(),true);
        await page.evaluate(()=>window.setFixture('bg-setup'));
        assert.match(await page.locator('#setup-backgrounds button[aria-pressed="true"]').innerText(),/밀크 핑크/);
        assert.equal(await page.locator('#bg-next').isEnabled(),true);
        await page.evaluate(()=>window.setFixture('layout'));
      }
      await page.evaluate(()=>window.setFixture('frame-setup'));
      const current=()=>page.locator('#setup-frames button[aria-pressed=true]').getAttribute('data-choice');
      const before=await current();
      await page.locator('#frame-pages [data-page="1"]').click();
      assert.notEqual(await current(),before);
      assert.equal(await page.locator('#setup-frames button[aria-pressed=true]').getAttribute('data-frame-position'),'center');
      await page.locator('#frame-pages [data-page="-1"]').click();
      assert.equal(await current(),before);
      const list=page.locator('#setup-frames');
      await list.dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,button:0,clientX:150,clientY:100});
      await list.dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true,clientX:60,clientY:100});
      assert.notEqual(await current(),before);
      await list.dispatchEvent('pointerdown',{pointerId:1,pointerType:'touch',isPrimary:true,button:0,clientX:60,clientY:100});
      await list.dispatchEvent('pointerup',{pointerId:1,pointerType:'touch',isPrimary:true,clientX:150,clientY:100});
      assert.equal(await current(),before);
      const neighbour=page.locator('#setup-frames button[data-frame-position="right"]:not([hidden])');
      const other=await neighbour.getAttribute('data-choice');
      await neighbour.click();
      assert.equal(await current(),other);
      assert.equal(await page.locator('#setup-frames button[aria-pressed=true]').getAttribute('data-frame-position'),'center');
      await page.close();
    }
    // Supplemental actual renderer smoke test. No mocked booth.js, camera,
    // room or generated assets. On unavailable WebGL/model load, record
    // the real failure rather than mistaking the fixture for live rendering.
    const live=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
    const messages=[];live.on('console',m=>{if(m.type()==='error'||m.type()==='warning')messages.push(m.text().slice(0,240));});
    live.on('pageerror',e=>messages.push(e.message.slice(0,240)));
    let liveStatus='unavailable',liveSetupStatus='unavailable';
    try {
      await live.goto('http://127.0.0.1:8765/jjim/photobooth/',{waitUntil:'domcontentloaded',timeout:60000});
      await live.waitForFunction(()=>['ready','error'].includes(document.querySelector('#app')?.dataset.portraitState),{},{timeout:55000});
      liveStatus=await live.locator('#app').getAttribute('data-portrait-state');
      if(liveStatus==='ready'){
        await live.locator('.welcome .mode-art img').evaluate(im=>im.decode());
        await live.locator('.welcome-print').waitFor({state:'visible',timeout:15000});
        await live.screenshot({path:'kiosk-screenshots/390x844-intro-live.png'});
        await live.locator('#start-booth').click();await live.screenshot({path:'kiosk-screenshots/390x844-party-live.png'});
        await live.locator('[data-party="solo"]').click();await live.screenshot({path:'kiosk-screenshots/390x844-home-live.png'});
        await live.locator('[data-mode="with"]').click();await live.locator('[data-layout="strip"]').click();
        await live.locator('#layout-preview .layout-print').waitFor({state:'visible',timeout:15000});
        await live.screenshot({path:'kiosk-screenshots/390x844-layout-live.png'});
        await live.locator('#setup-start').click();await live.locator('#setup-frames button[aria-pressed=true]').waitFor({state:'visible',timeout:15000});assert.equal(await live.locator('#setup-frames button[aria-pressed=true]').innerText(),'Hanok Paper');
        await live.screenshot({path:'kiosk-screenshots/390x844-frame-setup-live.png'});
        await live.locator('#frame-next').click();assert.equal(await live.locator('#setup-backgrounds button[aria-pressed=true]').getAttribute('data-choice'),'camera');
        await live.screenshot({path:'kiosk-screenshots/390x844-bg-setup-live.png'});
        await live.locator('#bg-next').click();
        await live.waitForFunction(()=>window.__booth?.stage&&document.querySelector('#three').width>100&&window.__booth.state.cuts===4,{},{timeout:30000});
        await live.waitForFunction(()=>{const b=window.__booth,v=document.querySelector('#video');return b?.state.tracking&&b.tracker?.stats.ticks>=3&&v.videoWidth>0&&!v.hidden;},{},{timeout:90000});
        const camera=await live.evaluate(()=>({width:document.querySelector('#video').videoWidth,height:document.querySelector('#video').videoHeight,delegate:window.__booth.tracker.stats.delegate,ticks:window.__booth.tracker.stats.ticks}));
        console.log('LIVE_FAKE_CAMERA',JSON.stringify(camera));
        // Actual production rendering + real MediaPipe runtime on Chromium's synthetic camera, not a physical device.
        await live.waitForFunction(()=>{
          const c=document.querySelector('#three'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          for(let i=3;i<d.length;i+=4)if(d[i]>40)return true;return false;
        },{},{timeout:15000});
        const aperture=await live.evaluate(()=>{
          const c=document.querySelector('#three'),r=document.querySelector('#stage').getBoundingClientRect(),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let minX=c.width,minY=c.height,maxX=-1,maxY=-1;
          for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>40){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
          const aspect=Number(document.querySelector('#stage').style.getPropertyValue('--cut'));
          return {aspect,display:r.width/r.height,buffer:c.width/c.height,minX,minY,maxX,maxY,w:c.width,h:c.height,frame:!!document.querySelector('#capture-frame-preview canvas')};
        });
        assert.ok(Math.abs(aperture.aspect-aperture.display)<.015&&Math.abs(aperture.aspect-aperture.buffer)<.02,'camera aperture and canvas aspect');
        assert.ok(aperture.minX>0&&aperture.maxX<aperture.w-1&&aperture.minY>0&&aperture.maxY<aperture.h-1,'initial avatar fits actual capture');
        assert.ok(aperture.frame,'selected multi-cut frame shown');
        await live.screenshot({path:'kiosk-screenshots/390x844-booth-live.png'});
        console.log('LIVE_APERTURE',JSON.stringify(aperture));
        await live.evaluate(()=>{const b=window.__booth;b.state.frozen=true;const st=b.stage;st.freeze(false);st.setCount(4);st.setActorIds([1,2,3,4]);st.setSlots([-.72,-.24,.24,.72].map(x=>({x,y:0,scale:.38})));st.setTargets(Array.from({length:4},()=>({legs:[{thigh:[0,-.9,.4],shin:[0,-.9,-.4]},null]})));st.setExpressions(['normal','smile','normal','normal']);st.update(.1);st.render();});
        assert.equal(await live.evaluate(()=>window.__booth.stage.count),4);
        await live.screenshot({path:'kiosk-screenshots/390x844-four-actors-live.png'});
        console.log('LIVE_FOUR_ACTORS_RENDERED');

        liveSetupStatus='ready';
      }
    }catch(e){if(liveStatus==='ready')liveSetupStatus='failed';messages.push(e.message.slice(0,240));}
    finally {
      if(liveStatus!=='ready')await live.screenshot({path:'kiosk-screenshots/390x844-intro-live-unavailable.png'}).catch(()=>{});
      console.log('LIVE_RENDERER',JSON.stringify({status:liveStatus,setup:liveSetupStatus,messages:messages.slice(-12)}));
      await live.close();
    }
    if(liveStatus==='ready'&&liveSetupStatus!=='ready')failures.push({name:'actual renderer capture',errors:messages.slice(-5)});
  }finally{await browser.close();}
  console.log(JSON.stringify(failures,null,2));
  assert.equal(failures.length,0,'Clipped or overflowing screens');
})().catch(err=>{console.error(err);process.exitCode=1});

