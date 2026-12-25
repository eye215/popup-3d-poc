// Opening of the 딸바 popup. Phases: film → invite (waits for a tap) → depart → arrive → look → harvest.
import { createWorld, THREE } from '../common/style.js?v=mg-1';
import { createSounds } from '../common/audio.js?v=mg-1';
import { createCharacterKit, loadPlushModel } from '../../character.js?v=rpg-60';
import { loadTowelProps } from '../../props.js?v=rpg-60';
import { outfitColors } from '../../outfit.js?v=rpg-60';
import { createSky, HOLD } from './sky.js?v=op-1';
import { createRoom } from './room.js?v=op-1';
import { CHOICES, DEFAULT_LOOK, loadLook, saveLook, randomLook } from './look.js?v=op-1';

const NEXT = '../harvest/?flow=smoothie';
const $ = s => document.querySelector(s), app = $('#app'), stageEl = $('#stage'), mist = $('#mist');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = THREE.MathUtils.clamp;

function fail(error) { console.error(error); $('#skip').hidden = true; $('#look').hidden = true; mist.style.opacity = 0; $('#fallback').hidden = false; }

try { start(); } catch (error) { fail(error); }

function start() {
  const { renderer } = createWorld(stageEl), canvas = renderer.domElement;
  const sounds = createSounds(), room = createRoom();
  const skipFilm = new URLSearchParams(location.search).get('intro') === '0';
  const sky = skipFilm ? null : createSky();
  let look = loadLook() || { ...DEFAULT_LOOK }, character = null, phase = '', clock = 0, landed = false, yaw = 0, yawGoal = 0, drag = null, leaving = false;

  // The character loads while the film plays.
  const actor = Promise.all([loadPlushModel(), loadTowelProps(['cap'])]).then(([plush, towels]) => {
    character = createCharacterKit(renderer, plush, towels).createCharacter(outfitColors(look));
    character.root.scale.setScalar(.62); character.root.traverse(o => { if (o.isMesh) o.castShadow = true; });
    room.character = character; wear();
  });
  actor.catch(fail);

  const phases = {
    film() {}, invite() { $('#invite-title').hidden = $('#depart-box').hidden = false; $('#depart').focus({ preventScroll: true }); },
    depart() { $('#depart-box').hidden = $('#invite-title').hidden = $('#skip').hidden = true; if (sky) { sounds.plop(); sounds.sparkle(2); } },
    arrive() { landed = false; },
    look() { $('#look').hidden = false; resize(); room.cheer(); }
  };
  const go = next => { if (phase === next) return; phase = app.dataset.phase = next; clock = 0; phases[next](); };

  function resize() {
    const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false);
    sky?.resize(w, h, { top: h < 640 ? 118 : 146, bottom: h - (h < 640 ? 100 : 118) });
    const panel = $('#look'), r = panel.hidden ? null : panel.getBoundingClientRect(), side = r && r.width < w * .7;
    room.resize(w, h, { left: 0, right: side ? r.left : w, top: 20, bottom: side ? h - 20 : h - (r ? r.height : 316) - 4 });
  }
  addEventListener('resize', resize);

  // ---- dressing up ----
  function wear() { if (!character) return; character.setColors(outfitColors(look)); character.setTowel(look.cap); character.root.traverse(o => { if (o.isMesh && !o.material?.transparent) o.castShadow = true; }); }
  const chosen = part => part === 'towel' && !look.cap ? null : look[part];
  function mark() { for (const part in CHOICES) for (const b of $('#' + part).children) b.setAttribute('aria-pressed', (b.dataset.color || null) === chosen(part)); }
  for (const part in CHOICES) for (const [name, color] of CHOICES[part]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'op-sw'; b.dataset.color = color || ''; b.setAttribute('aria-label', name); b.title = name;
    const dot = document.createElement('i'); dot.style.setProperty('--c', color || '#fff'); if (!color) dot.textContent = '없음'; b.append(dot);
    b.addEventListener('click', () => { if (part === 'towel') look = { ...look, towel: color || look.towel, cap: !!color }; else look = { ...look, [part]: color }; wear(); mark(); saveLook(look); sounds.pop(1); });
    $('#' + part).append(b);
  }
  mark();
  $('#shuffle').addEventListener('click', () => { look = randomLook(look); wear(); mark(); saveLook(look); sounds.sparkle(1); for (const part in CHOICES) $('#' + part + ' [aria-pressed="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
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

  $('#depart').addEventListener('click', () => go('depart'));
  $('#skip').addEventListener('click', () => { sounds.unlock(); skipped = true; go('depart'); });
  let skipped = false;

  // ---- loop ----
  const STAMP = .75, LEAVE = 1.45; let last = performance.now(), filmAt = 0;
  renderer.setAnimationLoop(now => {
    const dt = Math.min(.1, (now - last) / 1000); last = now; clock += dt;
    let cover = 0;
    if (phase === 'film' || phase === 'invite') {
      filmAt = still ? HOLD : filmAt + dt; sky.update(filmAt, { still }); cover = still ? 0 : Math.max(sky.haze(filmAt), 1 - clamp(filmAt / .5, 0, 1));
      if (phase === 'film' && filmAt >= HOLD) go('invite');
    } else if (phase === 'depart') {
      if (sky) { filmAt += skipped ? 0 : dt; sky.update(filmAt, { still, stamp: skipped ? 0 : clock, out: skipped || still ? 0 : clamp((clock - STAMP) / .7, 0, 1) }); }
      cover = !sky ? 1 : clamp(skipped ? clock / .3 : (clock - STAMP - .15) / .5, 0, 1);
      if (character && (!sky || clock > (skipped ? .35 : LEAVE))) go('arrive');
    }
    if (phase === 'arrive' || phase === 'look') {
      if (phase === 'arrive') cover = 1 - clamp(clock / .55, 0, 1);
      yaw += (yawGoal - yaw) * Math.min(1, dt * 9); roomAt = phase === 'arrive' && clock === 0 ? 0 : roomAt + dt;
      const state = room.update(roomAt, dt, yaw, still);
      if (state.landed && !landed) { landed = true; sounds.plop(); }
      if (phase === 'arrive' && landed && (still || roomAt > 2.3)) go('look');
      renderer.render(room.scene, room.camera);
    } else if (sky) renderer.render(sky.scene, sky.camera);
    if (!leaving) mist.style.opacity = cover.toFixed(3);
  });
  let roomAt = 0;
  resize(); go(sky ? 'film' : 'depart');
  window.__opening = { get phase() { return phase; }, get look() { return look; }, get ready() { return !!character; }, get t() { return filmAt; }, seek(t) { filmAt = t; }, renderer };
}
