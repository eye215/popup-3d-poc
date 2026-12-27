// `?for=map`: shown by ../../../village-ddalba/ in a frame; it plays up to the departure and then uncovers the map,
// which has its own dressing screen.
// Opening of the 딸바 popup. Phases: film → invite (waits for the seal) → open → depart → arrive → look → harvest.
import { createWorld, THREE } from '../common/style.js?v=mg-1';
import { createSounds } from '../common/audio.js?v=mg-2';
import { createCharacterKit, loadPlushModel } from '../../character.js?v=rpg-60';
import { loadTowelProps } from '../../props.js?v=rpg-60';
import { outfitColors } from '../../outfit.js?v=rpg-60';
import { createSky, HOLD } from './sky.js?v=op-11';
import { loadArt, OPENED, LEAVE } from './papers.js?v=op-10';
import { loadBrand } from './brand.js?v=op-10';
import { createRoom } from './room.js?v=op-10';
import { CHOICES, DEFAULT_LOOK, loadLook, saveLook, randomLook } from './look.js?v=op-10';

const NEXT = '../harvest/?flow=smoothie';
const $ = s => document.querySelector(s), app = $('#app'), stageEl = $('#stage'), mist = $('#mist');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = THREE.MathUtils.clamp;

const map = new URLSearchParams(location.search).get('for') === 'map' && parent !== window ? parent : null;

function fail(error) { console.error(error); if (map) return map.openingDone(); $('#skip').hidden = true; $('#look').hidden = true; mist.style.opacity = 0; $('#fallback').hidden = false; }

// The papers are printed with these fonts, the artwork and the logo, so wait for them (but not for long on a bad line).
const fonts = Promise.all([document.fonts.load('500 40px "Noto Serif KR"', '초대'), document.fonts.load('400 40px "Jost"', 'L'), loadBrand(), ...['600', 'italic 500'].map(f => document.fonts.load(f + ' 40px "Newsreader"', 'V')), loadArt()]).catch(() => {});
const waitForMap = () => new Promise(r => { if (!map) return r(); const id = setInterval(() => { if (map.openingReady) { clearInterval(id); r(); } }, 60); });
Promise.all([Promise.race([fonts, new Promise(r => setTimeout(r, 6000))]), waitForMap()]).then(start).catch(fail);

