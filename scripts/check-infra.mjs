// Run after npm run build, before a Pages Direct Upload.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { loadEnv } from 'vite';

const env = loadEnv('production', process.cwd(), 'VITE_SUPABASE_');
const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
assert(/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) && /^sb_publishable_[\w-]+$/.test(key), 'Check public settings');
const read = path => readFileSync('dist/' + path);
const files = readdirSync('dist', {recursive:true}).filter(path => statSync('dist/' + path).isFile());
assert(files.length <= 20000, 'Pages file count exceeded');
let bytes = 0, largest = 0, largestPath;
for (const path of files) {
  assert(!/(^|\/)(\.|supabase\/|village-art\/|originals\/|_worker\.js)|\.(blend|fbx|psd|toml|sql|map)$/i.test(path), path);
  const data = read(path);
  assert(data.length <= 25 * 1024 ** 2, path);
  bytes += data.length;
  if (data.length > largest) { largest = data.length; largestPath = path; }
  const text = data.toString('latin1');
  assert(!/sb_secret_[a-z0-9_-]+|sbp_[a-z0-9]{25}|eyJ[\w-]{12,}\.eyJ[\w-]+\.|postgres(ql)?:\/\/[^\s]+:|BEGIN [A-Z ]*PRIVATE KEY|SUPABASE_(SERVICE_ROLE_KEY|ACCESS_TOKEN|DB_PASSWORD)|CLOUDFLARE_API_TOKEN/i.test(text), 'Check credentials in ' + path);
  // The unchanged shared map still uses its legacy relay; ddalba uses Colyseus.
  if (!path.startsWith('village/')) assert(!/broker\.(emqx\.io|hivemq\.com)|VILLAGE_RELAYS|setupRelay|\/mqtt\b|relay-2\.js/i.test(text), 'Check relay in ' + path);
  if (path.endsWith('.js')) assert(!text.includes('village-net'), 'Developer panel in production bundle');
  if (path.endsWith('.wasm')) assert.equal(data.readUInt32BE(0), 0x0061736d);
  if (path.endsWith('.glb')) assert.equal(text.slice(0,4), 'glTF');
}
const index = read('index.html').toString();
assert(index.includes('<base href="./village-ddalba/">'));
const entry = index.match(/src="\.\.\/(assets\/infra-[\w-]+\.js)"/)?.[1];
assert(entry && read(entry).includes(url) && read(entry).includes(key), 'SDK bundle missing public configuration');
for (const [,ref] of index.matchAll(/(?:src|href)="([^"\s]+\.(?:js|css))"/g)) {
  if (!ref.startsWith('https:')) assert(files.includes(new URL(ref,'https://local/village-ddalba/').pathname.slice(1)), ref);
}
for (const path of ['gift/index.html','village-ddalba/gift/index.html','village-ddalba/index.html',
  'village/index.html','jjim/photobooth/index.html','jjim/minigames/smoothie-experience/index.html']) assert(files.includes(path),path);
for (const [from,to] of [['wish.js','wish-6.js'],['fireworks/fireworks.js','fireworks-5.js']])
  assert(read('village-ddalba/' + to).equals(readFileSync('village-art/ddalba/' + from)), to);
console.log({ files: files.length, bytes, largest, largestPath, entry });
