// Tracking results → a character pose (pure math, no DOM / three.js, so it is unit-testable).
// Character frame: x = the character's left, y = up, z = forward (towards the camera).
// "Mirror" (default) makes the character move like a mirror image of the user, matching the
// mirrored selfie preview: the user's left hand drives the character's right hand.

// One Euro filter: smooth when still, responsive when moving fast (Casiez et al. 2012).
export class OneEuro {
  constructor(minCutoff = 1.2, beta = .02, dCutoff = 1, deadZone = 0) { Object.assign(this, { minCutoff, beta, dCutoff, deadZone }); this.x = null; this.raw = null; this.dx = 0; this.t = 0; }
  static alpha(cutoff, dt) { const r = 2 * Math.PI * cutoff * dt; return r / (r + 1); }
  filter(value, t) {
    if (!Number.isFinite(value) || !Number.isFinite(t)) return this.x ?? 0;
    if (this.x === null) { this.x = this.raw = value; this.t = t; return value; }
    if (!(t > this.t)) return this.x;
    const dt = Math.min(.25, t - this.t); this.t = t;
    const dx = (value - this.raw) / dt; this.raw = value;
    this.dx += OneEuro.alpha(this.dCutoff, dt) * (dx - this.dx);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dx);
    const delta = value - this.x;
    // A continuous dead band prevents stationary noise without a threshold jump.
    const adjusted = Math.sign(delta) * Math.max(0, Math.abs(delta) - this.deadZone);
    this.x += OneEuro.alpha(cutoff, dt) * adjusted; return this.x;
  }
  reset() { this.x = this.raw = null; this.dx = 0; }
}
// Relative camera-space motion, separate from manual placement and skeletal angles.
// Face apparent size is the primary distance proxy; use a confident pose when the
// face is lost. Re-anchor when changing sources to avoid a face/shoulder scale jump.
export function createCameraPlacement() {
  const filters=[new OneEuro(1.5,1.3,1,.012),new OneEuro(1.5,1.3,1,.012),new OneEuro(1.25,1.8,1,.022)];
  let source=null, target=[0,0,0], value=[0,0,0], tracked=false;
  const bound=(v,a,b)=>Math.max(a,Math.min(b,v));
  const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(p.v??1)>=.55;
  function observe(person, {fresh,mirror=true,now,aspect=1,stageAspect=aspect}={}) {
    const b=person?.face?.box,p=person?.pose?.image;
    const faceOK=b&&[b.cx,b.cy,b.w,b.h].every(Number.isFinite)&&b.w>.025&&b.h>.035&&b.w<1.1&&b.h<1.1;
    let next, x, y, height;
    if(faceOK&&fresh==='face') {
      next='face';x=b.cx;y=b.cy;height=b.h;
    }else if(!faceOK&&fresh==='pose'&&valid(p?.[0])&&valid(p?.[11])&&valid(p?.[12])){
      const size=Math.hypot((p[11].x-p[12].x)*aspect,p[11].y-p[12].y);
      if(size<.035||size>1.5)return;
      next='pose';x=p[0].x;y=p[0].y;height=size*.70;
    }else return; // Keep the last good composition through brief occlusion.
    if(!Number.isFinite(now))return;
    // The displayed camera is center-cropped (cover); transform the measured face
    // into the exact canvas coordinate system before mapping size and position.
    const cropX=Math.max(1,aspect/stageAspect),cropY=Math.max(1,stageAspect/aspect);
    x=.5+((mirror?1-x:x)-.5)*cropX;y=.5+(y-.5)*cropY;
    const scale=bound(height*cropY/.17,.48,3.6);
    const proposed=[bound((x-.5)*2,-.92,.92),bound(y,.12,.88),Math.log(scale)];
    if(!tracked){tracked=true;value=[...proposed];target=[...proposed];}
    if(source!==next){source=next;filters.forEach((f,i)=>{f.reset();f.filter(value[i],now-1/30);});}
    target=proposed.map((v,i)=>filters[i].filter(v,now));
  }
  function advance(dt) {
    const k=1-Math.exp(-16*bound(dt,0,.1));
    value=value.map((v,i)=>v+(target[i]-v)*k);
    return {x:value[0],y:tracked?(.5-value[1])*.85:0,scale:Math.exp(value[2]),headY:tracked?value[1]:null};
  }
  function reset(){source=null;tracked=false;target=[0,0,0];value=[0,0,0];filters.forEach(f=>f.reset());}
  return {observe,advance,reset};
}
// Soft knee preserves visibly different apparent sizes at close distances
// without allowing an actor to cross the safe framing limit.
export function softScaleLimit(scale, limit) {
  const knee=limit*.65, range=limit-knee;
  return scale<=knee?scale:knee+range*(-Math.expm1(-(scale-knee)/range));
}
export function followCameraSlot(slot,motion,count=1,mode='as') {
  // Preserve the existing friend slots; the face anchor only applies to a solo photo.
  if(count>1)return {...slot,x:slot.x+motion.x/count,y:slot.y+motion.y,scale:slot.scale*softScaleLimit(motion.scale,1.65)};
  const x=mode==='with'?motion.x*.50:motion.x;
  return {...slot,x:slot.x+x,y:slot.y,scale:slot.scale*motion.scale,headY:motion.headY};
}

