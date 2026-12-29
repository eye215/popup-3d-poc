// A-only garment fitting. Reuse body rig bone weights for the uploaded hoodie,
// and share the fitted geometry between identical quality profiles.
import * as T from '../jjim/vendor/three.module.min.js';
const v=new T.Vector3(),n=new T.Vector3();
const item=(a,i,k)=>k===0?a.getX(i):k===1?a.getY(i):k===2?a.getZ(i):a.getW(i);
function bodyMesh(root){return root.getObjectByName('Chibi_CommonBody');}
const smooth=(a,b,x)=>{const t=T.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
function armWeights(body,x,y,z){
 const bones=body.skeleton.bones,idx=name=>bones.findIndex(b=>b.name===name),side=x>=0?'Left':'Right';
 // The A-rig rests in a downward A pose. Blend only the sleeve side
 // into upper/lower arm bones; keep the torso and hem on Chest.
 const ax=Math.abs(x),threshold=.225+Math.max(0,.72-y)*.23;
 const arm=smooth(threshold,threshold+.085,ax)*(1-smooth(.88,.97,y));
 const t=(ax-.151)*.55+(.872-y)*.835;
 const shift=Math.max(0,t-.28)*.70*arm;
 const px=x-Math.sign(x)*.55*shift,py=y+.835*shift;
 const lower=smooth(.135,.245,t-shift);
 return {px,py,weights:[[idx('Chest'),1-arm],[idx(side+'UpperArm'),arm*(1-lower)],[idx(side+'LowerArm'),arm*lower]]};
}
function bind(root,body,geometry,material,name){
 const mesh=new T.SkinnedMesh(geometry,material);mesh.name=name;mesh.frustumCulled=false;root.add(mesh);root.updateMatrixWorld(true);mesh.bind(body.skeleton,body.bindMatrix);return mesh;
}
export function skinHoodie(root,wrap,cache,profile){
 const body=bodyMesh(root);if(!body?.isSkinnedMesh)return;
 root.updateMatrixWorld(true);const meshes=[];wrap.traverse(o=>{if(o.isMesh)meshes.push(o);});
 const existing=cache.get(profile);const fitted=[];
 meshes.forEach((mesh,no)=>{
  let g=existing?.[no];
  if(!g){
   g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);const p=g.attributes.position,J=new Uint16Array(p.count*4),W=new Float32Array(p.count*4);
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const {px,py,weights:ws}=armWeights(body,x,y,z);p.setXYZ(i,px,py,z);for(let k=0;k<ws.length;k++){J[4*i+k]=ws[k][0];W[4*i+k]=ws[k][1];}
   }
   p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));
  }
  fitted.push(g);bind(root,body,g,mesh.material,'ABHoodieSkinned');
 });
 if(!existing)cache.set(profile,fitted);
 wrap.removeFromParent();
}
// Exact same body weights and triangles under the clothing. Offset outwards
// by a few mm; do not cover the head, hands, or bare lower arms of the dress.
export function addSleeveLiner(root,look,cache,profile){
 const body=bodyMesh(root);if(!body?.isSkinnedMesh)return;
 const key=profile+':'+(look.dress?'short':'long');let saved=cache.get(key);let g=saved?.liner;
 if(!g){
  const base=body.geometry,p=base.attributes.position,j=base.attributes.skinIndex,w=base.attributes.skinWeight,bones=body.skeleton.bones;
  const covers=i=>{
   const x=Math.abs(p.getX(i)),y=p.getY(i);if(y<=.48||y>=.98)return false;
   let hand=0,arm=0,lower=0;for(let k=0;k<4;k++){const name=bones[item(j,i,k)].name,wt=item(w,i,k);if(name.endsWith('Hand'))hand+=wt;if(name.endsWith('Arm')||name.endsWith('Shoulder'))arm+=wt;if(name.endsWith('LowerArm'))lower+=wt;}
   // Short sleeve ends above elbow; long sleeve ends at wrist. Hands stay visible.
   if(!look.dress&&x<.31&&y<.74&&hand<.28)return true;
   if(arm+hand>.18)return look.dress?(y>.735&&hand<.08&&lower<.52):(hand<.37&&y>.585);
   return y>.49;
  };
  const baseIndex=base.index,keep=[],rest=[];for(let i=0;i<baseIndex.count;i+=3){const ids=[baseIndex.getX(i),baseIndex.getX(i+1),baseIndex.getX(i+2)];(ids.every(covers)?keep:rest).push(...ids);}
  g=base.clone();g.setIndex(keep);g.morphAttributes={};const pos=g.attributes.position,norm=g.attributes.normal;
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);n.fromBufferAttribute(norm,i).normalize();v.addScaledVector(n,.014);pos.setXYZ(i,v.x,v.y,v.z);}
  pos.needsUpdate=true;const bodyG=base.clone();bodyG.setIndex(rest);saved={liner:g,bodyG};cache.set(key,saved);
 }
 body.geometry=saved.bodyG;
 const m=new T.MeshStandardMaterial({color:look.liner,roughness:.93,metalness:0});
 bind(root,body,g,m,'ABCoveredSkinLiner');
 if(!look.dress){
  // The original cuff is shortened to expose the hand; a small rounded
  // knit cuff follows the same forearm bone and seals the cut boundary.
  const cuff=new T.LatheGeometry([[0,.092],[.103,.092],[.115,.105],[.118,.142],[.108,.156],[0,.156]].map(p=>new T.Vector2(...p)),16);
  for(const side of ['Left','Right']){const bone=body.skeleton.bones.find(b=>b.name===side+'LowerArm');if(!bone)continue;const mesh=new T.Mesh(cuff,m);mesh.name='ABCuff';bone.add(mesh);}
 }

}
