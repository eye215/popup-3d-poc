import {readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import assert from 'node:assert/strict';
import {generateAB} from './generate.mjs';
generateAB('dist');
const dir='dist/village-ddalba/',s=readFileSync(dir+'avatar-ab.html','utf8');
for(const anchor of ['window.AB.drawA','window.AB.endFrame','window.setupSmoothie','WE={list:[],count:0,step(){}}','window.AB.init'])assert(s.includes(anchor),anchor);
assert(!readFileSync('public/village-ddalba/index.html','utf8').includes('window.AB'));
for(const m of s.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){if(m[1].trim())new Function(m[1]);}
const manifest=JSON.parse(readFileSync(dir+'ab-assets/manifest.json'));
const names={'body':'chibi-avatar-rig/Chibi_CommonRig_v1.glb','original-body':'Meshy_AI_ChibiBaseBodyModel_20261229_image-to-3d-texture.glb','strawberry':'Meshy_AI_StrawberryWavyHairModel_20261229_generate.glb','bob':'BrownBobHairModel.glb','twintails':'PinkTwinTailsHairMode.glb','hoodie':'Meshy_AI_CreamHoodieModel_20261229_image-to-3d-texture.glb','dress':'PurpleOverallDressMod.glb'};
for(const profile of ['mobile','balanced'])for(const k of ['body','bob','strawberry','twintails','hoodie','dress'])names[profile+'-'+k]= 'avatar-ab/'+profile+'/'+k+'.glb';
names['strawberry-pin']='avatar-ab/strawberry-pin.glb';
const hash=x=>createHash('sha256').update(x).digest('hex');
for(const [key,entry] of Object.entries(manifest)){const parts=entry.parts.map(f=>readFileSync(dir+'ab-assets/'+f));assert(parts.every(p=>p.length<=16*1024*1024));const joined=Buffer.concat(parts);assert.equal(joined.length,entry.bytes);assert.equal(hash(joined),hash(readFileSync(names[key])));}
console.log('AB generator, JS syntax, original and mobile GLB assets and size limits passed.');
for(const profile of ['mobile','balanced']){
const mobileStats=JSON.parse(readFileSync('avatar-ab/'+profile+'/stats.json'));
for(const [key,stats] of Object.entries(mobileStats)){
  const glb=readFileSync('avatar-ab/'+profile+'/'+key+'.glb');
  const j=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
  let tris=0;for(const mesh of j.meshes)for(const p of mesh.primitives)tris+=(j.accessors[p.indices??p.attributes.POSITION].count/3);
  assert.equal(tris,stats.mobileTriangles);assert(tris<stats.sourceTriangles*(profile==='mobile'?.1:.15));assert.equal(glb.length,stats.bytes);
  if(key==='body'){assert(j.skins.length>0);for(const clip of ['Idle','Walk','Jump','Wave','Crouch'])assert(j.animations.some(a=>a.name===clip));assert.equal(j.meshes[0].primitives[0].targets.length,13);}
}
}
console.log('Mobile and balanced triangles, skin, animation and morph targets verified.');
