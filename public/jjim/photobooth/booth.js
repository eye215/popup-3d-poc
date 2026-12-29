// Photo booth app: screens, camera / AI lifecycle, render loop, capture.
import { createStage, MAX_ACTORS } from './village-stage.js?v=5';
import { createTracker, openCamera, closeCamera } from './tracker.js?v=pb-5';
import { createRetargeter, limitArm, shotOf } from './retarget.js?v=pb-8';
import { createEffects, createSounds } from './effects.js?v=pb-3';
import { createGyro } from './gyro.js?v=pb-3';

import brand from './brands/ddalba.js?v=3';
const params = new URLSearchParams(location.search);
const $ = s => document.querySelector(s);
const app = $('#app'), stageEl = $('#stage'), video = $('#video'), pip = $('#pip'), bgCanvas = $('#bg'), fxCanvas = $('#fx'), threeCanvas = $('#three');
const hud = $('#hud'), statusEl = $('#status'), gestureEl = $('#gesture'), countdownEl = $('#countdown'), loadingEl = $('#loading');
document.documentElement.style.setProperty('--accent', brand.accent);
$('#brand-name').textContent = brand.name;

const state = {
  mode: 'with', bg: brand.backgrounds[0].id, frame: brand.frames[1]?.id || brand.frames[0].id, expression: 'auto', pose: 'auto',
  tracking: false, mirror: true, facing: 'user', autoFrame: true, cuts: 1, fourFrame: 0, people: 1, tab: 'bg', busy: false, frozen: false,
  stream: null, tracker: null, cameraError: null
};
let stage = null, lastSolve = null, solvedAt = 0;
// Friends mode: one retargeter per person (left to right in the camera image).
const retargeters = Array.from({ length: 2 }, () => createRetargeter(brand));
let solves = [], peopleX = [], peopleCount = 1, pendingCount = 1, countSince = 0;
const AR_FOV = +(params.get('fov') || 65);
const fx = createEffects(brand), sounds = createSounds(), gyro = createGyro();
const perf = { fps: 0, frameMs: 0, frames: 0 };
window.__booth = { state, perf, gyro, get tracker() { return state.tracker; }, get stage() { return stage; }, fx, get last() { return lastSolve; }, get solves() { return solves; }, get count() { return stage?.count; } };

// ---------- Screens ----------
function show(screen) { app.dataset.screen = screen; if (screen === 'booth') requestAnimationFrame(resize); }
function toast(text, ms = 2600) { const t = $('#toast'); t.textContent = text; t.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), ms); }
function loading(text) { loadingEl.hidden = !text; if (text) $('#loading-text').textContent = text; }

for (const card of document.querySelectorAll('[data-mode]')) card.addEventListener('click', () => { sounds.unlock(); enterBooth(card.dataset.mode); });
// The map opened this page beside itself: closing it goes back to the map as it was left.
$('#to-map').addEventListener('click', () => { if (window.opener) window.close(); setTimeout(() => { location.href = '../../village-ddalba/'; }, 400); });
$('#exit').addEventListener('click', () => { leaveBooth(); show('home'); });
$('#retake').addEventListener('click', () => { showShots(null); state.frozen = false; stage?.freeze(false); fx.clear(); show('booth'); resumeTracking(); });

