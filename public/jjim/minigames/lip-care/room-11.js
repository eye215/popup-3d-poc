import { WebGLRenderer } from '../../vendor/three.module.min.js';
import { loadAvatar } from './avatar-8.js';
import { createScene } from './scene-10.js';
import { studio } from './studio-9.js';
import { contour, Surface, size } from './surface-2.js';
import { effects } from './sound-1.js';

const REWARD = 'ddalba:lip-care-preview:v1';
const VILLAGE = '../../../village-ddalba/index.html?intro=0';
const $ = id => document.getElementById(id);
const product = $('product'), gesture = $('gesture'), meter = $('meter');
const result = $('result');
const feedback = $('feedback'), gift = $('gift'), bubbles = $('bubbles'), free = $('free');
const renderer = new WebGLRenderer({ canvas: product, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const view = studio();
const palette = getComputedStyle(document.body);
const token = name => palette.getPropertyValue('--ds-' + name).trim();
view.select({ ink: token('berry-ink'), body: token('action-pink'), lid: token('baby-pink'),
  tint: token('strawberry-pink'), milk: token('milk-cream'), banana: token('banana-yellow'),
  label: 'STRAWBERRY BANANA' });
const scene = createScene(view.roomJar(), token);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const cuts = {
  checkin: ['bag', 730], bag: ['toVanity', 720], toVanity: ['pajamas', 690],
  pajamas: ['gift', 580], gift: ['unbag', 3000], unbag: ['lid', 2150],
  open: ['scoop', 900], lift: ['mirror', 970], mirror: ['apply', 2540],
  lower: ['sleep', 2540], admire: ['exit', 2540], sleep: ['dream', 3480],
  effects: ['wake', 2000], wake: ['morningMirror', 3150], morningMirror: ['free', 2540],
  exit: ['return', 1900],
};
const phases = { apply: 'apply',
  hydrated: 'coated', free: 'morning', roll: 'morning', done: 'result' };
const interactive = new Set(['lid', 'scoop', 'apply', 'roll']);
const withMeter = new Set([...interactive, 'dream', 'free']);
const sounds = effects(() => {
  if (!audio && window.AudioContext) audio = new AudioContext();
  return audio;
});
const scents = [['🍌', '바나나 향기 +1'], ['🍓', '딸기 향기 +1'], ['🥛', '크림 향기 +1']];
const ingredients = [
  ['🥥', '코코넛 오일', '보습 +1'], ['🧈', '시어버터', '보습 +1'],
  ['🍊', '비타민 C', '매끈 +1'], ['🫐', 'Berry Fruit Complex', '매끈 +1'],
];
// Offsets from the mouth in units of the shorter viewport dimension.
const bubbleSlots = [[-43, 16], [39, 24], [-9, 33], [12, -32]];
const flakes = Array.from({ length: 23 }, (_, i) => {
  const x = ((i * 7) % 23 - 11) * .066;
  const { top, bottom, seam } = contour(x);
  const y = seam + ((i % 2 ? top : bottom) - seam) * (.38 + .24 * Math.sin(i * 3.7));
  return { x, y, slot: Math.floor((y + 1) * size / 2) * size + Math.floor((x + 1) * size / 2) };
});
let avatar, audio, step, started, advance, pointer, point, angle, heading, surface;
let rotation = 0, scentsSeen = 0, notices = [], noticeUntil = 0, freeDone = 0, bubblesDone = 0;
let resultInset = 0;
let inputLocked = false, keyboardIndex = 0, completed = false;
try { completed = localStorage.getItem(REWARD) === '1'; } catch { /* private mode */ }

function report(fraction) {
  const n = Math.floor(Math.min(1, fraction) * 100 + .0001);
  if (meter.getAttribute('aria-valuenow') === String(n)) return;
  meter.style.setProperty('--progress', n + '%');
  meter.setAttribute('aria-valuenow', n);
  meter.firstElementChild.value = n + '%';
}
function message(text) {
  feedback.textContent = text;
  feedback.classList.toggle('benefit',text.includes('%') || text.includes('FREE'));
  if (text.includes('향기')) {
    const badge = document.createElement('span');
    badge.textContent = text;
    for (let i = 0; i < 4; i++) {
      const spark = document.createElement('i');
      spark.className = 'bubble-light';
      spark.style.left = (i%2 ? 96 : 0) + '%';
      spark.style.top = (i<2 ? 0 : 90) + '%';
      badge.append(spark);
    }
    badge.className = 'scent ds-panel';
    document.querySelector('main').append(badge);
    badge.animate([{opacity:0,scale:'.7'},{opacity:1,scale:'1',offset:.22},{opacity:1,offset:.74},
      {opacity:0,translate:'0 -60%'}],{duration:reduced.matches ? 1 : 570}).finished.then(()=>badge.remove());
  }
  feedback.hidden = !text || text.includes('향기');
}
function after(next, ms) {
  clearTimeout(advance);
  advance = setTimeout(() => enter(next), ms);
}
function release() {
  const captured = pointer;
  pointer = point = angle = undefined;
  if (captured !== undefined && gesture.hasPointerCapture(captured)) gesture.releasePointerCapture(captured);
  surface?.release();
}
function finish(next, ms = 240) {
  if (inputLocked) return;
  inputLocked = true;
  report(1);
  after(next, ms);
}
function enter(next) {
  clearTimeout(advance);
  release();
  if (next === 'lift') point = lastSample;
  step = next;
  started = performance.now();
  inputLocked = false;
  keyboardIndex = 0;
  document.body.dataset.step = step;
  gesture.hidden = true; // Enable picking after the first render in the new camera space.
  meter.hidden = !withMeter.has(step);
  gift.hidden = step !== 'gift';
  bubbles.hidden = step !== 'dream' && step !== 'effects';
  free.hidden = step !== 'free';
  result.hidden = step !== 'done';
  $('restart').hidden = !completed || !cuts[step] || ['gift', 'effects', 'exit', 'admire'].includes(step);
  report(0);
  if (!['hydrated', 'apply'].includes(step)) message('');
  if (step === 'checkin') {
    rotation = scentsSeen = noticeUntil = 0;
    notices = [];
  }
  if (step === 'unbag' || step === 'lid') { rotation = 0; view.resetSample(); }
  if (step === 'lid' || step === 'apply' || step === 'free') {
    heading = undefined;
    const previous = surface;
    surface = new Surface(step === 'lid' ? 'scoop' : step === 'free' ? 'morning' : 'apply');
    if (step === 'free') surface.data.set(previous.data);
    view.update(surface);
  }
  if (step === 'open') sounds.play('lid');
  if (step === 'dream') makeBubbles();
  if (step === 'pajamas') burst({ x: 48, y: 51 });
  if (step === 'free') makeFree();
  if (step === 'effects') message('보습 +2 · 매끈 +2');
  if (step === 'done') $('action').focus({ preventScroll: true });

  $('step').textContent = { lid: '뚜껑을 반 바퀴 돌려 주세요', scoop: '스패출러로 제형을 떠 보세요',
    apply: '입술을 따라 펴 발라 주세요', free: '버블마다 X를 그려 주세요',
    roll: '입술을 부드럽게 문질러 주세요', dream: '성분 버블을 터뜨려 주세요' }[step] ?? '';
  if (step === 'return') {
    if (parent !== window && new URLSearchParams(location.search).has('hotel')) {
      parent.postMessage('lip-care:complete', location.origin);
    } else {
      try { sessionStorage.setItem('ddalba:lip-return', '1'); } catch {}
      location.replace(VILLAGE);
    }
  }
  if (cuts[step]) after(...cuts[step]);
}
function burst({ x, y }) {
  if (reduced.matches) return;
  for (let i = 0; i < 10; i++) {
    const ray = document.createElement('i');
    ray.className = 'bubble-light';
    ray.style.left = x + '%';
    ray.style.top = y + '%';
    (step === 'pajamas' ? document.querySelector('main') : bubbles).append(ray);
    const angle = i * Math.PI / 5 + .21;
    const radius = i % 2 ? 10 : 16;
    ray.animate([
      { opacity: 0, scale: '.25' }, { opacity: 1, scale: '1', offset: .25 },
      { opacity: 0, scale: '.2', translate: Math.cos(angle)*radius + 'vmin ' + Math.sin(angle)*radius*.62 + 'vmin' }
    ], { duration: 610, delay: step === 'pajamas' ? 0 : 290, fill: 'both', easing: 'ease-out' }).finished.then(() => ray.remove());
  }
}
function makeBubbles() {
  bubblesDone = 0;
  bubbles.replaceChildren(...ingredients.map(([icon, name, effect], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ds-cta is-secondary';
    const [x, y] = bubbleSlots[i];
    button.style.setProperty('--bubble-x', x + 'vmin');
    button.style.setProperty('--bubble-y', y + 'vmin');
    button.style.setProperty('--bubble-width', [2.72, 2.35, 2.5, 3.1][i]);
    const illustration = document.createElement('span');
    illustration.className = 'ingredient-icon';
    illustration.setAttribute('aria-hidden', 'true');
    illustration.textContent = icon;
    button.append(illustration, document.createTextNode(name), document.createElement('small'));
    button.lastChild.textContent = effect;
    button.hidden = true;
    setTimeout(() => {
      if (step !== 'dream' || !button.isConnected) return;
      button.hidden = false;
      if (reduced.matches) return;
      const face = scene.faceScreen();
      const dx = innerWidth * face.x / 100 - button.offsetLeft;
      const dy = innerHeight * face.y / 100 - button.offsetTop;
      button.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.06)', opacity: 0, filter: 'brightness(2)' },
        { transform: 'translate(' + dx*.44 + 'px,' + (dy*.4 - 14*i) + 'px) scale(.52)', opacity: .84 },
        { transform: 'none', opacity: 1, filter: 'brightness(1)' }
      ], { duration: 410, easing: 'ease-out' });
    }, 500 * i);
    button.addEventListener('click', () => {
      if (step !== 'dream' || button.disabled) return;
      button.disabled = true;
      button.classList.add('popped');
      const from = button.getBoundingClientRect();
      const face = scene.faceScreen();
      burst(face);
      const light = document.createElement('i');
      light.className = 'bubble-light';
      light.style.left = from.left + from.width / 2 + 'px';
      light.style.top = from.top + from.height / 2 + 'px';
      bubbles.append(light);
      const dx = innerWidth * face.x / 100 - from.left - from.width / 2;
      const dy = innerHeight * (face.y / 100) - from.top - from.height / 2;
      light.animate([{ opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.35)', opacity: 0 }],
        { duration: reduced.matches ? 1 : 430, easing: 'ease-in', fill: 'forwards' }).finished.then(() => light.remove());
      report(++bubblesDone / ingredients.length);
      message(icon + ' ' + name + ' ' + effect);
      setTimeout(() => { button.hidden = true; }, 310);
      if (bubblesDone === ingredients.length) finish('effects', 460);
    });
    return button;
  }));
}
function crosses(a, b) {
  const cross = (p, q) => p.x * q.y - p.y * q.x;
  const delta = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
  const u = delta(a.end, a.start), v = delta(b.end, b.start), w = delta(b.start, a.start);
  const determinant = cross(u, v);
  const t = cross(w, v) / determinant, s = cross(w, u) / determinant;
  return t > .13 && t < .87 && s > .13 && s < .87;
}
function makeFree() {
  freeDone = 0;
  free.replaceChildren(...['파라벤', '글루텐', '설페이트'].map(name => {
    const target = document.createElement('div');
    target.className = 'target ds-panel';
    target.tabIndex = 0;
    target.setAttribute('role', 'button');
    target.setAttribute('aria-label', name + ' 미함유 확인, X 그리기 또는 키보드 X 입력');
    const label = document.createElement('span'), canvas = document.createElement('canvas');
    label.textContent = name;
    target.append(label, canvas);
    const ctx = canvas.getContext('2d');
    let first, stroke, id;
    function complete() {
      if (target.classList.contains('popped')) return;
      label.textContent = name + ' FREE';
      message(label.textContent);
      ctx.clearRect(0,0,canvas.width,canvas.height);
      target.classList.add('popped');
      report(++freeDone / 3);
      setTimeout(() => { target.hidden = true; }, 630);
      if (freeDone === 3) finish('roll', 680);
    }
    function local(event) {
      const rect = canvas.getBoundingClientRect();
      return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
    }
    target.addEventListener('pointerdown', event => {
      if (id !== undefined || target.classList.contains('popped')) return;
      id = event.pointerId;
      const rect = canvas.getBoundingClientRect();
      if (canvas.width !== Math.round(rect.width) || canvas.height !== Math.round(rect.height)) {
        canvas.width = Math.round(rect.width);
        canvas.height = Math.round(rect.height);
      }
      stroke = [local(event)];
      target.setPointerCapture(id);
    });
    target.addEventListener('pointermove', event => {
      if (event.pointerId !== id) return;
      const p = local(event), previous = stroke.at(-1);
      stroke.push(p);
      ctx.beginPath();
      ctx.moveTo(previous.x * canvas.width, previous.y * canvas.height);
      ctx.lineTo(p.x * canvas.width, p.y * canvas.height);
      ctx.strokeStyle = token('action-pink');
      ctx.shadowColor = token('snow-white');
      ctx.shadowBlur = 6;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.stroke();
    });
    function end(event) {
      if (event.pointerId !== id) return;
      id = undefined;
      const start = stroke[0], end = stroke.at(-1), dx = end.x - start.x, dy = end.y - start.y;
      const length = Math.hypot(dx, dy);
      const travel = stroke.slice(1).reduce((sum, point, i) =>
        sum + Math.hypot(point.x - stroke[i].x, point.y - stroke[i].y), 0);
      const valid = event.type === 'pointerup' && Math.abs(dx) > .26 && Math.abs(dy) > .26 && travel < length * 1.42;
      const diagonal = { start, end, sign: Math.sign(dx * dy) };
      if (!valid || (first && (first.sign === diagonal.sign || !crosses(first, diagonal)))) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        first = undefined;
      } else if (!first) first = diagonal;
      else complete();
    }
    target.addEventListener('pointerup', end);
    target.addEventListener('pointercancel', end);
    target.addEventListener('keydown', event => {
      if (!event.repeat && event.key.toLowerCase() === 'x') complete();
    });
    return target;
  }));
}
function turn(delta) {
  if (inputLocked) return;
  rotation = Math.min(Math.PI, rotation + Math.abs(delta));
  report(rotation / Math.PI);
  if (rotation >= Math.PI) finish('open');
}
let lastSample;
function stroke(p) {
  if (inputLocked || !surface.stroke(p)) return;
  if (point && Math.hypot(p.x - point.x, p.y - point.y) > .012)
    heading = Math.atan2(p.y - point.y, p.x - point.x);
  point = p;
  if (step === 'scoop') { lastSample = p; view.sampleCream(p); }
  view.update(surface);
  sounds.play(surface.phase);
  report(surface.progress / (step === 'apply' ? .8 : step === 'roll' ? .9 : 1));
  if (step === 'apply') {
    const earned = Math.min(3, Math.floor(surface.progress * 4));
    while (scentsSeen < earned) notices.push(scents[scentsSeen++].join(' '));
  }
  if (surface.ready) finish({ scoop: 'lift', apply: 'hydrated', roll: 'done' }[step]);
}
function trace(event) {
  const rect = gesture.getBoundingClientRect();
  const x = event.clientX - rect.left, y = event.clientY - rect.top;
  if (step === 'lid') {
    const cap = view.lidScreen(scene.camera, rect.width, rect.height);
    const distance = Math.hypot(x - cap.x, y - cap.y);
    if (distance < cap.radius * .18 || distance > cap.radius * 1.25) { angle = undefined; return; }
    const next = Math.atan2(y - cap.y, x - cap.x);
    if (angle !== undefined) turn(Math.atan2(Math.sin(next - angle), Math.cos(next - angle)));
    angle = next;
  } else {
    const contact = step === 'scoop' ? view.productPoint(x, y, scene.camera, rect.width, rect.height) : view.point(x, y);
    if (contact) stroke(contact);
  }
}
gift.addEventListener('click', () => { if (step === 'gift') enter('unbag'); });
$('action').addEventListener('click', () => {
  if (step !== 'done') return;
  try { localStorage.setItem(REWARD, '1'); } catch { /* private mode */ }
  enter('admire');
});
$('restart').innerHTML = dsIcon('next');
$('restart').setAttribute('aria-label', '컷신 건너뛰기');
$('restart').addEventListener('click', () => {
  const next = { checkin: 'gift', bag: 'gift', toVanity: 'gift', pajamas: 'gift', unbag: 'lid',
    open: 'scoop', lift: 'apply', mirror: 'apply', lower: 'dream',
    sleep: 'dream', wake: 'free', morningMirror: 'free' }[step];
  if (completed && next) enter(next);
});
gesture.addEventListener('pointerdown', event => {
  if (pointer !== undefined || inputLocked || event.button !== 0) return;
  pointer = event.pointerId;
  gesture.setPointerCapture(pointer);
  trace(event);
});
gesture.addEventListener('pointermove', event => { if (event.pointerId === pointer) trace(event); });
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
  gesture.addEventListener(type, event => { if (event.pointerId === pointer) release(); });
