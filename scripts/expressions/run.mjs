// basic_body.glb -> 표정 9종 + 눈 깜빡임이 들어간 GLB
//   pip install numpy scipy pillow ; playwright 필요
//   node scripts/expressions/run.mjs <basic_body.glb> [out.glb]
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), jjim = path.join(here, '../../public/jjim');
const body = path.resolve(process.argv[2]), out = path.resolve(process.argv[3] ?? path.join(jjim, 'assets/basic-body-expressions.glb'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'expr-'));
const py = (f, ...a) => execFileSync('python3', [path.join(here, f), ...a], { stdio: 'inherit' });
const BAKE = `<script type="importmap">{"imports":{"three":"/vendor/three.module.min.js"}}</script><script type="module">
import * as T from 'three'; import { GLTFLoader } from '/vendor/three-addons/GLTFLoader.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(4096, 4096, false);
const s = new T.Scene(); s.background = new T.Color('#fff'); const g = (await new GLTFLoader().loadAsync('/body.glb')).scene; s.add(g);
g.traverse(o => { if (o.isMesh) { const map = o.material.map; map.anisotropy = 16; o.material = new T.MeshBasicMaterial({ map }); } });
const h = .32, c = new T.OrthographicCamera(-h/2, h/2, h/2, -h/2, .01, 9); c.position.set(.02, .63, 2.02); c.lookAt(.02, .63, .02); r.render(s, c);
window.out = { bake: r.domElement.toDataURL() };</script>`;
const ART = `<script type="module">import { NAMES, paint } from '/art.js';
const L = async u => { const i = new Image; i.src = u; await i.decode(); return i; }; const n = await L('/tmp/neutral.png'), p = await L('/tmp/plate.png'), o = {};
for (const k of NAMES) { const c = document.createElement('canvas'); paint(k, c, n, p); o[k] = c.toDataURL(); } window.out = o;</script>`;
const server = http.createServer((q, s) => {
  const u = q.url; if (u === '/bake' || u === '/art') { s.setHeader('content-type', 'text/html'); return s.end(u === '/bake' ? BAKE : ART); }
  const f = u === '/body.glb' ? body : u === '/art.js' ? path.join(here, 'art.js') : u.startsWith('/tmp/') ? path.join(tmp, path.basename(u)) : u.startsWith('/vendor/') ? path.join(jjim, path.normalize(u)) : '';
  if (!f || !fs.existsSync(f)) { s.statusCode = 404; return s.end(); }
  s.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream'); fs.createReadStream(f).pipe(s);
}).listen(0, '127.0.0.1'); await new Promise(r => server.once('listening', r));
const browser = await chromium.launch();
try {
  const shoot = async p => { const g = await browser.newPage(); g.on('pageerror', e => console.error(e.message)); await g.goto(`http://127.0.0.1:${server.address().port}/${p}`); await g.waitForFunction('window.out', null, { timeout: 120000 });
    for (const [k, v] of Object.entries(await g.evaluate('window.out'))) fs.writeFileSync(path.join(tmp, k + '.png'), Buffer.from(v.split(',')[1], 'base64')); await g.close(); };
  await shoot('bake'); py('plate.py', path.join(tmp, 'bake.png'), tmp); await shoot('art'); py('build.py', body, tmp, out);
} finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
