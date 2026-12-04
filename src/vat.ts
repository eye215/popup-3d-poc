// VAT (vertex animation texture) crowd: the idle and walk clips are baked once into float
// textures (every vertex's skinned position and normal, frame by frame). Then every character
// is one instance of a single InstancedMesh: no skeleton, no mixer, one draw call for all.
// The vertex shader reads the pose for each instance's clip and time.
import * as THREE from 'three';
import type { BakeSource } from './types';

export interface VatInfo { vertices: number; triangles: number; frames: number; textureSize: string; textureMb: number; bakeMs: number; }

const FRAMES = 16;                       // per clip; poses in between are blended in the shader
export function bakeVat(src: BakeSource) {
  const t0 = performance.now();
  const { root, mesh } = src;
  root.updateMatrixWorld(true);
  const geometry = mesh.geometry, n = geometry.attributes.position.count, normal = geometry.attributes.normal;
  const width = Math.min(4096, n), rows = Math.ceil(n / width), clips = [src.idle, src.walk];
  const height = rows * FRAMES * clips.length;
  const pos = new Uint16Array(width * height * 4), nrm = new Uint16Array(width * height * 4);
  // Positions end up in the model root's space (the mesh may sit under scaled parents).
  const meshToRoot = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld);
  const normalMatrix = new THREE.Matrix3().getNormalMatrix(meshToRoot);
  const mixer = new THREE.AnimationMixer(root);
  const p = new THREE.Vector3(), q = new THREE.Vector3(), v = new THREE.Vector3(), nn = new THREE.Vector3();
  const half = THREE.DataUtils.toHalfFloat;
  clips.forEach((clip, c) => {
    const action = clip ? mixer.clipAction(clip).play() : null;
    for (let f = 0; f < FRAMES; f++) {
      if (action && clip) { action.time = (f / FRAMES) * clip.duration; mixer.update(0); }
      root.updateMatrixWorld(true); mesh.skeleton.update();
      for (let i = 0; i < n; i++) {
        p.fromBufferAttribute(geometry.attributes.position, i);
        v.copy(p); mesh.applyBoneTransform(i, v);
        // Skinned normal: move a point a little along the bind-pose normal and see where it lands.
        nn.fromBufferAttribute(normal, i); q.copy(p).addScaledVector(nn, .01); mesh.applyBoneTransform(i, q);
        nn.subVectors(q, v).applyMatrix3(normalMatrix).normalize();
        v.applyMatrix4(meshToRoot);
        const k = ((c * FRAMES + f) * rows * width + i) * 4;
        pos[k] = half(v.x); pos[k + 1] = half(v.y); pos[k + 2] = half(v.z); pos[k + 3] = half(1);
        nrm[k] = half(nn.x); nrm[k + 1] = half(nn.y); nrm[k + 2] = half(nn.z); nrm[k + 3] = 0;
      }
    }
    action?.stop();
  });
  mixer.uncacheRoot(root);
  const tex = (data: Uint16Array) => { const t = new THREE.DataTexture(data, width, height, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; return t; };
  // A plain (unskinned) copy of the geometry, plus each vertex's index into the textures.
  const base = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'uv', 'color']) if (geometry.attributes[name]) base.setAttribute(name, geometry.attributes[name]);
  if (geometry.index) base.setIndex(geometry.index);
  base.setAttribute('vatIndex', new THREE.BufferAttribute(Float32Array.from({ length: n }, (_, i) => i), 1));
  const info: VatInfo = {
    vertices: n, triangles: (geometry.index ? geometry.index.count : n) / 3, frames: FRAMES * clips.length,
    textureSize: `${width}x${height}`, textureMb: +((pos.byteLength + nrm.byteLength) / 1048576).toFixed(1), bakeMs: Math.round(performance.now() - t0)
  };
  return { geometry: base, posTex: tex(pos), nrmTex: tex(nrm), width, rows, durations: clips.map(c => c?.duration || 1), material: src.material, info };
}

export function createVatCrowd(scene: THREE.Scene, baked: ReturnType<typeof bakeVat>, capacity: number) {
  const uniforms = {
    uVatPos: { value: baked.posTex }, uVatNrm: { value: baked.nrmTex }, uTime: { value: 0 },
    uWidth: { value: baked.width }, uRows: { value: baked.rows }, uFrames: { value: FRAMES }, uDur: { value: new THREE.Vector2(...baked.durations) }
  };
  const material = (baked.material as THREE.MeshStandardMaterial).clone();
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>
      uniform highp sampler2D uVatPos; uniform highp sampler2D uVatNrm; uniform float uTime, uWidth, uRows, uFrames; uniform vec2 uDur;
      attribute float vatIndex; attribute vec3 aAnim; attribute vec3 aTint; varying vec3 vTint;
      ivec2 vatAt(float frame) { return ivec2(int(mod(vatIndex, uWidth)), int(frame * uRows + floor(vatIndex / uWidth))); }
      vec4 vatPose(highp sampler2D tex) {
        float clip = aAnim.x, dur = clip < .5 ? uDur.x : uDur.y;
        float f = fract((uTime * aAnim.z + aAnim.y) / dur) * uFrames, f0 = floor(f), f1 = mod(f0 + 1., uFrames);
        float base = clip * uFrames;
        return mix(texelFetch(tex, vatAt(base + f0), 0), texelFetch(tex, vatAt(base + f1), 0), f - f0);
      }`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = normalize(vatPose(uVatNrm).xyz);\n#ifdef USE_TANGENT\nvec3 objectTangent = vec3(tangent.xyz);\n#endif')
      .replace('#include <begin_vertex>', 'vec3 transformed = vatPose(uVatPos).xyz;\nvTint = aTint;');
    // Clothing dye per instance: light, low-saturation texels (white clothes) take the tint.
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint;').replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c = diffuseColor.rgb; float hi = max(c.r, max(c.g, c.b)), lo = min(c.r, min(c.g, c.b));
        float cloth = (1. - smoothstep(.08, .18, (hi - lo) / max(hi, .001))) * smoothstep(.35, .55, hi);
        diffuseColor.rgb = mix(c, vTint * clamp(hi * 1.1, .4, 1.1), cloth); }`);
  };
  material.customProgramCacheKey = () => 'popup-vat';
  const layer = () => {
    const geometry = baked.geometry.clone();
    const anim = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3), tint = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 3), 3);
    anim.setUsage(THREE.DynamicDrawUsage); geometry.setAttribute('aAnim', anim); geometry.setAttribute('aTint', tint);
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.castShadow = false; mesh.receiveShadow = true;
    scene.add(mesh); return { mesh, geometry, anim, tint };
  };
  const near = layer();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  return {
    begin(time: number) { uniforms.uTime.value = time; near.mesh.count = 0; },
    /** Add one visible character this frame. */
    push(pos: THREE.Vector3, heading: number, walking: boolean, phase: number, color: THREE.Color) {
      const L = near, i = L.mesh.count++;
      m4.compose(pos, q.setFromAxisAngle(up, heading), s); L.mesh.setMatrixAt(i, m4);
      L.anim.setXYZ(i, walking ? 1 : 0, phase, 1); L.tint.setXYZ(i, color.r, color.g, color.b);
    },
    end() { for (const L of [near]) { L.mesh.instanceMatrix.needsUpdate = true; L.anim.needsUpdate = true; L.tint.needsUpdate = true; } },
    dispose() { for (const L of [near]) { scene.remove(L.mesh); L.geometry.dispose(); } material.dispose(); baked.posTex.dispose(); baked.nrmTex.dispose(); }
  };
}
