// Photo booth app: screens, camera / AI lifecycle, render loop, capture.
import { createStage, MAX_ACTORS } from './village-stage.js?v=13';
import { createTracker, createCutter, openCamera, closeCamera, createPersonTracks } from './tracker.js?v=pb-9';
import { createRetargeter, limitArm, createCameraPlacement, followCameraSlot } from './retarget.js?v=pb-14';
import { createEffects, createSounds } from './effects.js?v=pb-3';
import { createRoom, cleanCode } from './room.js?v=4';
import { createGyro } from './gyro.js?v=pb-3';

import brand from './brands/ddalba.js?v=5';
import { deliverPhoto, photoHint, deliveryHint } from './photo-delivery.js?v=7';
const params = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const app = $('#app'), stageEl = $('#stage'), video = $('#video'), pip = $('#pip'), bgCanvas = $('#bg'), fxCanvas = $('#fx'), threeCanvas = $('#three');
const hud = $('#hud'), statusEl = $('#status'), gestureEl = $('#gesture'), countdownEl = $('#countdown'), loadingEl = $('#loading');
document.documentElement.style.setProperty('--accent', brand.accent);
$('#brand-name').textContent = brand.name;

const state = {
  mode: 'with', bg: brand.backgrounds[0].id, frame: brand.frames[1]?.id || brand.frames[0].id, expression: 'auto', pose: 'auto',
  layout: 'single', tracking: false, mirror: true, facing: 'user', autoFrame: false, cuts: 1, friends: false, fourFrame: 0, sharedBg: brand.backgrounds[0].id, people: 1, tab: 'bg', busy: false, frozen: false,
  stream: null, tracker: null, cameraError: null
};
let stage = null, lastSolve = null, solvedAt = 0;
let cameraEpoch=0,connecting=false;
const personTracks=createPersonTracks(MAX_ACTORS), personState=new Map();
let activeIds=[],solves=[],cameraMotion={x:0,y:0,scale:1},cameraMotions=[];
const trackingState=id=>{if(!personState.has(id))personState.set(id,{retargeter:createRetargeter(brand),placement:createCameraPlacement()});return personState.get(id);};
const AR_FOV = +(params.get('fov') || 65);
const fx = createEffects(brand), sounds = createSounds(), gyro = createGyro();
const perf = { fps: 0, frameMs: 0, frames: 0 };
window.__booth = { state, perf, gyro, get tracker() { return state.tracker; }, get stage() { return stage; }, fx, get last() { return lastSolve; }, get solves() { return solves; }, get count() { return stage?.count; } };

