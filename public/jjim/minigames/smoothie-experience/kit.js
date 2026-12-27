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

// ---- fruit: the strawberry and the banana of the harvest, from village-ddalba/fruit-1.js (index.html loads it first) ----
let fruitKit = null;
function fruit(kind) {
  if (!fruitKit) {
    const material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .3, clearcoatRoughness: .35, envMapIntensity: .3 }), c = new THREE.Color();
    const shape = ({ P, N, C, I }, mid, size) => {
      const g = new THREE.BufferGeometry(), n = P.length / 3, normal = new Float32Array(n * 3), color = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) normal[i * 3 + k] = N[i * 4 + k] / 127; c.setRGB(C[i * 4] / 255, C[i * 4 + 1] / 255, C[i * 4 + 2] / 255, THREE.SRGBColorSpace); const red = c.r > c.g * 3 ? 1 : 0; color.set([c.r * .9, Math.pow(c.g, 1 + red * .7) * .9, Math.pow(c.b, 1 + red * .45) * .9], i * 3); } // this film is lit brighter than the village
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal, 3)); g.setAttribute('color', new THREE.BufferAttribute(color, 3)); g.setIndex(I);
      return g.translate(...mid).scale(size, size, size);
    };
    fruitKit = { material, strawberry: shape(window.FRUITS.berry, [0, -.01, 0], 5), banana: shape(window.FRUITS.banana, [-.055, -.12, 0], 4.6) };
  }
  const g = new THREE.Group(), m = new THREE.Mesh(fruitKit[kind], fruitKit.material); m.castShadow = true; g.add(m); return g;
}
export const strawberry = () => fruit('strawberry'), banana = () => fruit('banana');
