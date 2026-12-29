import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { generateAB } from './avatar-ab/generate.mjs';

// The pages are the plain files in public/. A relative base runs from any HTTPS path.
// The front address shows the shared map itself, so that the address stays short: the built index.html is the map's page
// with its files looked up in village-ddalba/. There is still one map to edit; the copy is made anew at every build.
const front = {
  name: 'map-at-the-front-address',
  apply: 'build' as const,
  closeBundle() {
    const map = readFileSync('public/village-ddalba/index.html', 'utf8'), head = '<meta charset="utf-8">';
    if (map.split(head).length !== 2) throw Error('village-ddalba/index.html: expected one ' + head);
    writeFileSync('dist/index.html', map.replace(head, head + '<base href="./village-ddalba/">'));
    // Old links end up at the front address too. Inside a frame (the photo booth borrows the renderer) it stays where it is.
    writeFileSync('dist/village-ddalba/index.html', map.replace(head, head + "<script>if(parent===window)location.replace('../'+location.search+location.hash)</script>"));
    generateAB('dist');
    cpSync('public/village-ddalba/gift', 'dist/gift', { recursive: true }); // gift links are made from the address one is at
  }
};
export default defineConfig({ base: './', plugins: [front] });
