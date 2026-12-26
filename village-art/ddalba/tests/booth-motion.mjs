import assert from 'node:assert/strict';
import { createRetargeter, shotOf } from '../../../public/jjim/photobooth/retarget.js';
import brand from '../../../public/jjim/photobooth/brands/ddalba.js';

const tracker = createRetargeter(brand);
const face = { yaw:0, pitch:0, roll:0, smile:0, jaw:0, pucker:0, blinkL:0, blinkR:0 };
const points = Array.from({length:33}, () => ({x:.5, y:.5, z:0, v:0}));
const pose = { image:points, world:points };
const point = (i,x,y) => Object.assign(points[i], {x,y,v:1});
point(11,.7,.55);
point(12,.3,.55);
assert.equal(shotOf({face}),1.6);
assert.equal(shotOf({face,pose}),1);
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
console.log('PASS framing, blink, raised arm, lateral movement and wave');
