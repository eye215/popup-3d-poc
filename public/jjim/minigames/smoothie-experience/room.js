// The dressing room: a poster-like photo studio in warm ivory, with the brand on the wall.
import { ease, contactShadow } from '../common/style.js?v=mg-1';
import { THREE, clamp, canvasTexture, environment, strawberry, banana, IVORY, GOLD } from './kit.js?v=op-10';
import { drawBrand } from './brand.js?v=op-10';

export function createRoom(renderer) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#F4E3DD');
  scene.environment = environment(renderer, ['#FFFDFB', '#FBF0EB', '#F0DAD4'], [[4, 7, 6, 6, 5, '#FFFFFF', 7], [-7, 4, 4, 3, 8, '#FFFFFF', 5], [0, 10, 0, 8, 8, '#FFFFFF', 3]]); scene.environmentIntensity = .6;
  scene.add(new THREE.HemisphereLight('#FFFFFF', '#F6E2DC', 1.1));
  const key = new THREE.DirectionalLight('#FFF6EA', 2.1); key.position.set(2.4, 5.2, 4.6); key.castShadow = true; key.shadow.mapSize.set(1536, 1536); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 9; Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 4, bottom: -2.4, near: 1, far: 15 }); scene.add(key);
  const rim = new THREE.DirectionalLight('#FFFFFF', .9); rim.position.set(-3.5, 3.5, -3); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 60);
  const add = (g, m, x = 0, y = 0, z = 0, shadow = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; scene.add(o); return o; };
  // Seamless sweep: floor curving up into the wall. Unlit colour with a shadow-only layer keeps it flat and clean.
  const wall = canvasTexture(1024, 1024, (g, w) => { g.fillStyle = '#F1DDD8'; g.fillRect(0, 0, w, w); const l = g.createRadialGradient(w / 2, w * .5, 10, w / 2, w * .5, w * .42); l.addColorStop(0, '#FBF1EB'); l.addColorStop(1, 'rgba(251,241,235,0)'); g.fillStyle = l; g.fillRect(0, 0, w, w); });
  const pts = [[0, 8]]; for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI / 2; pts.push([1.6 - Math.cos(a) * 1.6, -1.4 - Math.sin(a) * 1.6]); } pts.push([12, -3]);
  const sweep = new THREE.PlaneGeometry(1, 1, 1, pts.length - 1), p = sweep.attributes.position; for (let i = 0; i < pts.length; i++) for (let j = 0; j < 2; j++) p.setXYZ(i * 2 + j, j ? 16 : -16, pts[pts.length - 1 - i][0], pts[pts.length - 1 - i][1]); sweep.computeVertexNormals();
  add(sweep, new THREE.MeshBasicMaterial({ map: wall, toneMapped: false }), 0, -.2, 0, false).receiveShadow = false;
  const shade = add(sweep, new THREE.ShadowMaterial({ color: '#8A5A5C', opacity: .22 }), 0, -.198, .004, false); shade.renderOrder = 1;
  const word = canvasTexture(1600, 320, (g, w, h) => drawBrand(g, w / 2, h / 2, w - 30, '#C9979E'));
  const letters = add(new THREE.PlaneGeometry(3.2, .64), new THREE.MeshBasicMaterial({ map: word, transparent: true, toneMapped: false, depthWrite: false }), 0, 1.75, -2.7, false); letters.receiveShadow = false;
  // Stage: two lacquered discs with rounded rims.
  const disc = (r, h, b) => { const l = [new THREE.Vector2(0, 0), new THREE.Vector2(r - b, 0)]; for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI / 2; l.push(new THREE.Vector2(r - b + Math.cos(a) * b, b + Math.sin(a) * b)); } for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI / 2; l.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); } l.push(new THREE.Vector2(0, h)); return new THREE.LatheGeometry(l, 96); };
  const gloss = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .8, clearcoatRoughness: .15 });
  add(disc(1.12, .1, .02), gloss('#F0CFCF'), 0, -.2, 0); add(disc(.9, .1, .02), gloss(IVORY), 0, -.1, 0); add(new THREE.TorusGeometry(.9, .009, 12, 128).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .22 }), 0, -.095, 0, false);
  // A slim arch behind the visitor and a few fruits as still life: [kind, x, y, z, size, rx, ry, rz].
  { const o = new THREE.Shape(), W = .84, H = 1.18; o.moveTo(-W, 0); o.lineTo(-W, H - .2); o.absarc(0, H - .2, W, Math.PI, 0, true); o.lineTo(W, 0); o.closePath(); add(new THREE.ExtrudeGeometry(o, { depth: .1, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 5, curveSegments: 64 }), new THREE.MeshPhysicalMaterial({ color: '#F6DEDC', roughness: .4, clearcoat: .4 }), 0, -.2, -1.75).name = 'arch'; }
  const pearl = new THREE.MeshPhysicalMaterial({ color: '#FFF8F3', roughness: .16, clearcoat: 1, sheen: .6, sheenColor: '#F6C9D0' }); const pearls = [[-1.22, -.04, .12, .15], [1.32, -.09, .2, .1], [-1.52, -.1, .3, .09]].map(([x, y, z, r]) => ({ g: add(new THREE.SphereGeometry(r, 40, 28), pearl, x, y, z), x }));
  const pile = [['s', -1.36, .2, -.5, .82, .15, .5, .25], ['s', 1.34, .08, -.35, .62, .2, -.5, -.3], ['b', 1.62, .12, -.8, .8, .1, .5, .5]].map(([k, x, y, z, s, a, b, c]) => { const g = k === 's' ? strawberry() : banana(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.set(a, b, c); scene.add(g); return { g, x, s }; });

  // Parachute: ten fabric gores with scalloped hem, and lines to the shoulders.
  const chute = new THREE.Group(); scene.add(chute);
  { const G = 10, R = 1.02, U = 9, T = 12; for (let k = 0; k < G; k++) { const pos = [], idx = []; for (let i = 0; i <= T; i++) for (let j = 0; j <= U; j++) { const f = i / T * Math.PI * .47, w = j / U, a = (k + w) / G * Math.PI * 2, puff = 1 + .09 * Math.sin(w * Math.PI) * Math.sin(f), hem = i === T ? .05 * Math.sin(w * Math.PI) : 0; pos.push(Math.sin(f) * Math.cos(a) * R * puff, 1.72 + Math.cos(f) * R * .78 * puff + hem, Math.sin(f) * Math.sin(a) * R * puff); } for (let i = 0; i < T; i++) for (let j = 0; j < U; j++) { const a = i * (U + 1) + j, b = a + U + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: k % 2 ? IVORY : '#E9BFC4', roughness: .6, side: THREE.DoubleSide })); m.castShadow = true; chute.add(m); }
    const l = []; for (let k = 0; k < G; k++) { const a = k / G * Math.PI * 2; l.push(Math.cos(a) * R, 1.8, Math.sin(a) * R, Math.cos(a) > 0 ? .13 : -.13, .62, -.05); } chute.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3)), new THREE.LineBasicMaterial({ color: '#B08C7C' }))); }
  const blob = contactShadow(.95, .8, .34, '#7A4A4A'); blob.position.y = .006; scene.add(blob);

  const actor = new THREE.Group(); scene.add(actor); let character = null, joy = 0;
  function resize(w, h, free) {
    camera.aspect = w / h; const fw = free.right - free.left, fh = free.bottom - free.top, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(1.12 / (fh / h * tan), .82 / (fw / h * tan)), focus = .82;
    camera.position.set(0, focus + dist * .07, dist); camera.lookAt(0, focus, 0); camera.setViewOffset(w, h, w / 2 - (free.left + free.right) / 2, h / 2 - (free.top + free.bottom) / 2, w, h); camera.updateProjectionMatrix();
    // The name always spans the free width, above the head; the fruit moves in on narrow screens.
    const seen = 2 * (dist + 2.7) * tan * fw / h; const sc = clamp(seen * .66 / 3.2, .3, 1); letters.scale.setScalar(sc); letters.position.y = .82 - .19 + (dist + 2.7) * tan * fh / h * .83;
    const k = fw / fh < 1 ? .66 : 1; for (const f of pile) { f.g.position.x = f.x * k; f.g.scale.setScalar(f.s * (k < 1 ? .74 : 1)); } for (const f of pearls) f.g.position.x = f.x * (k < 1 ? .74 : 1);
  }
  const FALL = 1.8;
  // `t` seconds since the haze cleared; the character touches down at FALL.
  function update(t, dt, yaw, still) {
    const u = still ? 1 : clamp(t / FALL, 0, 1), y = 3.4 * (1 - u) ** 1.4, after = Math.max(0, t - FALL), sway = Math.sin(t * 2.6) * .1 * (1 - u);
    actor.position.y = y; actor.rotation.set(0, yaw, sway); const squash = u < 1 || still ? 0 : Math.exp(-after * 7) * Math.cos(after * 17) * .15; actor.scale.set(1 + squash * .6, 1 - squash, 1 + squash * .6);
    const gone = still ? 1 : clamp(after / .9, 0, 1); chute.visible = gone < 1; chute.position.set(gone * gone * 1.4, y + gone * gone * 4.5, -gone); chute.rotation.z = sway - gone * .4;
    blob.material.opacity = .34 * clamp(1 - y / 2.2, 0, 1);
    // Happy hops with a smile. (Raised arms stretch this model's sleeves, so no wave or cheer.)
    joy = Math.max(0, joy - dt); character?.animate('stand', false, dt, still);
    if (joy > 0) { character?.setExpression('happy'); if (!still) actor.position.y += Math.abs(Math.sin(joy * 7)) * .09 * Math.min(1, joy * 2); }
    return { landed: u >= 1 };
  }
  return { scene, camera, resize, update, cheer(seconds = 1.8) { joy = seconds; }, set character(c) { character = c; actor.add(c.root); } };
}
