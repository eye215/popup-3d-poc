import { Matrix4, PerspectiveCamera, Vector3, Quaternion } from '../vendor/three.module.min.js';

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
// Plates with open eyes: on these the lids and the irises follow. The others have eyes of their own.
const OPEN = new Set(['neutral','happy','surprised','sad','angry']);
const tracked = {normal:'neutral', smile:'happy', laugh:'happy', surprise:'surprised', sleepy:'blink', kiss:'neutral'};

export const MAX_ACTORS = 2;

// The map owns its shaders, clothes and textures. Run only its renderer in an
// isolated document so map controls, CSS and multiplayer stay out of the booth.
  // An explicit outfit from the map takes precedence. Read the live map or its
  // persisted look before the studio can create a new arrival outfit.
const validLook=value=>typeof value==='string'&&/^[0-9a-z]{20}$/.test(value);
function initialVisitorLook(){
  let code=location.hash.slice(1);
  if(!validLook(code))try{code=window.opener?.photoOwnLook?.()||'';}catch{}
  if(!validLook(code))try{
    const saved=JSON.parse(localStorage.getItem('ddalba:visitor-look:v1'));
    code=Array.isArray(saved)&&saved.length===21&&saved.slice(0,20).every(n=>Number.isInteger(n)&&n>=-1&&n<35)?saved.slice(0,20).map(n=>(n+1).toString(36)).join(''):'';
  }catch{code='';}
  return validLook(code)?code:"";
}

