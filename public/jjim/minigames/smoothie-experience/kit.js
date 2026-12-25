// Shared looks for the opening: soft painted clouds, reflections, fruit and paper noise.
import { THREE } from '../common/style.js?v=mg-1';
export { THREE };
export const clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, smooth = (t, a, b) => THREE.MathUtils.smoothstep(t, a, b);
export const ROSE = '#E7B9BF', DEEP = '#8E4A58', IVORY = '#FBF6F0', GOLD = '#CDA978', INK = '#43242D';
export function random(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

export function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const gradientTexture = stops => canvasTexture(4, 1024, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); stops.forEach(([a, c]) => l.addColorStop(a, c)); g.fillStyle = l; g.fillRect(0, 0, w, h); });

// A little world of light panels, blurred into an environment map: this is what paint, foil and
// fruit reflect. `sky` is [top, middle, ground], `lamps` are [x, y, z, w, h, colour, strength].
export function environment(renderer, sky, lamps) {
  const s = new THREE.Scene(), dome = new THREE.Mesh(new THREE.SphereGeometry(30, 32, 20), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: gradientTexture([[0, sky[0]], [.5, sky[1]], [1, sky[2]]]) })); s.add(dome);
  for (const [x, y, z, w, h, color, k] of lamps) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

// Four painted cumulus puffs in one texture. R = light on the billows, G = height within the cloud, A = cover.
export function cloudAtlas(size = 384) {
  const c = document.createElement('canvas'); c.width = c.height = size * 2; const g = c.getContext('2d'), rnd = random(77);
  const N = 64, lattice = Float32Array.from({ length: N * N }, rnd);
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), L = (i, j) => lattice[((j % N + N) % N) * N + ((i % N + N) % N)]; return (L(X, Y) * (1 - a) + L(X + 1, Y) * a) * (1 - b) + (L(X, Y + 1) * (1 - a) + L(X + 1, Y + 1) * a) * b; };
  const fbm = (x, y) => noise(x, y) * .5 + noise(x * 2.1, y * 2.1) * .27 + noise(x * 4.3, y * 4.3) * .15 + noise(x * 8.7, y * 8.7) * .08;
  for (let k = 0; k < 4; k++) {
    const H = new Float32Array(size * size), balls = [];
    for (let i = 0; i < 11; i++) { const a = (i / 10 - .5) * 2; balls.push([.5 + a * .29, .60 - (1 - a * a) * (.05 + rnd() * .1), 0, .1 + (1 - a * a) * .085 + rnd() * .02]); }
    for (let i = 0, n = balls.length; i < 95; i++) { const b = balls[Math.floor(rnd() * n)], a = -Math.PI * (rnd() * 1.3 - .15), e = rnd() * 1.1, r = b[3] * (.25 + rnd() * .35); balls.push([b[0] + Math.cos(a) * Math.sin(e) * b[3], b[1] + Math.sin(a) * Math.sin(e) * b[3], Math.cos(e) * b[3], r]); }
    for (const [bx, by, bz, r] of balls) {
      const x0 = Math.max(0, Math.floor((bx - r) * size)), x1 = Math.min(size - 1, Math.ceil((bx + r) * size)), y0 = Math.max(0, Math.floor((by - r) * size)), y1 = Math.min(size - 1, Math.ceil((by + r) * size));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x / size - bx, dy = y / size - by, q = r * r - dx * dx - dy * dy; if (q > 0) { const h = bz + Math.sqrt(q) + .02, i = y * size + x; if (h > H[i]) H[i] = h; } }
    }
    // Soften the creases (two box blurs), then wear the surface with noise.
    let A = H; for (let pass = 0; pass < 2; pass++) for (const step of [1, size]) { const B = new Float32Array(A.length), R = 4; for (let i = 0; i < A.length; i++) { let s = 0; for (let j = -R; j <= R; j++) s += A[i + j * step] || 0; B[i] = s / (2 * R + 1); } A = B; }
    const img = g.createImageData(size, size), D = img.data;
    const F = new Float32Array(size * size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) F[y * size + x] = fbm(x / size * 9 + k * 13, y / size * 9);
    for (let y = 1; y < size - 1; y++) for (let x = 1; x < size - 1; x++) {
      const i = y * size + x, h = A[i] + (F[i] - .5) * .035, nx = (A[i - 1] - A[i + 1]) * size * .5 + (F[i - 1] - F[i + 1]) * 1.1, ny = (A[i - size] - A[i + size]) * size * .5 + (F[i - size] - F[i + size]) * 1.1;
      const l = 1 / Math.hypot(nx, ny, 1), light = clamp((nx * .45 - ny * .72 + .52) * l * .62 + .36, 0, 1);
      const v = y / size, base = 1 - smooth(v + (F[i] - .5) * .16, .56, .74), cover = smooth(h, .012, .085) * base, o = i * 4;
      D[o] = light * 255; D[o + 1] = clamp((.72 - v) / .5, 0, 1) * 255; D[o + 2] = F[i] * 255; D[o + 3] = cover * 255;
    }
    g.putImageData(img, (k % 2) * size, (k >> 1) * size);
  }
  const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = false; t.anisotropy = 4; return t;
}
// Cloud billboards in one draw call. list: [x, y, z, size, haze 0..1]. Drawn far to near.
export function createClouds(atlas, list, { light = '#FFF9F4', shade = '#B9A9CC', haze = '#F3D3D3', near = 1.5 } = {}) {
  list = [...list].sort((a, b) => a[2] - b[2]);
  const geo = new THREE.InstancedBufferGeometry(); geo.index = new THREE.PlaneGeometry(1, 1).index; const q = new THREE.PlaneGeometry(1, 1); geo.setAttribute('position', q.attributes.position); geo.setAttribute('uv', q.attributes.uv);
  const a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 3), rnd = random(5);
  list.forEach(([x, y, z, s, h = 0], i) => { a.set([x, y, z, s], i * 4); b.set([Math.floor(rnd() * 4), rnd() < .5 ? -1 : 1, h], i * 3); });
  geo.setAttribute('place', new THREE.InstancedBufferAttribute(a, 4)); geo.setAttribute('kind', new THREE.InstancedBufferAttribute(b, 3)); geo.instanceCount = list.length;
  const uniforms = { map: { value: atlas }, light: { value: new THREE.Color(light) }, shade: { value: new THREE.Color(shade) }, haze: { value: new THREE.Color(haze) }, near: { value: near }, span: { value: 0 }, shift: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `attribute vec4 place; attribute vec3 kind; uniform float span, shift; varying vec2 vUv; varying float vHaze, vDepth;
      void main() { vec3 c = place.xyz; if (span > 0.) c.x = mod(c.x - shift + span * .5, span) - span * .5; vec4 p = modelViewMatrix * vec4(c, 1.); p.xy += position.xy * place.w * vec2(kind.y, 1.); vDepth = -p.z; vHaze = kind.z;
      vUv = (uv + vec2(mod(kind.x, 2.), floor(kind.x / 2.))) * .5; gl_Position = projectionMatrix * p; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 light, shade, haze; uniform float near; varying vec2 vUv; varying float vHaze, vDepth;
      void main() { vec4 t = texture2D(map, vUv); float k = clamp(t.r * .78 + t.g * .34, 0., 1.); vec3 c = mix(shade, light, smoothstep(.12, .95, k)); c = mix(c, haze, vHaze);
      gl_FragColor = vec4(c, t.a * smoothstep(near * .4, near * 2., vDepth)); if (gl_FragColor.a < .004) discard;
      #include <colorspace_fragment>
      }` });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.uniforms = uniforms; return mesh;
}

