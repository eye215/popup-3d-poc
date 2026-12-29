import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
import {generateAB} from './generate.mjs';
generateAB('dist');
const dir='dist/village-ddalba/',s=readFileSync(dir+'avatar-ab.html','utf8');
for(const anchor of ['window.AB.drawA','window.AB.endFrame','window.setupSmoothie','WE={list:[],count:0,step(){}}','window.AB.init'])assert(s.includes(anchor),anchor);
assert(!readFileSync('public/village-ddalba/index.html','utf8').includes('window.AB'));
for(const m of s.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(m[1].trim())new Function(m[1]);}
const manifest=JSON.parse(readFileSync(dir+'ab-assets/manifest.json'));
const names={'body':'chibi-avatar-rig/Chibi_CommonRig_v1.glb','original-body':'Meshy_AI_ChibiBaseBodyModel_20261229_image-to-3d-texture.glb','strawberry':'Meshy_AI_StrawberryWavyHairModel_20261229_generate.glb','bob':'BrownBobHairModel.glb','twintails':'PinkTwinTailsHairMode.glb','hoodie':'Meshy_AI_CreamHoodieModel_20261229_image-to-3d-texture.glb','dress':'PurpleOverallDressMod.glb'};
const hash=x=>createHash('sha256').update(x).digest('hex');
for(const [key,entry] of Object.entries(manifest)){const parts=entry.parts.map(f=>readFileSync(dir+'ab-assets/'+f));assert(parts.every(p=>p.length<=16*1024*1024));const joined=Buffer.concat(parts);assert.equal(joined.length,entry.bytes);assert.equal(hash(joined),hash(readFileSync(names[key])));}
console.log('AB generator, JS syntax, seven untouched GLB assets and size limits passed.');