// ---------- Screens ----------
function show(screen) { app.dataset.screen = screen; if (screen === 'booth') requestAnimationFrame(resize);
  else if(['party','home'].includes(screen)&&app.dataset.portraitState==='error'){
    app.dataset.portraitState='loading';buildChoicePortraits().catch(e=>{app.dataset.portraitState='error';console.warn('Avatar thumbnail unavailable',e);});
  }
}
function toast(text, ms = 2600) { const t = $('#toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), ms); }
function loading(text) { loadingEl.hidden = !text; if (text) $('#loading-text').textContent = text; updateShutter(); }

let setupMode = null, setupParty = null, setupLayout = null, setupFrame = null, setupBg = null, entering = false, configured = false, pendingLook = null;
let stagePromise=null, choicePortraits=null;
let sessionOrder=null, hostSessionActive=false, hostConfig=null;
const includedIds=()=>room.members.filter(m=>m.id===room.me||m.ready).map(m=>m.id);
const peerPortraits=new Map();
let portraitSent='';
const validPortrait=v=>typeof v==='string'&&v.length<=160000&&/^data:image\/(?:webp|png);base64,[A-Za-z0-9+/=]+$/.test(v);
function sendOwnPortrait(){
  if(!room.code){portraitSent='';peerPortraits.clear();return;}
  const ids=room.members.map(m=>m.id);
  for(const id of peerPortraits.keys())if(!ids.includes(id))peerPortraits.delete(id);
  const portrait=choicePortraits?.own,key=room.code+'|'+ids.join('|');
  if(!validPortrait(portrait)||portraitSent===key)return;
  portraitSent=key;room.send({t:'portrait',from:room.me,data:portrait});
}
function receivePortrait(from,m){
  const id=room.host?from:m.from;
  if(!validPortrait(m.data)||id===room.me||!room.members.some(x=>x.id===id))return;
  peerPortraits.set(id,m.data);
  if(room.host)room.send({t:'portrait',from:id,data:m.data});
  if(app.dataset.screen==='invite')renderInvite();
}
function getStage(){return stagePromise ||= createStage(threeCanvas).then(v=>stage=v).catch(e=>{stagePromise=null;throw e;});}

function chooseLayout(layout) {
  if(setupLayout!==layout){setupFrame=null;setupBg=null;} setupLayout = ['single','strip','grid'].includes(layout) ? layout : null;
  document.querySelectorAll('[data-layout]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.layout === setupLayout)));
  $('#setup-start').disabled = !setupLayout;
  renderLayoutPreview();
}
// A successfully opened room is enough to configure photos; guests may join later.
const canConfigureFriends = () => !!(room.code && room.host && !room.joining);
function renderInvite() {
  if(app.dataset.screen !== 'invite') return;
  $('#invite-content').replaceChildren(friendsPanel());
  const guest=!!room.code&&!room.host;
  $('#invite-next').hidden=guest||byLink; $('#invite-next').disabled=!canConfigureFriends();
}
async function loadFour() {
  if(!four){const m=await import('./fourcut-frames.js?v=7');await m.loadFrames();four=m;}
  return four;
}
function setupSquare(draw){const c=document.createElement('canvas');c.width=c.height=160;draw(c.getContext('2d'),160,160);return c;}
// A live print-format preview, cloned from the existing avatar choice tiles.
// An unselected format is illustrated, never automatically accepted.
function renderLayoutPreview(){
  const preview=$('#layout-preview');if(!preview)return;
  const layout=setupLayout||'strip';
  const art=document.querySelector('[data-layout="'+layout+'"] .layout-art');
  if(!art)return;
  const paper=art.cloneNode(true);paper.classList.add('layout-paper');paper.setAttribute('aria-hidden','true');
  preview.replaceChildren(paper);preview.dataset.previewLayout=layout;
  preview.setAttribute('aria-label',({single:'한 장',strip:'세로 네컷',grid:'사각 네컷'}[layout])+' 미리보기');
  // The pictogram is immediately available; replace its visual only when the
  // actual existing frame and current wardrobe portrait are ready. This
  // preview alone never commits a frame choice or changes the shooting state.
  if(choicePortraits?.preview)loadFour().then(f=>{
    if(!paper.isConnected||preview.dataset.previewLayout!==layout)return;
    const id=defaultFrameChoice(f,layout,null);
    if(id==null||id===-1)return;
    const print=framePreview(id,layout,brand.backgrounds[0].id,.42);
    print.className='layout-print';print.setAttribute('aria-hidden','true');
    paper.append(print);paper.classList.add('has-frame-preview');
  }).catch(()=>{});
}
function setupChoice(parent, id, label, art, onPick) {
  const b=document.createElement('button'); b.type='button'; b.dataset.choice=String(id); b.setAttribute('aria-pressed','false');
  const name=document.createElement('span');name.textContent=label;b.append(art,name);
  b.onclick=()=>{Array.from(parent.children).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));onPick(id);};parent.append(b);return b;
}
// A continuous carousel: the selected frame is always the featured one.
// Only adjacent previews are shown; navigation commits exactly one selection.
function pageChoices(list, nav) {
  const cards=Array.from(list.children), count=cards.length;
  const prev=nav.querySelector('[data-page="-1"]'),next=nav.querySelector('[data-page="1"]');
  const selected=()=>Math.max(0,cards.findIndex(b=>b.getAttribute('aria-pressed')==='true'));
  const index=(i)=>(i+count)%count;
  const render=()=>{
    const center=selected(),left=index(center-1),right=index(center+1);
    cards.forEach((b,i)=>{
      b.hidden=count>3&&i!==center&&i!==left&&i!==right;
      b.dataset.featured=String(i===center);
      b.dataset.framePosition=count===1?'center':count===2?(i===0?'left':'right'):i===center?'center':i===left?'left':'right';
    });
    list.dataset.visibleCount=String(Math.min(3,count));
    nav.hidden=count<=1;prev.disabled=next.disabled=count<=1;
    nav.querySelector('span').textContent=count?(center+1)+' / '+count:'0 / 0';
  };
  const step=delta=>{if(count>1)cards[index(selected()+delta)].click();};
  list._renderFrameCarousel=render;
  prev.onclick=()=>step(-1);next.onclick=()=>step(1);
  let gesture=null,suppressUntil=0;
  list.onpointerdown=e=>{if(e.isPrimary!==false&&e.button===0){suppressUntil=0;gesture={id:e.pointerId,x:e.clientX,y:e.clientY};}};
  list.onpointercancel=()=>{gesture=null;};
  list.onpointerup=e=>{
    if(!gesture||e.pointerId!==gesture.id)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;
    if(Math.abs(dx)<36||Math.abs(dx)<Math.abs(dy)*1.25)return;
    step(dx<0?1:-1);suppressUntil=Date.now()+400;
  };
  // Some touch browsers synthesize a click after pointerup, which must not
  // reselect the card underneath the finger after a successful swipe.
  list._frameSwipeController?.abort();
  list._frameSwipeController=new AbortController();
  list.addEventListener('click',e=>{if(e.isTrusted&&Date.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();suppressUntil=0;}},{capture:true,signal:list._frameSwipeController.signal});
  render();
}
function syncFramePage(list){list._renderFrameCarousel?.();}
// Prefer the same referenced design in all print formats, retaining user choices.
function defaultFrameChoice(f,layout,current){
  const available=layout==='single'?f.singleFrames.map(item=>({id:item.id,name:item.name})):f.frames.flatMap((item,i)=>f.layoutOf(item)===layout?[{id:i,name:item.name}]:[]);
  return available.find(item=>item.id===current)?.id??available.find(item=>item.name==='Hanok Paper')?.id??available[0]?.id??null;
}
function defaultBackgroundChoice(backgrounds,liveChoice,current){
  if((liveChoice&&current==='camera')||backgrounds.some(b=>b.id===current))return current;
  return liveChoice?'camera':backgrounds.find(b=>b.id==='milk-pink')?.id??backgrounds[0]?.id??null;
}
async function renderSetupFrames() {
  const list=$('#setup-frames'),next=$('#frame-next'),layout=setupLayout;next.disabled=true;list.replaceChildren();$('#frame-pages').hidden=true;
  try{await loadFour();}catch(e){console.warn(e);toast('프레임을 불러오지 못했어요. 이전 화면에서 다시 시도해 주세요.');return false;}
  if(app.dataset.screen!=='frame-setup'||setupLayout!==layout)return false;
  setupFrame=defaultFrameChoice(four,layout,setupFrame);
  const add=(id,name,art)=>{const b=setupChoice(list,id,name,art,value=>{setupFrame=value;next.disabled=false;syncFramePage(list);});if(id===setupFrame){b.setAttribute('aria-pressed','true');next.disabled=false;}};
  if(layout==='single') four.singleFrames.forEach(f=>add(f.id,f.name,framePreview(f.id,layout,brand.backgrounds[0].id,.42)));
  else four.frames.forEach((f,i)=>{if(four.layoutOf(f)===layout)add(i,f.name,framePreview(i,layout,brand.backgrounds[0].id,.42));});
  pageChoices(list,$('#frame-pages'));
  return true;
}
function drawPreviewAvatar(c,x,y,w,h){if(!choicePortraits?.preview)return;const im=choicePortraits.preview,k=Math.min(w/im.width,h/im.height);c.drawImage(im,x+(w-im.width*k)/2,y+(h-im.height*k)/2,im.width*k,im.height*k);}
function framePreview(id,layout,bg,scale=.42){
  const frame=layout==='single'?four.singleFrameCanvas(id,300):four.frameCanvas(id,scale);const out=document.createElement('canvas');out.width=frame.width;out.height=frame.height;const c=out.getContext('2d'),b=bg==='camera'?{draw:(ctx,w,h)=>{ctx.fillStyle='#f8f0eb';ctx.fillRect(0,0,w,h);}}:brand.backgrounds.find(x=>x.id===bg)||brand.backgrounds[0];
  b.draw(c,out.width,out.height,0);if(layout==='single')drawPreviewAvatar(c,0,0,out.width,out.height);else for(const [x,y,w,h] of four.frames[id].holes)drawPreviewAvatar(c,x*scale,y*scale,w*scale,h*scale);c.drawImage(frame,0,0);return out;
}
function selectedFramePreview(bg){
  return framePreview(setupFrame,setupLayout,bg);
}
function renderSetupBackgrounds() {
  const list=$('#setup-backgrounds'),preview=$('#bg-preview');list.replaceChildren();
  const liveChoice=setupMode==='with'&&setupParty!=='friends';
  const showBg=id=>preview.replaceChildren(selectedFramePreview(id));
  setupBg=defaultBackgroundChoice(brand.backgrounds,liveChoice,setupBg);
  $('#bg-next').disabled=!setupBg;
  showBg(setupBg||brand.backgrounds[0].id);
  const choices=liveChoice?[{id:'camera',name:'실시간 카메라',draw:(c,w,h)=>{c.fillStyle='#f8f0eb';c.fillRect(0,0,w,h);c.fillStyle='#87234d';c.font='600 '+Math.round(w*.12)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('LIVE',w/2,h/2);}},...brand.backgrounds]:brand.backgrounds;
  for(const b of choices){
    const card=setupChoice(list,b.id,b.name,setupSquare((c,w,h)=>b.draw(c,w,h,0)),id=>{setupBg=id;showBg(id);$('#bg-next').disabled=false;});
    card.setAttribute('aria-pressed',String(b.id===setupBg));
  }
  $('#bg-pages').hidden=true;
}
function toInvite(){show('invite');renderInvite();}
$('#start-booth').addEventListener('click',()=>{sounds.unlock();show('party');});
for(const card of document.querySelectorAll('[data-mode]')) card.addEventListener('click',()=>{if(setupParty==='friends')return;sounds.unlock();if(setupMode!==card.dataset.mode)chooseLayout(null);setupMode=card.dataset.mode;show('layout');});
for(const card of document.querySelectorAll('[data-party]'))card.addEventListener('click',()=>{configured=false;pendingLook=null;state.friends=false;setupParty=card.dataset.party;setupMode=null;chooseLayout(null);if(setupParty==='friends'){toInvite();if(!room.code&&!room.joining)room.open();}else{room.leave();show('home');}});
for(const card of document.querySelectorAll('[data-layout]'))card.addEventListener('click',()=>chooseLayout(card.dataset.layout));
for(const btn of document.querySelectorAll('[data-back]'))btn.addEventListener('click',()=>{let target=btn.dataset.back;if(app.dataset.screen==='home')target=setupParty==='friends'?'invite':'party';if(app.dataset.screen==='layout'&&setupParty==='friends')target='invite';show(target);if(target==='invite')renderInvite();if(target==='frame-setup')renderSetupFrames();if(target==='bg-setup')renderSetupBackgrounds();});
document.querySelectorAll('[data-action-back]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.actionBack).click());
$('#join-code').onclick=()=>{const form=$('#join-code-form');form.hidden=!form.hidden;$('#join-code').setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)$('#join-code-input').focus();};
$('#join-code-form').onsubmit=e=>{e.preventDefault();const code=typedCode($('#join-code-input').value);if(code.length!==6){toast('초대 코드 6자리를 넣어 주세요.');return;}setupParty='friends';toInvite();room.join(code);};
$('#invite-back').onclick=()=>{room.leave();pendingLook=null;hostConfig=null;hostSessionActive=false;configured=false;show('party');};
$('#invite-next').onclick=()=>{if(canConfigureFriends()){setupMode='as';show('layout');}};
$('#setup-start').onclick=async()=>{if(!setupMode||!setupParty||!setupLayout||entering)return;show('frame-setup');await renderSetupFrames();};
$('#frame-next').onclick=()=>{if(setupFrame==null)return;show('bg-setup');renderSetupBackgrounds();};
$('#bg-next').onclick=async()=>{if(entering||setupFrame==null||!setupBg)return;if(setupParty==='friends'&&(!room.code||!room.host)){toast('친구 초대방을 다시 열어 주세요.');toInvite();return;}entering=true;sounds.unlock();try{await enterBooth(setupMode,setupParty,setupLayout,setupFrame,setupBg);}finally{entering=false;}};
// The map opened this page beside itself: closing it goes back to the map as it was left.
// Whoever was on the map before has seen the opening: straight back to the booth on the square. Someone new starts from
// the beginning. Read at once, so that nothing loaded here counts as a visit. Only this browser's own visits are known.
let been = !!location.hash; try { been ||= !!localStorage.getItem('ddalba:visitor-look:v1'); } catch { /* storage is off */ }
const mapAddress = () => '../../village-ddalba/' + (been ? '?intro=0&at=booth' : '');
function returnToMap() { leaveBooth(); if (window.opener) window.close(); setTimeout(() => { location.href = mapAddress(); }, 400); }
$('#to-map').addEventListener('click', returnToMap);
$('#result-map').addEventListener('click', returnToMap);
$('#exit').addEventListener('click', () => { if(state.busy||sessionOrder||entering)return;if(state.friends&&!room.host){leaveBooth();show('party');return;} configured=false;room.setReady(false);releaseCamera();show('bg-setup');renderSetupBackgrounds(); });
$('#retake').addEventListener('click', async () => { if(state.busy)return;endSession();if(pendingLook&&!room.host){show('invite');await consumeGuestLook();return;} showShots(null); state.frozen = false; stage?.freeze(false); fx.clear(); show('booth'); startLoop(); if (!state.stream || !state.tracking) await connectAI(); else { resumeTracking(); updateShutter(); } });

async function enterBooth(mode, party='solo', layout='single', frameChoice=null, background=brand.backgrounds[0].id) {
  const entryRoom=room.code,entryMe=room.me;
  const cancelled=()=>party==='friends'&&(room.code!==entryRoom||room.me!==entryMe);
  if(party==='friends')mode='as';
  state.mode=mode; state.frozen=false; stage?.freeze(false); showShots(null);
  $('#mode-chip').textContent=mode==='with'?'캐릭터와 찍기':'캐릭터로 찍기';
  show('booth');loading('캐릭터 불러오는 중');
  try{await getStage();}catch(error){console.error(error);state.cameraError=error;loading('');$('#camera-retry').hidden=false;toast('캐릭터 화면을 준비하지 못했어요. 다시 연결해 주세요.');return;}
  if(!choicePortraits)await buildChoicePortraits().catch(e=>console.warn('Avatar thumbnail unavailable',e));
  if(cancelled())return;
  ownLook ||= stage.getLook();stage.setLook(ownLook);
  resetRecognition();
  Object.assign(stage.placement,{x:0,y:0,scale:1});
  state.facing='user';state.bg=background;state.sharedBg=background;state.expression='auto';state.pose='auto';
  await setCuts(party==='friends'?'friends':layout==='single'?'1':'4',layout);
  if(cancelled()){state.friends=false;gather();return;}
  if(state.layout!==layout||state.cuts!==(layout==='single'?1:4)||state.friends!==(party==='friends')){leaveBooth();show('layout');return;}
  if(layout==='single'&&four?.singleFrames.some(f=>f.id===frameChoice))state.frame=frameChoice;
  if(layout!=='single'&&four?.frames[frameChoice]&&four.layoutOf(four.frames[frameChoice])===layout)state.fourFrame=frameChoice;
  configured=true;shapeStage();applyLayers();startLoop();
  if(party==='friends'&&room.host)sendLook();
  await connectAI();
}
async function connectAI() {
  if(connecting||app.dataset.screen!=='booth')return;
  const epoch=++cameraEpoch,active=()=>epoch===cameraEpoch&&app.dataset.screen==='booth'&&!document.hidden;
  connecting=true;
  $('#camera-retry').hidden=true; state.cameraError=null; loading('카메라 켜는 중');
  try{
    if(!state.stream)await startCamera(epoch);
    if(!active())return;
    applyLayers(); // Show live camera feedback while AI initializes.
    if(state.mode==='with' && (state.bg!=='camera'||state.friends))await ensureCutter(); // Optional: preserve live camera if segmentation fails.
    if(!active())return;
    await setTracking(true,epoch);
    if(!active())return;
    if(!state.tracking||!state.tracker)throw Error('AI 인식을 시작하지 못했어요.');
    loading('');applyLayers();resumeTracking();
  }catch(error){
    if(!active())return;
    console.warn('camera or AI unavailable',error);state.cameraError=error;state.tracking=false;state.tracker?.stop();loading('');applyLayers();
    $('#camera-retry').hidden=false; toast('카메라와 AI 인식이 필요해요. 권한을 확인하고 다시 연결해 주세요.',4200);
  }finally{if(epoch===cameraEpoch){connecting=false;updateShutter();}}
}
$('#camera-retry').onclick=async()=>{if(!stage||!configured){if(entering)return;entering=true;try{await enterBooth(setupMode,setupParty,setupLayout,setupFrame,setupBg);}finally{entering=false;}}else await connectAI();};
async function startCamera(epoch=cameraEpoch) {
  const active=()=>epoch===cameraEpoch&&app.dataset.screen==='booth'&&!document.hidden;
  const stream=await openCamera(video,state.facing,active);
  if(!active()){stream.getTracks().forEach(t=>t.stop());return;}
  state.stream=stream;
  stream.getVideoTracks().forEach(track=>track.addEventListener('ended',()=>{if(state.stream!==stream)return;cameraEpoch++;connecting=false;state.stream=null;state.tracking=false;state.tracker?.stop();state.cameraError=Error('카메라 연결이 종료되었어요.');if(app.dataset.screen==='booth'){shootRun++;loading('');applyLayers();$('#camera-retry').hidden=false;updateShutter();}}));
  const actual = state.stream.getVideoTracks()[0]?.getSettings?.().facingMode;
  if (actual === 'user' || actual === 'environment') state.facing = actual;
  pip.srcObject = state.stream; pip.play().catch(() => {});
  video.dataset.mirror = String(effectiveMirror());
}
// The preview and the photo are mirrored only for the selfie camera.
function effectiveMirror() { return state.mirror && state.facing === 'user'; }
$('#flip').addEventListener('click', async () => {
  if (state.busy) return; sounds.unlock();
  const next = state.facing === 'user' ? 'environment' : 'user';
  if (next === 'environment') gyro.request();
  state.tracker?.stop(); resetRecognition(); closeCamera(video, state.stream); state.stream = null;
  state.facing = next; if(next === 'environment') state.bg = 'camera'; loading('카메라 바꾸는 중');
  try { await startCamera(); }
  catch { state.facing = next === 'user' ? 'environment' : 'user'; try { await startCamera(); } catch { /* keep manual */ } toast('다른 카메라를 열 수 없어요.'); }
  loading(''); applyLayers();
  if (state.facing === 'user') { if (!state.tracking) await setTracking(true); else resumeTracking(); }
  else { setTracking(false); toast('뒤 카메라: 포즈·표정을 직접 골라 주세요. (AI 따라하기를 켜면 화면 속 사람을 따라 해요)', 3600); }
});

function leaveBooth() {
  shootRun++; if(sharedReviewResolve)finishSharedReview(null); configured=false; pendingLook=null; hostConfig=null;hostSessionActive=false;sessionOrder=null;sharing=null;room.busy=false;room.leave(); friendsHere = ''; releaseCamera();
}
function releaseCamera(){
  cameraEpoch++;connecting=false;
  cutterEpoch++; cutter?.close(); cutter = null;
  // Release the camera and every AI resource (WASM, GPU, models) when leaving.
  state.tracker?.close(); state.tracker = null;
  closeCamera(video, state.stream); pip.srcObject = null; state.stream = null;
  gyro.stop();
  state.tracking = false; resetRecognition(); statusEl.innerHTML = ''; stage?.setTargets([null, null]);
  updateToggle(); fx.clear(); stopLoop();
}

async function setTracking(on,epoch=cameraEpoch) {
  if (on && !state.stream) { toast('카메라를 다시 연결해 주세요.'); on = false; }
  state.tracking = on; updateToggle();
  if (!on) { state.tracker?.stop(); resetRecognition(); statusEl.innerHTML = ''; renderPanel(); return; }
  if (!state.tracker) {
    loading('AI 인식 모델 불러오는 중 (처음 한 번, 약 33MB)');
    try { const tracker=await createTracker({ face: true, pose: true, hands: true, people: state.friends ? 1 : MAX_ACTORS }, text => {if(epoch===cameraEpoch)loading(`AI 모델 불러오는 중 · ${text}`);});if(epoch!==cameraEpoch){tracker.close();return;}state.tracker=tracker; }
    catch (error) { if(epoch!==cameraEpoch)return;console.error(error); loading(''); state.tracking = false; updateToggle(); toast('AI 인식을 시작하지 못했어요. 카메라 다시 연결을 눌러 주세요.', 4000); return; }
  }
  if(epoch!==cameraEpoch)return;
  loading(''); renderPanel();
  seenAt = performance.now() / 1000;
  if (state.tracking && !state.frozen) state.tracker.start(video, onRecognition);
}
function resumeTracking() { if (state.tracking && state.tracker && state.stream) state.tracker.start(video, onRecognition); }
function updateToggle() { $('#track-toggle').setAttribute('aria-pressed', String(state.tracking)); updateShutter(); }
// AI tracking remains on in the guided camera flow.
$('#mirror').addEventListener('click', e => { state.mirror = !state.mirror; resetRecognition(); e.currentTarget.setAttribute('aria-pressed', String(state.mirror)); video.dataset.mirror = String(effectiveMirror()); toast(state.mirror ? '거울처럼 따라 해요' : '좌우 그대로 따라 해요'); });
let delay = 3;
$('#timer').onclick = () => {
  delay = delay === 3 ? 5 : delay === 5 ? 0 : 3;
  $('#timer').textContent = delay ? '타이머 ' + delay + '초' : '즉시 촬영';
  $('#shutter').setAttribute('aria-label', delay ? delay + '초 뒤 촬영' : '촬영');
};
if (params.has('debug')) hud.hidden = false;

// ---------- Recognition → pose ----------
let lastEffectAt = 0, seenAt = 0;
const gestureNow = [], gestureSince = [], lastExpr = [], gestureCandidate = [], gestureCandidateSince = [];
function resetRecognition() {
  personTracks.reset();personState.clear();activeIds=[];cameraMotions=[];cameraMotion={x:0,y:0,scale:1};
  lastSolve=null;solves=[];solvedAt=0;
  [gestureNow,gestureSince,gestureCandidate,gestureCandidateSince,lastExpr].forEach(a=>a.length=0);
}
function onRecognition(latest) {
  if(state.frozen)return;
  const now=performance.now()/1000,mirror=effectiveMirror();
  const people=(latest.people||[]).slice(0,MAX_ACTORS);
  const tracked=personTracks.update(people,now).slice(0,state.friends?1:MAX_ACTORS);
  const nextIds=tracked.map(t=>t.id),oldIds=activeIds;
  if(nextIds.length>oldIds.length&&nextIds.length>1)flashLabel('친구도 캐릭터로!');
  for(const a of [gestureNow,gestureSince,gestureCandidate,gestureCandidateSince,lastExpr]){
    const old=[...a];a.length=0;nextIds.forEach((id,i)=>a[i]=old[oldIds.indexOf(id)]);
  }
  activeIds=nextIds;
  for(const id of personState.keys())if(!activeIds.includes(id))personState.delete(id);
  solves=tracked.map(({id,person})=>{
    const st=trackingState(id);
    st.placement.observe(person,{fresh:latest.fresh,mirror,now,aspect:video.videoWidth/(video.videoHeight||1)||1,stageAspect:stageEl.clientWidth/(stageEl.clientHeight||1)||1});
    return st.retargeter.solve({...person,fresh:latest.fresh},{mirror,now});
  });
  lastSolve=solves[0]||null;solvedAt=now;
  solves.forEach((solve, i) => {
    const g = solve.gesture;
    if (g !== gestureCandidate[i]) { gestureCandidate[i] = g; gestureCandidateSince[i] = now; }
    if (g !== gestureNow[i] && now - gestureCandidateSince[i] >= (g ? .3 : .2)) { gestureNow[i] = g; gestureSince[i] = now; }
    if (g && g === gestureNow[i] && now - lastEffectAt > 1.4) {
      const info = brand.gestures[g];
      if (info) { lastEffectAt = now; fx.emit(info.effect === 'flash' ? 'sparkle' : info.effect, stage.headScreen(i), 12); sounds.chime(); flashLabel(info.label); }
    }
    const e = solve.expression;
    if (e && e !== lastExpr[i]) { lastExpr[i] = e; const r = brand.reactions[e]; if (r && now - lastEffectAt > .8) { lastEffectAt = now; fx.emit(r, stage.headScreen(i), 8); } }
  });
  const nFaces = people.filter(p => p.face).length, nBodies = people.filter(p => p.pose).length, nHands = people.reduce((k, p) => k + (p.hands?.length || 0), 0);
  if (nFaces || nBodies) seenAt = now;
  const hint = now - seenAt > 1.5 ? '<span>얼굴이 보이게 맞춰 주세요</span>' : activeIds.length>1 ? '<span>'+activeIds.length+'명 인식 중</span>' : '';
  if (statusEl.innerHTML !== hint) statusEl.innerHTML = hint;
  if (!hud.hidden) hud.dataset.seen = `얼굴 ${nFaces} 몸 ${nBodies} 손 ${nHands}`;
}
function flashLabel(text) { gestureEl.textContent = text; gestureEl.classList.add('show'); clearTimeout(flashLabel.t); flashLabel.t = setTimeout(() => gestureEl.classList.remove('show'), 1200); }

// Manual pose presets → the same target shape the retargeter produces.
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function restArm(i) { const m = v => i ? [-v[0], v[1], v[2]] : v; return limitArm(i, norm(m(brand.rest.upper)), norm(m(brand.rest.fore)), brand.bones.limits); }
function presetTarget(id) {
  const pose = brand.poses.find(p => p.id === id) || brand.poses[0];
  const arms = [null, null];
  const hands = [pose.hands?.left, pose.hands?.right].map((h, i) => { const b = pose.hands?.both, m = v => i ? [-v[0], v[1], v[2]] : v; return h || b && { ...b, to: m(b.to), face: m(b.face) } || null; });
  if (pose.arms) ['left', 'right'].forEach((side, i) => {
    let a = pose.arms[side];
    // `both` is given for the left arm; the right arm is its mirror image (x flipped).
    if (!a && pose.arms.both) { const m = v => i ? [-v[0], v[1], v[2]] : v; a = { ...pose.arms.both, upper: m(pose.arms.both.upper), fore: m(pose.arms.both.fore) }; }
    if (!a) return;
    const lim = limitArm(i, norm(a.upper), norm(a.fore), brand.bones.limits);
    arms[i] = { ...lim, swing: !!a.swing };
  });
  [0, 1].forEach(i => { if (!arms[i] && (!pose.clip || pose.clip.side === 1 && i === 0)) arms[i] = restArm(i); });
  return { head: pose.head ? { yaw: 0, pitch: 0, roll: 0, ...pose.head } : null, spine: null, arms, hands, clip: pose.clip || null, hearts: !!pose.hearts, free: pose.id !== 'idle' };
}
const trackingFresh = (age = 1.2) => state.tracking && performance.now() / 1000 - solvedAt < age;
function currentTarget(i = 0) {
  const manual = presetTarget(state.pose), solve = solves[i];
  if (!solve || !trackingFresh()) return state.tracking && state.pose === 'auto' ? { ...manual, free: true } : manual;
  const info = brand.gestures[gestureNow[i]], preset = info?.pose && presetTarget(info.pose);
  const t = { head: solve.head || manual.head, spine: solve.spine, legs:solve.legs, arms: [...solve.arms], clip: null, hands: [...solve.hands], eyes: solve.eyes, lips: solve.lips, grip: solve.grip.map((g, k) => g && !solve.hands[k]), free: solve.arms.some(Boolean) };
  // A pose chosen by hand stays, only the face and the head follow. On "AI 자동" the arms follow too;
  // out of frame, a recognised gesture fills in.
  const chosen = state.pose !== 'auto';
  if (!chosen && !info?.always) t.arms.forEach((a, k) => { if (!a && t.arms[1 - k]) t.arms[k] = restArm(k); });
  if (chosen || info?.always || !t.arms[0] && !t.arms[1]) { const from = chosen ? manual : preset || manual; t.arms = from.arms; t.clip = from.clip; t.hands = from.hands; t.free = from.free; t.grip = null; }
  if (!chosen && state.tracking) t.free = true; // no idle animation switching on confidence dropout
  return t;
}
function currentExpression(i = 0) {
  if (state.expression !== 'auto') return state.expression;
  const e = trackingFresh() && solves[i]?.expression;
  return e && e !== 'wink' && e !== 'sleepy' ? e : 'normal'; // the eyelids follow by themselves
}
// Characters on stage and where each stands (x in -1..1 of the stage width, plus scale).
function characterCount(){return state.friends?1:Math.max(1,activeIds.length);}
function slotsFor(n){
  if(together())return [followCameraSlot({...place().slot,scale:place().slot.scale*(state.mode==='with'?.62:.85)},cameraMotion,crowd().length)];
  if(n===1)return [followCameraSlot({x:state.mode==='with'?.48:0,y:0,scale:state.mode==='with'?.82:1},cameraMotion,1,state.mode)];
  // Each actor uses its own absolute camera crop position and apparent distance.
  return Array.from({length:n},(_,i)=>{
    const m=cameraMotions[i]||{x:(i+.5)*2/n-1,y:0,scale:1};
    const offset=state.mode==='with'?(m.x>0?-.17:.17):0;
    return {...followCameraSlot({x:0,y:0,scale:Math.min(.75,1.5/n)},m,1,'as'),x:m.x+offset};
  });
}
// ---------- Render loop (independent of recognition) ----------
let raf = 0, last = 0, heartsAt = 0, fpsAcc = 0, fpsFrames = 0, bgTimer = 0;
function startLoop() { if (stage && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function frame(t) {
  try{renderFrame(t);}catch(error){stopLoop();cameraEpoch++;connecting=false;stage?.dispose();stage=null;stagePromise=null;configured=false;state.cameraError=error;state.tracking=false;state.tracker?.stop();if(app.dataset.screen==='booth'){shootRun++;loading('');$('#camera-retry').hidden=false;updateShutter();toast('촬영 화면을 다시 연결해 주세요.');}console.warn('booth renderer',error);}
}
function renderFrame(t) {
  raf = requestAnimationFrame(frame);
  const elapsed = Math.max(0, (t - last) / 1000), dt = Math.min(.1, elapsed); last = t;
  const start = performance.now();
  if (!state.frozen) {
    if(state.tracking){cameraMotions=activeIds.map(id=>trackingState(id).placement.advance(dt));cameraMotion=cameraMotions[0]||{x:0,y:0,scale:1};}
    const n = characterCount(), ids = [...Array(n).keys()];
    stage.setCount(n);stage.setActorIds?.(activeIds.length?activeIds:[0]); stage.setSlots(slotsFor(n));
    stage.setTargets(ids.map(currentTarget)); stage.setExpressions(ids.map(currentExpression));
  }
  // Typical phone main camera in portrait (3:4): about 65° top to bottom.
  stage.setFov(arAnchored() ? AR_FOV : 30);
  stage.setView(arAnchored() ? gyro.delta() : null);
  // Keep camera projection stable; AI motion is in slots, manual adjustments in placement.
  stage.setFraming(together() ? place().near : 0);
  stage.update(dt); stage.render(); drawMates(t);
  // Hearts keep rising while one of the heart poses is held.
  if (!state.frozen && t > heartsAt && currentTarget().hearts) { heartsAt = t + 900; fx.emit('heart', stage.headScreen(0), 3); }
  fx.update(state.frozen ? 0 : dt);
  const c = fxCanvas.getContext('2d'); c.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  fx.draw(c, fxCanvas.width, fxCanvas.height); c.drawImage(frameLayer, 0, 0);
  const bgDef = bgId() === 'camera' ? null : brand.backgrounds.find(b => b.id === bgId());
  if (bgDef?.animated && !bgCanvas.hidden && (bgTimer += dt) > 1 / 15) { bgTimer = 0; drawBackground(t / 1000); }
  perf.frameMs = perf.frameMs * .9 + (performance.now() - start) * .1;
  fpsAcc += elapsed; fpsFrames++;
  if (fpsAcc >= .5) {
    perf.fps = fpsFrames / fpsAcc; fpsAcc = 0; fpsFrames = 0; perf.frames++;
    if (!hud.hidden) {
      const s = state.tracker?.stats;
      hud.textContent = `렌더 ${perf.fps.toFixed(0)}fps · ${perf.frameMs.toFixed(1)}ms\n` + (s ? `인식 ${s.hz.toFixed(1)}Hz · ${s.inferMs.toFixed(0)}ms\n지연 ~${s.latencyMs.toFixed(0)}ms · ${Object.entries(s.delegate).map(([k, v]) => k[0] + ':' + v).join(' ')}` : '인식 꺼짐');
    }
  }
}

// ---------- One picture, four, or four with friends ----------
let four = null, shootRun = 0; // four = fourcut-frames.js, loaded the first time it is chosen
for (const b of document.querySelectorAll('[data-cuts]')) b.addEventListener('click', () => setCuts(b.dataset.cuts));
async function setCuts(kind, layout = kind === '1' ? 'single' : 'strip') {
  const friends = kind === 'friends', n = layout === 'single' ? 1 : 4;
  if (state.busy || room.busy) return;
  if (!four) {
    state.busy = true; loading('네컷 프레임 불러오는 중');
    try { const m = await import('./fourcut-frames.js?v=7'); await m.loadFrames(); four = m; }
    catch (error) { console.error(error); toast('네컷 프레임을 불러오지 못했어요. 다시 눌러 주세요.'); return; }
    finally { state.busy = false; loading(''); }
  }
  if (!friends) { room.leave(); friendsHere = 0; }
  state.cuts = n; state.friends = friends; state.layout = layout;
  if (n === 4) state.fourFrame = layout === 'grid' ? 3 : 0;
  state.tab = 'bg';
  if (friends) state.tab = 'friends'; else if (n === 4 || state.tab === 'friends') state.tab = 'frame';
  $('[data-tab="friends"]').hidden = !friends;
  document.querySelectorAll('[data-cuts]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cuts === kind)));
  shapeStage(); gather(); renderPanel(); updateShutter();
}

// ---------- Friends on other phones ----------
// Everyone stands in one place: each phone draws only its own person and character, cut out, at that
// person's spot, and shows the friends' cutouts on the same background. The picture is taken from exactly that.
const matesCanvas = $('#mates'), mates = new Map(); // id → { image, at }, the friends' newest cutouts
let cutter = null, cutterLoading = null, cutterEpoch = 0;
const crowd = () => sessionOrder || (state.friends ? includedIds() : []);
const together = () => state.friends && crowd().length > 1;
const bgId = () => together() ? state.sharedBg : state.bg;
// My spot among n people. About 1.1 m each: the camera steps back first, then everyone gets smaller.
function place() {
  const ids = crowd(), n = ids.length, k = Math.max(0, ids.indexOf(room.me)), [, , w, h] = hole(), wide = 2.92 * w / h, need = n * (w > h ? 1.1 : .9); // closer together in a narrow cut
  const near = Math.max(0, Math.min(1, wide / need - 1)), scale = Math.min(1, wide / (1 + near) / need), at = (k + .5) / n;
  // Feet near the lower edge, where the people are cut off too. In a low cut only the upper body shows.
  const floor = .99 + .2 * near - 1.46 / (1 + near), slot = { x: at * 2 - 1, y: Math.min(0, floor + .12) / 1.9, scale };
  if (state.mode === 'with') { // beside me instead of on my spot, and high enough to be seen in a low cut
    slot.x += .55 / n - .48; slot.y += Math.max(0, floor - .1) / 1.9;
  }
  return { n, at, near, slot };
}
// Me, cut out of the camera picture: standing on the lower edge of my spot.
function drawMe(c, W, H) {
  if (state.mode !== 'with' || !state.stream || !cutter?.canvas.width) return;
  const { n, at } = place(), me = cutter.canvas, ratio = me.width / me.height, w = Math.min(W / n * (W > H ? 1.35 : 1.6), H * ratio), h = w / ratio;
  c.save(); c.translate(W * at, H - h); if (effectiveMirror()) c.scale(-1, 1); c.drawImage(me, -w / 2, 0, w, h); c.restore();
}
const wantsSoloCutout = () => !together() && state.mode === 'with' && state.bg !== 'camera' && !!state.stream && !!cutter && state.facing === 'user';
const soloCutout = () => wantsSoloCutout() && cutVideoStream===state.stream && cutter.ready;
function drawSoloMe(c,W,H){
  const me=cutter?.canvas;if(!me?.width||!me.height)return;
  const scale=Math.max(W/me.width,H/me.height),w=me.width*scale,h=me.height*scale;
  c.save();if(effectiveMirror()){c.translate(W,0);c.scale(-1,1);}c.drawImage(me,(W-w)/2,(H-h)/2,w,h);c.restore();
}
async function ensureCutter(){
  if(cutter)return true;
  if(cutterLoading){await cutterLoading;return !!cutter;}
  const epoch=cutterEpoch;
  loading('배경 합성 준비 중');
  cutterLoading=createCutter().then(value=>{if(epoch===cutterEpoch)cutter=value;else value.close();},error=>{console.warn('background segmentation unavailable',error);}).finally(()=>{cutterLoading=null;if(epoch===cutterEpoch&&$('#loading-text').textContent==='배경 합성 준비 중')loading('');});
  await cutterLoading;
  return !!cutter;
}
let cutAt = 0, liveAt = 0, liveBusy = false, cutVideoTime = -1, cutVideoStream = null;
function drawMates(t) {
  if (!together() && !wantsSoloCutout()) return;
  const cutoutBefore=soloCutout();
  if (cutVideoStream !== state.stream) { cutVideoStream = state.stream; cutter?.invalidate(); cutVideoTime = -1; cutAt = 0; }
  // Do not run segmentation immediately after a synchronous AI model on the main thread.
  if (state.mode === 'with' && cutter && state.stream && !state.frozen && video.readyState >= 2 &&
      video.currentTime !== cutVideoTime && t > cutAt &&
      performance.now() - (state.tracker?.stats.lastInferenceAt ?? -Infinity) > 10) {
    cutVideoTime = video.currentTime;
    const start = performance.now(); try { cutter.update(video); } catch (error) { console.warn('cutter', error); }
    cutAt = performance.now() + Math.max(85, (performance.now() - start) * 3);
  }
  if(cutoutBefore!==soloCutout() || (!together() && video.hidden===useCameraBackground()))applyLayers();
  const c = matesCanvas.getContext('2d'), { width: W, height: H } = matesCanvas;
  c.clearRect(0, 0, W, H); if(together()){drawMe(c,W,H);drawFriends(c,W,H);}else drawSoloMe(c,W,H);
  if (together() && t > liveAt && !liveBusy && !state.frozen && app.dataset.screen === 'booth') sendLive(t);
}
function drawFriends(c,W,H){
  const ids=crowd();for(const id of [...ids.slice(1),ids[0]]){
    if(id===room.me){c.drawImage(threeCanvas,0,0,W,H);continue;}
    const m=mates.get(id);if(m?.image&&room.members.some(x=>x.id===id)&&performance.now()-m.at<4000)c.drawImage(m.image,0,0,W,H);
  }
}
async function sendLive(t) {
  liveBusy = true;
  try {
    const small = document.createElement('canvas'), [, , w, h] = hole(); small.height = 300; small.width = Math.round(300 * w / h);
    const c = small.getContext('2d'); c.drawImage(threeCanvas, 0, 0, small.width, small.height);
    const blob = await toBlob(small, 'image/webp', .7);
    liveAt = t + (blob.type === 'image/webp' ? 120 : 200); // Safari can only write PNG, which is larger
    if (together()) room.live({ t: 'live', from: room.me, data: await blob.arrayBuffer() });
  } catch (error) { console.warn('live', error); } finally { liveBusy = false; }
}
async function showMate(id, data) {
  const m = mates.get(id) || { image: null, at: 0, busy: false }; if (m.busy) return; m.busy = true;
  try { const image = await createImageBitmap(new Blob([data])); if(!room.members.some(x=>x.id===id)||!crowd().includes(id)){image.close();return;} m.image?.close(); m.image = image; m.at = performance.now(); mates.set(id, m); }
  catch (error) { console.warn('mate', error); } finally { m.busy = false; }
}
// Everything that changes when friends come or go.
function gather() {
  for (const id of mates.keys()) if (!room.members.some(m=>m.id===id)||!crowd().includes(id)) { mates.get(id).image?.close(); mates.delete(id); }
  if (stage) { shapeStage(); applyLayers(); }
  if (together() && state.mode === 'with' && !cutter && !cutterLoading) ensureCutter().then(ok=>{if(!ok && together())toast('내 모습을 오려내지 못해서 캐릭터만 나와요.',4200);});
}
// Losing the host must not strand guests or discard an already finished print.
function handleRoomClosed(text, why) {
  friendsHere='';if(sharing)stopShared();sessionOrder=null;hostSessionActive=false;
  if(why!=='host-left'){gather();toast(text,4200);return;}
  pendingLook=null;hostConfig=null;state.friends=false;setupParty='solo';gather();updateShutter();
  if(['result','printing'].includes(app.dataset.screen)){
    if(app.dataset.screen==='printing')show('result');
    toast('친구가 방을 나갔어요. 사진은 그대로 저장할 수 있어요.',4200);return;
  }
  if(byLink){
    toast('친구가 방을 나갔어요. 이전 화면으로 이동됩니다.',4200);
    setTimeout(()=>{if(!room.code&&!room.joining)location.replace(mapAddress());},2600);return;
  }
  if(configured&&app.dataset.screen==='booth'){
    toast('친구가 방을 나갔어요. 혼자 계속 찍을 수 있어요.',4200);return;
  }
  loading('');show('party');toast('친구가 방을 나갔어요. 다시 인원을 선택해 주세요.',4200);
}
let friendsHere = '', sharing = null; // sharing = { order, photos } while a shared picture is being taken
const room = createRoom({
  onChange() {
    const roster=room.members.map(m=>m.id+':'+m.ready).join('|');if(roster!==friendsHere){friendsHere=roster;gather();}
    sendOwnPortrait();if(app.dataset.screen==='invite')renderInvite(); if(room.code&&!room.host&&pendingLook)consumeGuestLook(); updateShutter();
  },
  onClosed: handleRoomClosed,
  onMessage(from, m) {
    if (m.t === 'portrait') { receivePortrait(from,m); }
    else if (m.t === 'live') {
      const id = room.host ? from : m.from;
      if (!small(m.data, 6e5) || id === room.me || !crowd().includes(id)) return;
      if (room.host) room.live({ t: 'live', from, data: m.data }, from);
      showMate(id, m.data);
    }
    else if (m.t === 'came') {
      let reward=false;
      try{reward=window.opener?.village?.FW?.fire()===true;}catch{}
      toast(reward?'친구가 들어왔어요! 폭죽을 발사했어요.':'친구가 들어왔어요!');
      sendLook(); if(room.host)room.send({t:'session',active:!!sessionOrder}); gather();
    }
    else if (m.t === 'gone' || (m.t==='skip'&&room.host)) { if(sharing?.order.includes(from)) sharing.unavailable.add(from); if(m.t==='gone')toast('친구가 나갔어요. 남은 인원과 계속 찍어요.'); }
    else if (m.t === 'stop') { if(room.host){if(sharing?.order.includes(from))sharing.unavailable.add(from);}else stopShared('방장이 촬영을 중단했어요.'); }
    else if(m.t==='session'&&!room.host){hostSessionActive=!!m.active;if(!hostSessionActive)consumeGuestLook();if(app.dataset.screen==='invite')renderInvite();updateShutter();}
    else if (m.t === 'look' && !room.host) { syncFriendLook(m).catch(error => console.warn('friend layout sync', error)); }
    else if (m.t === 'start' && !room.host && (m.cuts ?? 4) === state.cuts && (state.cuts === 1 || four?.frames[m.i]) && Array.isArray(m.order) && Number.isFinite(m.at) && m.gap >= 3000 && m.gap <= 10000) { if(!m.order.includes(room.me)||m.order.length>4)return; if (!canShoot()) room.send({ t: 'skip' }); else { if (state.cuts === 4) { state.fourFrame = m.i; state.layout = four.layoutOf(four.frames[m.i]); } shoot({ order: m.order, at: room.hostTime(m.at), gap: m.gap, id: m.id }); } }
    else if (m.t === 'photo' && room.host && sharing && m.id === sharing.id && sharing.photos.has(from) && m.i >= 0 && m.i < captureTotal(state.cuts) && small(m.data, 8e6)) sharing.photos.get(from)[m.i] = m.data;
    else if (m.t === 'result' && !room.host && sharing && m.id === sharing.id && small(m.data, 8e6)) sharing.result = m.data;
    else if(m.t==='avatar-cut'&&!room.host&&sharing&&m.id===sharing.id&&Number.isInteger(m.i)&&m.i>=0&&m.i<captureTotal(state.cuts)&&small(m.data,8e6))sharing.avatarCuts[m.i]=m.data;
    else if(m.t==='selection'&&!room.host&&sharing&&m.id===sharing.id&&Array.isArray(m.indices)&&m.indices.length===state.cuts&&m.indices.every(i=>Number.isInteger(i)&&i>=0&&i<captureTotal(state.cuts))&&new Set(m.indices).size===m.indices.length)sharing.selection=m.indices;
  }
});
window.__booth.room = room; window.__booth.mates = mates; window.__booth.cutter = () => cutter;
const sendLook = () => {if(configured&&room.host)room.send({t:'look',i:state.fourFrame,frame:state.frame,bg:state.sharedBg,cuts:state.cuts,mode:state.mode,configured:true,active:!!sessionOrder});};
async function syncFriendLook(m) {
  if(m.mode!=='as'||!m.configured||![1,4].includes(m.cuts)||!brand.backgrounds.some(b=>b.id===m.bg))return;
  if(m.cuts===4&&(!Number.isInteger(m.i)||m.i<0))return;
  hostSessionActive=!!m.active;const key=JSON.stringify([m.mode,m.cuts,m.i,m.frame,m.bg]);if(hostConfig===key)return;room.setReady(false);pendingLook=m;consumeGuestLook();
}
async function consumeGuestLook(){
  if(!pendingLook||!room.code||room.host||entering||hostSessionActive||state.busy||['pick','printing','result'].includes(app.dataset.screen))return;
  const m=pendingLook,entryRoom=room.code,entryMe=room.me;pendingLook=null;entering=true;
  try{
    await loadFour();if(m.cuts===4&&!four.frames[m.i])return;
    if(!room.code||room.host)return;
    setupMode=m.mode;setupParty='friends';setupLayout=m.cuts===1?'single':four.layoutOf(four.frames[m.i]);
    setupFrame=m.cuts===1?m.frame:m.i;setupBg=m.bg; await enterBooth(setupMode,'friends',setupLayout,setupFrame,setupBg);if(room.code!==entryRoom||room.me!==entryMe)return;hostConfig=JSON.stringify([m.mode,m.cuts,m.i,m.frame,m.bg]);
  }catch(error){console.warn('friend preparation',error);toast('친구 촬영 설정을 불러오지 못했어요.');}finally{entering=false;}
}
const small = (data, limit) => (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) && data.byteLength < limit;
const captureTotal = cuts => cuts===4?6:1; // Existing solo count; shared shooting uses the same provisional baseline.
const canShoot = () => !connecting && !!stage && !!state.stream && state.tracking && !!state.tracker && !state.cameraError && !state.busy && app.dataset.screen === 'booth' && loadingEl.hidden && !document.hidden;
function stopShared(text) { if (!sharing) return; shootRun++; sharing = null; endSession(); loading('');
  if(sharedReviewResolve){finishSharedReview(null);reviewShots=[];picked=[];show('booth');startLoop();}
  if (text) toast(text, 4200);
}
// Ready = in front of the camera screen with nothing loading. No button for it.
setInterval(() => { if (room.code) room.setReady(canShoot()&&!pendingLook&&(!state.friends||room.host||!hostSessionActive)); }, 400);
function endSession(){if(!sessionOrder)return;sessionOrder=null;if(room.host)room.send({t:'session',active:false});gather();}
const friendsReady = () => includedIds().length > 1;
function updateShutter(){
  const wait=state.friends&&!room.host;
  $('#shutter').disabled=!canShoot()||wait;
  $('#shutter').textContent=state.busy?'촬영 중…':'촬영 시작';
  const help=$('#capture-help'); const inviteBtn=$('#capture-invite');inviteBtn.hidden=!state.friends||!room.code;inviteBtn.disabled=state.busy;inviteBtn.textContent=room.members.length+'/4';inviteBtn.title='친구 초대 링크 다시 보내기';
  if(state.cameraError)help.textContent=stage?'카메라와 AI 인식을 연결해 주세요.':'캐릭터 화면을 다시 연결해 주세요.';
  else if(state.busy)help.textContent='카운트다운이 끝나면 자동으로 촬영해요.';
  else if(!canShoot())help.textContent='카메라와 AI 인식을 준비하고 있어요.';
  else if(wait)help.textContent=hostSessionActive?'현재 촬영이 끝나면 다음 촬영부터 함께해요.':'방장이 촬영을 시작하면 함께 찍혀요.';
  else if(state.friends&&!friendsReady())help.textContent='친구가 오기 전에도 촬영할 수 있어요.';
  else help.textContent='캐릭터를 끌어서 이동하거나 두 손가락으로 크기를 조정해요.';
}
$('#capture-invite').onclick=()=>invite();
let invited=cleanCode(params.get('room'));
const byLink=!!invited;
if(invited){
  addEventListener('pointerdown',()=>sounds.unlock(),{once:true});
  setupParty='friends';toInvite();room.join(invited);
  import('./invite-opening.js?v=1').then(({showInviteOpening})=>{
    if(app.dataset.screen==='invite' && (room.joining || room.code===invited)) showInviteOpening();
  }).catch(()=>{});
}
function inviteLink(){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('room',room.code);return url.href;}
async function invite() {
  const data={title:'Sweet Seoul 포토부스',text:`Sweet Seoul에서 같이 찍자! 초대 코드 ${room.code}`,url:inviteLink()};
  if(choicePortraits?.shareFile&&navigator.canShare)try{const files=[choicePortraits.shareFile];if(navigator.canShare({...data,files}))data.files=files;}catch{}
  if (navigator.share) try { await navigator.share(data); return; } catch (error) { if (error?.name === 'AbortError') return; if(data.files)try{delete data.files;await navigator.share(data);return;}catch(e){if(e?.name==='AbortError')return;} }
  copy(inviteLink(), '링크를 복사했어요. 친구에게 붙여 넣어 보내 주세요.');
}
async function copy(text, done) {
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; }
  catch { // browsers inside other apps often refuse the clipboard; the old way still works there
    const t = document.createElement('textarea'); t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(t); t.focus(); t.setSelectionRange(0, text.length);
    try { ok = document.execCommand('copy'); } catch { /* told below */ } t.remove();
  }
  toast(ok ? done : `복사가 안 돼요. 초대 코드 ${room.code}를 친구에게 알려 주세요.`, ok ? 2600 : 5000);
}
// What was typed or pasted: a code, or the whole link or message that has one.
const typedCode = text => cleanCode(/[?&]room=([A-Za-z0-9]+)/.exec(text)?.[1] || /코드\s*([A-Za-z0-9]{6})/.exec(text)?.[1] || text);
function friendsPanel() {
  const box = document.createElement('div'); box.className = 'place friends';
  const add = (tag, text, cls = '') => { const e = document.createElement(tag); if (tag === 'button') e.type = 'button'; e.textContent = text; e.className = cls; return e; };
  const row = (...items) => { const r = add('div', '', 'row'); r.append(...items); box.append(r); };
  $('#invite-title').textContent=room.joining?'친구와 연결하는 중이에요':room.code&&!room.host?(room.members.length>1?'친구와 연결됐어요':'방장을 기다리고 있어요'):'친구를 초대해요';
  if (room.joining) box.append(add('p', '친구와 연결하는 중이에요…'));
  else if (!room.code) {
    if(!byLink){
      const visual=add('div','','invite-portraits');
      const own=add('div','','invite-portrait'),circle=add('div','','invite-portrait-circle');
      if(choicePortraits?.own){const im=new Image();im.src=choicePortraits.own;im.alt='';circle.append(im);}else circle.append(add('span','','portrait-silhouette'));
      own.append(circle,add('small','나'));visual.append(own);box.append(visual);
      box.append(add('p','친구는 기존 캐릭터로 참여해요. 처음 방문하면 랜덤 착장이 적용돼요.','invite-note'));
    }
    const make = add('button', '초대방 다시 연결', 'primary invite-share'), code = add('input', ''), go = add('button', '참여하기', 'invite-secondary');
    Object.assign(code, { placeholder:'초대 코드', autocomplete:'off', autocapitalize:'characters', enterKeyHint:'go' }); code.setAttribute('aria-label','초대 코드');
    make.onclick=()=>room.open();go.onclick=()=>{const c=typedCode(code.value);if(c.length!==6)toast('초대 코드 6자리를 넣어 주세요.');else room.join(c);};
    code.onkeydown=e=>{if(e.key==='Enter')go.click();};
    const join=add('div','','invite-join');join.append(code,go);box.append(make,join);

  } else {
    box.classList.add('invite-connected');
    const send = add('button', '친구에게 보내기', 'primary invite-share');
    const out = add('button', '초대방 나가기', 'invite-leave');
    const code = add('button', '복사', 'invite-secondary'), link = add('button', '링크 복사', 'invite-secondary');
    code.onclick = () => copy(room.code, '초대 코드를 복사했어요.'); link.onclick = () => copy(inviteLink(), '초대 링크를 복사했어요.'); send.onclick = invite; out.onclick = () => { if (!state.busy) { room.leave(); friendsHere = 0; gather(); } };
    const status=add('div','','invite-status');status.setAttribute('role','status');
    status.append(add('strong',room.host ? (room.members.length<2?'친구 접속 대기 중':'친구가 접속했어요') : hostSessionActive?'촬영 중 · 다음 세션부터 참여':'방장 설정 대기 중'),add('span',room.members.length+' / 4명'));
    const visual=add('div','','invite-portraits');
    visual.setAttribute('aria-hidden','true');
    const portrait=(label,url,waiting=false)=>{const item=add('div','','invite-portrait'+(waiting?' waiting':''));const circle=add('div','','invite-portrait-circle');if(url){const im=new Image();im.src=url;im.alt='';circle.append(im);}else circle.append(add('span','','portrait-silhouette'));item.append(circle,add('small',label));return item;};
    visual.append(portrait('나',choicePortraits?.own));const others=room.members.filter(m=>m.id!==room.me);for(let i=0;i<3;i++){const friend=others[i];visual.append(portrait(friend?'친구 '+(i+1):'대기 중',friend?peerPortraits.get(friend.id):null,!friend));}
    box.append(status,visual);

    const codeRow=add('div','','invite-code');const info=add('div','','invite-code-value');info.append(add('small','초대 코드'),add('strong',room.code));codeRow.append(info,code);box.append(codeRow);
    if(room.host)row(send,link);else box.append(link);
    if(room.members.length>1){const list=add('div','','row invite-members');room.members.forEach((m,i)=>list.append(add('span',(m.id===room.me?'나':i?'친구 '+i:'방장')+(m.ready?' ✓':''),m.ready?'ready':'')));box.append(list);}
    box.append(add('p',room.host?'친구가 오기 전에도 사진을 찍을 수 있어요.':hostSessionActive?'현재 촬영이 끝나면 다음 촬영부터 함께해요.':'방장이 사진 설정을 마치면 함께 촬영할 수 있어요.','invite-note'),out);
  }
  return box;
}

const hole = () => state.cuts === 4 ? four.frames[state.fourFrame].holes[0] : [0, 0, 360, 360];
// The stage takes the shape of one hole of the frame, so each cut comes out as it is seen.
function shapeStage() {
  if (state.cuts === 4) { const [, , w, h] = hole(); stageEl.style.setProperty('--cut', w / h); } else stageEl.style.setProperty('--cut', '1');
  stageEl.classList.toggle('wide', state.cuts === 4 && hole()[2] > hole()[3]);
  const preview=$('#capture-frame-preview'), multi=state.cuts===4;
  preview.hidden=!multi;
  if(multi){
    const name=four.frames[state.fourFrame].name,key=state.fourFrame+':'+bgId();
    if(preview.dataset.key!==key){
      preview.dataset.key=key;preview.replaceChildren(framePreview(state.fourFrame,state.layout,bgId(),.18));
      preview.setAttribute('aria-label',name+' 프레임 · 완성 사진에 적용');
    }
  }
  resize();
}
// While four cuts are taken, the finished ones stand where the choice was.
function showShots(shots, count = 4) {
  $('#cuts').hidden = true; $('#shots').hidden = !shots;
  if (shots) $('#shots').replaceChildren(...Array.from({ length: count }, (_, i) => { const s = document.createElement('span'); if (i === shots.length) s.setAttribute('aria-current', 'step'); s.append(shots[i] || String(i + 1)); return s; }));
}

// ---------- Layers ----------
const frameLayer = document.createElement('canvas');
function resize() {
  if(app.dataset.screen!=='booth')return;
  const well=stageEl.parentElement, [, , cutW, cutH]=hole(), aspect=cutW/cutH;
  if(!well.clientWidth||!well.clientHeight)return;
  const width=Math.min(well.clientWidth,well.clientHeight*aspect),height=width/aspect;
  // Explicit aperture geometry keeps CSS, camera projection and all canvas
  // backing stores aligned, even as Safari's dynamic viewport changes.
  stageEl.style.width=width+'px';stageEl.style.height=height+'px';
  if(!stage)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));
  stage.resize(width,height,aspect);
  for(const c of [bgCanvas,fxCanvas,frameLayer,matesCanvas]) {
    if(c.width!==w)c.width=w;
    if(c.height!==h)c.height=h;
  }
  drawBackground(0);drawFrame();
}
addEventListener('resize', resize);
// Safari's bars come and go and the panel changes height without a window resize
if ('ResizeObserver' in window) {
  const observer = new ResizeObserver(() => { if (app.dataset.screen === 'booth') resize(); });
  observer.observe(stageEl); observer.observe(stageEl.parentElement);
}
function drawBackground(t) { if (bgId() === 'camera') return; const b = brand.backgrounds.find(x => x.id === bgId()) || brand.backgrounds[0]; b.draw(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height, t); }
function paintSingle(c,W,H,id=state.frame){
  if(four?.singleFrames.some(f=>f.id===id))c.drawImage(four.singleFrameCanvas(id),0,0,W,H);
  else (brand.frames.find(f=>f.id===id)||brand.frames[0]).draw(c,W,H);
}
function drawFrame() { const c = frameLayer.getContext('2d'); c.clearRect(0, 0, frameLayer.width, frameLayer.height); if (state.cuts === 4) return; paintSingle(c,frameLayer.width,frameLayer.height); }
// The character keeps its place in the room only over the rear camera's view.
function arAnchored() { return state.facing === 'environment' && useCameraBackground(); }
function useCameraBackground() { return !together() && !!state.stream && state.mode==='with' && (state.bg === 'camera' || !soloCutout()); }
function applyLayers() {
  const cam = useCameraBackground();
  video.hidden = state.mode!=='with'||!cam; bgCanvas.hidden = cam; matesCanvas.hidden = !together() && !soloCutout();threeCanvas.style.visibility=together()?'hidden':'';
  // The live selfie is an on-screen guide only; it is never captured by the compositor.
  pip.hidden = !state.stream || cam || state.facing !== 'user' || state.mode === 'with' || !!state.tracking;
  pip.dataset.mirror = String(effectiveMirror());
  if (!pip.hidden && pip.paused) pip.play().catch(() => {});
  // With friends there is one background for everyone, chosen by the host.
  const noBg = together() && !room.host;
  $('[data-tab="bg"]').hidden = true; if (noBg && state.tab === 'bg') state.tab = 'frame';
  $('#flip').hidden = true;
  stageEl.classList.toggle('ar', cam);
  renderPanel();
}

// ---------- Control panel ----------
for (const tab of document.querySelectorAll('[data-tab]')) tab.addEventListener('click', () => { state.tab = tab.dataset.tab; renderPanel(); });
function option(label, pressed, onClick, art) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.setAttribute('aria-pressed', String(pressed));
  if (art instanceof HTMLCanvasElement) b.append(art); else { const s = document.createElement('span'); s.className = 'emoji'; s.textContent = art || ''; b.append(s); }
  b.append(label); b.addEventListener('click', () => { onClick(); renderPanel(); }); return b;
}
function thumb(draw) { const c = document.createElement('canvas'); c.width = 96; c.height = 128; draw(c.getContext('2d'), 96, 128); return c; }
const FACE_ICON = { auto:'✨', neutral:'🙂', happy:'😊', joy:'😆', surprised:'😮', sad:'😢', angry:'😠', wink:'😜', smug:'😏', bored:'😑' };
const POSE_ICON = { idle: '🧍', wave: '👋', cheer: '🙌', finger: '🫰', cheek: '🥰', both: '🫶', v: '✌️', open: '🤗', shy: '☺️' };
let backgroundPick = 0;
async function selectBackground(id){
  if(state.busy)return;
  const pick=++backgroundPick;
  if(together()){if(!room.host)return;state.sharedBg=id;sendLook();}
  else {
    if(state.mode==='with' && state.stream){
      if(state.facing!=='user'){toast('배경 합성은 앞 카메라에서 사용할 수 있어요.');return;}
      if(!await ensureCutter()){toast('배경 합성을 시작하지 못했어요. 기존 카메라 배경을 유지합니다.');return;}
      if(pick!==backgroundPick||app.dataset.screen!=='booth')return;
    }
    state.bg=id;
  }
  applyLayers();drawBackground(0);
}
function renderPanel() { /* All customization is completed in setup. */ }