// ---- fruit: glossy strawberry and a proper curved banana (shared geometry and materials) ----
let fruitKit = null;
function fruit() {
  if (fruitKit) return fruitKit;
  const P = (o) => new THREE.MeshPhysicalMaterial({ roughness: .38, clearcoat: .6, clearcoatRoughness: .25, envMapIntensity: .5, ...o });
  // Strawberry: a lathe pushed slightly out of round, with a seed sunk in every dimple.
  const R = u => .52 * Math.pow(Math.sin(Math.PI * Math.pow(u, 1.42)), .72) * (.94 + .06 * u), pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pts.push(new THREE.Vector2(i % 60 ? Math.max(.001, R(u)) : 0, -.66 + u * 1.12)); }
  const seeds = []; for (let i = 0; i < 74; i++) { const u = .09 + .8 * (i + .5) / 74, a = i * 2.39996; seeds.push([u, a]); }
  const g = new THREE.LatheGeometry(pts, 90), p = g.attributes.position, v = new THREE.Vector3(), s = new THREE.Vector3(), at = ([u, a], k = 1) => new THREE.Vector3(Math.sin(a) * R(u) * k, -.66 + u * 1.12, Math.cos(a) * R(u) * k), dots = seeds.map(x => at(x));
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); let dip = 0; for (const d of dots) { const q = v.distanceToSquared(d); if (q < .014) dip += Math.exp(-q / .0022); } const k = 1 - dip * .055 + .02 * Math.sin(Math.atan2(v.x, v.z) * 3 + 1); p.setXYZ(i, v.x * k, v.y, v.z * k); }
  g.computeVertexNormals();
  const color = new Float32Array(p.count * 3), c = new THREE.Color(); for (let i = 0; i < p.count; i++) { const h = (p.getY(i) + .66) / 1.12; c.set('#C9102F').lerp(new THREE.Color('#EE3B44'), smooth(h, .35, .85)).lerp(new THREE.Color('#F9B08C'), smooth(h, .9, 1) * .8); color.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  const o = new THREE.Object3D(), seedM = seeds.map(x => { o.position.copy(at(x, .955)); s.copy(o.position).setY(o.position.y + (.35 - x[0]) * -.4); o.lookAt(o.position.x * 3, o.position.y + (x[0] - .55) * 1.4, o.position.z * 3); o.scale.set(.018, .03, .011); o.updateMatrix(); return o.matrix.clone(); });
  // Leaves: a pointed, folded blade.
  const leaf = new THREE.PlaneGeometry(1, 1, 6, 12), q = leaf.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i) + .5, x = q.getX(i), w = Math.sin(Math.PI * Math.pow(y, .62)) * .2 * (1 - y * .25); q.setXYZ(i, x * w, .05 * Math.sin(y * 3) - y * y * .17 + Math.abs(x) * .06, y * .46); } leaf.computeVertexNormals();
  // Banana: a five-sided tube swept along an arc, thin neck, blunt tip.
  const N = 64, M = 40, pos = [], col = [], idx = [], A = new THREE.Color('#FFC928'), G = new THREE.Color('#C9C24A'), K = new THREE.Color('#5B3A22');
  for (let i = 0; i <= N; i++) { const t = i / N, a = lerp(-1.02, .92, t), cx = Math.sin(a) * .95, cy = -Math.cos(a) * .95 + .72, neck = smooth(t, 0, .2), tip = 1 - smooth(t, .9, 1), r = (.052 + .165 * Math.pow(neck, 1.1)) * (.28 + .72 * Math.pow(tip, .7)) * (i === N ? 0 : 1) * (1 + .1 * Math.sin(Math.PI * t));
    for (let j = 0; j <= M; j++) { const b = j / M * Math.PI * 2, k = r * (1 + .065 * Math.cos(b * 5)); pos.push(cx + Math.sin(a) * Math.cos(b) * k, cy - Math.cos(a) * Math.cos(b) * k, Math.sin(b) * k); c.copy(G).lerp(A, smooth(t, .05, .26)); c.lerp(K, Math.max(smooth(t, .955, .985), 1 - smooth(t, .008, .03)) * .92); col.push(c.r, c.g, c.b); } }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const x = i * (M + 1) + j, y = x + M + 1; idx.push(x, x + 1, y, x + 1, y + 1, y); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.setIndex(idx); bg.computeVertexNormals();
  return fruitKit = { berry: g, seedM, seed: new THREE.SphereGeometry(1, 8, 6), leaf, banana: bg, red: P({ vertexColors: true, color: '#D9CCCC' }), seedMat: P({ color: '#F6CF72', roughness: .5 }), green: P({ color: '#4C7F3B', roughness: .6, clearcoat: .15, side: THREE.DoubleSide }), yellow: P({ vertexColors: true, roughness: .5, clearcoat: .3, side: THREE.DoubleSide }) };
}
export function strawberry() {
  const k = fruit(), g = new THREE.Group(), body = new THREE.Mesh(k.berry, k.red), seeds = new THREE.InstancedMesh(k.seed, k.seedMat, k.seedM.length); k.seedM.forEach((m, i) => seeds.setMatrixAt(i, m)); g.add(body, seeds);
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(k.leaf, k.green); l.position.y = .44; l.rotation.y = i / 9 * Math.PI * 2 + (i % 2) * .2; l.scale.setScalar(.85 + (i % 3) * .14); g.add(l); }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(.022, .035, .24, 10), k.green); stem.position.set(.02, .55, 0); stem.rotation.z = -.2; g.add(stem);
  g.traverse(o => { o.castShadow = true; }); return g;
}
export function banana() { const k = fruit(), g = new THREE.Group(), m = new THREE.Mesh(k.banana, k.yellow); m.castShadow = true; g.add(m); return g; }

