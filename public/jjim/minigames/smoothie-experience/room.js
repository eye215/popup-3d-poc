// The popup's front yard: the visitor lands here by parachute and dresses up on the round stage.
import { THREE, PALETTE, clay, roundedBox, roundedDisc, contactShadow, ease } from '../common/style.js?v=mg-1';
import { FRUITS } from '../harvest/fruits.js?v=mg-2';
import { signTexture } from './papers.js?v=op-1';
import { skyTexture } from './sky.js?v=op-1';

const clamp = THREE.MathUtils.clamp;
export function createRoom() {
  const scene = new THREE.Scene();
  scene.background = skyTexture([[0, '#F6C3D6'], [.55, '#FFE2DD'], [1, '#FFF0DC']]);
  scene.fog = new THREE.Fog('#FFE6DD', 14, 30);
  scene.add(new THREE.HemisphereLight('#FFFAF6', '#F0D6E4', 1.75));
  const key = new THREE.DirectionalLight('#FFF3E6', 2.0); key.position.set(2.6, 5.5, 4.5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 6;
  Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 4, bottom: -2, near: 1, far: 14 }); scene.add(key);
  const rim = new THREE.DirectionalLight('#E3D0FA', .8); rim.position.set(-4, 3, -3); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(28, 1, .1, 60);

  const add = (geo, m, x = 0, y = 0, z = 0, parent = scene) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const cream = clay('#FFF6EA'), pink = clay('#F6B4C4'), berry = clay(PALETTE.berry), white = clay('#FFFFFF'), yellow = clay(PALETTE.banana);
  add(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), clay('#FBDCDF', { bump: 0 }), 0, -.26, 0);
  add(roundedDisc(1.15, .16), cream, 0, -.08, 0); add(roundedDisc(1.4, .14), pink, 0, -.2, 0);
  // Shop front.
  const shop = new THREE.Group(); shop.position.set(0, -.26, -3.3); shop.scale.setScalar(.72); scene.add(shop);
  add(roundedBox(4.6, 3.1, .7, .16), cream, 0, 1.55, 0, shop);
  add(roundedBox(4.9, .22, 1, .1), pink, 0, 3.12, 0, shop);
  add(roundedBox(1.25, 1.95, .12, .06), berry, 0, .97, .36, shop); add(roundedBox(1, 1.66, .1, .05), clay('#FFE7B8', { emissive: '#FFD98A', emissiveIntensity: .35, bump: 0 }), 0, .88, .4, shop);
  for (const x of [-1.5, 1.5]) { add(roundedBox(1.1, 1.05, .1, .05), pink, x, 1.12, .36, shop); add(roundedBox(.92, .87, .1, .04), clay('#FFEFC9', { emissive: '#FFDF9E', emissiveIntensity: .3, bump: 0 }), x, 1.12, .39, shop); }
  const n = 11, sw = 4.7 / n;
  for (let i = 0; i < n; i++) { const g = new THREE.Group(); g.position.set((i - (n - 1) / 2) * sw, 2.28, .35); g.rotation.x = .5; shop.add(g); const m = i % 2 ? white : berry; add(new THREE.BoxGeometry(sw, .05, .62), m, 0, 0, .31, g); add(new THREE.CylinderGeometry(sw / 2, sw / 2, .05, 20), m, 0, 0, .62, g); }
  add(new THREE.PlaneGeometry(2.72, .59), new THREE.MeshBasicMaterial({ map: signTexture(), transparent: true, toneMapped: false }), 0, 2.72, .43, shop);
  add(roundedBox(3, .66, .1, .05), white, 0, 2.72, .36, shop);
  shop.traverse(o => { o.castShadow = o.receiveShadow = false; }); // keeps the front bright behind the character
  // Big fruit guarding the stage.
  const fruit = (kind, x, z, s, tilt) => { const g = FRUITS[kind].mini(); g.position.set(x, -.26 + s * .5, z); g.scale.setScalar(s); g.rotation.z = tilt; scene.add(g); const c = contactShadow(s * 1.3, s * 1.1, .3); c.position.set(x, -.25, z); scene.add(c); g.userData = { c, x, s }; return g; };
  const decor = [fruit('strawberry', -1.55, -1.05, 1.05, .12), fruit('banana', 1.62, -1.05, 1.1, .45), fruit('strawberry', 1.25, -1.5, .6, -.2), fruit('strawberry', -2.35, -.6, .62, .25)];

  // Parachute: striped dome and strings.
  const chute = new THREE.Group(); scene.add(chute);
  const dome = 10; for (let i = 0; i < dome; i++) { const g = new THREE.SphereGeometry(.95, 6, 12, i / dome * Math.PI * 2, Math.PI * 2 / dome, 0, Math.PI * .42), m = add(g, new THREE.MeshStandardMaterial({ color: i % 2 ? '#FFF8EF' : PALETTE.berry, side: THREE.DoubleSide, roughness: .8 }), 0, 1.75, 0, chute); m.scale.y = .8; }
  const pts = []; for (let i = 0; i < dome; i++) { const a = i / dome * Math.PI * 2, r = .95 * Math.sin(Math.PI * .42); pts.push(Math.cos(a) * r, 1.75 + .95 * .8 * Math.cos(Math.PI * .42), Math.sin(a) * r, 0, .72, 0); }
  chute.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)), new THREE.LineBasicMaterial({ color: '#C98FA3' })));
  const shade = contactShadow(1, .9, .34); shade.position.y = .012; scene.add(shade);

  const actor = new THREE.Group(); scene.add(actor);
  let character = null, joy = 0;
  function resize(w, h, free) {
    camera.aspect = w / h;
    const fw = free.right - free.left, fh = free.bottom - free.top, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(1.2 / (fh / h * tan), .72 / (fw / h * tan)), focus = .8;
    const slim = fw / fh < 1; for (const g of decor) { const { c, x, s } = g.userData, k = slim ? .62 : 1; g.position.x = c.position.x = x * k; g.scale.setScalar(s * (slim ? .72 : 1)); g.position.y = -.26 + g.scale.x * .5; }
    camera.position.set(0, focus + dist * .12, dist); camera.lookAt(0, focus, 0);
    camera.setViewOffset(w, h, w / 2 - (free.left + free.right) / 2, h / 2 - (free.top + free.bottom) / 2, w, h); camera.updateProjectionMatrix();
  }
  const FALL = 1.7;
  // `t` seconds since the haze cleared; the character touches down at FALL.
  function update(t, dt, yaw, still) {
    const u = still ? 1 : clamp(t / FALL, 0, 1), y = 3.6 * (1 - u) ** 1.35, after = Math.max(0, t - FALL);
    actor.position.y = y; actor.rotation.set(0, yaw, Math.sin(t * 3) * .09 * (1 - u));
    const squash = u < 1 || still ? 0 : Math.exp(-after * 7) * Math.cos(after * 17) * .16; actor.scale.set(1 + squash * .6, 1 - squash, 1 + squash * .6);
    const gone = still ? 1 : clamp(after / 1, 0, 1); chute.visible = gone < 1; chute.position.set(gone * gone * 1.2, y + ease.outCubic(gone) * .2 + gone * gone * 4.5, -gone); chute.rotation.z = Math.sin(t * 3) * .09 * (1 - u) - gone * .4;
    shade.material.opacity = .34 * clamp(1 - y / 2.5, 0, 1);
    decor.forEach((g, i) => { if (!still) g.rotation.y = Math.sin(t * .8 + i) * .15; });
    // Happy hops with a smile. (Raised arms stretch this model's sleeves, so no wave or cheer.)
    joy = Math.max(0, joy - dt); character?.animate('stand', false, dt, still);
    if (joy > 0) { character.setExpression('happy'); if (!still) actor.position.y += Math.abs(Math.sin(joy * 7)) * .09 * Math.min(1, joy * 2); }
    return { landed: u >= 1 };
  }
  return { scene, camera, resize, update, cheer(seconds = 1.8) { joy = seconds; }, set character(c) { character = c; actor.add(c.root); } };
}