// Drag to move, pinch to resize the character on the stage.
const pointers = new Map(); let pinch = null;
stageEl.addEventListener('pointerdown', e => { if (e.target.closest('button') || !stage || state.frozen) return; stageEl.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: stage.placement.scale }; } });
stageEl.addEventListener('pointermove', e => {
  const prev = pointers.get(e.pointerId); if (!prev || !stage) return;
  const r = stageEl.getBoundingClientRect();
  if (pointers.size === 1) { stage.placement.x = Math.max(-1, Math.min(1, stage.placement.x + (e.clientX - prev.x) / r.width * 2.2)); stage.placement.y = Math.max(-.3, Math.min(.5, stage.placement.y - (e.clientY - prev.y) / r.height * 1.25)); }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2 && pinch) { const [a, b] = [...pointers.values()]; stage.placement.scale = Math.max(.35, Math.min(1.3, pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)); }
});
const endPointer = e => { pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; };
stageEl.addEventListener('pointerup', endPointer); stageEl.addEventListener('pointercancel', endPointer);

// ---------- Capture ----------
$('#shutter').addEventListener('click', () => {
  if (!canShoot()) return;
  if (!state.friends) { shoot(); return; }
  if (!room.host) return;
  sessionOrder=includedIds();room.send({t:'session',active:true});
  if(sessionOrder.length===1){shoot();return;}
  const gap = Math.max(delay, 3) * 1000 + 1000, start = { t: 'start', id: Date.now(), i: state.fourFrame, cuts: state.cuts, order: [...sessionOrder], at: Date.now() + gap, gap };
  room.send(start); shoot(start);
});
// `shared` = taken together with friends: { id, order, at, gap }, the moments are the same on every phone.
async function shoot(shared = null) {
  state.busy = true; updateShutter(); sounds.unlock();
  const run = ++shootRun, cuts = state.cuts, shots = [], seen = []; // seen = the cuts as shown while shooting
  if (shared) { sessionOrder=[...shared.order];sharing = { ...shared, photos: new Map(shared.order.map(id => [id, []])), result: null, unavailable:new Set(), avatarCuts:[],selection:null }; room.busy = true; shapeStage(); }
  const mine = sharing;
  const captureCount = captureTotal(cuts), localPeople=[], lastMates=[];
  if (cuts === 4) { showShots(seen, captureCount); renderPanel(); }
  try {
    for (;;) {
      const counter = $('#capture-counter'); counter.hidden = false; counter.textContent = `${shots.length + 1} / ${captureCount}`;
      if (shared) {
        const t = shared.at + shots.length * shared.gap;
        for (let shown = 0, left; (left = t - Date.now()) > 0;) {
          const n = Math.ceil(left / 1000); if (n !== shown && n * 1000 < shared.gap) { countdownEl.textContent = shown = n; sounds.beep(); }
          await wait(Math.min(60, left)); if (run !== shootRun) return;
        }
      // Between two cuts there is always time to change the pose.
      } else for (let n = shots.length ? Math.max(delay, 3) : delay; n > 0; n--) { countdownEl.textContent = n; sounds.beep(); await wait(1000); if (run !== shootRun) return; }
      countdownEl.textContent = '';
      if (shots.length === captureCount - 1) { // the last one: the character holds still, recognition pauses
        state.frozen = true; stage.freeze(true); state.tracker?.stop();
      }
      sounds.shutter(); sounds.beep(true);
      if (cuts === 4 || shared) { const [, , w, h] = hole(); 
        const W = Math.round(w * FOUR_SCALE), H = Math.round(h * FOUR_SCALE);
        if (shared) {
          if (state.mode === 'with' && cutter && state.stream) try { cutter.update(video); } catch (error) { console.warn('cutter', error); }
          const own = composeOwn(W, H); shots.push(own);
          const person=document.createElement('canvas');person.width=W;person.height=H;drawMe(person.getContext('2d'),W,H);localPeople.push(person);
          const others=new Map();for(const id of shared.order){if(id===room.me||!room.members.some(m=>m.id===id)||!mates.get(id)?.image||performance.now()-mates.get(id).at>=4000)continue;const image=mates.get(id).image,copy=document.createElement('canvas');copy.width=W;copy.height=H;copy.getContext('2d').drawImage(image,0,0,W,H);others.set(id,copy);}lastMates.push(others);
          const images=[...shared.order.slice(1),shared.order[0]].map(id=>id===room.me?own:others.get(id)).filter(Boolean);seen.push(scene([person,...images], W>>1,H>>1));
          if(!room.host){const i=shots.length-1;const blob=await toBlob(own,'image/webp');if(run!==shootRun)return;if(blob)room.send({t:'photo',id:shared.id,i,data:await blob.arrayBuffer()});}
        } else { shots.push(compose(W, H)); seen.push(shots.at(-1)); }
        if (cuts === 4) showShots(seen, captureCount);
      } else shots.push(compose(1080, 1080, false));
      fx.flash();
      if (shots.length === captureCount) break;
    }
    if (!shared) { if (run === shootRun) openReview(shots); return; }
    let blob;
    if (shared && !room.host) {
      loading('친구들 사진을 한 장으로 모으는 중');
      if(state.mode==='with'){
        if(!await until(()=>mine.selection&&mine.selection.every(i=>mine.avatarCuts[i]),run,180000))return;
        const chosen=await Promise.all(mine.selection.map(async i=>{const image=await createImageBitmap(new Blob([mine.avatarCuts[i]]));try{return scene([localPeople[i],image],shots[i].width,shots[i].height);}finally{image.close();}}));
        if(cuts===1)paintSingle(chosen[0].getContext('2d'),chosen[0].width,chosen[0].height);
        blob=await toBlob(cuts===4?composeFour(chosen):chosen[0],cuts===4?'image/jpeg':'image/png');
      }else{
        if (!await until(() => mine.result, run, 180000)) return;
        blob = new Blob([mine.result], { type: cuts === 4 ? 'image/jpeg' : 'image/png' });
      }
    } else {
      let cutsDone = shots;
      if (shared) {
        loading('친구들 사진을 한 장으로 모으는 중');
        const others = shared.order.filter(id => id !== room.me);
        const received=id=>Array.from({length:captureCount},(_,i)=>i).every(i=>mine.photos.get(id)?.[i]);
        // A departed or unavailable participant never invalidates earlier cuts.
        try{if(!await until(()=>others.every(id=>mine.unavailable.has(id)||!room.members.some(m=>m.id===id)||received(id)),run,15000))return;}catch{toast('연결이 늦은 친구의 사진을 제외하고 계속해요.');}
        const layers=[];
        cutsDone=await Promise.all(shots.map(async (own,i)=>{
          const W=own.width,H=own.height,layer=document.createElement('canvas');layer.width=W;layer.height=H;const ctx=layer.getContext('2d');
          for(const id of [...shared.order.slice(1),shared.order[0]]){
            if(id===room.me){ctx.drawImage(own,0,0);continue;}const data=mine.photos.get(id)?.[i];
            if(data){try{const bitmap=await createImageBitmap(new Blob([data]));ctx.drawImage(bitmap,0,0,W,H);bitmap.close();continue;}catch{}}
            const fallback=lastMates[i]?.get(id);if(fallback)ctx.drawImage(fallback,0,0,W,H);
          }
          layers[i]=layer;return scene([localPeople[i],layer],W,H);
        }));
        let indices=[0];
        if(cuts===4){
          loading('');const selection=await chooseSharedPhotos(cutsDone);
          if(!selection||run!==shootRun)return;
          indices=selection;cutsDone=selection.map(i=>cutsDone[i]);
        }
        if(state.mode==='with'){
          for(const i of indices){const layer=await toBlob(layers[i],'image/webp');if(!layer)throw Error('avatar layer');room.send({t:'avatar-cut',id:shared.id,i,data:await layer.arrayBuffer()});}
          room.send({t:'selection',id:shared.id,indices});
        }
      }
      if (shared && cuts === 1) paintSingle(cutsDone[0].getContext('2d'),cutsDone[0].width,cutsDone[0].height);
      blob = await toBlob(cuts === 4 ? composeFour(cutsDone) : cutsDone[0], cuts === 4 ? 'image/jpeg' : 'image/png');
      if (shared && blob && state.mode==='as') room.send({ t: 'result', id: shared.id, data: await blob.arrayBuffer() });
    }
    if (run !== shootRun) return;
    if (!blob) throw Error('no picture');
    setPhoto(blob); reviewShots=[];picked=[];loading('');
    await wait(250); if (run === shootRun) await showPrint(run);
  } catch (error) {
    console.error(error); if (run === shootRun) { if (shared) room.send({ t: 'stop' }); toast(error.message==='friends timed out'?'친구의 사진을 받지 못했어요. 연결을 확인하고 다시 찍어 주세요.':'사진을 만들지 못했어요. 다시 찍어 주세요.'); }
  } finally {
    countdownEl.textContent = ''; $('#capture-counter').hidden = true; state.busy = false;
    if (shared) { if (sharing === mine) sharing = null; room.busy = false; loading(''); endSession(); }
    else if(app.dataset.screen==='booth'&&!reviewBusy)endSession();
    updateShutter();
    if (app.dataset.screen !== 'result') { state.frozen = false; stage.freeze(false); showShots(null); renderPanel(); if (app.dataset.screen === 'booth') resumeTracking(); }
  }
}
const toBlob = (canvas, type, quality = .9) => new Promise(r => canvas.toBlob(r, type, quality));
// Only me and my character, on nothing.
function composeOwn(W, H) {
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const c = out.getContext('2d'); c.drawImage(stage.snapshot(W, H), 0, 0); fx.draw(c, W, H, { withFlash: false });
  return out;
}
// Everyone's cutouts on the shared background.
function scene(cutouts, W, H) {
  const out = document.createElement('canvas'); out.width = W; out.height = H; const c = out.getContext('2d');
  (brand.backgrounds.find(b => b.id === state.sharedBg) || brand.backgrounds[0]).draw(c, W, H, 0);
  for (const image of cutouts) c.drawImage(image, 0, 0, W, H);
  return out;
}
// Waits for the friends' pictures. False when the shooting was stopped meanwhile.
async function until(done, run, timeout=45000) {
  for (const end = Date.now() + timeout; !done(); await wait(100)) { if (run !== shootRun) return false; if (Date.now() > end) throw Error('friends timed out'); }
  return run === shootRun;
}
const FOUR_SCALE = 3;
function drawCover(c,image,x,y,w,h){
  const k=Math.max(w/image.width,h/image.height),sw=w/k,sh=h/k;
  c.drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,x,y,w,h);
}
function composeFour(shots, scale = FOUR_SCALE) {
  const out = four.frameCanvas(state.fourFrame, scale), c = out.getContext('2d');
  c.globalCompositeOperation = 'destination-over';
  four.frames[state.fourFrame].holes.forEach(([x, y, w, h], i) => drawCover(c,shots[i],x*scale,y*scale,w*scale,h*scale));
  return out;
}
function compose(W = brand.output.width, H = brand.output.height, withFrame = true) {
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const c = out.getContext('2d');
  if (useCameraBackground() && video.videoWidth) {
    // Same crop as the preview (object-fit: cover), mirrored like the preview.
    const vw = video.videoWidth, vh = video.videoHeight, s = Math.max(W / vw, H / vh), dw = vw * s, dh = vh * s;
    c.save(); if (effectiveMirror()) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh); c.restore();
  } else {
    (brand.backgrounds.find(b => b.id === state.bg) || brand.backgrounds[0]).draw(c, W, H, performance.now() / 1000);
    if(soloCutout()){try{cutter.update(video);}catch(error){console.warn('cutout capture',error);}drawSoloMe(c,W,H);}
  }
  c.drawImage(stage.snapshot(W, H), 0, 0);
  fx.draw(c, W, H, { withFlash: false });
  if (state.cuts === 1 && withFrame) paintSingle(c,W,H);
  return out;
}

