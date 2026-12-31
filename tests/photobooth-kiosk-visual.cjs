// Browser geometry and screenshot QA for the production DOM/CSS. Uses real
// frame/background assets and existing UI renderers; camera/room/photo data are
// fixtures, so this does not certify device camera, tracking or network behavior.
const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const legacyArt = fs.readFileSync('public/jjim/photobooth/booth.css','utf8').match(/\.mode-art\.as \{background-image:url\("([^"]+)"\)/)?.[1];
const src = fs.readFileSync('public/jjim/photobooth/booth.js', 'utf8');
const slice = (a,b) => src.slice(src.indexOf(a),src.indexOf(b));
const fixture = `
const $ = s => document.querySelector(s), app = $('#app');
let setupLayout='strip', setupBg=null, setupFrame=null;
let invitePage='create', byLink=false;
const room={code:'',joining:false,host:true,me:'me',members:[]};
const renderInvite=()=>$('#invite-content').replaceChildren(friendsPanel());
const base=new URL('./',location.href);
const brand=(await import(new URL('brands/ddalba.js',base))).default;
const four=await import(new URL('fourcut-frames.js',base));
const loadFour=async()=>{await four.loadFrames();return four;};
const toast=()=>{}, invite=()=>{};
const portrait=${JSON.stringify(legacyArt)};
const choicePortraits={own:portrait};const peerPortraits=new Map([['friend',portrait]]);
` + slice('function setupSquare','function toInvite') + slice('function friendsPanel()', 'const hole =') + `
await loadFour();
const sample = new Image();
if(portrait){sample.src=portrait;await sample.decode();choicePortraits.preview=sample;for(const art of document.querySelectorAll('.mode-art:not(#fourcut-entry .mode-art)')){const im=new Image();im.src=portrait;art.replaceChildren(im);art.classList.add('has-portrait');}}
function shot(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.fillStyle='#f6ccd9';ctx.fillRect(0,0,w,h);if(sample.naturalWidth){const k=Math.min(w/sample.naturalWidth,h/sample.naturalHeight);ctx.drawImage(sample,(w-sample.naturalWidth*k)/2,(h-sample.naturalHeight*k)/2,sample.naturalWidth*k,sample.naturalHeight*k);}return c;}
for(let i=0;i<8;i++){let b=document.createElement('button');b.className='pick-tile';b.setAttribute('aria-pressed',String(i<4));b.append(shot(320,240));$('#pick-grid').append(b);}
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
  if(screen==='invite'){room.code=name==='invite-create'?'':'ABC123';room.members=name==='invite-connected'?[{id:'me',ready:true},{id:'friend',ready:true},{id:'friend2'},{id:'friend3'}]:[{id:'me',ready:true}];renderInvite();$('#invite-next').disabled=!room.code;$('#invite-next').hidden=!room.code;}
  if(screen==='frame-setup'){await renderSetupFrames();const b=$('#setup-frames button');b.click();}
  if(screen==='bg-setup'){setupFrame??=four.frames.findIndex(f=>four.layoutOf(f)===setupLayout);renderSetupBackgrounds();$('#setup-backgrounds button').click();}
  if(screen==='printing')app.dataset.printLayout='strip';
};
`;
(async()=>{
  const browser=await chromium.launch({headless:true});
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
        const errors=await page.evaluate(()=>{
          const app=document.querySelector('#app'),screen=app.querySelector('[data-for="'+app.dataset.screen+'"]');
          const monitor=app.querySelector('.booth-display'),r=screen.getBoundingClientRect(),m=monitor.getBoundingClientRect(),out=[];
          const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[hidden]');
          if(Math.abs(m.width-innerWidth)>2||Math.abs(m.left)>2)out.push('monitor width/margin');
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
          if(app.dataset.screen==='invite'&&screen.querySelector('.invite-connected')&&screen.querySelectorAll('.invite-portrait').length!==4)out.push('four member slots');
          if(app.dataset.screen==='bg-setup'&&screen.querySelectorAll('#setup-backgrounds [aria-pressed="true"]').length!==1)out.push('background selection not visible');
          if(app.dataset.screen==='booth'&&Math.abs(screen.querySelector('.camera-well').getBoundingClientRect().width-m.width)>2)out.push('camera well not full width');
          const middle=screen.querySelector('.invite-content');if(middle){const mr=middle.getBoundingClientRect();for(const e of middle.querySelectorAll('button,input')){if(!visible(e))continue;const b=e.getBoundingClientRect();if(b.bottom>mr.bottom+2||b.top<mr.top-2)out.push('invite middle clipped: '+e.textContent.trim().slice(0,25));}}
          return out;
        });
        if(errors.length)failures.push({width,height,name,errors});
        if(width===390||errors.length)await page.screenshot({path:`kiosk-screenshots/${width}x${height}-${name}-fixture.png`});
      }
      await page.close();
    }
  }finally{await browser.close();}
  console.log(JSON.stringify(failures,null,2));
  assert.equal(failures.length,0,'Clipped or overflowing screens');
})().catch(err=>{console.error(err);process.exitCode=1});

