// Far LOD as impostors: the model is photographed once from 8 directions into one texture,
// and every far character is a camera-facing quad (2 triangles) in one InstancedMesh. The
// picture for each quad is the direction the character faces relative to the camera; white
// clothes take the character's own colour, a small bob shows walking.
import * as THREE from 'three';
import type { BakeSource } from './types';

const VIEWS = 8, CELL = 256, W = 1.2, H = 1.8;

export function createImpostors(renderer: THREE.WebGLRenderer, scene: THREE.Scene, src: BakeSource, capacity: number) {
  // ---------- Photograph the model ----------
  const studio = new THREE.Scene();
  studio.add(new THREE.HemisphereLight('#ffffff', '#b7a48f', 1.6));
  const key = new THREE.DirectionalLight('#fff3e0', 1.6); key.position.set(2, 4, 3); studio.add(key);
  const model = src.root; studio.add(model); model.position.set(0, 0, 0);
  if (src.idle) { const mixer = new THREE.AnimationMixer(model); mixer.clipAction(src.idle).play(); mixer.update(0); }
  model.updateMatrixWorld(true);
  const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H, 0, .1, 10);
  const target = new THREE.WebGLRenderTarget(CELL * VIEWS, Math.round(CELL * H / W), { colorSpace: THREE.SRGBColorSpace });
  const before = { viewport: renderer.getViewport(new THREE.Vector4()), scissorBox: renderer.getScissor(new THREE.Vector4()), target: renderer.getRenderTarget(), clear: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha(), scissor: renderer.getScissorTest() };
  renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.clear();
  renderer.setScissorTest(true);
  for (let v = 0; v < VIEWS; v++) {
    const a = v / VIEWS * Math.PI * 2;           // the camera goes round the model
    camera.position.set(Math.sin(a) * 4, 0, Math.cos(a) * 4); camera.lookAt(0, 0, 0);
    const x = v * CELL; renderer.setViewport(x, 0, CELL, target.height); renderer.setScissor(x, 0, CELL, target.height);
    renderer.render(studio, camera);
  }
  renderer.setScissorTest(before.scissor); renderer.setRenderTarget(before.target); renderer.setViewport(before.viewport); renderer.setScissor(before.scissorBox); renderer.setClearColor(before.clear, before.alpha);
  studio.remove(model);

  // ---------- Draw ----------
  const geometry = new THREE.PlaneGeometry(W, H); geometry.translate(0, H / 2, 0);
  const frame = new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1), tint = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
  frame.setUsage(THREE.DynamicDrawUsage); tint.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('aFrame', frame); geometry.setAttribute('aTint', tint);
  // No mipmaps: neighbouring views in the atlas would bleed into each other at a distance.
  target.texture.generateMipmaps = false; target.texture.minFilter = THREE.LinearFilter;
  const material = new THREE.MeshBasicMaterial({ map: target.texture, alphaTest: .5, transparent: false });
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFrame; attribute vec3 aTint; varying vec3 vTint;')
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = vec2((aFrame + uv.x) / ${VIEWS}.0, uv.y);\nvTint = aTint;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b));
        float cloth = (1. - smoothstep(.08, .18, (hi - lo) / max(hi, .001))) * smoothstep(.35, .55, hi);
        diffuseColor.rgb = mix(c, vTint * clamp(hi * 1.05, .4, 1.05), cloth); }`);
  };
  material.customProgramCacheKey = () => 'popup-impostor';
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.frustumCulled = false; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3();
  return {
    info: { views: VIEWS, textureSize: `${target.width}x${target.height}` },
    begin() { mesh.count = 0; },
    /** One far character: a quad turned to the camera, showing the matching side of the model. */
    push(pos: THREE.Vector3, heading: number, walking: boolean, phase: number, color: THREE.Color, cameraPos: THREE.Vector3, time: number) {
      const i = mesh.count++;
      const toCamera = Math.atan2(cameraPos.x - pos.x, cameraPos.z - pos.z);
      const view = Math.round(((toCamera - heading) / (Math.PI * 2)) * VIEWS);
      frame.setX(i, ((view % VIEWS) + VIEWS) % VIEWS);
      const bob = walking ? Math.abs(Math.sin(time * 9 + phase)) * .05 : 0;
      m4.compose(p.set(pos.x, bob, pos.z), q.setFromAxisAngle(up, toCamera), s); mesh.setMatrixAt(i, m4);
      tint.setXYZ(i, color.r, color.g, color.b);
    },
    end() { mesh.instanceMatrix.needsUpdate = true; frame.needsUpdate = true; tint.needsUpdate = true; },
    dispose() { scene.remove(mesh); geometry.dispose(); material.dispose(); target.dispose(); }
  };
}
