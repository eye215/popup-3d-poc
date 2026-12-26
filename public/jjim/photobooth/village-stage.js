import { Matrix4, PerspectiveCamera, Vector3, Euler, Quaternion } from '../vendor/three.module.min.js';

// Read the embedded JPEGs directly, without loading a second character rig.
async function loadFaces() {
  const response = await fetch('../assets/basic-body-expressions.glb');
  if (!response.ok) throw Error('Could not load expression textures');
  const bytes = await response.arrayBuffer();
  const length = new DataView(bytes).getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, length)));
  const faces = {};
  await Promise.all(gltf.images.filter(i => i.name.startsWith('face_')).map(async image => {
    const view = gltf.bufferViews[image.bufferView];
    const data = new Uint8Array(bytes, 28 + length + view.byteOffset, view.byteLength);
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([data], {type:image.mimeType}));
    try { await img.decode(); faces[image.name.slice(5)] = img; }
    finally { URL.revokeObjectURL(img.src); }
  }));
  return faces;
}
const tracked = {normal:'neutral', smile:'happy', laugh:'joy', surprise:'surprised', sleepy:'blink', kiss:'smug'};

export const MAX_ACTORS = 2;

// The map owns its shaders, clothes and textures. Run only its renderer in an
// isolated document so map controls, CSS and multiplayer stay out of the booth.
export async function createStage(canvas) {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.src = '../../village-ddalba/index.html?intro=0#studio';
  const ready = new Promise(resolve => frame.onload = resolve);
  document.body.append(frame);
  const [faces] = await Promise.all([loadFaces(), ready]);
  const draw = frame.contentWindow.photoRenderer;
  if (!draw) { frame.remove(); throw Error('Village renderer unavailable'); }
  const source = frame.contentDocument.getElementById('gl');
  const ctx = canvas.getContext('2d');
  let code = location.hash.slice(1);
  try { code ||= localStorage.getItem('ddalba.outfit'); } catch {}
  const camera = new PerspectiveCamera(30, .75, .1, 100);
  const placement = { x: 0, y: 0, scale: 1 };
  const actors = Array.from({length: MAX_ACTORS}, () => ({
    turn: [0,0,0], arms: [0,0,0,0], model: new Matrix4(), vp: new Matrix4()
  }));
  let count = 1, slots = [], targets = [], expressions = [], zoom = 0, goal = 0, frozen = false;
  const view = new Quaternion();
  function update(dt) {
    if (frozen) return;
    const k = 1 - Math.exp(-12 * dt);
    zoom += (goal - zoom) * k;
    const half = 1.46 / (1 + zoom);
    camera.position.set(0, .99 + .2 * zoom, half / Math.tan(camera.fov * Math.PI / 360));
    camera.quaternion.slerp(view, k);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    actors.slice(0,count).forEach((a,i) => {
      const t = targets[i], s = slots[i], scale = placement.scale * s.scale;
      const position = new Vector3((placement.x+s.x)*half*camera.aspect, (placement.y+s.y)*1.9, 0);
      const rotation = new Quaternion().setFromEuler(new Euler(0,t?.spine?.yaw || 0,t?.spine?.roll || 0));
      a.model.compose(position, rotation, new Vector3(scale,scale,scale));
      a.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(a.model);
      ['yaw','pitch','roll'].forEach((key,j) => {
        a.turn[j] += ((t?.head?.[key] || 0) - a.turn[j])*k;
      });
      [0,1].forEach(j => {
        const arm = t?.arms?.[j];
        const lift = arm ? Math.max(0, Math.min(1, .5 + .35*arm.upper[1] + .25*arm.fore[1])) : 0;
        const sway = arm?.swing ? .45*Math.sin(performance.now()*.011) : (arm?.sway || 0)*.75;
        a.arms[j] += (lift - a.arms[j])*k;
        a.arms[j+2] += (sway - a.arms[j+2])*k;
      });
    });
  }
  function paint(out) {
    if (source.width !== out.width || source.height !== out.height) {
      source.width = out.width; source.height = out.height;
    }
    const image = draw(code, actors.slice(0,count).map((a,i) => ({
      vp: a.vp.elements, eye: camera.position.toArray(), turn: a.turn, arms: a.arms,
      expression: faces[tracked[expressions[i]] || expressions[i]]
    })));
    const c = out === canvas ? ctx : out.getContext('2d');
    c.clearRect(0,0,out.width,out.height);
    c.drawImage(image,0,0);
    return out;
  }
  return {
    placement, update, render: () => paint(canvas),
    resize(w,h) {
      const ratio = Math.min(devicePixelRatio,2);
      canvas.width = w*ratio; canvas.height = h*ratio; camera.aspect = w/h;
    },
    snapshot(width,height) { return paint(Object.assign(document.createElement('canvas'),{width,height})); },
    setCount(n) { count=n; }, get count() { return count; },
    setSlots(s) { slots=s; }, setTargets(t) { targets=t; }, setExpressions(e) { expressions=e; },
    setFov(f) { camera.fov=f; }, setFraming(f) { goal=f; },
    setView(q) { if(q) view.copy(q); else view.identity(); },
    freeze(on) { frozen=on; },
    headScreen(i) {
      const p = new Vector3(0,1.35,0).applyMatrix4(actors[i].vp);
      return { x:(p.x+1)/2, y:(1-p.y)/2, r:.15*placement.scale };
    },
    dispose() { frame.remove(); }
  };
}
