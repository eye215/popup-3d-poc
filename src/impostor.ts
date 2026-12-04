// Far LOD as impostors: the model is photographed once from 8 directions into one texture,
// and every far character is a camera-facing quad (2 triangles) in one InstancedMesh. The
// picture for each quad is the direction the character faces relative to the camera; white
// clothes take the character's own colour, a small bob shows walking.
import * as THREE from 'three';
import type { BakeSource } from './types';

const VIEWS = 8, CELL = 256, GUTTER = 4;   // px between views so they never bleed into each other

export function createImpostors(renderer: THREE.WebGLRenderer, scene: THREE.Scene, src: BakeSource, capacity: number) {
  // ---------- Photograph the model ----------
  const studio = new THREE.Scene();
  studio.add(new THREE.HemisphereLight('#ffffff', '#b7a48f', 1.6));
  const key = new THREE.DirectionalLight('#fff3e0', 1.6); key.position.set(2, 4, 3); studio.add(key);
  const model = src.root; studio.add(model); model.position.set(0, 0, 0);
  if (src.idle) { const mixer = new THREE.AnimationMixer(model); mixer.clipAction(src.idle).play(); mixer.update(0); }
  model.updateMatrixWorld(true);
  // Frame size from the model itself: as it turns, its width is the widest point around the
  // vertical axis (a big chibi head or a sheep-cap towel is much wider than the body).
  const box = new THREE.Box3().setFromObject(model, true);
  const radius = Math.hypot(Math.max(-box.min.x, box.max.x), Math.max(-box.min.z, box.max.z));
  const W = radius * 2 * 1.08, H = box.max.y * 1.04, inner = CELL - GUTTER * 2;
  const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H, 0, .1, radius * 4 + 10);
  const target = new THREE.WebGLRenderTarget(CELL * VIEWS, Math.round(inner * H / W), { colorSpace: THREE.SRGBColorSpace });
  const before = { target: renderer.getRenderTarget(), clear: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha() };
  renderer.setRenderTarget(target); renderer.setClearColor(0x000000, 0); renderer.clear();
  // The cells are set on the render target itself (in its own pixels): renderer.setViewport
  // would scale them by the screen's pixel ratio and photograph the wrong part of the atlas.
  target.scissorTest = true;
  for (let v = 0; v < VIEWS; v++) {
    const a = v / VIEWS * Math.PI * 2;           // the camera goes round the model
    camera.position.set(Math.sin(a) * (radius * 2 + 2), 0, Math.cos(a) * (radius * 2 + 2)); camera.lookAt(0, 0, 0);
    const x = v * CELL + GUTTER; target.viewport.set(x, 0, inner, target.height); target.scissor.set(x, 0, inner, target.height);
    renderer.setRenderTarget(target); renderer.render(studio, camera);
  }
  target.scissorTest = false; target.viewport.set(0, 0, target.width, target.height);
  renderer.setRenderTarget(before.target); renderer.setClearColor(before.clear, before.alpha);
  studio.remove(model);
  // Debug/inspection: the atlas can be read back from the page (window.__impostorAtlas()).
  (window as unknown as { __impostorAtlas: () => string }).__impostorAtlas = () => {
    const px = new Uint8Array(target.width * target.height * 4); renderer.readRenderTargetPixels(target, 0, 0, target.width, target.height, px);
    const c = document.createElement('canvas'); c.width = target.width; c.height = target.height; const ctx = c.getContext('2d')!, img = ctx.createImageData(c.width, c.height);
    for (let y = 0; y < c.height; y++) img.data.set(px.subarray((c.height - 1 - y) * c.width * 4, (c.height - y) * c.width * 4), y * c.width * 4);
    ctx.putImageData(img, 0, 0); return c.toDataURL('image/png');
  };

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
      .replace('#include <uv_vertex>', `#include <uv_vertex>\nvMapUv = vec2((aFrame + ${(GUTTER / CELL).toFixed(5)} + uv.x * ${(inner / CELL).toFixed(5)}) / ${VIEWS}.0, uv.y);\nvTint = aTint;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 c = diffuseColor.rgb; float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b));
        float cloth = (1. - smoothstep(.08, .18, (hi - lo) / max(hi, .001))) * smoothstep(.35, .55, hi);
        diffuseColor.rgb = mix(c, vTint * clamp(hi * 1.05, .4, 1.05), cloth); }`);
  };
  material.customProgramCacheKey = () => 'popup-impostor';
  const mesh = new THREE.InstancedMesh(geometry, material, capacity);
  mesh.frustumCulled = false; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(mesh);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), dir = new THREE.Vector3();
  let facing = 0; const pushBack = radius * .9;
  return {
    info: { views: VIEWS, textureSize: `${target.width}x${target.height}` },
    /** All quads stand parallel to the screen, so neighbouring ones never cut through each other. */
    begin(camera: THREE.Camera) { mesh.count = 0; camera.getWorldDirection(dir); dir.y = 0; dir.normalize(); facing = Math.atan2(-dir.x, -dir.z); },
    /** One far character: a quad turned to the camera, showing the matching side of the model. */
    push(pos: THREE.Vector3, heading: number, walking: boolean, phase: number, color: THREE.Color, cameraPos: THREE.Vector3, time: number) {
      const i = mesh.count++;
      const toCamera = Math.atan2(cameraPos.x - pos.x, cameraPos.z - pos.z);
      const view = Math.round(((toCamera - heading) / (Math.PI * 2)) * VIEWS);
      frame.setX(i, ((view % VIEWS) + VIEWS) % VIEWS);
      const bob = walking ? Math.abs(Math.sin(time * 9 + phase)) * .05 : 0;
      // Stand the quad half a body behind its spot (away from the camera), so it never slices
      // through a full-detail neighbour standing next to it.
      m4.compose(p.set(pos.x + dir.x * pushBack, bob, pos.z + dir.z * pushBack), q.setFromAxisAngle(up, facing), s); mesh.setMatrixAt(i, m4);
      tint.setXYZ(i, color.r, color.g, color.b);
    },
    end() { mesh.instanceMatrix.needsUpdate = true; frame.needsUpdate = true; tint.needsUpdate = true; },
    dispose() { scene.remove(mesh); geometry.dispose(); material.dispose(); target.dispose(); }
  };
}