async function start() {
  if (map) map.openingStarted = true;
  const { renderer } = createWorld(stageEl), canvas = renderer.domElement;
  const sounds = createSounds(), room = map ? null : createRoom(renderer);
  const skipFilm = new URLSearchParams(location.search).get('intro') === '0';
  const sky = skipFilm ? null : createSky(renderer, stageEl.clientWidth < stageEl.clientHeight, renderer.getPixelRatio() * Math.min(stageEl.clientWidth * .95, (stageEl.clientHeight - 220) * 1.5) / 1014);
  let look = loadLook() || { ...DEFAULT_LOOK }, character = null, phase = '', clock = 0, landed = false, yaw = 0, yawGoal = 0, drag = null, leaving = false;

  // The character loads while the film plays.
  const actor = map ? Promise.resolve() : Promise.all([loadPlushModel(), loadTowelProps(['cap'])]).then(([plush, towels]) => {
    character = createCharacterKit(renderer, plush, towels).createCharacter(outfitColors(look));
    character.root.scale.setScalar(.62); character.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    room.character = character; wear();
  });
  actor.catch(fail);

  const seal = $('#seal');
  const phases = {
    film() {}, invite() { $('#invite-title').hidden = $('#hint').hidden = seal.hidden = false; },
    open() { $('#invite-title').hidden = $('#hint').hidden = seal.hidden = true; sounds.pop(1); setTimeout(() => sounds.sparkle(2), still ? 0 : 900); },
    depart() { $('#depart-box').hidden = $('#invite-title').hidden = $('#hint').hidden = seal.hidden = true; $('#skip').hidden = !sky || skipped || still; beat = 0; if (sky && !skipped) sounds.paper(); },
    arrive() { if (map) return map.openingDone(); landed = false; $('#skip').hidden = true; },
    look() { $('#look').hidden = false; resize(); room.cheer(); }
  };
  const go = next => { if (phase === next) return; phase = app.dataset.phase = next; clock = 0; phases[next](); };

  function resize() {
    const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    sky?.resize(w, h, { top: h < 640 ? 84 : 116, bottom: h - (h < 640 ? 96 : 104) });
    const panel = $('#look'), r = panel.hidden ? null : panel.getBoundingClientRect(), side = r && r.width < w * .7;
    room?.resize(w, h, { left: 0, right: side ? r.left : w, top: 20, bottom: side ? h - 20 : h - (r ? r.height : 356) });
  }
  addEventListener('resize', resize);

  // ---- dressing up ----
  function wear() { if (!character) return; character.setColors(outfitColors(look)); character.setTowel(look.cap); character.root.traverse(o => { if (o.isMesh && !o.material?.transparent) o.castShadow = true; }); }
  const chosen = part => part === 'towel' && !look.cap ? null : look[part];
  function mark() { for (const part in CHOICES) for (const b of $('#' + part).children) b.setAttribute('aria-pressed', (b.dataset.color || null) === chosen(part)); }
  for (const part in CHOICES) for (const [name, color] of CHOICES[part]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'op-sw'; b.dataset.color = color || '';
    const dot = document.createElement('i'); if (color) dot.style.setProperty('--c', color); else b.classList.add('none'); b.append(dot, name);
    b.addEventListener('click', () => { if (part === 'towel') look = { ...look, towel: color || look.towel, cap: !!color }; else look = { ...look, [part]: color }; wear(); mark(); saveLook(look); sounds.pop(1); });
    $('#' + part).append(b);
  }
  mark();
  for (const tab of $('#tabs').children) tab.addEventListener('click', () => { for (const x of $('#tabs').children) { x.setAttribute('aria-pressed', x === tab); $('#' + x.dataset.part).hidden = x !== tab; } sounds.pop(1); });
  $('#shuffle').addEventListener('click', () => { look = randomLook(look); wear(); mark(); saveLook(look); sounds.sparkle(1); });
  $('#enter').addEventListener('click', () => {
    if (leaving) return; leaving = true; saveLook(look); room.cheer(3); sounds.success(); yawGoal = 0;
    setTimeout(() => { mist.style.transition = 'opacity .45s'; mist.style.opacity = 1; }, still ? 0 : 650);
    setTimeout(() => location.assign(new URL(NEXT, location.href).href), still ? 100 : 1150);
  });
  // Coming back with the browser's back button restores a usable page.
  addEventListener('pageshow', e => { if (e.persisted) { leaving = false; mist.style.transition = ''; mist.style.opacity = 0; } });

  canvas.addEventListener('pointerdown', e => { if (phase !== 'look') return; drag = { x: e.clientX, yaw: yawGoal }; canvas.setPointerCapture?.(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (drag) yawGoal = drag.yaw + (e.clientX - drag.x) * .012; });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { drag = null; });

  seal.addEventListener('click', () => { sounds.unlock(); if (phase === 'invite') go('open'); });
  $('#depart').addEventListener('click', () => go('depart'));
  $('#skip').addEventListener('click', () => { sounds.unlock(); if (phase === 'depart') { clock = 0; quiet(); } skipped = true; $('#skip').hidden = true; go('depart'); });
  // Sounds of the departure, each played once when its moment comes.
  const CUES = [[LEAVE.tear, () => sounds.tear(LEAVE.torn - LEAVE.tear)], [LEAVE.close, () => sounds.paper()], [LEAVE.shut + .1, () => sounds.plop()], [LEAVE.melt + .3, () => { sounds.sparkle(2); quiet = sounds.flyBy(LEAVE.gone - LEAVE.melt); }]];
  let skipped = false, opened = 0, beat = 0, quiet = () => {};

  // ---- sharpness ----
  // The cloud sea fills the screen many times over, so it is drawn at 1.5 pixels per point; the change to full
  // sharpness hides in the haze. A phone that still cannot keep up stays at 1.5.
  const full = renderer.getPixelRatio(), low = Math.min(full, 1.5); let best = full, frames = 0, spent = 0;
  function sharpness(ms) {
    if (still) return;
    if (ms < 250) { frames++; spent += ms; } if (frames === 45) { if (spent / frames > 24) best = low; frames = spent = 0; }
    const want = sky && filmAt < sky.clouds ? low : best; if (want !== renderer.getPixelRatio()) renderer.setPixelRatio(want);
  }

  // ---- loop ----
  let frozen = null, last = performance.now(), filmAt = 0;
  const loop = now => {
    const dt = Math.min(.1, Math.max(0, now - last) / 1000); sharpness(now - last); last = now; clock = frozen ?? clock + dt;
    let cover = 0;
    if (phase === 'film' || phase === 'invite' || phase === 'open') {
      filmAt = still ? HOLD : filmAt + dt; if (phase === 'open') opened = still ? OPENED : opened + dt; sky.update(filmAt, { still, open: opened }); cover = still ? 0 : Math.max(sky.haze(filmAt), 1 - clamp(filmAt / .5, 0, 1));
      if (phase === 'film' && filmAt >= HOLD) go('invite');
      if (phase === 'open' && opened >= OPENED && $('#depart-box').hidden) $('#depart-box').hidden = false;
      // The real button sits exactly over the drawn seal.
      if (phase === 'invite') { const p = sky.sealAt(), d = Math.max(72, p.r * 2.5 * stageEl.clientHeight); seal.style.cssText = `left:${(p.x * 100).toFixed(2)}%;top:${(p.y * 100).toFixed(2)}%;width:${d.toFixed(0)}px;height:${d.toFixed(0)}px;--ring:${(p.r * 2 * stageEl.clientHeight).toFixed(0)}px`; }
    } else if (phase === 'depart') {
      const quick = skipped || still; if (sky) { filmAt += skipped ? 0 : dt; if (!skipped) leaveAt = still ? 0 : clock; sky.update(filmAt, { still, open: opened, leave: leaveAt }); }
      while (sky && !quick && beat < CUES.length && clock >= CUES[beat][0]) CUES[beat++][1]();
      cover = !sky ? 1 : clamp(quick ? clock / .3 : (clock - LEAVE.gone + .35) / .4, 0, 1);
      if ((character || map) && (!sky || clock > (quick ? .35 : LEAVE.gone + .1))) go('arrive');
    }
    if (map && phase === 'arrive') cover = 1;
    else if (phase === 'arrive' || phase === 'look') {
      if (phase === 'arrive') cover = 1 - clamp(clock / .55, 0, 1);
      yaw += (yawGoal - yaw) * Math.min(1, dt * 9); roomAt = phase === 'arrive' && clock === 0 ? 0 : roomAt + dt;
      const state = room.update(roomAt, dt, yaw, still);
      if (state.landed && !landed) { landed = true; sounds.plop(); }
      if (phase === 'arrive' && landed && (still || roomAt > 2.3)) go('look');
      renderer.render(room.scene, room.camera);
    } else if (sky) renderer.render(sky.scene, sky.camera);
    if (!leaving) mist.style.opacity = cover.toFixed(3);
  };
  let roomAt = 0, leaveAt = 0;
  resize(); mist.style.opacity = 1;
  if (sky) for (const draw of sky.rehearsal(still)) { await new Promise(r => setTimeout(r, 0)); draw(); }
  $('#wait').hidden = true; last = performance.now(); renderer.setAnimationLoop(loop);
  go(sky ? 'film' : 'depart');
  window.__opening = { get phase() { return phase; }, get look() { return look; }, get ready() { return !!character; }, get t() { return filmAt; }, get opened() { return opened; }, get leave() { return leaveAt; }, seek(t) { filmAt = t; }, freeze(t) { frozen = t; }, renderer };
}