/* Solo review: preserve every capture; order is the user's selection order. */
let reviewShots = [], picked = [], reviewBusy = false, sharedReviewResolve=null;
function chooseSharedPhotos(shots){
  reviewShots=shots;picked=[];reviewBusy=false;state.tracker?.stop();stopLoop();renderPick();show('pick');
  return new Promise(resolve=>{sharedReviewResolve=resolve;});
}
function finishSharedReview(value){
  const resolve=sharedReviewResolve;sharedReviewResolve=null;resolve?.(value);
}
function copyCanvas(source, max = 420) {
  const c = document.createElement('canvas'), k = Math.min(1, max / Math.max(source.width, source.height));
  c.width = Math.max(1, Math.round(source.width*k)); c.height = Math.max(1, Math.round(source.height*k));
  c.getContext('2d').drawImage(source,0,0,c.width,c.height); return c;
}
function openReview(shots) {
  reviewShots = shots; picked = state.cuts === 1 ? [0] : []; reviewBusy = false;
  state.tracker?.stop(); stopLoop();
  if (state.cuts === 4) { renderPick(); show('pick'); } else printReviewed();
}
function renderPick() {
  const grid = $('#pick-grid');
  grid.replaceChildren(...reviewShots.map((shot,i)=>{
    const b = document.createElement('button'); b.type='button'; b.className='pick-tile';
    b.setAttribute('aria-label', (i+1)+'번 사진'); b.append(copyCanvas(shot));
    b.addEventListener('click',()=>{
      const ix=picked.indexOf(i);
      if(ix>=0) picked.splice(ix,1); else if(picked.length<4) picked.push(i); else {toast('최대 4장까지 선택할 수 있어요.');return;}
      updatePick();
    }); return b;
  }));
  updatePick();
}
function updatePick() {
  Array.from($('#pick-grid').children).forEach((b,i)=>{const index=picked.indexOf(i);b.setAttribute('aria-pressed',String(index>=0));b.dataset.order=index+1;});
  $('#pick-count').textContent = `${picked.length}장 선택됨 · ${reviewShots.length}장 중 (4장 선택)`;
  $('#pick-next').disabled=picked.length!==4;
}
function buildReviewed(max = 0) {
  if (state.cuts === 4) return composeFour(picked.map(i=>reviewShots[i]), max ? .8 : FOUR_SCALE);
  const out=copyCanvas(reviewShots[0],max||1080);
  paintSingle(out.getContext('2d'),out.width,out.height);return out;
}
$('#pick-next').addEventListener('click',()=>{if(sharedReviewResolve){if(picked.length===4){$('#pick-next').disabled=true;finishSharedReview([...picked]);}return;}printReviewed();});
$('#pick-retake').addEventListener('click',()=>{
  if(sharedReviewResolve){room.send({t:'stop'});stopShared('다시 찍을 준비를 해 주세요.');requestAnimationFrame(()=>$('#retake').click());}else $('#retake').click();reviewShots=[];picked=[];
});
async function printReviewed(){
  if(reviewBusy||picked.length!==state.cuts)return;
  reviewBusy=true;$('#pick-next').disabled=true;
  try{
    const blob=await toBlob(buildReviewed(),state.cuts===4?'image/jpeg':'image/png');if(!blob)throw Error('no picture');
    setPhoto(blob);reviewShots=[];picked=[];await showPrint(shootRun);
  }catch(error){console.error(error);toast('사진을 만들지 못했어요. 다시 눌러 주세요.');if(state.cuts===1){endSession();show('booth');state.frozen=false;stage?.freeze(false);startLoop();resumeTracking();}}
  finally{reviewBusy=false;$('#pick-next').disabled=false;}
}