// Renders the fruit pair to an image for the printed papers.
export function fruitPicture(renderer, env, size = 720) {
  const s = new THREE.Scene(); s.environment = env; s.environmentIntensity = .42; const d = new THREE.DirectionalLight('#fff', 1.25); d.position.set(-2, 3, 4); s.add(d, new THREE.AmbientLight('#fff', .22));
  const b = strawberry(), n = banana(); b.position.set(-.27, .02, .35); b.rotation.set(.32, .4, .22); n.position.set(.3, .02, -.1); n.rotation.set(0, .1, .62); n.scale.setScalar(.98); s.add(n, b);
  const cam = new THREE.PerspectiveCamera(20, 1, .1, 20); cam.position.set(0, 0, 5.3); cam.lookAt(0, -.03, 0);
  const rt = new THREE.WebGLRenderTarget(size, size, { samples: 4, colorSpace: THREE.SRGBColorSpace }), old = renderer.getClearAlpha(); renderer.setClearAlpha(0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, cam);
  const px = new Uint8Array(size * size * 4); renderer.readRenderTargetPixels(rt, 0, 0, size, size, px); renderer.setRenderTarget(null); renderer.setClearAlpha(old); rt.dispose();
  // Un-premultiply and flip for the canvas.
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), img = g.createImageData(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = ((size - 1 - y) * size + x) * 4, o = (y * size + x) * 4, a = px[i + 3]; for (let j = 0; j < 3; j++) img.data[o + j] = a ? Math.min(255, px[i + j] * 255 / a) : 0; img.data[o + 3] = a; }
  g.putImageData(img, 0, 0); return c;
}
