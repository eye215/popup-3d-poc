// The intro film, drawn live: the brand's plane crosses a sunset cloud sea and opens its belly; a sealed envelope
// and the ticket to Korea fall through the clouds, turn to the viewer, the seal lifts and the invitation
// slides out. Everything is a function of the time `t`, so it can be skipped, held or checked anywhere.
import { ease } from '../common/style.js?v=mg-1';
import { THREE, clamp, lerp, smooth, random, cloudAtlas, createClouds, environment, gradientTexture, strawberry, banana, GOLD, IVORY } from './kit.js?v=op-2';
import { createPlane } from './plane.js?v=op-2';
import { createInvitation, createTicket, createEnvelope, CARD, TICKET } from './papers.js?v=op-2';

const DROP = 3.1, LAND = 6.3; // the hatch lets go; the envelope faces the viewer
export const HOLD = 8.3;      // everything is at rest
const DECK = -6, END = -34, DIST = 7;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createSky(renderer, picture) {
  const rnd = random(11), scene = new THREE.Scene();
  scene.environment = environment(renderer, ['#C3CDEB', '#FFE9DE', '#EBC9D2'], [[9, 6, 8, 9, 6, '#FFF3E2', 8], [-10, 7, 2, 6, 8, '#FFE3E6', 5], [2, 14, -4, 14, 5, '#EAF0FF', 4]]); scene.environmentIntensity = .85;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 40), new THREE.MeshBasicMaterial({ map: gradientTexture([[0, '#8FA6D4'], [.3, '#AEBBE0'], [.41, '#D2C6E0'], [.475, '#F2D3D6'], [.51, '#FCE7D8'], [.56, '#F6DAD8'], [.75, '#DCC6DC'], [1, '#B9B2D6']]), side: THREE.BackSide, depthWrite: false, toneMapped: false })); dome.renderOrder = -10; scene.add(dome);
  const sun = new THREE.DirectionalLight('#FFF1E0', 2.2), sunAt = V(5, 6.5, 7.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 5; Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 24 }); scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight('#FFD0D8', 1.3); rim.position.set(-7, 3, -6); scene.add(rim, rim.target);
  scene.add(new THREE.HemisphereLight('#F1F2FF', '#F6D9D6', .8));
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 320);

  // Clouds: a scrolling sea under the plane and single clouds in the air below it.
  const atlas = cloudAtlas(), SPAN = 130, sea = [];
  for (let z = 1; z > -95; z -= z > -30 ? 4.6 : 10) { const far = smooth(-z, 10, 95), step = lerp(5.6, 13, far); for (let x = -SPAN / 2; x < SPAN / 2; x += step) sea.push([x + rnd() * step * .7, DECK - 2.4 + rnd() * 1.6 - far * 1.5, z + rnd() * 3, lerp(9.5, 27, far) * (.8 + rnd() * .45), far * .8]); }
  const deck = createClouds(atlas, sea, { near: 2.4 }); deck.uniforms.span.value = SPAN; deck.renderOrder = -5; scene.add(deck);
  const drift = []; for (let i = 0; i < 34; i++) { const y = lerp(DECK - 7, END - 8, i / 33), far = rnd(), side = i % 2 ? 1 : -1; drift.push([side * (3 + far * 15), y, -5 - far * 30, 6 + rnd() * 5 + far * 9, .15 + far * .5]); }
  const air = createClouds(atlas, drift); air.renderOrder = -4; scene.add(air);
  // Wisps between the camera and the papers while they fall; they are gone before anything is read.
  const wisps = createClouds(atlas, Array.from({ length: 9 }, (_, i) => [(i % 2 ? 1 : -1) * (1.6 + rnd() * 1.6), lerp(DECK - 2, END + 9, i / 8), 2.2 + rnd() * 1.8, 3.6 + rnd() * 2, .1]), { near: 1.8 }); wisps.renderOrder = 8; scene.add(wisps);

  const plane = createPlane(); plane.root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); scene.add(plane.root);
  const envelope = createEnvelope(), ticket = createTicket(picture), invite = createInvitation(picture); scene.add(envelope, ticket, invite);
  const fruits = Array.from({ length: 7 }, (_, i) => { const g = i % 3 === 1 ? banana() : strawberry(), a = i / 7 * Math.PI * 2 + .3, c = Math.cos(a); scene.add(g); return { g, size: i % 3 === 1 ? .42 : .42, delay: .12 + rnd() * .7, x: Math.abs(c) < .55 ? Math.sign(c) * .8 : c, y: Math.sin(a), z: -1 - rnd() * 1.4, spin: V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1), ph: rnd() * 6 }; });
  const o = new THREE.Object3D(), N = 44, flecks = new THREE.InstancedMesh(new THREE.PlaneGeometry(.05, .05), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .2, metalness: .9 }), N), fd = Array.from({ length: N }, (_, i) => { flecks.setColorAt(i, new THREE.Color([GOLD, IVORY, '#E7B9BF', GOLD][i % 4])); return { x: (rnd() - .5) * 8, y: (rnd() - .5) * 11, z: -3 + rnd() * 2.2, d: rnd(), ph: rnd() * 6 }; }); flecks.frustumCulled = false; scene.add(flecks);

  // Resting places. `free` is the part of the screen between the title and the button, in pixels.
  const rest = { env: V(0, 0, 0), card: V(0, 0, 0), tick: V(0, 0, 0), s: 1, w: 2, h: 3, mid: 0, big: 1 };
  function resize(w, h, free) {
    camera.aspect = w / h; camera.fov = w / h < .8 ? 40 : 32; camera.updateProjectionMatrix();
    const H = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), W = H * camera.aspect, px = H / h, mid = (h / 2 - (free.top + free.bottom) / 2) * px, room = (free.bottom - free.top) * px;
    Object.assign(rest, { w: W, h: H, mid, big: Math.min(1.15, W * .84 / 2.1) });
    if (W / room > 1.25) { const s = rest.s = Math.min(room / 2.65, W * .88 / 4.5, 1.25), x = -1.2 * s; rest.env.set(x, mid - .6 * s, -.12); rest.card.set(x, mid + .3 * s, .16); rest.tick.set(1.08 * s, mid - .1 * s, .3); }
    else { const s = rest.s = Math.min(room / 2.96, W * .87 / TICKET.w); rest.env.set(0, mid - .75 * s, -.12); rest.card.set(0, mid + .455 * s, .16); rest.tick.set(0, mid - .985 * s, .42); }
  }

  const cam = V(0, 0, 0), look = V(0, 0, 0), a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
  const fall = s => { const u = clamp(s / (LAND - DROP), 0, 1); return lerp(-.8, END, u * u * (3 - 2 * u)); };
  function tumble(g, s, d, side, target, size, tilt, at, t, still) {
    // From the hatch, spinning, to `target` facing the viewer. Returns how settled it is.
    const pop = clamp(d / .8, 0, 1), k = clamp((t - at) / 1.1, 0, 1), u = k <= 0 ? 0 : ease.outBack(k, .9);
    a.set(.1 + side * ease.outCubic(pop) * .62, fall(d) - side * .5 * pop, .85 * pop); b.copy(target); b.y += END + (still ? 0 : Math.sin(t * 1.4 + side) * .03);
    g.position.lerpVectors(a, b, u); q.setFromEuler(e.set(d * 2.3 * side + .4, d * 2.6, Math.sin(d * 2.4) * .6));
    q2.setFromEuler(e.set(still ? 0 : Math.sin(t * 1.1 + side) * .045, still ? 0 : Math.sin(t * .8 + side * 2) * .1, tilt)); g.quaternion.slerpQuaternions(q, q2, clamp(u, 0, 1));
    g.scale.setScalar(lerp(.15, .58, ease.outCubic(pop)) * (1 - u) + size * u); return u;
  }
  // `out` 0..1 lifts the papers past the camera when the visitor departs; `stamp` = seconds since the stamp fell.
  function update(t, { out = 0, stamp = 0, still = false } = {}) {
    const live = still ? 0 : t, s = t - DROP, narrow = camera.aspect < .8;
    deck.uniforms.shift.value = (t < DROP ? t * 7 : DROP * 7 + 1.5 * (1 - Math.exp(-s * 2))); deck.visible = t < LAND; wisps.visible = t > DROP && t < LAND - .4;
    const enter = ease.outCubic(clamp(t / 2.4, 0, 1)), away = Math.max(0, s - .7);
    plane.root.visible = t < LAND - .5; plane.root.position.set(lerp(-7, 0, enter) + away * away * 6, lerp(-.5, 0, enter) + Math.sin(live * 1.5) * .07 + away * .6, 0); plane.root.rotation.set(lerp(.2, 0, enter) + Math.sin(live * 1.1) * .03, 0, lerp(.09, .03, enter) + away * .05);
    plane.update(live, ease.inOutCubic(clamp((t - DROP + .75) / .6, 0, 1)));

    const baseY = fall(s);
    envelope.visible = s > 0 && out < 1; ticket.visible = s > .18 && out < 1; invite.visible = t > LAND - .2 && out < 1;
    const open = ease.inOutCubic(clamp((t - LAND - .1) / .6, 0, 1)), slide = ease.inOutCubic(clamp((t - LAND - .5) / .75, 0, 1)), come = ease.inOutCubic(clamp((t - LAND - 1.15) / .8, 0, 1));
    if (envelope.visible) { c.set(0, rest.mid - .1, 0).lerp(rest.env, come); if (rest.env.x) c.x = lerp(rest.env.x * .5, rest.env.x, come); tumble(envelope, s, s, -1, c, lerp(rest.big, rest.s, come), lerp(-.03, 0, come), LAND - 1.05, t, still); envelope.userData.open(open); }
    if (ticket.visible) { c.copy(rest.tick); const wait = 1 - ease.outCubic(clamp((t - LAND - .9) / .9, 0, 1)); c.y -= wait * rest.h * .62; tumble(ticket, s, s - .18, 1, c, rest.s, .045, LAND - .95, t, still); }
    if (invite.visible) { // rides inside the envelope, then comes forward
      const k = envelope.scale.x; a.set(0, lerp(-.03, 1.28, slide), 0).multiplyScalar(k).applyQuaternion(envelope.quaternion).add(envelope.position); b.copy(rest.card); b.y += END + Math.sin(live * 1.3) * .025; invite.position.lerpVectors(a, b, come); invite.position.z += Math.sin(come * Math.PI) * .5;
      q2.setFromEuler(e.set(Math.sin(live) * .03 * come, Math.sin(live * .75 + 1) * .1 * come, -.025 * come)); invite.quaternion.slerpQuaternions(envelope.quaternion, q2, come); invite.scale.setScalar(lerp(.66 * k, rest.s, come));
    }
    if (out) for (const [g, d] of [[invite, 0], [ticket, .08], [envelope, .16]]) { const u = clamp((out - d) / .84, 0, 1) ** 2; g.position.y += u * rest.h * 1.25; g.position.z += u * 2; g.rotateX(-u * 1); }
    const mark = ticket.userData.stamp; mark.visible = stamp > 0; if (stamp > 0) { mark.scale.setScalar(lerp(2.6, 1, clamp(stamp / .16, 0, 1) ** 2)); mark.material.opacity = clamp(stamp / .1, 0, .92); if (stamp > .16 && !still) { const kick = Math.exp(-(stamp - .16) * 11); ticket.scale.multiplyScalar(1 - .05 * kick); ticket.rotateX(-.09 * kick); } }

    for (const f of fruits) { const d = s - f.delay; f.g.visible = d > 0; if (d <= 0) continue; const u = ease.outCubic(clamp(d / 1.7, 0, 1)); f.g.scale.setScalar(f.size * lerp(.4, 1, u)); f.g.position.set(.1 + f.x * u * Math.min(rest.w * .46, 4), lerp(fall(d), baseY, clamp(d / 3, 0, 1)) + f.y * u * rest.h * .38 + Math.sin(live * 1.1 + f.ph) * .1, f.z * u); f.g.rotation.set(d * f.spin.x * 1.1 + f.ph, d * f.spin.y * 1.1, d * f.spin.z * 1.1); }
    flecks.visible = s > 0; if (s > 0) { fd.forEach((f, i) => { const u = ease.outCubic(clamp((s - f.d) / 1.5, 0, 1)); o.position.set(f.x * u, baseY + f.y * u + Math.sin(live + f.ph) * .2, f.z * u); o.rotation.set(live * 1.8 + f.ph, live * 1.3 + f.ph, 0); o.scale.setScalar(s > f.d ? 1 : 0); o.updateMatrix(); flecks.setMatrixAt(i, o.matrix); }); flecks.instanceMatrix.needsUpdate = true; }

    // Camera: front quarter fly-past, round to the belly, then down with the envelope.
    const turn = smooth(t, 1.3, 2.9), follow = smooth(t, DROP + .3, DROP + 1.4), far = narrow ? lerp(1.75, 2.05, turn) : 1.05;
    cam.set(lerp(9.2, 3.4, turn), lerp(1.7, -2.7, turn), lerp(8.2, 8.6, turn)).multiplyScalar(far); look.set(lerp(-.1, 0, turn), lerp(narrow ? -.3 : -.1, -.5, turn), 0);
    a.set(0, baseY, DIST); cam.lerp(a, follow); b.set(0, baseY, 0); look.lerp(b, follow); camera.position.copy(cam); camera.up.set(Math.sin(live * .7) * .03 * (1 - follow), 1, 0); camera.lookAt(look);
    dome.position.copy(camera.position); sun.target.position.copy(look); sun.position.copy(look).add(sunAt); rim.target.position.copy(look); rim.position.copy(look).add(a.set(-7, 3, -6));
  }
  const deckAt = (() => { for (let s = 0; s < 5; s += .02) if (fall(s) < DECK - 1) return DROP + s; return 5; })();
  return { scene, camera, update, resize, haze: t => .8 * Math.exp(-(((t - deckAt) / .26) ** 2)) };
}