export async function createStage(canvas) {
  let code=initialVisitorLook();
  const frame=document.createElement('iframe');
  frame.setAttribute('aria-hidden','true');frame.tabIndex=-1;
  frame.style.cssText='position:fixed;left:-10000px;top:0;width:512px;height:576px;border:0;pointer-events:none;';
  const ready=new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Village renderer timed out')),45000);
    frame.onload=()=>{clearTimeout(timer);const draw=frame.contentWindow?.photoRenderer;if(typeof draw==='function')resolve(draw);else reject(Error('Village renderer unavailable'));};
    frame.onerror=()=>{clearTimeout(timer);reject(Error('Village renderer failed to load'));};
  });
  frame.src='../../village-ddalba/index.html?intro=0#studio';
  document.body.append(frame);
  let faces,draw,source;
  try{
    [faces,draw]=await Promise.all([loadFaces(),ready]);
    source=frame.contentDocument.getElementById('gl');
    if(!source)throw Error('Village renderer canvas unavailable');
    if(!validLook(code))code=frame.contentWindow.photoOwnLook?.()||'';
    if(!validLook(code))throw Error('Visitor outfit unavailable');
  }catch(error){frame.remove();throw error;}
  const ctx=canvas.getContext('2d');
  const originalCode=code;
  const camera = new PerspectiveCamera(30, .75, .1, 100);
  const placement = { x: 0, y: 0, scale: 1 };
  const actors = Array.from({length: MAX_ACTORS}, () => ({
    head: [0,0,0], spine: [0,0,0], model: new Matrix4(), vp: new Matrix4(),
    arms: [0,1].map(() => ({ w: 0, up: [0,-1,0], fore: [0,-1,0], grip: 0, hand: null, handW: 0 })), eyes: [0,0,0,0], lips: [0,0,0],
    clip: null, clipW: 0, clipT: 0, mix: [], aim: {}
  }));
  let count = 1, slots = [], targets = [], expressions = [], zoom = 0, goal = 0, frozen = false;
  const view = new Quaternion();
  function update(dt) {
    if (frozen) return;
    const k = 1 - Math.exp(-18 * dt);
    zoom += (goal - zoom) * k;
    const half = 1.46 / (1 + zoom);
    camera.position.set(0, .99 + .2 * zoom, half / Math.tan(camera.fov * Math.PI / 360));
    camera.quaternion.slerp(view, k);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    actors.slice(0,count).forEach((a,i) => {
      const s = slots[i], scale = placement.scale * s.scale;
      // Scale around the head rather than the feet, so a close-up stays in view.
      // Manual drag/pinch is independent of tracking and keeps its offset.
      const y=Number.isFinite(s.headY) ? camera.position.y+(1-2*s.headY)*half-1.35*scale+placement.y*1.9 : (placement.y+s.y)*1.9;
      a.model.compose(new Vector3((placement.x+s.x)*half*camera.aspect,y,0),new Quaternion(),new Vector3(scale,scale,scale));
      a.vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(a.model);
      move(a, targets[i] || {}, k, dt);
    });
  }
  // Target pose -> parts of the body's own motions (mix) and turned bones (aim), eased.
  function move(a, t, k, dt) {
    const ease = (from, to, q = k) => from.forEach((v,j) => { from[j] += (to[j]-v)*q; });
    // A blink is over in a tenth of a second: the eyes ease the least.
    ease(a.eyes, t.eyes ? [...t.eyes.lids, ...t.eyes.gaze] : [0,0,0,0], 1 - Math.exp(-40*dt));
    ease(a.lips, t.lips || [0,0,0]);
    const spine = [t.spine?.yaw || 0, 0, t.spine?.roll || 0];
    ease(a.spine, spine);
    // The head sits on the spine, so it only turns by what is left.
    ease(a.head, t.head ? [t.head.yaw-spine[0], t.head.pitch, t.head.roll-spine[2]] : [0,0,0]);
    if (t.clip !== a.clip && a.clipW < .05) { a.clip = t.clip; a.clipT = 0; }
    a.clipW += ((t.clip && t.clip === a.clip ? 1 : 0) - a.clipW)*k;
    a.clipT += dt;
    a.free = !!t.free; a.mix = []; a.aim = { up: [null,null], fore: [null,null], hand: [null,null], head: a.head, spine: a.spine };
    let raised = 0;
    a.arms.forEach((m,j) => {
      const arm = t.arms?.[j];
      if (arm) {
        const swing = arm.swing ? .3*Math.sin(performance.now()*.011) : 0;
        if (m.w < .05) { m.up = [...arm.upper]; m.fore = [...arm.fore]; }
        ease(m.up, arm.upper); ease(m.fore, [arm.fore[0]+swing, arm.fore[1], arm.fore[2]]);
      }
      m.w += ((arm ? 1 : 0) - m.w)*k;
      m.grip += ((t.grip?.[j] ? 1 : 0) - m.grip)*k;
      if (m.w > .01) {
        // Raised hands show their palm, as in the body's own cheer.
        const lift = Math.max(0, Math.min(1, m.fore[1]*1.6+.2))*m.w;
        raised = Math.max(raised, lift);
        if (lift > .01) a.mix.push(['Cheer', .9, lift, false, j ? 'R' : 'L']);
        a.aim.up[j] = { to: m.up, w: m.w }; a.aim.fore[j] = { to: m.fore, w: m.w };
      }
      const hand = t.hands?.[j];
      if (hand && (m.handW < .05 || !!hand.live !== !!m.hand?.live && hand.live)) m.hand = hand.live ? structuredClone(hand) : hand;
      else if (hand?.live) { ease(m.hand.to, hand.to); ease(m.hand.face, hand.face); for (const n in hand.fingers) hand.fingers[n].forEach((d,i) => ease(m.hand.fingers[n][i], d)); }
      m.handW += ((hand && (hand.live && m.hand.live || String(hand.to) === String(m.hand.to)) ? 1 : 0) - m.handW)*k;
      if (m.hand && m.handW > .01) {
        a.aim.hand[j] = { ...m.hand, w: m.handW };
      }
      if (m.grip > .01) a.mix.push(['Peace', 1.2, m.grip, j === 0, j ? 'r' : 'l']);
    });
    if (a.clip && a.clipW > .01) {
      const [from,to] = a.clip.hold, span = to-from, p = (a.clipT/span) % 2;
      a.mix.unshift([a.clip.name, from + span*(p > 1 ? 2-p : p), a.clipW, false]);
    }
    a.fwd = a.clip ? a.clip.front*a.clipW*(1-raised) : 0;
  }
  function paint(out) {
    if (source.width !== out.width || source.height !== out.height) {
      source.width = out.width; source.height = out.height;
    }
    const image = draw(code, actors.slice(0,count).map((a,i) => { const face = tracked[expressions[i]] || expressions[i]; return ({
      vp: a.vp.elements, eye: camera.position.toArray(), mix: a.mix, aim: a.aim, fwd: a.fwd, free: a.free,
      expression: faces[face], closed: faces.blink,
      eyes: OPEN.has(face) ? a.eyes : null,
      // An open mouth stays as drawn, and so does an expression that was picked by hand.
      lips: !(expressions[i] in tracked) ? null : [face === 'neutral' ? a.lips[0] : 0, ...(face === 'neutral' || face === 'happy' ? a.lips.slice(1) : [0,0])]
    }); }));
    const c = out === canvas ? ctx : out.getContext('2d');
    c.clearRect(0,0,out.width,out.height);
    c.drawImage(image,0,0);
    return out;
  }
  return {
    placement, update, getLook:()=>code, setLook(value){code=/^[0-9a-z]{20}$/.test(value)?value:originalCode;}, render: () => paint(canvas),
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