class Euro3 {
  constructor(...a) { this.f = [new OneEuro(...a), new OneEuro(...a), new OneEuro(...a)]; }
  filter(v, t) { return [this.f[0].filter(v[0], t), this.f[1].filter(v[1], t), this.f[2].filter(v[2], t)]; }
  reset() { this.f.forEach(f => f.reset()); }
}

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = a => Math.hypot(a[0], a[1], a[2]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const angle = (a, b) => Math.acos(clamp(dot(a, b), -1, 1));
const P = { nose: 0, lShoulder: 11, rShoulder: 12, lElbow: 13, rElbow: 14, lWrist: 15, rWrist: 16, lHip: 23, rHip: 24 };

// Joint limits for a chibi body: the upper arm never swings behind the torso or through it,
// and the elbow folds at most `maxBend`.
export function limitArm(side, upper, fore, limits) {
  let u = [...upper];
  if (u[2] < limits.minArmZ) {
    // Keep the arm's sideways/vertical heading (straight back → down) and set z to the limit.
    const h = Math.hypot(u[0], u[1]), k = Math.sqrt(1 - limits.minArmZ ** 2);
    u = h > 1e-3 ? [u[0] / h * k, u[1] / h * k, limits.minArmZ] : [0, -k, limits.minArmZ];
  }
  // side 0 = the character's left arm (+x side): keep it from crossing far over the chest.
  const inward = side === 0 ? -u[0] : u[0];
  if (inward > .35 && u[1] < .6) { const k = .35; u[0] = side === 0 ? -k : k; }
  u = norm(u);
  // Chibi proportions: a raised arm is lowered to maxArmUp and swung out to the side, and the
  // forearm is turned up by the same amount so the hand still ends up high (beside the head).
  if (limits.maxArmUp !== undefined && u[1] > limits.maxArmUp) {
    const lift = Math.asin(clamp(u[1], -1, 1)) - Math.asin(limits.maxArmUp);
    const flat = Math.hypot(u[0], u[2]), out = side === 0 ? 1 : -1;
    const horiz = flat > .2 ? [u[0] / flat, u[2] / flat] : [out, 0];
    const c = Math.sqrt(1 - limits.maxArmUp ** 2);
    u = norm([horiz[0] * c, limits.maxArmUp, horiz[1] * c]);
    const f = norm(fore); const fy = Math.min(1, Math.sin(Math.min(Math.PI / 2, Math.asin(clamp(f[1], -1, 1)) + lift)));
    const fflat = Math.hypot(f[0], f[2]) || 1, fc = Math.sqrt(1 - fy * fy);
    fore = [f[0] / fflat * fc, fy, f[2] / fflat * fc];
  }
  let f = norm(fore);
  const bend = Math.acos(clamp(dot(u, f), -1, 1));
  if (bend > limits.maxBend) {
    // Rotate the forearm back to maxBend from the upper arm, in their shared plane (folded
    // straight back on itself, the plane is chosen to fold the hand forward / up).
    const d = dot(u, f); let w = [f[0] - d * u[0], f[1] - d * u[1], f[2] - d * u[2]];
    if (len(w) < 1e-3) { const ref = Math.abs(u[2]) < .9 ? [0, 0, 1] : [0, 1, 0]; const e = dot(u, ref); w = [ref[0] - e * u[0], ref[1] - e * u[1], ref[2] - e * u[2]]; }
    w = norm(w); const c = Math.cos(limits.maxBend), sn = Math.sin(limits.maxBend);
    f = norm([u[0] * c + w[0] * sn, u[1] * c + w[1] * sn, u[2] * c + w[2] * sn]);
  }
  return { upper: u, fore: f };
}

// One hand, from its 21 points (already in the character's frame, `side` 0 = the character's left):
// where the fingers point (`to`), where the thumb's side looks (`face`) and how far every finger is bent.
const FINGERS = { Index: 5, Middle: 9, Ring: 13, Pinky: 17 };
export function readHand(pts, side) {
  const to = norm(sub([0, 1, 2].map(k => (pts[5][k] + pts[9][k] + pts[13][k] + pts[17][k]) / 4), pts[0]));
  let face = sub(pts[5], pts[17]); const e = dot(face, to); face = norm(face.map((v, k) => v - e * to[k]));
  const palm = cross(face, to).map(v => side ? v : -v), local = v => [dot(v, face), dot(v, to), dot(v, palm)];
  const bends = {};
  for (const [name, i] of Object.entries(FINGERS)) {
    const [a, b, c] = [0, 1, 2].map(k => norm(sub(pts[i + k + 1], pts[i + k]))), l = local(a);
    // Nearly straight counts as straight, so that an open hand does not look limp.
    const loose = v => Math.max(0, v - .2) * 1.15;
    bends[name] = [clamp(Math.atan2(l[2], l[1]), -.25, 1.6), clamp(loose(angle(a, b)), 0, 1.9), clamp(loose(angle(b, c)), 0, 1.3), clamp(l[0], -.4, .4)];
  }
  const thumb = [0, 1, 2].map(k => local(norm(sub(pts[k + 2], pts[k + 1]))));
  return { to, face, bends, thumb };
}
// Bends → the directions the stage turns the finger bones to: [towards the thumb, along the fingers, out of the palm].
export function fingerDirections([a, b, c, spread]) {
  let t = 0;
  return [a, b, c].map(v => { t += v; const x = spread * Math.max(0, Math.cos(Math.min(t, 1.57))), k = Math.sqrt(1 - x * x); return [x, Math.cos(t) * k, Math.sin(t) * k]; });
}
// Keeps `v` within `most` radians of `axis`.
function near(v, axis, most) {
  const a = angle(v, axis); if (a <= most) return v;
  let w = v.map((x, k) => x - dot(v, axis) * axis[k]); if (len(w) < 1e-3) w = [0, 0, 1]; w = norm(w);
  return axis.map((x, k) => x * Math.cos(most) + w[k] * Math.sin(most));
}

// A hand on the face. The chibi arm is far shorter than a person's next to its big head, so following the angles
// never gets there: these are the directions (character's left arm) that do reach, found on the doll itself.
// The forehead is out of reach, the eyes are as high as a hand goes.
const TOUCH = {
  eye: { upper: [.3, 0, .95], fore: [-.45, .9, 0] },
  cheek: { upper: [.5, -.2, .85], fore: [-.5, .85, .1] },
  mouth: { upper: [.35, -.1, .9], fore: [-.6, .8, .1] },
  chin: { upper: [.3, -.3, .9], fore: [-.75, .66, .1] }
};
const PALM = [0, 5, 9, 13, 17], TIPS = [4, 8, 12, 16, 20];
// Where a hand is on the face ({u, v}: from the middle, in face widths and heights), or null when it is not on it.
export function onFace(points, box) {
  if (!box || !points || points.length < 21) return null;
  const inside = q => q.x > box.x0 - box.w * .1 && q.x < box.x1 + box.w * .1 && q.y > box.y0 && q.y < box.y1 + box.h * .2;
  const hit = [...PALM, ...TIPS].map(i => points[i]).filter(inside);
  if (hit.length < 2) return null;
  const mid = k => hit.reduce((n, q) => n + q[k], 0) / hit.length;
  return { u: (mid('x') - box.cx) / box.w, v: (mid('y') - box.cy) / box.h };
}
export function touchArm(at, side) {
  const mix = (a, b, t) => { const k = clamp(t, 0, 1), m = f => norm(a[f].map((x, i) => x + (b[f][i] - x) * k)); return { upper: m('upper'), fore: m('fore') }; };
  const middle = mix(TOUCH.mouth, TOUCH.cheek, Math.abs(at.u) / .35);
  const arm = at.v < .15 ? mix(TOUCH.eye, middle, (at.v + .15) / .3) : mix(middle, TOUCH.chin, (at.v - .25) / .25);
  const m = v => side ? [-v[0], v[1], v[2]] : v;
  return { upper: m(arm.upper), fore: m(arm.fore) };
}
// An arm that is lost for a moment (a hand in front of the face, an elbow out of the picture) stays where it was.
const HOLD = 1.0;
const validPoint = p => p && [p.x, p.y, p.z].every(Number.isFinite);
const validSegment = (a,b) => len(sub(a,b)) > .025 && len(sub(a,b)) < .9;

export function createRetargeter(brand) {
  const limits = brand.bones.limits;
  const head = { yaw: new OneEuro(1.3, 1.7, 1, .017), pitch: new OneEuro(1.3, 1.7, 1, .017), roll: new OneEuro(1.3, 1.7, 1, .017) };
  const spine = { yaw: new OneEuro(1.0, .8, 1, .025), roll: new OneEuro(1.0, .8, 1, .025) };
  const arms = [0, 1].map(() => ({ upper: new Euro3(1.25, 1.5, 1, .03), fore: new Euro3(1.25, 1.5, 1, .03) }));
  const legs=[0,1].map(()=>({thigh:new Euro3(1.2,1.1,1,.035),shin:new Euro3(1.2,1.1,1,.035),last:null,at:-Infinity}));
  const face = { smile: new OneEuro(2, .1), jaw: new OneEuro(2.5, .1), pucker: new OneEuro(2, .1), brow: [new OneEuro(2, .1), new OneEuro(2, .1)], blinkL: new OneEuro(4, .2), blinkR: new OneEuro(4, .2) };
  const makeHand = () => ({ to: new Euro3(1.8, .8), face: new Euro3(1.8, .8), thumb: [0, 1, 2].map(() => new Euro3(1.8, .8)), bends: Object.fromEntries(Object.keys(FINGERS).map(n => [n, [0, 1, 2, 3].map(() => new OneEuro(2.2, .8))])) });
  const fingers = [makeHand(), makeHand()], look = [new OneEuro(3, 1), new OneEuro(3, 1)];
  let gazeRest = null;
  const wristHistory = [[], []];
  const state = { expression: 'normal', exprSince: 0 };
  const held = [null, null];
  let lastBox = null, lastFace = null, lastFaceAt = -Infinity, lastSpine = null, lastSpineAt = -Infinity;
  // Everybody's face at rest scores differently: full lips read as a pout, eyes looking down at the
  // phone as half closed. The resting score is learned (down fast, up slowly) and taken off.
  const resting = {};
  const beyond = (key, value, cap, learn = .004) => {
    const from = resting[key] ?? Math.min(value, cap);
    resting[key] = Math.min(cap, from + (value - from) * (value < from ? .25 : learn));
    return clamp((value - resting[key]) / (1 - resting[key]), 0, 1);
  };

  const soft = v => clamp((v - .06) / .32, 0, 1);

  // Returns { head, spine, arms[2], expression, gesture } or nulls for what is not visible.
  function solve(latest, { mirror = true, now = performance.now() / 1000 } = {}) {
    const out = { head: null, spine: null, arms: [null, null], legs:[null,null], expression: null, gesture: null, wink: false, grip: [false, false], hands: [null, null], eyes: null, lips: null };
    const s = mirror ? -1 : 1;
    const f = latest.face;
    // A covered face is often not found at all: where it just was still counts for a moment.
    if (f?.box) lastBox = { box: f.box, at: now };
    const box = lastBox && now - lastBox.at < 1 ? lastBox.box : null;
    const touches = (latest.hands || []).map(h => ({ hand: h, at: onFace(h.points, box) })).filter(t => t.at);
    // A hand in front of the face upsets the reading of it (one eye shuts, the mouth jumps): keep the face as it was.
    if (touches.length && lastFace) Object.assign(out, structuredClone(lastFace));
    else if (f && [f.yaw, f.pitch, f.roll].every(Number.isFinite)) {
      const shut = [beyond('blinkL', f.blinkL, .45), beyond('blinkR', f.blinkR, .45)], pout = Math.max(beyond('pucker', f.pucker, .8), beyond('pout', f.pout || 0, .3));
      // Each brow by itself: 1 lifted, -1 pulled down in a frown.
      const brow = [0, 1].map(k => soft(beyond('up' + k, f.browUp?.[k] || 0, .25, .001)) - soft(beyond('down' + k, f.browDown?.[k] || 0, .25, .001)));
      out.head = {
        yaw: clamp(head.yaw.filter(s * f.yaw, now), -limits.yaw, limits.yaw),
        pitch: clamp(head.pitch.filter(f.pitch, now), -limits.pitch, limits.pitch),
        roll: clamp(head.roll.filter(s * f.roll, now), -limits.roll, limits.roll)
      };
      const v = { smile: face.smile.filter(f.smile, now), jaw: face.jaw.filter(f.jaw, now), pucker: face.pucker.filter(pout, now), blinkL: face.blinkL.filter(shut[0], now), blinkR: face.blinkR.filter(shut[1], now) };
      // A blink can last a single recognition sample. Bypass expression debounce.
      out.blink = Math.min(...shut) > .48;
      // Each eye closes by itself, half-way too. The mirror image of my right eye is the character's left one.
      const lid = shut.map(s => clamp((s - .2) / .45, 0, 1)), away = Math.max(...lid) > .4;
      // Looking at the phone means looking a little down, for everybody by a different amount: that is straight ahead.
      const g = [f.lookX || 0, f.lookY || 0];
      if (!gazeRest) gazeRest = [...g]; else if (!away) gazeRest = gazeRest.map((r, k) => clamp(r + (g[k] - r) * .01, -.6, .6));
      if (!away) state.gaze = [clamp(look[0].filter(s * (g[0] - gazeRest[0]), now), -1, 1), clamp(look[1].filter((g[1] - gazeRest[1]) * 1.4, now), -1, 1)];
      out.eyes = { lids: mirror ? [lid[1], lid[0]] : lid, gaze: state.gaze || [0, 0] };
      // The lips and brows of the drawing follow by degrees.
      const brows = brow.map((b, k) => face.brow[k].filter(b, now));
      out.lips = [clamp((v.pucker - .25) / .45, 0, 1), ...(mirror ? brows.reverse() : brows)];
      const next = classifyExpression(v);
      // Hysteresis: an expression must hold ~120 ms before it shows (no flicker on noise).
      if (next.id !== state.pending) { state.pending = next.id; state.exprSince = now; }
      if (next.id !== 'sleepy' && now - state.exprSince > .12) state.expression = next.id;
      out.expression = state.expression; out.wink = state.expression === 'wink';
      out.faceValues = v;
      if (latest.fresh === undefined || latest.fresh === 'face') lastFaceAt = now;
      lastFace = structuredClone({ head: out.head, eyes: out.eyes, lips: out.lips, expression: out.expression, wink: out.wink, blink: out.blink, faceValues: v });
    } else if (lastFace && now - lastFaceAt < HOLD) Object.assign(out, lastFace, { blink: false, eyes: lastFace.eyes ? { ...lastFace.eyes, lids: [0, 0] } : null });
    else { state.pending = null; }

    const p = latest.pose;
    let found = [null, null];
    if (p && [11,12,13,14,15,16].every(i => validPoint(p.world?.[i]) && p.image?.[i])) {
      // MediaPipe world landmarks: metres, origin between the hips, x → image right, y down,
      // z smaller = closer to the camera. Map into the character frame.
      const pt = i => { const w = p.world[i]; return [s * w.x, -w.y, -w.z]; };
      const vis = i => p.world[i].v;
      // Which landmark side drives the character's left (0) / right (1) arm.
      const sides = mirror ? [['r', 12, 14, 16], ['l', 11, 13, 15]] : [['l', 11, 13, 15], ['r', 12, 14, 16]];
      const sh = [pt(sides[0][1]), pt(sides[1][1])];
      if (vis(11) > .5 && vis(12) > .5 && validSegment(sh[0], sh[1]) && sh[0][0] - sh[1][0] > .04) {
        const across = sub(sh[0], sh[1]); // character's right shoulder → left shoulder
        out.spine = {
          roll: clamp(spine.roll.filter(Math.atan2(across[1], across[0]), now), -limits.spineRoll, limits.spineRoll),
          yaw: clamp(spine.yaw.filter(Math.atan2(-across[2], across[0]), now), -limits.spineYaw, limits.spineYaw)
        };
      }
      if (out.spine) { lastSpine = out.spine; if (latest.fresh === undefined || latest.fresh === 'pose') lastSpineAt = now; }
      found = matchHands(p, latest.hands || [], sides);
      sides.forEach(([, si, ei, wi], k) => {
        // In a selfie the elbow is often below the picture. When the hand itself is seen, the estimate is good enough.
        if (vis(si) < .5 || vis(ei) < .45 || vis(wi) < .35 || !validSegment(pt(ei),pt(si)) || !validSegment(pt(wi),pt(ei))) { wristHistory[k].length = 0; return; }
        const upper = norm(sub(pt(ei), pt(si))), fore = norm(sub(pt(wi), pt(ei)));
        const lim = limitArm(k, upper, fore, limits);
        out.arms[k] = { upper: norm(arms[k].upper.filter(lim.upper, now)), fore: norm(arms[k].fore.filter(lim.fore, now)) };
        const h = found[k];
        if (h?.world?.length === 21 && h.world.every(validPoint)) {
          const r = readHand(h.world.map(q => [s * q.x, -q.y, -q.z]), k), F = fingers[k], bends = {};
          for (const n in r.bends) bends[n] = r.bends[n].map((v, j) => F.bends[n][j].filter(v, now));
          out.hands[k] = { live: true, to: near(norm(F.to.filter(r.to, now)), out.arms[k].fore, 1.2), face: norm(F.face.filter(r.face, now)), bends,
            fingers: { ...Object.fromEntries(Object.entries(bends).map(([n, b]) => [n, fingerDirections(b)])), Thumb: r.thumb.map((v, j) => norm(F.thumb[j].filter(v, now))) } };
        }
        const hist = wristHistory[k]; if (latest.fresh === undefined || latest.fresh === 'pose') hist.push([now, p.image[wi].x, p.image[wi].y]); while (hist.length && now - hist[0][0] > 1.2) hist.shift();
      });
      out.gesture = poseGesture(p, latest.face, wristHistory, now);
    }
    if (!out.spine && lastSpine && now - lastSpineAt < HOLD) out.spine = lastSpine;
    // Retarget visible hips/knees/ankles independently from arms. No invented
    // lower-body motion for a cropped selfie; hold briefly then release.
    const legSides=mirror?[[24,26,28],[23,25,27]]:[[23,25,27],[24,26,28]];
    legSides.forEach(([hip,knee,ankle],i)=>{
      const leg=legs[i],idx=[hip,knee,ankle];
      if(p&&idx.every(j=>validPoint(p.world?.[j])&&(p.world[j].v??0)>.55&&(p.image?.[j]?.v??0)>.5)){
        const pt=j=>[s*p.world[j].x,-p.world[j].y,-p.world[j].z];
        if(validSegment(pt(knee),pt(hip))&&validSegment(pt(ankle),pt(knee))){
          const thigh=norm(sub(pt(knee),pt(hip))),shin=norm(sub(pt(ankle),pt(knee)));
          leg.last={thigh:norm(leg.thigh.filter(thigh,now)),shin:norm(leg.shin.filter(shin,now))};
          if(latest.fresh===undefined||latest.fresh==='pose')leg.at=now;
        }
      }
      if(leg.last&&now-leg.at<HOLD)out.legs[i]=leg.last;
    });

    // A hand on the face goes to the same place on the doll's face, even when the body or the elbow is not found.
    for (const { hand, at } of touches) {
      // Which arm: the one the body reading gave the hand to, or else the side of the face it comes from.
      let k = found.indexOf(hand);
      if (k < 0) k = s * (hand.points[0].x - box.cx) > 0 ? 0 : 1;
      const to = touchArm(at, k);
      out.arms[k] = { upper: norm(arms[k].upper.filter(to.upper, now)), fore: norm(arms[k].fore.filter(to.fore, now)), touch: true };
      if (out.hands[k]) out.hands[k].to = near(out.hands[k].to, out.arms[k].fore, 1.2);
    }
    [0, 1].forEach(k => {
      if (out.arms[k]) { if (latest.fresh === undefined || latest.fresh === 'pose' || out.arms[k].touch || !held[k]) held[k] = { arm: out.arms[k], at: now }; }
      else if (held[k] && now - held[k].at < HOLD) out.arms[k] = held[k].arm;
      else { held[k] = null; }
    });

    const hands = latest.hands;
    // Which of the character's hands makes a V: the wrist nearest to that hand.
    if (p?.image?.[15] && p.image[16]) for (const h of hands || []) if (h.gesture === 'Victory') {
      const d = i => Math.hypot(p.image[i].x - h.points[0].x, p.image[i].y - h.points[0].y);
      const right = d(16) < d(15); out.grip[right === mirror ? 0 : 1] = true;
    }
    if (!out.gesture && hands?.length) out.gesture = handGesture(hands, latest.face);
    return out;
  }
  return { solve, state };
}

// Which seen hand belongs to the character's left (0) and right (1) arm: the nearest wrist, each hand once.
function matchHands(p, hands, sides) {
  const found = [null, null], pairs = [];
  hands.forEach(h => sides.forEach(([, , , wi], k) => p.image[wi].v >= .2 && pairs.push([Math.hypot(p.image[wi].x - h.points[0].x, p.image[wi].y - h.points[0].y), h, k])));
  for (const [d, h, k] of pairs.sort((a, b) => a[0] - b[0])) if (d < .25 && !found[k] && !found.includes(h)) found[k] = h;
  return found;
}

export function classifyExpression(v) {
  const closedL = v.blinkL > .5, closedR = v.blinkR > .5;
  if (v.jaw > .35 && v.smile > .35) return { id: 'laugh' };
  if (v.jaw > .4) return { id: 'surprise' };
  if (v.pucker > .55) return { id: 'kiss' };
  if (closedL !== closedR && Math.abs(v.blinkL - v.blinkR) > .35) return { id: 'wink' };
  if (closedL && closedR) return { id: 'sleepy' };
  if (v.smile > .45) return { id: 'smile' };
  return { id: 'normal' };
}

// Gestures read from the body: heart over the head, cheek heart, waving.
export function poseGesture(p, face, history, now) {
  const img = p.image, nose = img[0], lw = img[15], rw = img[16], ls = img[11], rs = img[12];
  const shoulderW = Math.abs(ls.x - rs.x) || .2;
  const top = face?.box ? face.box.y0 : nose.y - shoulderW * .6;
  if (lw.v > .5 && rw.v > .5) {
    if (lw.y < top && rw.y < top && Math.abs(lw.x - rw.x) < shoulderW * .9) return 'HeadHeart';
    if (face?.box) {
      const b = face.box, nearCheek = w => Math.abs(w.y - (b.cy + b.h * .15)) < b.h * .55 && Math.abs(w.x - b.cx) < b.w * 1.1;
      if (nearCheek(lw) && nearCheek(rw)) return 'CheekHeart';
    }
  }
  for (const hist of history) {
    if (hist.length < 6 || now - hist[0][0] < .6) continue;
    const last = hist[hist.length - 1]; if (last[2] > ls.y) continue; // hand must be up
    let turns = 0, prev = 0;
    for (let i = 1; i < hist.length; i++) { const d = hist[i][1] - hist[i - 1][1]; if (Math.abs(d) < .006) continue; const sign = Math.sign(d); if (prev && sign !== prev) turns++; prev = sign; }
    const xs = hist.map(h => h[1]); if (turns >= 2 && Math.max(...xs) - Math.min(...xs) > shoulderW * .25) return 'Wave';
  }
  return null;
}

// Gestures read from the hands: MediaPipe's categories plus a finger-heart check.
export function handGesture(hands, face) {
  for (const h of hands) if (isFingerHeart(h.points)) return 'FingerHeart';
  if (hands.length === 2 && face?.box) {
    const b = face.box, near = h => Math.abs(h.points[0].y - b.cy) < b.h * .8 && Math.abs(h.points[0].x - b.cx) < b.w * 1.3;
    if (near(hands[0]) && near(hands[1])) return 'CheekHeart';
  }
  const named = hands.find(h => h.gesture && h.gesture !== 'None');
  return named ? named.gesture : null;
}
export function isFingerHeart(pts) {
  if (!pts || pts.length < 21) return false;
  const d = (a, b) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
  const size = d(0, 9) || .1;
  const curled = [12, 16, 20].every((tip, i) => d(tip, 0) < d([10, 14, 18][i], 0) * 1.05);
  return d(4, 8) < size * .35 && curled && d(8, 5) > size * .45;
}

export function shotOf(latest) {
  const inView = (i, p = latest.pose?.image[i]) => p && p.v > .5 && p.y > 0 && p.y < .98 && p.x > 0 && p.x < 1;
  if (latest.pose) {
    if (inView(27) || inView(28)) return 0;           // ankles: whole body
    if (inView(25) || inView(26)) return .35;         // knees
    if (inView(23) || inView(24)) return .5;          // hips: from the thighs up
    if (inView(11) || inView(12)) return .7;          // shoulders: waist up
  }
  return latest.face ? 1.05 : null;                    // face only
}

