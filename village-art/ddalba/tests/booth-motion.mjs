import assert from 'node:assert/strict';
import { createRetargeter, shotOf, readHand } from '../../../public/jjim/photobooth/retarget.js';
import brand from '../../../public/jjim/photobooth/brands/ddalba.js';

const tracker = createRetargeter(brand);
const face = { yaw:0, pitch:0, roll:0, smile:0, jaw:0, pucker:0, blinkL:0, blinkR:0 };
const points = Array.from({length:33}, () => ({x:.5, y:.5, z:0, v:0}));
const pose = { image:points, world:points };
const point = (i,x,y) => Object.assign(points[i], {x,y,v:1});
point(11,.7,.55);
point(12,.3,.55);
assert.equal(shotOf({face}),1.05);
assert.equal(shotOf({face,pose}),.7);
point(27,.55,.9);
assert.equal(shotOf({face,pose}),0);
point(14,.17,.44);
const sway = [];
for (let i=0;i<12;i++) {
  point(16, .17 + .12*Math.sin(i*1.4), .22);
  face.blinkL = face.blinkR = i===3 ? .9 : 0;
  const solved = tracker.solve({face,pose}, {now:1+i*.09,mirror:true});
  assert.equal(solved.blink, i===3);
  assert.ok(solved.arms[0].fore[1] > 0);
  assert.equal(solved.arms[1], null);
  sway.push(solved.arms[0].fore[0]);
  if (i===11) assert.equal(solved.gesture,'Wave');
}
assert.ok(Math.max(...sway)-Math.min(...sway)>.3, 'the forearm follows a wave');
// A V sign moves the fingers of the hand that makes it.
const v = tracker.solve({face,pose,hands:[{gesture:'Victory',points:[{x:points[16].x,y:points[16].y}]}]}, {now:3,mirror:true});
assert.deepEqual(v.grip,[true,false]);
// The hand itself: every finger by its own bend, and the elbow below the picture does not stop the arm.
const hand = bends => { const at=[[0,0,0],[.03,-.02,-.01],[.05,-.04,-.02],[.07,-.06,-.02],[.09,-.08,-.02]]; for (let f=0;f<4;f++) { const x=.03-.02*f; at.push([x,-.09,0]); let a=0,y=-.09,z=0; for (const b of bends[f]) { a+=b; y-=.03*Math.cos(a); z-=.03*Math.sin(a); at.push([x,y,z]); } } return at.map(([x,y,z])=>({x,y,z})); };
const open=[0,0,0], shut=[1.4,1.5,1];
points[14].v = .1; // hidden elbow
let h; for (let i=0;i<30;i++) h = tracker.solve({face,pose,hands:[{gesture:'None',points:[{x:points[16].x,y:points[16].y}],world:hand([open,shut,shut,open])}]}, {now:4+i*.08,mirror:true});
assert.ok(h.arms[0] && h.hands[0] && !h.hands[1], 'my right hand is the hand on the same side of the mirror');
const tip = n => h.hands[0].fingers[n][2][1];
assert.ok(tip('Index')>.9 && tip('Pinky')>.9 && tip('Middle')<.2 && tip('Ring')<.2, 'only the bent fingers bend');
assert.ok(h.hands[0].to[1]>.9, 'the hand points up');
for (const side of [0,1]) { const m = side?1:-1, r = readHand(hand([open,open,open,open]).map(q=>[m*q.x,-q.y,-q.z]), side); assert.ok(Math.abs(r.bends.Index[0])<.05 && r.face[0]*m>.9); const f = readHand(hand([shut,shut,shut,shut]).map(q=>[m*q.x,-q.y,-q.z]), side); assert.ok(f.bends.Index[0]>1.2, 'bends towards the palm'); }
// The eyes: one lid at a time, half-way, and the glance; my left eye is the character's right one in the mirror.
const eyes = createRetargeter(brand); let e, n = 0;
const see = (o, mirror=true) => { for (let i=0;i<25;i++) e = eyes.solve({face:{...face,lookX:0,lookY:0,blinkL:.1,blinkR:.1,...o}}, {now:n+=.06,mirror}).eyes; return e; };
assert.deepEqual(see({}).lids,[0,0]);
assert.deepEqual(see({blinkL:.95}).lids,[0,1]);
assert.deepEqual(see({blinkL:.95},false).lids,[1,0]);
const half = see({blinkL:.5,blinkR:.5}).lids; assert.ok(half[0]>.2 && half[0]<.9);
see({}); assert.ok(see({lookX:.8}).gaze[0]<-.3); assert.ok(see({lookX:-.8}).gaze[0]>.2);
console.log('PASS framing, blink, raised arm, lateral movement, wave, fingers, eyelids and glance');
{ // a pout from the very first picture on, as measured on a phone: pucker 0, lips round, brows up
  const own = createRetargeter(brand); let r, t = 1; const go = o => { for (let i=0;i<20;i++) r = own.solve({face:{...face,blinkL:.1,blinkR:.1,browUp:[.1,.1],browDown:[.1,.1],...o}}, {now:t+=.06}); return r; };
  go({pout:1,browUp:[.84,.87],jaw:.32}); assert.equal(r.expression,'kiss'); assert(r.lips[0]>.9&&r.lips[1]>.9);
  go({}); assert.equal(r.expression,'normal'); assert(r.lips.every(v=>Math.abs(v)<.05));
  go({browDown:[.8,.8]}); assert(r.lips[1]<-.8&&r.lips[2]<-.8,'a frown');
  go({browUp:[.8,.1]}); assert(r.lips[1]<.1&&r.lips[2]>.8,'one brow, on the mirrored side');
}
{ // a hand on the face reaches the doll's face, the face is not upset by it, and a missed moment does not drop the arm
  const own = createRetargeter(brand), box = { x0:.38, y0:.25, x1:.62, y1:.55, cx:.5, cy:.4, w:.24, h:.3 }; let r, t = 1;
  const calm = { ...face, blinkL:.1, blinkR:.1, box };
  const hand = { gesture:'None', points: Array.from({length:21}, () => ({ x:.42, y:.45, z:0 })) };
  const go = (latest, n=10) => { for (let i=0;i<n;i++) r = own.solve(latest, { now: t += .06 }); return r; };
  go({ face: calm });
  go({ face: { ...calm, blinkR:.9 }, hands:[hand] });
  assert.ok(r.arms[0]?.touch && !r.arms[1], 'my right hand on my cheek, without any body reading');
  assert.deepEqual(r.eyes.lids, [0,0], 'the covered face stays as it was');
  go({ face: null, hands:[hand] }); assert.ok(r.arms[0]?.touch, 'the hand covers the face');
  go({ face: calm }, 3); assert.ok(r.arms[0], 'held for a moment');
  go({ face: calm }, 10); assert.equal(r.arms[0], null);
  console.log('PASS hand on the face');
}