async function enterBooth(mode) {
  state.mode = mode; state.frozen = false;
  $('#mode-chip').textContent = mode === 'with' ? '함께 찍기' : '캐릭터로 찍기';
  show('booth'); loading('캐릭터 불러오는 중');
  try { if (!stage) stage = await createStage(threeCanvas); }
  catch (error) { console.error(error); loading('3D 화면을 열 수 없어요. 최신 Safari 또는 Chrome에서 열어 주세요.'); return; }
  Object.assign(stage.placement, mode === 'with' ? { x: .55, y: 0, scale: .62 } : { x: 0, y: 0, scale: 1 });
  // Selfie tracking starts immediately. The camera switch still offers rear AR.
  state.facing = 'user';
  state.bg = brand.backgrounds[0].id;
  state.expression = 'auto'; state.pose = 'auto';
  frameGoal = framePending = 0;
  resize(); renderPanel(); applyLayers(); startLoop();
  loading('카메라 켜는 중');
  try {
    await startCamera(); state.cameraError = null;
  } catch (error) {
    state.cameraError = error; console.warn('camera unavailable', error);
    if (state.bg === 'camera') { state.bg = brand.backgrounds[0].id; drawBackground(0); }
    loading(''); setTracking(false); applyLayers();
    toast(error?.name === 'NotAllowedError' ? '카메라 권한이 없어 직접 고르기 모드로 바꿨어요. 표정·포즈를 직접 골라 주세요.' : '카메라를 쓸 수 없어 직접 고르기 모드로 바꿨어요.', 4200);
    return;
  }
  loading(''); applyLayers();
  // The rear camera sees the place, not the user: start with chosen poses/expressions.
  if (state.facing === 'user') await setTracking(true);
  else { setTracking(false); toast('뒤 카메라예요. 포즈·표정을 골라 주세요. 🔄로 앞 카메라로 바꾸면 내 몸짓을 따라 해요.', 4200); }
}
async function startCamera() {
  state.stream = await openCamera(video, state.facing);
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
  state.tracker?.stop(); closeCamera(video, state.stream); state.stream = null;
  state.facing = next; loading('카메라 바꾸는 중');
  try { await startCamera(); }
  catch { state.facing = next === 'user' ? 'environment' : 'user'; try { await startCamera(); } catch { /* keep manual */ } toast('다른 카메라를 열 수 없어요.'); }
  loading(''); applyLayers();
  if (state.facing === 'user') { if (!state.tracking) await setTracking(true); else resumeTracking(); }
  else { setTracking(false); toast('뒤 카메라: 포즈·표정을 직접 골라 주세요. (AI 따라하기를 켜면 화면 속 사람을 따라 해요)', 3600); }
});

function leaveBooth() {
  shootRun++;
  // Release the camera and every AI resource (WASM, GPU, models) when leaving.
  state.tracker?.close(); state.tracker = null;
  closeCamera(video, state.stream); pip.srcObject = null; state.stream = null;
  gyro.stop();
  state.tracking = false; lastSolve = null; solves = []; peopleCount = pendingCount = 1; statusEl.innerHTML = ''; stage?.setTargets([null, null]);
  updateToggle(); fx.clear(); stopLoop();
}

async function setTracking(on) {
  if (on && !state.stream) { toast('카메라가 꺼져 있어 AI 따라하기를 켤 수 없어요.'); on = false; }
  state.tracking = on; updateToggle();
  if (!on) { state.tracker?.stop(); lastSolve = null; solves = []; peopleCount = pendingCount = 1; statusEl.innerHTML = ''; renderPanel(); return; }
  if (!state.tracker) {
    loading('AI 인식 모델 불러오는 중 (처음 한 번, 약 33MB)');
    try { state.tracker = await createTracker({ face: true, pose: true, hands: true }, text => loading(`AI 모델 불러오는 중 · ${text}`)); }
    catch (error) { console.error(error); loading(''); state.tracking = false; updateToggle(); toast('AI 인식을 시작하지 못했어요. 직접 고르기로 찍을 수 있어요.', 4000); return; }
  }
  loading(''); renderPanel();
  seenAt = performance.now() / 1000;
  if (state.tracking && !state.frozen) state.tracker.start(video, onRecognition);
}
function resumeTracking() { if (state.tracking && state.tracker && state.stream) state.tracker.start(video, onRecognition); }
function updateToggle() { $('#track-toggle').setAttribute('aria-pressed', String(state.tracking)); }
$('#track-toggle').addEventListener('click', () => { sounds.unlock(); setTracking(!state.tracking); });
$('#mirror').addEventListener('click', e => { state.mirror = !state.mirror; e.currentTarget.setAttribute('aria-pressed', String(state.mirror)); video.dataset.mirror = String(effectiveMirror()); toast(state.mirror ? '거울처럼 따라 해요' : '좌우 그대로 따라 해요'); });
let delay = 3;
$('#timer').onclick = () => {
  delay = delay === 3 ? 5 : delay === 5 ? 0 : 3;
  $('#timer').textContent = delay ? '타이머 ' + delay + '초' : '즉시 촬영';
  $('#shutter').setAttribute('aria-label', delay ? delay + '초 뒤 촬영' : '촬영');
};
if (params.has('debug')) hud.hidden = false;