let photoUrl = null, photoFile = null, deliveryPending = null;
async function showPrint(run) {
  const paper = $('#print-paper');
  paper.src = photoUrl;
  app.dataset.printLayout = state.layout; stopLoop(); show('printing');
  await wait(2300);
  if (run === shootRun && app.dataset.screen === 'printing') {show('result');endSession();}
}
function setPhoto(blob) {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  const jpeg = blob.type === 'image/jpeg';
  photoFile = new File([blob], `${brand.id}-${jpeg ? 'fourcut' : 'photobooth'}-${Date.now()}.${jpeg ? 'jpg' : 'png'}`, { type: blob.type });
  photoUrl = URL.createObjectURL(blob); $('#photo').src = photoUrl;
  $('#save-hint').textContent = photoHint(photoFile);
  $('#instagram-fallback').hidden = true;
}
async function deliverResult(share) {
  const file = photoFile, url = photoUrl;
  if (!file || !url || deliveryPending === file) return;
  deliveryPending = file;
  const result = await deliverPhoto(file, url, { share });
  if (deliveryPending === file) deliveryPending = null;
  if (file !== photoFile || app.dataset.screen !== 'result') return;
  const hint = deliveryHint(result, share);
  if (hint) {
    $('#save-hint').textContent = hint;
    $('#instagram-fallback').hidden = !share || result==='save-before-instagram';
  }
}
$('#save').addEventListener('click', () => deliverResult(false));
$('#insta').addEventListener('click', () => deliverResult(true));
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- Lifecycle: give the camera back whenever the page is hidden ----------
document.addEventListener('visibilitychange', async () => {
  if (['intro','home','party','layout','invite','frame-setup','bg-setup'].includes(app.dataset.screen)) return;
  if (app.dataset.screen === 'printing' && document.hidden) { show('result');endSession(); }
  if (document.hidden) { cameraEpoch++;connecting=false; if (sharing) { room.send({ t: 'stop' }); stopShared('화면을 벗어나서 촬영을 멈췄어요. 다시 찍어 주세요.'); } if(app.dataset.screen==='booth')endSession();shootRun++; state.tracker?.stop(); closeCamera(video, state.stream); pip.srcObject = null; state.stream = null; stopLoop(); }
  else if (app.dataset.screen === 'booth') {startLoop();await connectAI();}
});
addEventListener('pagehide', () => { if (stage) leaveBooth(); else room.leave(); sounds.close(); });


