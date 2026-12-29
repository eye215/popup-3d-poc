import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import * as THREE from '../../public/jjim/vendor/three.module.min.js';
import { HEIGHT, collider, surfaces } from './product.js';

assert.equal(collider.center[1]*2,HEIGHT);
assert.equal(collider.height,HEIGHT);
const glb=readFileSync(new URL('./strawberry-shortcake-20g.glb',import.meta.url));
assert.equal(glb.readUInt32LE(),0x46546c67);
assert.equal(glb.readUInt32LE(4),2);
assert.equal(glb.readUInt32LE(8),glb.length);
const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
assert.deepEqual(json.nodes[0].extras.collider,collider);
const primitives=json.meshes[0].primitives;
assert.equal(primitives.length,3);
assert.equal(json.images.length,2);
assert.equal(json.materials[2].alphaMode,'BLEND');
const built=primitives.reduce((n,p)=>n+json.accessors[p.indices].count/3,0);
for(const segments of [64,24]){
  let triangles=0,top=-Infinity,bottom=Infinity;
  for(const geometry of Object.values(surfaces(THREE,segments))){
    const {position,normal}=geometry.attributes;
    for(let i=0;i<position.count;i++){
      const p=new THREE.Vector3().fromBufferAttribute(position,i);
      const n=new THREE.Vector3().fromBufferAttribute(normal,i);
      assert(Math.abs(n.length()-1)<1e-6);
      assert(Math.hypot(p.x,p.z)<collider.radius+1e-6);
      top=Math.max(top,p.y);bottom=Math.min(bottom,p.y);
    }
    const indices=geometry.index.array;
    for(let i=0;i<indices.length;i+=3){
      const [a,b,c]=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(position,indices[i+j]));
      const cross=b.sub(a).cross(c.sub(a));
      assert(cross.lengthSq()>1e-16,'Degenerate triangle');
    }
    triangles+=indices.length/3;
  }
  assert.equal(bottom,0);
  assert(Math.abs(top-HEIGHT)<1e-6);
  if(segments===64)assert.equal(triangles,built);
  console.log(segments,'segments,',triangles,'triangles, fits cylinder and stack spacing');
}
