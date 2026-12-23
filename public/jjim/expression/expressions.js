// 표정 전환: 얼굴 텍스처(KHR_materials_variants)와 모프 타깃을 함께 섞는다.
//   const gltf = await new GLTFLoader().loadAsync('basic-body-expressions.glb');
//   const face = await createExpressions(THREE, gltf);
//   face.set('joy');  /* 매 프레임 */ face.update(dt);
export const EXPRESSIONS = [
  ['neutral', '기본'], ['happy', '신남'], ['joy', '활짝'],
  ['surprised', '깜짝'], ['sad', '슬픔'], ['angry', '화남'],
  ['wink', '윙크 메롱'], ['smug', '흐뭇'], ['bored', '시큰둥'],
];
const CAN_BLINK = new Set(['neutral', 'happy', 'surprised']);

export async function createExpressions(THREE, gltf, { blink = true } = {}) {
  const mesh = gltf.scene.getObjectByName('Face');
  const names = gltf.userData.gltfExtensions.KHR_materials_variants.variants.map(v => v.name);
  const ids = gltf.parser.json.meshes.find(m => m.name === 'Face').primitives[0].extensions.KHR_materials_variants.mappings;
  const maps = {};
  await Promise.all(ids.map(async m => { const mat = await gltf.parser.getDependency('material', m.material); for (const v of m.variants) maps[names[v]] = mat.map; }));

  const u = { mapB: { value: maps.neutral }, mapBlink: { value: maps.blink }, mixB: { value: 0 }, blinkAmt: { value: 0 } };
  const material = mesh.material = mesh.material.clone();
  material.map = maps.neutral;
  material.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = 'uniform sampler2D mapB, mapBlink; uniform float mixB, blinkAmt;\n' + s.fragmentShader.replace('#include <map_fragment>', `
      vec4 faceTex = mix(texture2D(map, vMapUv), texture2D(mapB, vMapUv), mixB);
      float eyeBand = step(.238, vMapUv.y) * step(vMapUv.y, .75);
      diffuseColor *= mix(faceTex, texture2D(mapBlink, vMapUv), blinkAmt * eyeBand);`);
  };

  const dict = mesh.morphTargetDictionary, w = mesh.morphTargetInfluences;
  let current = 'neutral', next = null, queued = null, t = 0, dur = .18, wait = 2.5, bt = -1;
  const ease = x => x * x * (3 - 2 * x);
  const start = (name, ms) => { next = name; t = 0; dur = Math.max(ms, 1) / 1000; u.mapB.value = maps[name]; };
  const apply = k => {
    w.fill(0);
    if (current in dict) w[dict[current]] = 1 - k;
    if (next && next in dict) w[dict[next]] = k;
    u.mixB.value = k;
  };
  return {
    mesh, maps,
    get current() { return queued?.[0] ?? next ?? current; },
    set(name, ms = 180) {
      if (!maps[name]) throw new Error(`unknown expression: ${name}`);
      if (name === this.current) return;
      if (next) queued = name === next ? null : [name, ms]; else if (name !== current) start(name, ms);
    },
    update(dt) {
      if (next) {
        t += dt; const k = Math.min(1, t / dur); apply(ease(k));
        if (k === 1) { current = next; next = null; material.map = maps[current]; apply(0); if (queued) { const q = queued; queued = null; start(...q); } }
      }
      let b = 0;
      if (blink && !next && CAN_BLINK.has(current)) {
        if (bt < 0) { if ((wait -= dt) <= 0) bt = 0; }
        else { bt += dt; b = bt < .07 ? bt / .07 : bt < .11 ? 1 : Math.max(0, 1 - (bt - .11) / .1); if (bt > .21) { bt = -1; wait = 1.8 + Math.random() * 3; } }
      } else bt = -1;
      u.blinkAmt.value = ease(b); w[dict.blink] = ease(b);
    },
  };
}