// Display the exact same trimmed avatar in each card. Guides distinguish the
// user's camera image and unconnected friends without inventing their portrait.
function mountChoiceCards(main, solo){
  const image=src=>{const im=new Image();im.src=src;im.alt='';return im;};
  const guide=label=>{
    const el=document.createElement('span');el.className='choice-person';
    const silhouette=document.createElement('span');silhouette.className='portrait-silhouette';
    const text=document.createElement('small');text.textContent=label;
    el.append(silhouette,text);return el;
  };
  for(const [selector,kind] of [['[data-for="intro"]','as'],['[data-mode="as"]','as'],['[data-mode="with"]','with'],['[data-party="solo"]','solo'],['[data-party="friends"]','friends']]){
    const art=document.querySelector(selector+' .mode-art'), avatar=image(kind==='solo'?solo:main);
    art.replaceChildren(avatar);
    if(kind==='with')art.prepend(guide('내 모습'));
    if(kind==='friends'){
      const example=document.createElement('span');example.className='choice-friend';
      example.append(image(solo));const label=document.createElement('small');label.textContent='친구 예시';example.append(label);
      art.append(example);
    }
    art.classList.add('has-portrait');
  }
  for(const hole of document.querySelectorAll('.layout-options .layout-art i'))hole.replaceChildren(image(solo));
  renderLayoutPreview();
  if(app.dataset.screen==='intro')mountWelcomePrint();
}

