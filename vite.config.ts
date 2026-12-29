import { createRequire } from 'node:module';
import { validProject, publicKey, roomEndpoint } from './src/public-config';
import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { generateAB } from './avatar-ab/generate.mjs';

const head = '<meta charset="utf-8">';
function mapPage(script: string, extra = '') {
  const map = readFileSync('public/village-ddalba/index.html', 'utf8');
  if (map.split(head).length !== 2) throw Error('Expected one charset tag in the map');
  return map.replace(head, head + extra + '<script type="module" src="' + script + '"></script>');
}

// public/ contains plain HTML, so only the independent Auth entry goes through Rollup.
// The booth borrows the unmodified map inside its renderer iframe.
function front(client?: string): Plugin {
  let asset: string;
  const clientScript = (src: string) => client ? '<script src="../' + src + '"></script>' : '';
  return {
    name: 'map-at-the-front-address',
    generateBundle() {
      if (client) asset = this.emitFile({ type: 'asset', name: 'village-client.js', source: client });
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = req.url?.split('?')[0] ?? '';
        if (client && path === '/village-client.js') {
          res.setHeader('Content-Type', 'application/javascript');
          res.end(client);
          return;
        }
        if (/^\/village-ddalba\/(index\.html)?$/.test(path)) {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(mapPage('../src/infra.ts', clientScript('village-client.js')));
          return;
        }
        // Vite's SPA fallback otherwise serves the root redirect inside static iframes.
        if (/^\/(village|village-ddalba\/gift|jjim\/photobooth|jjim\/minigames\/smoothie-experience)\/$/.test(path))
          req.url = req.url!.replace(path, path + 'index.html');
        next();
      });
    },
    writeBundle(_, bundle) {
      const entry = Object.values(bundle).find(file => file.type === 'chunk' && file.isEntry && file.name === 'infra');
      if (!entry) throw Error('Missing Auth bundle');
      const network = client ? clientScript(this.getFileName(asset)) : '';
      writeFileSync('dist/index.html', mapPage('../' + entry.fileName, '<base href="./village-ddalba/">' + network));
      const map = readFileSync('public/village-ddalba/index.html', 'utf8');
      writeFileSync('dist/village-ddalba/index.html', map.replace(head, head + "<script>if(parent===window)location.replace('../'+location.search+location.hash)</script>"));
      generateAB('dist');
      cpSync('public/village-ddalba/gift', 'dist/gift', { recursive: true });
    }
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_PUBLISHABLE_KEY;
  // Allow an unconfigured checkout to run offline. Never bundle a legacy JWT or secret key.
  if ((url && !validProject(url)) ||
      (key && !publicKey(key)))
    throw Error('Invalid Supabase public configuration');
  // An optional blocking entry installs connectRoom before inline map initialization.
  // Static checkouts without server dependencies keep working when no URL is set.
  const endpoint = roomEndpoint(env.VITE_ROOM_URL);
  let client: string | undefined;
  if (endpoint) {
    const dev = command === 'serve' && mode !== 'production';
    const { buildSync } = createRequire(new URL('./server/package.json', import.meta.url))('esbuild');
    client = buildSync({
      entryPoints: ['server/src/client.ts'], bundle: true, write: false, minify: !dev, target: 'es2022',
      define: { ROOM_URL: JSON.stringify(env.VITE_ROOM_URL), 'import.meta.env.DEV': String(dev) }
    }).outputFiles[0].text;
  }
  return {
    base: './',
    define: { __BUILD_TIME__: JSON.stringify(new Date().toISOString()) },
    optimizeDeps: { entries: ['src/infra.ts'] },
    build: { rollupOptions: { input: { infra: 'src/infra.ts' } } },
    plugins: [front(client)]
  };
});
