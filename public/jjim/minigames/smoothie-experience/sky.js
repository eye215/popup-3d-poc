// The intro film, drawn live: a toy plane over a sunset cloud sea opens its belly, the invitation
// and the ticket tumble out through the clouds and swing up to fill the screen.
// Everything is a function of the time `t`, so it can be skipped, held or checked at any moment.
import { THREE, PALETTE, clay, ease } from '../common/style.js?v=mg-1';
import { FRUITS } from '../harvest/fruits.js?v=mg-2';
import { createInvitation, createTicket, liveryTexture, tailTexture } from './papers.js?v=op-1';

const DROP = 3.0;           // the hatch lets go
export const HOLD = 7.2;    // the papers have settled in front of the camera
const DECK = -6.5, END = -30;
const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = (t, a, b) => THREE.MathUtils.smoothstep(t, a, b);

let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function skyTexture(stops) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 512; const g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([at, color]) => grad.addColorStop(at, color)); g.fillStyle = grad; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function createPlane() {
  const root = new THREE.Group(), body = clay('#FFF9F2', { gloss: .5, bump: 0 }), pink = clay(PALETTE.berry, { gloss: .4, bump: 0 }), yellow = clay(PALETTE.banana, { gloss: .4, bump: 0 });
  const add = (geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); root.add(o); return o; };
  // Fuselage: a plump capsule along x, pinched towards the tail.
  const R = .62, hull = new THREE.CapsuleGeometry(R, 3.3, 14, 36); hull.rotateZ(-Math.PI / 2);
  const p = hull.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = clamp((-p.getX(i) - .9) / 1.4, 0, 1), s = 1 - .62 * k * k; p.setY(i, p.getY(i) * s + .26 * k * k); p.setZ(i, p.getZ(i) * s); }
  hull.computeVertexNormals(); add(hull, body);
  // Wings, tail and engines.
  const slab = (pts, depth) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .06, bevelThickness: .05, bevelSegments: 4 }); g.translate(0, 0, -depth / 2); return g; };
  for (const side of [1, -1]) {
    const wing = add(slab([[.55, 0], [-.55, 0], [-1.15, 2.5], [-.6, 2.5]], .07), body, .15, -.2, side * .35); wing.rotation.x = side * (Math.PI / 2 - .07);
    const tipFin = add(slab([[0, 0], [-.45, 0], [-.62, .42], [-.36, .42]], .04), pink, -.45, -.02, side * 2.86); tipFin.rotation.x = side * .15;
    const fin = add(slab([[.25, 0], [-.3, 0], [-.6, 1], [-.28, 1]], .05), pink, -2.0, .32, side * .12); fin.rotation.x = side * (Math.PI / 2 - .05);
    const engine = add(new THREE.CapsuleGeometry(.2, .34, 8, 20).rotateZ(Math.PI / 2), pink, .42, -.5, side * 1.22);
    add(new THREE.TorusGeometry(.17, .055, 10, 24).rotateY(Math.PI / 2), yellow, engine.position.x + .27, -.5, side * 1.22);
  }
  add(slab([[.35, 0], [-.42, 0], [-.92, 1.15], [-.42, 1.15]], .09), pink, -1.75, .45, 0);
  for (const side of [1, -1]) { const badge = add(new THREE.CircleGeometry(.24, 28), new THREE.MeshBasicMaterial({ map: tailTexture(), transparent: true }), -2.1, 1.12, side * .115); if (side < 0) badge.rotation.y = Math.PI; }
  // Printed name, bent to the hull, and round windows.
  const w = 1.5, h = .293, decal = new THREE.PlaneGeometry(w, h, 1, 10), dp = decal.attributes.position, y0 = .3;
  for (let i = 0; i < dp.count; i++) { const y = dp.getY(i) + y0; dp.setXYZ(i, dp.getX(i), y, Math.sqrt(R * R - y * y) + .008); }
  decal.computeVertexNormals(); add(decal, new THREE.MeshBasicMaterial({ map: liveryTexture(), transparent: true }), .85, 0, 0);
  const glass = clay('#8E7FA8', { gloss: 1, bump: 0 }), pane = new THREE.SphereGeometry(1, 14, 10);
  for (const side of [1, -1]) for (let i = 0; i < 8; i++) { const y = .02, o = add(pane, glass, -.62 + i * .28, y, side * (Math.sqrt(R * R - y * y) - .012)); o.scale.set(.07, .085, .03); }
  const front = add(pane, glass, 1.93, .2, 0); front.scale.set(.24, .12, .4);
  // Belly hatch.
  const hole = add(new THREE.CylinderGeometry(R + .006, R + .006, .7, 16, 1, true, Math.PI - .5, 1).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7A4B63', side: THREE.DoubleSide }));
  hole.position.x = .1; hole.rotation.x = 0;
  const doors = [1, -1].map(side => { const d = new THREE.Group(); d.position.set(.1, -.56, side * .3); const m = new THREE.Mesh(new THREE.BoxGeometry(.7, .035, .3), yellow); m.position.z = -side * .15; d.add(m); root.add(d); return { d, side }; });
  return { root, open(k) { hole.visible = k > .02; for (const { d, side } of doors) { d.visible = true; d.rotation.x = -side * k * 1.9; } } };
}