window.addEventListener('blur', release);
window.addEventListener('resize', release);
gesture.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Enter', ' '].includes(event.key) || pointer !== undefined) return;
  event.preventDefault();
  if (step === 'lid') { turn(Math.PI / 12); return; }
  const i = keyboardIndex++ % 16;
  const x = step === 'scoop' ? -.52 + i * .13 : -.91 + (i < 8 ? i : 15 - i) * .26;
  const { top, bottom } = contour(x);
  stroke({ x, y: step === 'scoop' ? 0 : (i < 8 ? top : bottom) * .46 });
});
function render(now) {
  const width = product.clientWidth, height = product.clientHeight;
  if (gesture.width !== width || gesture.height !== height) {
    gesture.width = width;
    gesture.height = height;
    renderer.setSize(width, height, false);
  }
  const elapsed = reduced.matches && cuts[step] ? cuts[step][1] / 1000 : Math.max(0,(now - started) / 1000);
  const phase = phases[step];
  renderer.autoClear = true;
  const { detail } = scene.draw(renderer, { step, elapsed, avatar, reducedMotion: reduced.matches,
    reactions: bubblesDone, sampledCream: view.creamColor(), rotation, point, progress: surface?.progress ?? 0,
    heading, poseProduct: view.poseProduct });
  if (detail > 0) {
    renderer.autoClear = false;
    renderer.clearDepth();
    if (step === 'done') resultInset = height - result.getBoundingClientRect().top;
    const resultView = step === 'done' || step === 'admire';
    const mirrorPhase = step === 'admire' ? 'result' : step === 'mirror' ? 'preview' : 'coated';
    view.draw(renderer, { width, height }, phase ?? mirrorPhase, elapsed, surface?.progress ?? 0, point, {
      detail, heading, inset: resultView ? resultInset : 0,
      settle: step === 'done' && !reduced.matches ? Math.min(1, elapsed / .32) : 1,
    });
  }
  if (interactive.has(step) && gesture.hidden && (reduced.matches || elapsed >= .4)) {
    gesture.hidden = false;
    gesture.focus({ preventScroll:true });
  }
  if (step === 'gift') {
    const { x, y } = scene.giftScreen();
    gift.style.left = x + '%';
    gift.style.top = y + '%';
  }
  if (step === 'roll') {
    const ctx = gesture.getContext('2d');
    ctx.clearRect(0, 0, width, height);
    for (const { x, y, slot } of flakes) {
      const p = view.lipScreen(x, y);
      const rubbed = surface.data[slot * 4 + 2] / 255;
      const direction = heading ?? 0;
      ctx.globalAlpha = (1 - rubbed) * .55;
      ctx.fillStyle = token('milk-cream');
      ctx.beginPath();
      for (let i=0; i<9; i++) {
        const a = i * Math.PI * 2 / 9;
        const r = .036 + .014 * Math.sin(slot + 7*i);
        ctx.lineTo(p.x + p.scale * (r*Math.cos(a) + .07*rubbed*Math.cos(direction)),
          p.y - p.scale * (.53*r*Math.sin(a) + .007*Math.cos(a*3) + .07*rubbed*Math.sin(direction)));
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (interactive.has(step)) gesture.getContext('2d').clearRect(0, 0, width, height);
  if ((step === 'apply' || step === 'hydrated') && now >= noticeUntil) {
    if (notices.length) { message(notices.shift()); noticeUntil = now + 570; }
    else if (step === 'hydrated') {
      message('사용 직후 수분 135% 증가');
      noticeUntil = Infinity;
      after('lower', 2000);
    } else message('');
  }
  requestAnimationFrame(render);
}
enter('loading');
requestAnimationFrame(render);
try { avatar = await loadAvatar(); }
catch (error) { console.warn('객실 캐릭터를 불러오지 못했습니다.', error); }
enter('checkin');
