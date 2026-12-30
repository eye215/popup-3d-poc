import * as T from '../jjim/vendor/three.module.min.js';
import { GLTFLoader } from '../jjim/vendor/three-addons/GLTFLoader.js';
import { addAccessories, addHairLiner, seatOriginalPin, chooseLook, OUTFITS } from './ab-outfit.js?v=fit9';
import { skinHoodie, addSleeveLiner } from './ab-sleeves.js?v=fit9';
import { clone } from '../jjim/vendor/three-addons/SkeletonUtils.js';

const asset=name=>new URL('./ab-assets/'+name,import.meta.url).href;
const loader=new GLTFLoader();
const variants=['strawberry','bob','twintails'];
const fitSpec={
 strawberry:{width:1.62,height:1.43,top:2.04,z:-.07,depth:1.02,bone:'Head'},
 bob:{width:1.31,top:1.99,z:-.12,depth:1.18,bone:'Head'},
 twintails:{width:1.55,top:2.01,z:-.025,depth:1.19,bone:'Head'},
 hoodie:{width:1.075,height:.67,top:1.045,z:.015,depth:.62,bone:'Chest'},
 dress:{width:.98,height:.84,top:1.04,z:.035,depth:.77,bone:'Hips'}
};
function trimOriginalHair(part,name){
 if(name!=='twintails'&&name!=='strawberry')return;
 part.traverse(o=>{if(!o.isMesh||!o.geometry.index)return;
 const g=o.geometry=o.geometry.clone(),p=g.attributes.position,I=g.index,keep=[];
 for(let i=0;i<I.count;i+=3){const a=I.getX(i),b=I.getX(i+1),c=I.getX(i+2);
 const x=Math.abs((p.getX(a)+p.getX(b)+p.getX(c))/3),y=(p.getY(a)+p.getY(b)+p.getY(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
 const cut=name==='twintails'?z>.155&&y<.025&&x>.35&&(x>.53||z>.245):x<.46&&y>-.48&&y<.56-.72*x&&z>.14;
 if(!cut)keep.push(a,b,c);}
 g.setIndex(keep);});
}
function fit(scene,part,name,profile){
 const spec=fitSpec[name],bounds=new T.Box3().setFromObject(part),size=bounds.getSize(new T.Vector3()),mid=bounds.getCenter(new T.Vector3());
 const wrap=new T.Group(),scale=spec.width/size.x;
 if(variants.includes(name))wrap.name='ABHair';else wrap.name='ABGarment';
 const sy=spec.height?spec.height/size.y:scale,sz=spec.depth?spec.depth/size.z:scale;
 if(profile==='raw')trimOriginalHair(part,name);wrap.add(part);part.scale.set(scale,sy,sz);part.position.set(-mid.x*scale,spec.top-bounds.max.y*sy,spec.z-mid.z*sz);
 if(name==='dress')part.traverse(o=>{if(!o.isMesh)return;const g=o.geometry=o.geometry.clone(),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)*sy+part.position.y,z=p.getZ(i)*sz-mid.z*sz;if(y>.57)p.setZ(i,p.getZ(i)+Math.sign(z)*Math.min(1,Math.abs(z)/.10)*(.015+.015*Math.min(1,(y-.57)/.35))/sz);}p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();});
 scene.add(wrap);scene.updateMatrixWorld(true);
 const bone=scene.getObjectByName(spec.bone);if(bone)bone.attach(wrap);
 // Standalone raw parts do not have weights; rigid bone attachment is intentionally temporary.
 return wrap;
}
function gpuState(gl){
 const get=p=>gl.getParameter(p),active=get(gl.ACTIVE_TEXTURE),textures=[];
 // The map uses units 0–14. Three uses the same units; preserve every map binding.
 for(let i=0;i<16;i++){gl.activeTexture(gl.TEXTURE0+i);textures.push([get(gl.TEXTURE_BINDING_2D),get(gl.TEXTURE_BINDING_CUBE_MAP),get(gl.TEXTURE_BINDING_2D_ARRAY),get(gl.TEXTURE_BINDING_3D),get(gl.SAMPLER_BINDING)]);}
 const state={active,textures,program:get(gl.CURRENT_PROGRAM),vao:get(gl.VERTEX_ARRAY_BINDING),array:get(gl.ARRAY_BUFFER_BINDING),draw:get(gl.DRAW_FRAMEBUFFER_BINDING),read:get(gl.READ_FRAMEBUFFER_BINDING),viewport:get(gl.VIEWPORT),scissor:get(gl.SCISSOR_BOX),depthMask:get(gl.DEPTH_WRITEMASK),depthFunc:get(gl.DEPTH_FUNC),colorMask:get(gl.COLOR_WRITEMASK),front:get(gl.FRONT_FACE),cull:get(gl.CULL_FACE_MODE),blend:[get(gl.BLEND_SRC_RGB),get(gl.BLEND_DST_RGB),get(gl.BLEND_SRC_ALPHA),get(gl.BLEND_DST_ALPHA)],eq:[get(gl.BLEND_EQUATION_RGB),get(gl.BLEND_EQUATION_ALPHA)],flags:[gl.DEPTH_TEST,gl.CULL_FACE,gl.BLEND,gl.SCISSOR_TEST,gl.STENCIL_TEST,gl.POLYGON_OFFSET_FILL,gl.RASTERIZER_DISCARD].map(x=>[x,gl.isEnabled(x)]),flip:get(gl.UNPACK_FLIP_Y_WEBGL),align:get(gl.UNPACK_ALIGNMENT),premul:get(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL)};
 gl.activeTexture(active);return state;
}
function restore(gl,s){
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,s.draw);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,s.read);
 gl.useProgram(s.program);gl.bindVertexArray(s.vao);gl.bindBuffer(gl.ARRAY_BUFFER,s.array);
 gl.viewport(...s.viewport);gl.scissor(...s.scissor);gl.depthMask(s.depthMask);gl.depthFunc(s.depthFunc);gl.colorMask(...s.colorMask);gl.frontFace(s.front);gl.cullFace(s.cull);
 gl.blendFuncSeparate(...s.blend);gl.blendEquationSeparate(...s.eq);for(const [k,v] of s.flags)v?gl.enable(k):gl.disable(k);
 for(let i=0;i<16;i++){const [a,b,c,d,sampler]=s.textures[i];gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,a);gl.bindTexture(gl.TEXTURE_CUBE_MAP,b);gl.bindTexture(gl.TEXTURE_2D_ARRAY,c);gl.bindTexture(gl.TEXTURE_3D,d);gl.bindSampler(i,sampler);}
 gl.activeTexture(s.active);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,s.flip);gl.pixelStorei(gl.UNPACK_ALIGNMENT,s.align);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premul);
}
function createPadding(gl){
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const program=gl.createProgram(),vs=shader(gl.VERTEX_SHADER,'#version 300 es\nvoid main(){float x=float(gl_VertexID%3); gl_Position=vec4(x*.1,0.,0.,1.); }'),fs=shader(gl.FRAGMENT_SHADER,'#version 300 es\nprecision mediump float;out vec4 c;void main(){c=vec4(0.); }');
 gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const vao=gl.createVertexArray();
 return (tris,calls)=>{
  if(!tris&&!calls)return;
  const old={program:gl.getParameter(gl.CURRENT_PROGRAM),vao:gl.getParameter(gl.VERTEX_ARRAY_BINDING),discard:gl.isEnabled(gl.RASTERIZER_DISCARD)};
  gl.useProgram(program);gl.bindVertexArray(vao);gl.enable(gl.RASTERIZER_DISCARD);
  const n=Math.max(calls,tris?1:0),per=Math.floor(tris/n),rem=tris%n;
  for(let i=0;i<n;i++)gl.drawArrays(gl.TRIANGLES,(0),3*(per+(i<rem?1:0)));
  if(!old.discard)gl.disable(gl.RASTERIZER_DISCARD);gl.bindVertexArray(old.vao);gl.useProgram(old.program);
 };
}
export async function createAdapter(gl,cfg){
 const pad=createPadding(gl);
 if(cfg.variant!=='A')return {pad,draw(){}};
 // All original variants are shared; textures and geometry aren't cloned for each actor.
 const forced=variants.includes(cfg.look)?cfg.look:'mixed';
 const lookFor=index=>chooseLook(cfg.seed,index,forced,index===0?cfg.outfit:'random');
 // Only prepare the combinations actually assigned to the player and configured NPCs.
 const combos=new Map();
 for(let i=0;i<=cfg.count;i++){const l=lookFor(i);combos.set(l.hair+':'+l.outfit,l);}
 const manifest=await (await fetch(asset('manifest.json')+'?v=fit9')).json();
 const loadOriginal=async (key,profile)=>{const item=manifest[(profile==='raw'?'':profile+'-')+key];if(!item)throw Error('Missing A asset: '+key);const bytes=new Uint8Array(item.bytes);let at=0;
  // Fetch sequentially to bound transient memory in Safari.
  for(const path of item.parts){const r=await fetch(asset(path)+'?v=fit9');if(!r.ok)throw Error(path+' HTTP '+r.status);const chunk=new Uint8Array(await r.arrayBuffer());bytes.set(chunk,at);at+=chunk.length;}
  if(at!==item.bytes)throw Error('Incomplete GLB: '+key);return loader.parseAsync(bytes.buffer,asset(''));};
 const files=[...new Set(['body',...[...combos.values()].flatMap(l=>[l.hair,OUTFITS[l.outfit].dress?'dress':'hoodie'])])];
 const primary=['raw','mobile'].includes(cfg.quality)?cfg.quality:'balanced';
 const profiles=cfg.quality==='adaptive'&&cfg.count>0?[primary,'mobile']:[primary];
 const source={},clipsByProfile={},hoodieGeometry=new Map(),linerGeometry=new Map();
 const usesStrawberryPin=profiles.some(p=>p!=='raw')&&[...Array(cfg.count+1).keys()].some(i=>{const l=lookFor(i);return l.hair==='strawberry'&&l.head===1;});
 const strawberryPin=usesStrawberryPin?(await loadOriginal('strawberry-pin','raw')).scene:null;
 // The extracted flower consisted of small isolated cream scraps, not an intact decorative flower.
 if(strawberryPin){const remove=[];strawberryPin.traverse(o=>{if(o.isMesh&&o.material?.name==='Flower')remove.push(o);});for(const o of remove)o.removeFromParent();}
 for(const profile of profiles){
 const models={};
 for(const k of files){cfg.onProgress?.(profile+' · '+k);models[k]=await loadOriginal(k,profile);}
 models.body.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;}});
 clipsByProfile[profile]=Object.fromEntries(models.body.animations.map(c=>[c.name,c]));
 for(const [combo,{hair:k,outfit}] of combos){
  const root=clone(models.body.scene),head=models[k].scene.clone(true),set=OUTFITS[outfit],clothing=models[set.dress?'dress':'hoodie'].scene.clone(true);
  if(k==='strawberry')head.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.set('#e5a3bd');}});
  if(!set.dress&&set.hoodie!=='#ffffff')clothing.traverse(o=>{if(!o.isMesh)return;const tint=m=>{m=m.clone();m.color.multiply(new T.Color(set.hoodie));return m;};o.material=Array.isArray(o.material)?o.material.map(tint):tint(o.material);});
  fit(root,head,k,profile);addHairLiner(root,k);const garment=fit(root,clothing,set.dress?'dress':'hoodie');
  if(!set.dress)skinHoodie(root,garment,hoodieGeometry,profile);
  addSleeveLiner(root,set,linerGeometry,profile);
  root.traverse(o=>{if(o.isMesh){o.frustumCulled=false;if(o.material?.isMeshStandardMaterial){o.material.metalness=0;o.material.roughness=.9;}}});
  source[profile+':'+combo]=root;
 }
 }
 const initial=gpuState(gl);
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas:gl.canvas,context:gl,alpha:false,antialias:true});renderer.autoClear=false;renderer.info.autoReset=false;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.resetState();}finally{restore(gl,initial);}
 const scene=new T.Scene(),camera=new T.Camera();
 camera.matrixAutoUpdate=false;camera.matrixWorldAutoUpdate=false;
 // A-only test lighting: a cool, slightly greenish fill that flattens the figure and clashes a little with the warm narrow map.
 scene.add(new T.HemisphereLight(0xf2f6f0,0xd7cdca,2.15));
 const sun=new T.DirectionalLight(0xf3eff7,1.85);sun.position.set(-.6,.7,.5);scene.add(sun);
 const actors=new Map(),currentProfile=new Map();
 function make(index,profile){
  const look=lookFor(index),root=clone(source[profile+':'+look.hair+':'+look.outfit]);
  const separatedPin=strawberryPin&&profile!=='raw'&&look.hair==='strawberry'&&look.head===1;
  addAccessories(root,look,{separatedPin,profile});
  if(separatedPin){
   const hair=root.getObjectByName('ABHair'),part=hair.children[0],holder=hair.clone(false);
   holder.name='ABStrawberryPin';const pin=strawberryPin.clone(true);
   pin.scale.copy(part.scale);pin.position.copy(part.position);
   // The pin has its own transform and can be removed or swapped independently.
   holder.add(pin);hair.parent.add(holder);seatOriginalPin(root,holder,profile);
  }
  const mixer=new T.AnimationMixer(root),actions={};
  for(const [name,clip] of Object.entries(clipsByProfile[profile]))actions[name]=mixer.clipAction(clip);
  scene.add(root);return {root,mixer,actions,active:null};
 }
 function animate(a,o,time){
  const name=o.g===1?'Wave':o.g===2?'Jump':o.g===3?'Crouch':(o.m||0)>.12?'Walk':'Idle';
  const action=a.actions[name]||a.actions.Idle;if(action!==a.active){a.mixer.stopAllAction();action?.reset().play();a.active=action;}
  if(action){const duration=action.getClip().duration;action.time=((o.g?o.gt:time+(o.w||0)*.05)||0)%duration;a.mixer.update(0);}
 }
 function draw({actors:list,P,V,e,light,time}){
  for(const a of actors.values())a.root.visible=false;
  for(const {o,y,yaw,index} of list){let profile=primary;
   if(cfg.quality==='adaptive'&&index>0&&e){const d=Math.hypot(o.x-e[0],o.z-e[2]);profile=d>(currentProfile.get(index)==='mobile'?10:13)?'mobile':primary;}
   currentProfile.set(index,profile);const actorKey=index+':'+profile;let a=actors.get(actorKey);if(!a){a=make(index,profile);actors.set(actorKey,a);}
   a.root.visible=true;a.root.position.set(o.x,y,o.z);a.root.rotation.set(0,yaw,0);
   animate(a,o,time);
  }
  camera.projectionMatrix.fromArray(P);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.matrixWorldInverse.fromArray(V);camera.matrixWorld.copy(camera.matrixWorldInverse).invert();
  if(light){sun.position.set(light[0],light[1],light[2]);sun.intensity=(light[6]||1.4)*.95;}
  const state=gpuState(gl);
  try{renderer.resetState();renderer.setViewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);renderer.setScissorTest(false);renderer.info.reset();renderer.render(scene,camera);renderer.resetState();}
  finally{restore(gl,state);}
 }
 return {draw,pad};
}