function mountWelcomePrint(){
  // Reuse an existing strip frame and the actual current-look portrait for the
  // intro print. Load it off the critical path; the avatar remains the fallback.
  return loadFour().then(f=>{
    if(app.dataset.screen!=='intro')return;
    const index=f.frames.findIndex(item=>f.layoutOf(item)==='strip');
    const visual=$('.welcome-visual');
    if(index<0||!visual||visual.querySelector('.welcome-print'))return;
    const print=framePreview(index,'strip',brand.backgrounds[0].id,.3);
    print.className='welcome-print';print.setAttribute('aria-hidden','true');
    visual.append(print);
  }).catch(()=>{});
}


// Actual wardrobe thumbnails. Reuse the booth's one studio, then cache the captures;
// no camera permission or additional continuous WebGL loops on selection screens.
let ownLook='';
async function buildChoicePortraits(){
  const st=await getStage();
  if(configured||choicePortraits)return;
  ownLook ||= st.getLook();st.setLook(ownLook);
  const capture=(look,pose)=>{
    st.setLook(look);st.freeze(false);st.resize(512,576);st.setCount(1);
    Object.assign(st.placement,{x:0,y:0,scale:1});
    st.setSlots([{x:0,y:0,scale:1}]);st.setTargets([presetTarget(pose)]);st.setExpressions([null]);st.setFraming(0);
    for(let i=0;i<24;i++)st.update(.05);
    return st.snapshot(512,576);
  };
  // Remove transparent camera margins so portraits actually fill the cards.
  const trim=canvas=>{
    const {width:w,height:h}=canvas,data=canvas.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data[(y*w+x)*4+3]>12){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}
    if(x1<=x0||y1<=y0)return canvas;
    const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;out.getContext('2d').drawImage(canvas,x0,y0,out.width,out.height,0,0,out.width,out.height);return out;
  };
  const main=trim(capture(ownLook,'wave')),solo=trim(capture(ownLook,'v'));
  st.setLook(ownLook);
  const fit=(ctx,im,x,y,w,h)=>{const k=Math.min(w/im.width,h/im.height),dw=im.width*k,dh=im.height*k;ctx.drawImage(im,x+(w-dw)/2,y+h-dh,dw,dh);};
  const thumb=document.createElement('canvas');thumb.width=160;thumb.height=180;fit(thumb.getContext('2d'),main,4,4,152,172);
  choicePortraits={own:thumb.toDataURL('image/webp',.85),preview:main};thumb.toBlob(blob=>{if(blob&&choicePortraits)choicePortraits.shareFile=new File([blob],'sweet-seoul-avatar.'+(blob.type==='image/png'?'png':'webp'),{type:blob.type});},'image/webp',.85);sendOwnPortrait();
  mountChoiceCards(main.toDataURL('image/webp',.9),solo.toDataURL('image/webp',.9));
  app.dataset.portraitState='ready';if(app.dataset.screen==='invite')renderInvite();if(app.dataset.screen==='frame-setup')renderSetupFrames();if(app.dataset.screen==='bg-setup')renderSetupBackgrounds();
}
buildChoicePortraits().catch(e=>{app.dataset.portraitState='error';console.warn('Avatar thumbnail unavailable',e);});

