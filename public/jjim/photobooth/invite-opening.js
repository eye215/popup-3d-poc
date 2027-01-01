// Link-only entrance. Reuse the existing Strawberry Shortcake product geometry,
// shader and label; never create a second product asset or delay the room join.
import * as THREE from '../vendor/three.module.min.js';
import { createLipMasks } from '../../village-ddalba/stack-3/product.js';

const smooth = x => {x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function openingPose(t) {
  const twist=smooth((t-.18)/.84), lift=smooth((t-.48)/1.15), zoom=smooth((t-1.60)/.80);
  return {rotation:twist*Math.PI*.8, lift:lift*.78, zoom:1+zoom*.32, fade:1-smooth((t-2.02)/.58)};
}
export function showInviteOpening() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
  const overlay=document.createElement('div');
  overlay.id='friend-opening';overlay.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');overlay.append(canvas);
  document.body.append(overlay);
  let renderer,product,lid,capGeometry,frame,timer,ended=false;
  const finish=()=>{
    if(ended)return;ended=true;cancelAnimationFrame(frame);clearTimeout(timer);
    removeEventListener('pagehide',finish);document.removeEventListener('visibilitychange',onVisibility);
    overlay.remove();lid?.dispose();capGeometry?.dispose();product?.dispose();renderer?.dispose();
  };
  const onVisibility=()=>{if(document.hidden)finish();};
  // Failure or a hidden tab must never trap the visitor behind the intro.
  timer=setTimeout(finish,2900);
  addEventListener('pagehide',finish,{once:true});document.addEventListener('visibilitychange',onVisibility);
  try {
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.setClearColor(0x000000,0);
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(33,1,.1,20);
    product=createLipMasks(THREE,1,48);
    const core=product.view.children[0],geometry=core.geometry,parts=geometry.getAttribute('part'),idx=geometry.index.array;
    const bodyIndices=[],lidIndices=[];
    for(let i=0;i<idx.length;i+=3)(parts.getX(idx[i])===0?lidIndices:bodyIndices).push(idx[i],idx[i+1],idx[i+2]);
    capGeometry=geometry.clone();capGeometry.setIndex(lidIndices);geometry.setIndex(bodyIndices);
    lid=new THREE.InstancedMesh(capGeometry,core.material,1);lid.frustumCulled=false;
    lid.setMatrixAt(0,new THREE.Matrix4());lid.instanceMatrix.needsUpdate=true;
    product.view.add(lid);product.update([new THREE.Matrix4()]);scene.add(product.view);
    const resize=()=>{
      const w=overlay.clientWidth,h=overlay.clientHeight;
      if(!w||!h)return;
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    };resize();
    let w=overlay.clientWidth,h=overlay.clientHeight;
    const start=performance.now();
    const render=now=>{
      if(ended)return;
      if(w!==overlay.clientWidth||h!==overlay.clientHeight){resize();w=overlay.clientWidth;h=overlay.clientHeight;}
      const t=(now-start)/1000;if(t>=2.6){finish();return;}
      const pose=openingPose(t);
      lid.rotation.y=pose.rotation;lid.position.y=pose.lift;
      camera.position.set(0,1.46,Math.max(3.5,2.7/Math.min(1,camera.aspect))/pose.zoom);
      camera.lookAt(0,.84,0);
      overlay.style.opacity=pose.fade;
      renderer.render(scene,camera);frame=requestAnimationFrame(render);
    };
    frame=requestAnimationFrame(render);
  }catch(error){finish();console.warn('Invite opening skipped:',error);}
}