export function createSky() {
  const scene = new THREE.Scene();
  scene.background = skyTexture([[0, '#C9A3DC'], [.38, '#F4AFC6'], [.68, '#FCCBB9'], [1, '#FFE3BC']]);
  scene.fog = new THREE.Fog('#FBC5BF', 16, 62);
  scene.add(new THREE.HemisphereLight('#FFF4F0', '#F3B9CF', 2.1));
  const sun = new THREE.DirectionalLight('#FFE3BE', 2.6); sun.position.set(6, 6, 7); scene.add(sun);
  const back = new THREE.DirectionalLight('#F7B4D6', 1.2); back.position.set(-6, 3, -6); scene.add(back);
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 120);

  // Clouds: instanced soft balls. `sea` scrolls below the plane, `drift` hangs in the air it falls through.
  const ball = new THREE.SphereGeometry(1, 18, 12), cloudMat = new THREE.MeshLambertMaterial({ color: '#FFF3F0', emissive: '#F7B9C6', emissiveIntensity: .22 });
  const o = new THREE.Object3D();
  const cloud = (list, x, y, z, s) => { const n = 5 + Math.floor(rnd() * 3); for (let i = 0; i < n; i++) { const a = (i / (n - 1) - .5) * 2, r = s * (.95 - .45 * Math.abs(a)) * (.8 + rnd() * .4); list.push([x + a * s * 1.35, y + r * .35 + rnd() * s * .15, z + (rnd() - .5) * s * .9, r]); } };
  const instanced = list => { const m = new THREE.InstancedMesh(ball, cloudMat, list.length); list.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.scale.set(r, r * .82, r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; scene.add(m); return m; };
  const SPAN = 64, sea = [];
  for (let z = 7; z > -44; z -= 3.4) for (let x = -SPAN / 2; x < SPAN / 2; x += 4) cloud(sea, x + rnd() * 2.4, DECK - 1.4 + rnd() * 1.1 + (z < -16 ? (-16 - z) * .035 : 0), z + rnd() * 2, 1.7 + rnd() * 1.2);
  const seaA = instanced(sea), seaB = instanced(sea);
  const drift = [];
  for (let i = 0; i < 46; i++) { const y = lerp(DECK - 5, END - 9, i / 45), far = rnd(), side = i % 2 ? 1 : -1; cloud(drift, side * (2.2 + far * 9), y, -3 - far * 15, .7 + rnd() * 1.3); }
  instanced(drift);

  const plane = createPlane(); scene.add(plane.root);
  const papers = { invite: createInvitation(), ticket: createTicket() };
  scene.add(papers.invite, papers.ticket);
  const fruits = Array.from({ length: 9 }, (_, i) => {
    const g = (i % 2 ? FRUITS.banana : FRUITS.strawberry).mini(), a = i / 9 * Math.PI * 2 + .4; g.scale.setScalar(i % 2 ? .62 : .58); scene.add(g);
    const side = Math.cos(a); // none straight above or below, where the words are
    return { g, delay: .1 + rnd() * .55, x: Math.abs(side) < .5 ? Math.sign(side) * .72 : side, y: Math.sin(a), z: -1.2 - rnd() * 1.6, spin: V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1), ph: rnd() * 6 };
  });
  const bits = 70, confetti = new THREE.InstancedMesh(new THREE.CircleGeometry(.055, 10), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), bits);
  const bitData = Array.from({ length: bits }, (_, i) => { confetti.setColorAt(i, new THREE.Color(['#EE8193', '#F7D47A', '#FFFFFF', '#C7A5DB', '#93BC9D'][i % 5])); return { x: (rnd() - .5) * 7, y: (rnd() - .5) * 9, z: -2.6 + rnd() * 2.2, d: rnd() * .9, ph: rnd() * 6 }; });
  confetti.frustumCulled = false; scene.add(confetti);

  // Where the papers rest: one above the other on phones, side by side on wide screens.
  // `free` is the part of the screen left between the title and the button, in pixels.
  const rest = { invite: { p: V(0, 0, 0), s: 1, r: 0 }, ticket: { p: V(0, 0, 0), s: 1, r: 0 }, w: 2, h: 3 }, DIST = 7;
  function resize(w, h, free) {
    camera.aspect = w / h; camera.fov = w / h < .8 ? 40 : 32; camera.updateProjectionMatrix();
    const H = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), W = H * camera.aspect, px = H / h, mid = (h / 2 - (free.top + free.bottom) / 2) * px, room = (free.bottom - free.top) * px;
    rest.w = W; rest.h = H;
    if (W / room > 1.25) {
      const s = Math.min(room / 2.05, W * .9 / 3.9);
      Object.assign(rest.invite, { s, r: .05 }); rest.invite.p.set(-1.13 * s, mid, 0); Object.assign(rest.ticket, { s, r: -.05 }); rest.ticket.p.set(.92 * s, mid - .1 * s, .12);
    } else {
      // The ticket overlaps only the invitation's empty bottom edge.
      const s = Math.min(room / 2.94, W * .9 / 2.12);
      Object.assign(rest.invite, { s, r: -.03 }); rest.invite.p.set(0, mid + .47 * s, 0); Object.assign(rest.ticket, { s, r: .04 }); rest.ticket.p.set(0, mid - .99 * s, .12);
    }
  }

  const cam = V(0, 0, 0), look = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
  const fallY = s => { const u = clamp(s / (HOLD - DROP - .3), 0, 1); return lerp(-.75, END, u * u * (3 - 2 * u)); };
  // `out` 0..1 lifts the papers past the camera when the visitor departs.
  function update(t, { out = 0, stamp = 0, still = false } = {}) {
    const live = still ? 0 : t, s = t - DROP, narrow = camera.aspect < .8 ? 1 : 0;
    // World scroll: fast while flying, then the plane pulls away.
    const scroll = t < DROP ? t * 5 : DROP * 5 + 1.2 * (1 - Math.exp(-s * 2)), off = scroll % SPAN;
    seaA.position.x = -off; seaB.position.x = SPAN - off; seaA.visible = seaB.visible = t < 6.2;
    // Plane.
    const enter = ease.outCubic(clamp(t / 2.1, 0, 1)), away = Math.max(0, s - .55);
    plane.root.visible = t < 5.4;
    plane.root.position.set(lerp(-9, 0, enter) + away * away * 5, Math.sin(live * 1.7) * .1 + away * .5, 0);
    plane.root.rotation.set(Math.sin(live * 1.2) * .05, 0, lerp(.12, .02, enter) + away * .06);
    plane.open(ease.outBack(clamp((t - DROP + .55) / .45, 0, 1), 1.2));
    // Papers: tumble, then swing to face the camera.
    const settle = clamp((t - (HOLD - 1.35)) / 1.2, 0, 1), k = settle <= 0 ? 0 : ease.outBack(settle, 1.1), baseY = fallY(s);
    for (const [name, i] of [['invite', 0], ['ticket', 1]]) {
      const g = papers[name], r = rest[name], d = s - i * .16; g.visible = d > 0 && out < 1; if (d <= 0) continue;
      const pop = clamp(d / .7, 0, 1), spread = ease.outCubic(pop) * (i ? .75 : -.6) * (narrow ? .8 : 1.2);
      a.set(.1 + spread, fallY(d) + (i ? -.35 : .35) * pop, .9 * pop);
      b.copy(r.p); b.y += END; if (!still) b.y += Math.sin(live * 1.5 + i * 1.3) * .035;
      g.position.lerpVectors(a, b, k);
      q.setFromEuler(e.set(d * (2.6 + i), d * (3.4 - i * 1.1), Math.sin(d * 3) * .5));
      q2.setFromEuler(e.set(still ? 0 : Math.sin(live * 1.1 + i) * .05, still ? 0 : Math.sin(live * .9 + i * 2) * .09, r.r)); g.quaternion.slerpQuaternions(q, q2, clamp(k, 0, 1));
      g.scale.setScalar(lerp(.12, .62, ease.outCubic(pop)) * (1 - k) + r.s * k);
      if (out) { const u = out * out; g.position.y += u * rest.h * 1.1; g.position.z += u * 2.4; g.rotateX(-u * 1.1); }
    }
    const mark = papers.ticket.userData.stamp; mark.visible = stamp > 0; if (stamp > 0) { mark.scale.setScalar(lerp(2.4, 1, ease.outCubic(clamp(stamp * 3, 0, 1)))); mark.material.opacity = clamp(stamp * 5, 0, 1); }
    if (stamp > 0 && !still) papers.ticket.scale.multiplyScalar(1 - .06 * Math.exp(-Math.max(0, stamp - .33) * 9) * (stamp > .33 ? 1 : 0));
    // Fruit and confetti fall along and float around the papers.
    for (const f of fruits) {
      const d = s - f.delay; f.g.visible = d > 0; if (d <= 0) continue;
      const u = ease.outCubic(clamp(d / 1.6, 0, 1)), wx = Math.min(rest.w * .47, 3.6), wy = rest.h * .36;
      f.g.position.set(.1 + f.x * u * wx, lerp(fallY(d), baseY, clamp(d / 3, 0, 1)) + f.y * u * wy + Math.sin(live * 1.2 + f.ph) * .12, f.z * u);
      f.g.rotation.set(d * f.spin.x * 1.4 + f.ph, d * f.spin.y * 1.4, d * f.spin.z * 1.4);
    }
    confetti.visible = s > 0;
    if (s > 0) { bitData.forEach((c, i) => { const u = ease.outCubic(clamp((s - c.d) / 1.4, 0, 1)); o.position.set(c.x * u * .8, baseY + c.y * u + Math.sin(live + c.ph) * .2, c.z * u); o.rotation.set(live * 2 + c.ph, live * 1.6 + c.ph, 0); o.scale.setScalar(s > c.d ? 1 : 0); o.updateMatrix(); confetti.setMatrixAt(i, o.matrix); }); confetti.instanceMatrix.needsUpdate = true; }
    // Camera: a tracking shot, a look at the belly, then the fall.
    const back1 = narrow ? 18.5 : 10.5, near = narrow ? 13.5 : 8;
    const dolly = smooth(t, 1.5, 2.7), follow = smooth(t, DROP + .35, DROP + 1.35);
    cam.set(lerp(1.5, 2.4, dolly), lerp(1.7, -2.3, dolly), lerp(back1, near, dolly)); look.set(lerp(-.5, -.1, dolly), lerp(.1, -.55, dolly), 0);
    a.set(0, baseY, DIST); cam.lerp(a, follow); b.set(0, baseY, 0); look.lerp(b, follow);
    camera.position.copy(cam); camera.up.set(Math.sin(live * .8) * .02 * (1 - k), 1, 0); camera.lookAt(look);
  }
  // White haze while the camera drops through the cloud deck.
  const deckAt = (() => { for (let s = 0; s < 5; s += .02) if (fallY(s) < DECK) return DROP + s; return 5; })();
  const haze = t => .82 * Math.exp(-(((t - deckAt) / .3) ** 2));
  return { scene, camera, update, resize, haze };
}
