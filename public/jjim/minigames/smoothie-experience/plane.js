// The brand's plane: a full airliner, lofted from cross sections, with painted livery and glossy lacquer. Nose at +x.
import { THREE, clamp, lerp, smooth, canvasTexture, DEEP, GOLD } from './kit.js?v=op-10';
import { drawBrand } from './brand.js?v=op-10';

const L = 7, NOSE = 3.4, R = .47;
const profile = x => { // radius and centre height along the hull
  const f = clamp((x - (NOSE - 1.35)) / 1.35, 0, 1), t = clamp((-.55 - x) / (L - NOSE - .55), 0, 1);
  return { r: R * Math.pow(Math.max(0, 1 - Math.pow(f, 2.1)), .58) * (1 - .9 * Math.pow(t, 1.75)), y: -.1 * f * f + .3 * Math.pow(t, 1.7) };
};
function hull() {
  const N = 110, M = 56, pos = [], uv = [], idx = [];
  for (let i = 0; i <= N; i++) { const k = i / N, x = NOSE - L * (1 - Math.cos(k * Math.PI)) / 2, { r, y } = profile(x); for (let j = 0; j <= M; j++) { const a = j / M * Math.PI * 2; pos.push(x, y + Math.cos(a) * r, Math.sin(a) * r); uv.push((x - NOSE + L) / L, 1 - j / M); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // Close the shading seam where the ring wraps round.
  const n = g.attributes.normal; for (let i = 0; i <= N; i++) { const a = i * (M + 1), b = a + M; const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
function livery() {
  const W = 2240, H = 1024, X = x => (x - NOSE + L) / L * W;
  return canvasTexture(W, H, g => {
    g.fillStyle = '#FFFDFB'; g.fillRect(0, 0, W, H);
    // Pearl body melting into rose at the tail, closed by one champagne hairline. Mirrored for the far side.
    for (const m of [0, 1]) { g.save(); if (m) { g.translate(0, H); g.scale(1, -1); }
      const sweep = d => { g.beginPath(); g.moveTo(-10, -10); g.lineTo(X(-1.7) + d, -10); g.bezierCurveTo(X(-1.75) + d, 200, X(-2.1) + d, 380, X(-2.7) + d, 520); g.lineTo(-10, 520); g.closePath(); };
      g.fillStyle = GOLD; sweep(9); g.fill(); const l = g.createLinearGradient(0, 0, X(-1.6), 0); l.addColorStop(0, '#D592A0'); l.addColorStop(1, '#F1CFD2'); g.fillStyle = l; sweep(0); g.fill();
      for (let x = -1.25; x < 2.1; x += .128) { g.fillStyle = '#E3DEDF'; g.beginPath(); g.roundRect(X(x) - 10, 291, 20, 29, 9); g.fill(); g.fillStyle = '#4C4757'; g.beginPath(); g.roundRect(X(x) - 7, 294, 14, 23, 6); g.fill(); }
      g.strokeStyle = 'rgba(90,60,80,.32)'; g.lineWidth = 2.5; for (const x of [2.24, -1.45]) { g.beginPath(); g.roundRect(X(x) - 19, 262, 38, 98, 9); g.stroke(); }
      g.fillStyle = '#2B2835'; for (const pts of [[[2.79, 12], [2.95, 12], [2.955, 88], [2.80, 82]], [[2.785, 94], [2.95, 101], [2.90, 165], [2.76, 150]], [[2.745, 156], [2.885, 172], [2.80, 200], [2.69, 176]]]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), y) : g.moveTo(X(x), y)); g.closePath(); g.fill(); }
      g.restore(); }
    // Name above the windows, readable from both sides.
    drawBrand(g, X(1.02), 200, 640, DEEP); g.save(); g.translate(X(1.02), H - 200); g.rotate(Math.PI); drawBrand(g, 0, 0, 640, DEEP); g.restore();
  });
}
// Loft through aerofoil sections: { p:[x,y,z] leading edge, c: chord, t: thickness, n:[x,y,z] thickness direction }.
function foil(sections, M = 28) {
  const pos = [], uv = [], idx = [], S = sections.length, row = 2 * M + 1;
  const half = u => 5 * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u ** 3 - .1036 * u ** 4);
  sections.forEach(({ p, c, t, n }, s) => { for (let j = 0; j <= 2 * M; j++) { const a = Math.abs(j - M) / M, u = a * a, h = half(u) * t * c * (j < M ? 1 : -1) * (j < M ? 1.15 : .75); pos.push(p[0] - u * c, p[1] + n[1] * h, p[2] + n[2] * h); uv.push(1 - u, s / (S - 1)); } });
  for (let s = 0; s < S - 1; s++) for (let j = 0; j < 2 * M; j++) { const a = s * row + j, b = a + row; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

export function createPlane() {
  const root = new THREE.Group(), lacquer = o => new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .32, clearcoat: 1, clearcoatRoughness: .08, side: THREE.DoubleSide, ...o });
  const add = (g, m, parent = root) => { const o = new THREE.Mesh(g, m); parent.add(o); return o; };
  const white = lacquer({ color: '#F7F4F3' }), rose = lacquer({ color: '#E9BFC4' }), pearl = lacquer({ color: '#FBF7F4' }), metal = new THREE.MeshStandardMaterial({ color: '#E6CFAE', metalness: 1, roughness: .18 }), dark = new THREE.MeshStandardMaterial({ color: '#23202E', roughness: .5 });
  add(hull(), lacquer({ map: livery() }));
  for (const s of [1, -1]) {
    const S = (x, y, z, c, t, a = 0) => ({ p: [x, y, s * z], c, t, n: [0, Math.cos(a), -s * Math.sin(a)] });
    // Main wing: swept, cranked, bending up into a rose winglet.
    add(foil([S(1.0, -.24, .1, 1.75, .13), S(.72, -.22, .55, 1.42, .125), S(.27, -.15, 1.25, .92, .115), S(-.31, -.02, 2.25, .62, .1), S(-.72, .085, 2.95, .43, .1)]), white);
    add(foil([S(-.72, .085, 2.95, .43, .1), S(-.79, .115, 3.06, .39, .1, .45), S(-.88, .2, 3.15, .34, .1, 1), S(-1.05, .42, 3.21, .25, .1, 1.4), S(-1.17, .6, 3.23, .14, .1, 1.45)]), rose);
    add(foil([S(-2.55, .3, .04, .78, .1), S(-3.12, .4, 1.2, .34, .1)]), white);
    // Engine: lacquered nacelle, polished lip, fan and spinner.
    const e = new THREE.Group(); e.position.set(.62, -.5, s * 1.1); root.add(e); const lathe = pts => new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), 44).rotateZ(-Math.PI / 2);
    add(lathe([[.4, .215], [.33, .243], [.15, .262], [-.1, .252], [-.35, .2], [-.46, .165]]), pearl, e);
    add(lathe([[.3, .19], [.38, .188], [.43, .2], [.435, .21], [.42, .223], [.36, .238]]), metal, e);
    add(lathe([[.38, .188], [.2, .18], [.2, 0]]), dark, e); add(lathe([[-.46, .165], [-.44, .11], [-.62, .07], [-.72, 0]]), metal, e);
    const spinner = add(lathe([[.34, 0], [.28, .035], [.21, .06]]), metal, e); spinner.name = 'spinner';
    const fan = new THREE.Group(); fan.position.x = .215; e.add(fan); for (let i = 0; i < 18; i++) { const b = add(new THREE.PlaneGeometry(.045, .13).rotateY(Math.PI / 2 - .7), metal, fan), a = i / 18 * Math.PI * 2; b.position.set(0, Math.cos(a) * .115, Math.sin(a) * .115); b.rotation.x = a; } fan.name = 'fan';
    const py = add(foil([{ p: [.32, .1, 0], c: .85, t: .1, n: [0, 0, 1] }, { p: [.05, .34, 0], c: .9, t: .1, n: [0, 0, 1] }], 10), white, e); py.name = 'pylon';
  }
  const fin = canvasTexture(512, 640, (g, w, h) => { const l = g.createLinearGradient(0, h, w * .6, 0); l.addColorStop(0, '#E3AAB3'); l.addColorStop(1, '#B96B7B'); g.fillStyle = l; g.fillRect(0, 0, w, h); g.fillStyle = GOLD; g.fillRect(0, h * .93, w, 7); });
  add(foil([{ p: [-1.95, .5, 0], c: 1.5, t: .085, n: [0, 0, 1] }, { p: [-2.35, .78, 0], c: 1.12, t: .085, n: [0, 0, 1] }, { p: [-3.12, 1.72, 0], c: .56, t: .085, n: [0, 0, 1] }]), lacquer({ map: fin }));
  // Belly hatch: two doors shaped like the hull itself.
  const HX = .1, W = .55, strip = (a0, a1, r, oy = 0, oz = 0) => { // a curved panel around the bottom of the hull
    const pos = [], idx = [], n = 10; for (const x of [-.47, .47]) for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pos.push(x, -Math.cos(a) * r - oy, Math.sin(a) * r - oz); }
    for (let i = 0; i < n; i++) idx.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const hole = add(strip(-W, W, R + .004), new THREE.MeshBasicMaterial({ color: '#6B4750', side: THREE.DoubleSide })); hole.position.x = HX; hole.visible = false;
  const doors = [1, -1].map(s => { const pivot = new THREE.Group(), y = -Math.cos(W) * R, z = s * Math.sin(W) * R; pivot.position.set(HX, y, z); root.add(pivot); add(strip(s * W, 0, R + .007, y, z), pearl, pivot); pivot.visible = false; return { pivot, s }; });
  const fans = []; root.traverse(o => { if (o.name === 'fan') fans.push(o); });
  return { root, update(t, open) { fans.forEach(f => { f.rotation.x = t * 21; }); hole.visible = open > .01; for (const { pivot, s } of doors) { pivot.visible = open > .01; pivot.rotation.x = -s * open * 1.75; } } };
}