// ---------- Recognition → pose ----------
let lastEffectAt = 0, seenAt = 0;
// Auto framing: the character is shot like the user is (whole body, waist up, or face only),
// read from which landmarks are inside the camera picture. Changes must hold for ~0.6 s.
let frameGoal = 0, framePending = 0, frameSince = 0;
const gestureNow = [], gestureSince = [], lastExpr = [];
function onRecognition(latest) {
  if (state.frozen) return;
  const now = performance.now() / 1000, mirror = effectiveMirror();
  const people = (latest.people || []).slice(0, MAX_ACTORS);
  solves = people.map((p, i) => retargeters[i].solve(p, { mirror, now }));
  retargeters.slice(people.length).forEach(r => r.solve({}, { mirror, now })); // reset filters
  // Screen x (0..1) of each person in the preview, which is mirrored for the selfie camera.
  peopleX = people.map(p => mirror ? 1 - p.x : p.x);
  lastSolve = solves[0] || null; solvedAt = now;
  // How many characters: the number of people, held for ~0.6 s (no flicker when one is missed).
  const n = Math.max(1, people.length);
  if (n !== pendingCount) { pendingCount = n; countSince = now; }
  if (now - countSince > .6 && peopleCount !== pendingCount) { peopleCount = pendingCount; if (peopleCount > 1) flashLabel('친구도 캐릭터로!'); }
  // Auto framing follows the person nearest the camera.
  const main = people.reduce((a, p) => (!a || p.size > a.size ? p : a), null);
  const shot = main ? shotOf(main) : null;
  if (shot !== null && shot !== framePending) { framePending = shot; frameSince = now; }
  if (shot !== null && now - frameSince > .6) frameGoal = framePending;
  solves.forEach((solve, i) => {
    const g = solve.gesture;
    if (g !== gestureNow[i]) { gestureNow[i] = g; gestureSince[i] = now; }
    else if (g && now - gestureSince[i] > .3 && now - lastEffectAt > 1.4) {
      const info = brand.gestures[g];
      if (info) { lastEffectAt = now; fx.emit(info.effect === 'flash' ? 'sparkle' : info.effect, stage.headScreen(i), 12); sounds.chime(); flashLabel(info.label); }
    }
    const e = solve.expression;
    if (e && e !== lastExpr[i]) { lastExpr[i] = e; const r = brand.reactions[e]; if (r && now - lastEffectAt > .8) { lastEffectAt = now; fx.emit(r, stage.headScreen(i), 8); } }
  });
  const nFaces = people.filter(p => p.face).length, nBodies = people.filter(p => p.pose).length, nHands = people.reduce((k, p) => k + (p.hands?.length || 0), 0);
  if (nFaces || nBodies) seenAt = now;
  const hint = now - seenAt > 1.5 ? '<span>얼굴이 보이게 맞춰 주세요</span>' : '';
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
const trackingFresh = (age = .6) => state.tracking && performance.now() / 1000 - solvedAt < age;
function currentTarget(i = 0) {
  const manual = presetTarget(state.pose), solve = solves[i];
  if (!solve || !trackingFresh()) return manual;
  const info = brand.gestures[gestureNow[i]], preset = info?.pose && presetTarget(info.pose);
  const t = { head: solve.head || manual.head, spine: solve.spine, arms: [...solve.arms], clip: null, hands: [...solve.hands], eyes: solve.eyes, lips: solve.lips, grip: solve.grip.map((g, k) => g && !solve.hands[k]), free: solve.arms.some(Boolean) };
  // A pose chosen by hand stays, only the face and the head follow. On "AI 자동" the arms follow too;
  // out of frame, a recognised gesture fills in.
  const chosen = state.pose !== 'auto';
  if (!chosen && !info?.always) t.arms.forEach((a, k) => { if (!a && t.arms[1 - k]) t.arms[k] = restArm(k); });
  if (chosen || info?.always || !t.arms[0] && !t.arms[1]) { const from = chosen ? manual : preset || manual; t.arms = from.arms; t.clip = from.clip; t.hands = from.hands; t.free = from.free; t.grip = null; }
  return t;
}
function currentExpression(i = 0) {
  if (state.expression !== 'auto') return state.expression;
  const e = trackingFresh() && solves[i]?.expression;
  return e && e !== 'wink' && e !== 'sleepy' ? e : 'normal'; // the eyelids follow by themselves
}
// Characters on stage and where each stands (x in -1..1 of the stage width, plus scale).
function characterCount() { return state.tracking && state.stream ? peopleCount : state.people; }
function slotsFor(n) {
  if (n === 1) return [{ x: 0, y: 0, scale: 1 }];
  // "With the character": the second character stands on the other side of the picture.
  if (state.mode === 'with') return [{ x: 0, y: 0, scale: 1 }, { x: -1.1, y: 0, scale: 1 }];
  // "As the characters": each character stands where its person is in the preview.
  const tracked = trackingFresh(1.5) && peopleX.length >= n;
  return Array.from({ length: n }, (_, i) => ({ x: tracked ? Math.max(-.6, Math.min(.6, peopleX[i] * 2 - 1)) : (i ? -.5 : .5), y: 0, scale: .64 }));
}

// ---------- Render loop (independent of recognition) ----------
let raf = 0, last = 0, heartsAt = 0, fpsAcc = 0, fpsFrames = 0, bgTimer = 0;
function startLoop() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
function stopLoop() { cancelAnimationFrame(raf); raf = 0; }
function frame(t) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(.1, (t - last) / 1000); last = t;
  const start = performance.now();
  if (!state.frozen) {
    const n = characterCount(), ids = [...Array(n).keys()];
    stage.setCount(n); stage.setSlots(slotsFor(n));
    stage.setTargets(ids.map(currentTarget)); stage.setExpressions(ids.map(currentExpression));
  }
  // Typical phone main camera in portrait (3:4): about 65° top to bottom.
  stage.setFov(arAnchored() ? AR_FOV : 30);
  stage.setView(arAnchored() ? gyro.delta() : null);
  const fresh = lastSolve && trackingFresh(1.5);
  // A wide cut is low: the character is taken closer so that it fills it.
  const near = stageEl.classList.contains('wide') && !arAnchored() ? (state.mode === 'as' ? 1 : .6) : 0;
  stage.setFraming(Math.max(near, state.mode === 'as' && state.facing === 'user' && state.autoFrame && fresh ? frameGoal : 0));
  stage.update(dt); stage.render();
  // Hearts keep rising while one of the heart poses is held.
  if (!state.frozen && t > heartsAt && currentTarget().hearts) { heartsAt = t + 900; fx.emit('heart', stage.headScreen(0), 3); }
  fx.update(state.frozen ? 0 : dt);
  const c = fxCanvas.getContext('2d'); c.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
  fx.draw(c, fxCanvas.width, fxCanvas.height); c.drawImage(frameLayer, 0, 0);
  const bgDef = state.bg === 'camera' ? null : brand.backgrounds.find(b => b.id === state.bg);
  if (bgDef?.animated && !bgCanvas.hidden && (bgTimer += dt) > 1 / 15) { bgTimer = 0; drawBackground(t / 1000); }
  perf.frameMs = perf.frameMs * .9 + (performance.now() - start) * .1;
  fpsAcc += dt; fpsFrames++;
  if (fpsAcc >= .5) {
    perf.fps = fpsFrames / fpsAcc; fpsAcc = 0; fpsFrames = 0; perf.frames++;
    if (!hud.hidden) {
      const s = state.tracker?.stats;
      hud.textContent = `렌더 ${perf.fps.toFixed(0)}fps · ${perf.frameMs.toFixed(1)}ms\n` + (s ? `인식 ${s.hz.toFixed(1)}Hz · ${s.inferMs.toFixed(0)}ms\n지연 ~${s.latencyMs.toFixed(0)}ms · ${Object.entries(s.delegate).map(([k, v]) => k[0] + ':' + v).join(' ')}` : '인식 꺼짐');
    }
  }
}

