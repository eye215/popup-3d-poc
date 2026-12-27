// The intro film, drawn live: the brand's plane crosses a sunset cloud sea and opens its belly; the sealed
// invitation falls through the clouds and turns to the viewer. It then waits for its seal to be pressed.
// Everything is a function of the time `t` (and of `open`, the seconds since the seal was pressed).
import { ease } from '../common/style.js?v=mg-1';
import { THREE, clamp, lerp, smooth, random, cloudAtlas, createClouds, environment, gradientTexture, strawberry, banana, GOLD, IVORY } from './kit.js?v=op-10';
import { createFolder, FOLDER, LEAVE, OPENED, shutting } from './papers.js?v=op-10';

// Before the map, the plane is the one that stands on the map.
const { createPlane } = await import(new URLSearchParams(location.search).get('for') === 'map' ? './plane-map.js?v=1' : './plane.js?v=op-10');

const DROP = 3.1, LAND = 6.3; // the hatch lets go; the invitation faces the viewer
export const HOLD = 6.7;      // everything is at rest
const DECK = -6, END = -34, DIST = 7;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createSky(renderer, big, density) {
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
  const folder = createFolder(big, density); scene.add(folder);
  const fruits = Array.from({ length: 7 }, (_, i) => { const g = i % 3 === 1 ? banana() : strawberry(), a = i / 7 * Math.PI * 2 + .3, c = Math.cos(a); g.traverse(m => { m.castShadow = false; }); scene.add(g); return { g, size: i % 3 === 1 ? .42 : .42, delay: .12 + rnd() * .7, x: Math.abs(c) < .55 ? Math.sign(c) * .8 : c, y: Math.sin(a), z: -1 - rnd() * 1.4, spin: V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1), ph: rnd() * 6 }; });
  const o = new THREE.Object3D(), N = 44, flecks = new THREE.InstancedMesh(new THREE.PlaneGeometry(.05, .05), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .2, metalness: .9 }), N), fd = Array.from({ length: N }, (_, i) => { flecks.setColorAt(i, new THREE.Color([GOLD, IVORY, '#E7B9BF', GOLD][i % 4])); return { x: (rnd() - .5) * 8, y: (rnd() - .5) * 11, z: -3 + rnd() * 2.2, d: rnd(), ph: rnd() * 6 }; }); flecks.frustumCulled = false; scene.add(flecks);

  // Resting places. `free` is the part of the screen between the title and the button, in pixels.
  const rest = { s: 1, w: 2, h: 3, mid: 0 };
  function resize(w, h, free) {
    camera.aspect = w / h; camera.fov = w / h < .8 ? 40 : 32; camera.updateProjectionMatrix();
    const H = 2 * DIST * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), W = H * camera.aspect, px = H / h, mid = (h / 2 - (free.top + free.bottom) / 2) * px, room = (free.bottom - free.top) * px;
    Object.assign(rest, { w: W, h: H, mid, s: Math.min(room * .94 / (FOLDER.h * 2), W * .93 / FOLDER.w, 1.75) });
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
  // `leave` = seconds since the visitor pressed the button; LEAVE in papers.js has the beats.
  function update(t, { open = 0, leave = 0, still = false } = {}) {
    const live = still ? 0 : t, s = t - DROP, narrow = camera.aspect < .8;
    deck.uniforms.shift.value = (t < DROP ? t * 7 : DROP * 7 + 1.5 * (1 - Math.exp(-s * 2))); deck.visible = t < LAND; wisps.visible = t > DROP && t < LAND - .4;
    const enter = ease.outCubic(clamp(t / 2.4, 0, 1)), away = Math.max(0, s - .7);
    plane.root.visible = t < LAND - .5; plane.root.position.set(lerp(-7, 0, enter) + away * away * 6, lerp(-.5, 0, enter) + Math.sin(live * 1.5) * .07 + away * .6, 0); plane.root.rotation.set(lerp(.2, 0, enter) + Math.sin(live * 1.1) * .03, 0, lerp(.09, .03, enter) + away * .05);
    plane.update(live, ease.inOutCubic(clamp((t - DROP + .75) / .6, 0, 1)));

    const baseY = fall(s);
    const melt = clamp((leave - LEAVE.melt) / .8, 0, 1); folder.visible = s > 0 && melt < 1;
    if (folder.visible) {
      const u = ease.inOutCubic(clamp((open - .35) / 1, 0, 1)) * (1 - shutting(leave)); c.set(0, rest.mid - u * FOLDER.h / 2 * rest.s, 0); tumble(folder, s, s, -1, c, rest.s, lerp(-.035, 0, u), LAND - 1.05, t, still);
      const w = (t - LAND) % 1.8; folder.userData.open(open, still || t < LAND || open ? 0 : Math.max(0, Math.sin(w * 7)) * Math.exp(-w * 2.2), leave);
      // The shut card spins down into the little plane that takes its place.
      if (melt) { const k = ease.inOutCubic(melt); folder.scale.multiplyScalar(1 - k * .97); folder.rotateX(-k * 1.2); folder.rotateZ(k * .5); }
    }
    if (leave > LEAVE.melt) {
      const grow = ease.outBack(clamp((leave - LEAVE.melt - .3) / .7, 0, 1), 1.2), f = clamp((leave - LEAVE.fly) / (LEAVE.gone - LEAVE.fly), 0, 1), size = Math.min(rest.w * .74, 3.4) / 7, go = f * f * (1.6 - .6 * f);
      plane.root.visible = grow > 0; plane.root.scale.setScalar(size * grow * (1 - go * .35)); plane.root.position.set(go * (rest.w / 2 + size * 4), baseY + rest.mid + Math.sin(live * 2) * .03 + go * rest.h * .1, .3 - go * .6); plane.root.rotation.set(.12 - go * .1, -.22 + go * .16, .05 + Math.sin(f * Math.PI) * .07); plane.update(live, 0);
    } else plane.root.scale.setScalar(1);

    for (const f of fruits) { const d = s - f.delay; f.g.visible = d > 0; if (d <= 0) continue; const u = ease.outCubic(clamp(d / 1.7, 0, 1)); f.g.scale.setScalar(f.size * lerp(.4, 1, u)); f.g.position.set(.1 + f.x * u * Math.min(rest.w * .46, 4), lerp(fall(d), baseY, clamp(d / 3, 0, 1)) + f.y * u * rest.h * .38 + Math.sin(live * 1.1 + f.ph) * .1, f.z * u); f.g.rotation.set(d * f.spin.x * 1.1 + f.ph, d * f.spin.y * 1.1, d * f.spin.z * 1.1); }
    flecks.visible = s > 0; if (s > 0) { fd.forEach((f, i) => { const u = ease.outCubic(clamp((s - f.d) / 1.5, 0, 1)); o.position.set(f.x * u, baseY + f.y * u + Math.sin(live + f.ph) * .2, f.z * u); o.rotation.set(live * 1.8 + f.ph, live * 1.3 + f.ph, 0); o.scale.setScalar(s > f.d ? 1 : 0); o.updateMatrix(); flecks.setMatrixAt(i, o.matrix); }); flecks.instanceMatrix.needsUpdate = true; }

    // Camera: front quarter fly-past, round to the belly, then down with the invitation.
    const turn = smooth(t, 1.3, 2.9), follow = smooth(t, DROP + .3, DROP + 1.4), far = narrow ? lerp(1.75, 2.05, turn) : 1.05;
    cam.set(lerp(9.2, 3.4, turn), lerp(1.7, -2.7, turn), lerp(8.2, 8.6, turn)).multiplyScalar(far); look.set(lerp(-.1, 0, turn), lerp(narrow ? -.3 : -.1, -.5, turn), 0);
    a.set(0, baseY, DIST); cam.lerp(a, follow); b.set(0, baseY, 0); look.lerp(b, follow); camera.position.copy(cam); camera.up.set(Math.sin(live * .7) * .03 * (1 - follow), 1, 0); camera.lookAt(look);
    dome.position.copy(camera.position); sun.target.position.copy(look); sun.position.copy(look).add(sunAt); rim.target.position.copy(look); rim.position.copy(look).add(a.set(-7, 3, -6));
  }
  const deckAt = (() => { for (let s = 0; s < 5; s += .02) if (fall(s) < DECK - 1) return DROP + s; return 5; })();
  // Where the seal is on screen, 0..1 from the top left, and its radius as a share of the height.
  const sealAt = () => { folder.updateWorldMatrix(true, true); folder.userData.seal.getWorldPosition(a).project(camera); return { x: a.x / 2 + .5, y: .5 - a.y / 2, r: .14 * rest.s / rest.h }; };
  // A material's first drawing can stop a phone for a second, so everything is drawn once under the loading cover:
  // first all of it together, then the moments that change it.
  function rehearsal(still) {
    const shot = () => renderer.render(scene, camera);
    const all = () => { update(HOLD, { still }); const was = []; scene.traverse(m => { was.push([m, m.visible, m.frustumCulled]); m.visible = true; m.frustumCulled = false; }); shot(); for (const [m, v, f] of was) { m.visible = v; m.frustumCulled = f; } };
    return [all, ...[[1], [DROP + .1], [HOLD, OPENED], [HOLD, OPENED, LEAVE.torn - .1], [HOLD, OPENED, LEAVE.fly]].map(([t, open = 0, leave = 0]) => () => { update(t, { open, leave, still }); shot(); })];
  }
  return { scene, camera, update, resize, sealAt, rehearsal, clouds: deckAt, haze: t => .8 * Math.exp(-(((t - deckAt) / .26) ** 2)) };
}
