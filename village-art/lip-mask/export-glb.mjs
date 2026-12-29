// Portable PBR version for editors. The game uses product.js for view-dependent frosting.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import * as THREE from '../../public/jjim/vendor/three.module.min.js';
import { collider, labelCanvas, surfaces } from './product.js';
const { createCanvas, Path2D }=createRequire(import.meta.url)('@napi-rs/canvas');
const doc={
  asset:{version:'2.0',generator:'Strawberry Shortcake • game model'},
  scene:0,scenes:[{nodes:[0]}],nodes:[{
    name:'LANEIGE Lip Sleeping Mask Strawberry Shortcake 20 g',mesh:0,
    extras:{collider,scaleNote:'Diameter normalized to 1 unit; physical size unknown'}
  }],
  meshes:[{primitives:[]}],materials:[],textures:[],samplers:[{wrapS:33071,wrapT:33071}],
  images:[],bufferViews:[],accessors:[],buffers:[]
};
const parts=[];
let byteLength=0;
function addBuffer(data){
  const i=doc.bufferViews.length;
  const p=Buffer.from(data.buffer,data.byteOffset,data.byteLength);
  const pad=Buffer.alloc((4-p.length%4)%4);
  doc.bufferViews.push({buffer:0,byteOffset:byteLength,byteLength:p.length});
  parts.push(p,pad);byteLength+=p.length+pad.length;return i;
}
function accessor(data,n,type){
  const a={bufferView:addBuffer(data),componentType:data instanceof Uint16Array?5123:5126,
    count:data.length/n,type};
  doc.bufferViews[a.bufferView].target=type==='SCALAR'?34963:34962;
  if(type==='VEC3'){
    const v=new THREE.BufferAttribute(data,3);
    const box=new THREE.Box3().setFromBufferAttribute(v);
    a.min=box.min.toArray();a.max=box.max.toArray();
  }
  return doc.accessors.push(a)-1;
}
function texture(canvas){
  const source=doc.images.push({bufferView:addBuffer(canvas.toBuffer('image/png')),mimeType:'image/png'})-1;
  return {index:doc.textures.push({source,sampler:0})-1};
}
function artwork(){
  const mask=labelCanvas(1024,createCanvas(1,1),Path2D,1024);
  const g=mask.getContext('2d');
  g.resetTransform();
  g.globalCompositeOperation='destination-over';
  const wall=g.createLinearGradient(0,0,0,mask.height);
  for(const [y,c] of [[0,'#ffe0dc70'],[.09,'#ffe3d337'],[.73,'#ffe4da36'],
    [.82,'#e8b7af92'],[.92,'#d3b2b8c9'],[.993,'#ffe0dbbc'],[1,'#ecc1bdad']])wall.addColorStop(y,c);
  g.fillStyle=wall;g.fillRect(0,0,mask.width,mask.height);
  return texture(mask);
}
function ribbon(){
  const c=createCanvas(512,128),g=c.getContext('2d');
  const pixels=g.createImageData(c.width,c.height);
  const smooth=(a,b,v)=>{const x=Math.max(0,Math.min(1,(v-a)/(b-a)));return x*x*(3-2*x)};
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
    const a=(i/(c.width-1)-.5)*Math.PI*2,y=(1-j/(c.height-1))*.76;
    const phase=a+.45*(y-.42)+.105*Math.sin(4*y+2*a)-.035;
    const pink=smooth(-.38,.79,Math.cos(2.26*Math.sin(phase)+.54*Math.sin(phase)*Math.cos(phase)));
    const fold=smooth(-.4,.85,Math.cos(2*phase+.40*Math.sin(phase)));
    const r=.34*pink+.66*fold,k=smooth(-.89,.68,Math.sin(a));
    const color=[250+5*k,172+50*k,122+56*k].map((v,n)=>Math.round(v*(1-r)+[247,78,105][n]*r));
    pixels.data.set([...color,255],(j*c.width+i)*4);
  }
  g.putImageData(pixels,0,0);
  return texture(c);
}
const {solid,glass}=surfaces(THREE);
for(const [part,name,pbr] of [
  [0,'Coral satin cap',{baseColorFactor:[1,.192,.225,1],roughnessFactor:.65}],
  [1,'Strawberry and ivory filling',{baseColorTexture:ribbon(),roughnessFactor:.89}],
  [2,'Frosted wall and printed label',{baseColorTexture:artwork(),roughnessFactor:.38}]
]){
  const mat={name,pbrMetallicRoughness:{metallicFactor:0,...pbr}};
  if(part===2)mat.alphaMode='BLEND';
  const material=doc.materials.push(mat)-1;
  const geo=part===2?glass:solid;
  const {position,normal,uv,part:section}=geo.attributes;
  const start=section.array.indexOf(part),end=section.array.lastIndexOf(part)+1;
  const attr=a=>accessor(a.array.slice(start*3,end*3),3,'VEC3');
  const uvs=uv.array.slice(start*2,end*2);
  for(let k=0;k<uvs.length;k+=2){
    if(part===2)uvs[k]=.5+(uvs[k]-.5)*Math.PI/1.16;
    uvs[k+1]=1-uvs[k+1];
  }
  const indices=geo.index.array.filter(i=>i>=start&&i<end).map(i=>i-start);
  const attributes={POSITION:attr(position),NORMAL:attr(normal)};
  if(part!==0)attributes.TEXCOORD_0=accessor(uvs,2,'VEC2');
  doc.meshes[0].primitives.push({material,indices:accessor(indices,1,'SCALAR'),attributes});
}
doc.buffers.push({byteLength});
const text=Buffer.from(JSON.stringify(doc));
const json=Buffer.concat([text,Buffer.alloc((4-text.length%4)%4,32)]);
function block(...values){
  const out=Buffer.alloc(values.length*4);
  values.forEach((v,i)=>out.writeUInt32LE(v,i*4));return out;
}
const glb=Buffer.concat([block(0x46546c67,2,28+json.length+byteLength,json.length,0x4e4f534a),
  json,block(byteLength,0x004e4942),...parts]);
writeFileSync(new URL('strawberry-shortcake-20g.glb',import.meta.url),glb);
console.log('GLB',glb.length,'bytes');