// ---------- One picture or four ----------
let four = null, shootRun = 0; // four = fourcut-frames.js, loaded the first time it is chosen
const hole = () => four.frames[state.fourFrame].holes[0];
for (const b of document.querySelectorAll('[data-cuts]')) b.addEventListener('click', () => setCuts(+b.dataset.cuts));
async function setCuts(n) {
  if (state.busy || n === state.cuts) return;
  if (n === 4 && !four) {
    state.busy = true; loading('네컷 프레임 불러오는 중');
    try { const m = await import('./fourcut-frames.js?v=1'); await m.loadFrames(); four = m; }
    catch (error) { console.error(error); toast('네컷 프레임을 불러오지 못했어요. 다시 눌러 주세요.'); return; }
    finally { state.busy = false; loading(''); }
  }
  state.cuts = n; if (n === 4) state.tab = 'frame';
  document.querySelectorAll('[data-cuts]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.cuts === n)));
  shapeStage(); renderPanel();
}
// The stage takes the shape of one hole of the frame, so each cut comes out as it is seen.
function shapeStage() {
  if (state.cuts === 4) { const [, , w, h] = hole(); stageEl.style.setProperty('--cut', w / h); } else stageEl.style.removeProperty('--cut');
  stageEl.classList.toggle('wide', state.cuts === 4 && hole()[2] > hole()[3]);
  resize();
}
// While four cuts are taken, the finished ones stand where the choice was.
function showShots(shots) {
  $('#cuts').hidden = !!shots; $('#shots').hidden = !shots;
  if (shots) $('#shots').replaceChildren(...Array.from({ length: 4 }, (_, i) => { const s = document.createElement('span'); if (i === shots.length) s.setAttribute('aria-current', 'step'); s.append(shots[i] || String(i + 1)); return s; }));
}

// ---------- Layers ----------
const frameLayer = document.createElement('canvas');
function resize() {
  if (!stage) return;
  const r = stageEl.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(r.height * dpr));
  stage.resize(r.width, r.height);
  for (const c of [bgCanvas, fxCanvas, frameLayer]) { c.width = w; c.height = h; }
  drawBackground(0); drawFrame();
}
addEventListener('resize', resize);
// Safari's bars come and go and the panel changes height without a window resize
if ('ResizeObserver' in window) new ResizeObserver(() => { if (app.dataset.screen === 'booth') resize(); }).observe(document.querySelector('.stage'));
function drawBackground(t) { if (state.bg === 'camera') return; const b = brand.backgrounds.find(x => x.id === state.bg) || brand.backgrounds[0]; b.draw(bgCanvas.getContext('2d'), bgCanvas.width, bgCanvas.height, t); }
function drawFrame() { const c = frameLayer.getContext('2d'); c.clearRect(0, 0, frameLayer.width, frameLayer.height); if (state.cuts === 4) return; (brand.frames.find(f => f.id === state.frame) || brand.frames[0]).draw(c, frameLayer.width, frameLayer.height); }
// The character keeps its place in the room only over the rear camera's view.
function arAnchored() { return state.facing === 'environment' && useCameraBackground(); }
function useCameraBackground() { return (state.mode === 'with' || state.bg === 'camera') && !!state.stream; }
function applyLayers() {
  const cam = useCameraBackground();
  video.hidden = !cam; bgCanvas.hidden = cam;
  // "As the character": the user sees themselves in a small window that never goes in the photo.
  // A drawn background in "as the character": the user still sees themselves in a small window.
  pip.hidden = !(state.mode === 'as' && !cam && state.stream && state.facing === 'user');
  $('[data-tab="bg"]').hidden = state.mode === 'with';
  if (state.mode === 'with' && state.tab === 'bg') state.tab = 'frame';
  $('#flip').hidden = !state.stream;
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
function renderPanel() {
  for (const tab of document.querySelectorAll('[data-tab]')) tab.setAttribute('aria-selected', String(tab.dataset.tab === state.tab));
  const panel = $('#panel'); panel.replaceChildren();
  if (state.tab === 'bg' && state.mode === 'as') panel.append(option('카메라', state.bg === 'camera', () => {
    if (!state.stream) { toast('카메라가 꺼져 있어요. 카메라 권한을 허용하고 다시 들어와 주세요.'); return; }
    state.bg = 'camera'; applyLayers();
  }, '📷'));
  if (state.tab === 'bg') for (const b of brand.backgrounds) panel.append(option(b.name, state.bg === b.id, () => { state.bg = b.id; applyLayers(); drawBackground(0); }, thumb((c, w, h) => b.draw(c, w, h, 0))));
  if (state.tab === 'frame' && state.cuts === 4) four.frames.forEach((f, i) => {
    const b = option(f.name, state.fourFrame === i, () => { if (!state.busy) { state.fourFrame = i; shapeStage(); } }, four.frameCanvas(i, .3));
    b.classList.add('four'); b.disabled = state.busy; b.setAttribute('aria-label', f.name + ' ' + f.kind); panel.append(b);
  });
  if (state.tab === 'frame' && state.cuts === 1) for (const f of brand.frames) panel.append(option(f.name, state.frame === f.id, () => { state.frame = f.id; drawFrame(); }, thumb((c, w, h) => { c.fillStyle = '#fce4ec'; c.fillRect(0, 0, w, h); f.draw(c, w, h); })));
  if (state.tab === 'face') {
    if (state.tracking) panel.append(option('AI 자동', state.expression === 'auto', () => { state.expression = 'auto'; }, FACE_ICON.auto));
    for (const e of brand.expressions) panel.append(option(e.name, state.expression === e.id || (!state.tracking && state.expression === 'auto' && e.id === 'neutral'), () => { state.expression = e.id; }, FACE_ICON[e.id]));
  }
  if (state.tab === 'pose') {
    if (state.tracking) panel.append(option('AI 자동', state.pose === 'auto', () => { state.pose = 'auto'; }, '✨'));
    for (const p of brand.poses) panel.append(option(p.name, state.pose === p.id || (!state.tracking && state.pose === 'auto' && p.id === 'idle'), () => { state.pose = p.id; }, POSE_ICON[p.id]));
  }
  if (state.tab === 'place') {
    const p = stage?.placement || { x: 0, scale: 1 };
    const box = document.createElement('div'); box.className = 'place';
    box.innerHTML = `<label for="size">크기</label><input id="size" type="range" min="0.35" max="1.3" step="0.01" value="${p.scale}">
      <label for="posx">좌우</label><input id="posx" type="range" min="-1" max="1" step="0.01" value="${p.x}">
      <div class="row"><button data-x="-0.42">왼쪽</button><button data-x="0">가운데</button><button data-x="0.42">오른쪽</button><i></i><button data-people="1" aria-pressed="${state.people === 1}">1명</button><button data-people="2" aria-pressed="${state.people === 2}">2명</button></div>${state.mode === 'as' ? `<label class="check"><input type="checkbox" data-autoframe ${state.autoFrame ? 'checked' : ''}> 내 구도 따라가기 (상반신만 찍으면 캐릭터도 상반신)</label>` : ''}${arAnchored() ? '<div class="row"><button data-recenter>폰 방향 기준 다시 맞추기</button></div>' : ''}`;
    box.querySelectorAll('[data-people]').forEach(b => b.addEventListener('click', () => { state.people = +b.dataset.people; renderPanel(); if (state.tracking) toast('AI 따라하기 중에는 화면에 잡힌 사람 수(최대 2명)만큼 캐릭터가 나와요.'); }));
    box.querySelector('[data-autoframe]')?.addEventListener('change', e => { state.autoFrame = e.target.checked; });
    box.querySelector('[data-recenter]')?.addEventListener('click', () => { gyro.recenter(); toast('지금 보는 방향 가운데에 캐릭터를 다시 세웠어요.'); });
    box.querySelector('#size').addEventListener('input', e => { stage.placement.scale = +e.target.value; });
    box.querySelector('#posx').addEventListener('input', e => { stage.placement.x = +e.target.value; });
    box.querySelectorAll('[data-x]').forEach(b => b.addEventListener('click', () => { stage.placement.x = +b.dataset.x; box.querySelector('#posx').value = b.dataset.x; }));
    panel.append(box);
  }
}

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
$('#shutter').addEventListener('click', async () => {
  if (state.busy || !stage) return; state.busy = true; $('#shutter').disabled = true; sounds.unlock();
  const run = ++shootRun, cuts = state.cuts, shots = [];
  if (cuts === 4) { showShots(shots); renderPanel(); }
  try {
    for (;;) {
      // Between two cuts there is always time to change the pose.
      for (let n = shots.length ? Math.max(delay, 3) : delay; n > 0; n--) { countdownEl.textContent = n; sounds.beep(); await wait(1000); if (run !== shootRun) return; }
      countdownEl.textContent = '';
      if (shots.length === cuts - 1) { // the last one: the character holds still, recognition pauses
        state.frozen = true; stage.freeze(true); state.tracker?.stop();
      }
      sounds.shutter(); sounds.beep(true);
      if (cuts === 4) { const [, , w, h] = hole(); shots.push(compose(w * FOUR_SCALE, h * FOUR_SCALE)); showShots(shots); } else shots.push(compose());
      fx.flash();
      if (shots.length === cuts) break;
    }
    const photo = cuts === 4 ? composeFour(shots) : shots[0];
    const blob = await new Promise(r => photo.toBlob(r, cuts === 4 ? 'image/jpeg' : 'image/png', .92));
    if (run !== shootRun) return;
    if (!blob) { toast('사진을 만들지 못했어요. 다시 찍어 주세요.'); state.frozen = false; stage.freeze(false); resumeTracking(); return; }
    setPhoto(blob);
    await wait(250); if (run === shootRun) show('result');
  } finally {
    countdownEl.textContent = ''; state.busy = false; $('#shutter').disabled = false;
    if (app.dataset.screen !== 'result') { state.frozen = false; stage.freeze(false); showShots(null); renderPanel(); }
  }
});
const FOUR_SCALE = 3;
function composeFour(shots) {
  const out = four.frameCanvas(state.fourFrame, FOUR_SCALE), c = out.getContext('2d');
  c.globalCompositeOperation = 'destination-over';
  four.frames[state.fourFrame].holes.forEach(([x, y, w, h], i) => c.drawImage(shots[i], x * FOUR_SCALE, y * FOUR_SCALE, w * FOUR_SCALE, h * FOUR_SCALE));
  return out;
}
function compose(W = brand.output.width, H = brand.output.height) {
  const out = document.createElement('canvas'); out.width = W; out.height = H;
  const c = out.getContext('2d');
  if (useCameraBackground() && video.videoWidth) {
    // Same crop as the preview (object-fit: cover), mirrored like the preview.
    const vw = video.videoWidth, vh = video.videoHeight, s = Math.max(W / vw, H / vh), dw = vw * s, dh = vh * s;
    c.save(); if (effectiveMirror()) { c.translate(W, 0); c.scale(-1, 1); } c.drawImage(video, (W - dw) / 2, (H - dh) / 2, dw, dh); c.restore();
  } else (brand.backgrounds.find(b => b.id === state.bg) || brand.backgrounds[0]).draw(c, W, H, performance.now() / 1000);
  c.drawImage(stage.snapshot(W, H), 0, 0);
  fx.draw(c, W, H, { withFlash: false });
  if (state.cuts === 1) (brand.frames.find(f => f.id === state.frame) || brand.frames[0]).draw(c, W, H);
  return out;
}
let photoUrl = null, photoBlob = null;
function setPhoto(blob) {
  if (photoUrl) URL.revokeObjectURL(photoUrl);
  photoBlob = blob; photoUrl = URL.createObjectURL(blob); $('#photo').src = photoUrl;
  $('#save-hint').textContent = /iPhone|iPad|iPod/.test(navigator.userAgent) ? '저장이 안 되면 사진을 길게 눌러 "사진 앱에 저장"을 눌러 주세요.' : '사진은 이 기기에만 저장돼요.';
}
$('#save').addEventListener('click', async () => {
  if (!photoBlob) return;
  const jpeg = photoBlob.type === 'image/jpeg', name = `${brand.id}-${jpeg ? 'fourcut' : 'photobooth'}-${Date.now()}.${jpeg ? 'jpg' : 'png'}`;
  const file = new File([photoBlob], name, { type: photoBlob.type });
  if (navigator.canShare?.({ files: [file] }) && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ files: [file], title: brand.name + ' 포토부스' }); return; } catch (error) { if (error?.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = photoUrl; a.download = name; document.body.append(a); a.click(); a.remove();
  toast('사진을 저장했어요.');
});
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- Lifecycle: give the camera back whenever the page is hidden ----------
document.addEventListener('visibilitychange', async () => {
  if (app.dataset.screen === 'home') return;
  if (document.hidden) { shootRun++; state.tracker?.stop(); closeCamera(video, state.stream); pip.srcObject = null; state.stream = null; stopLoop(); }
  else if (app.dataset.screen === 'booth' && !state.cameraError) {
    startLoop();
    try { await startCamera(); applyLayers(); resumeTracking(); } catch { if (state.bg === 'camera') state.bg = brand.backgrounds[0].id; setTracking(false); applyLayers(); drawBackground(0); }
  } else startLoop();
});
addEventListener('pagehide', () => { leaveBooth(); sounds.close(); });
