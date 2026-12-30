import { EXPRESSIONS } from '../../expression/expressions.js';
import { boards } from '../fourcut-assets.js';

const FONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

// Backgrounds are drawn (no image downloads); `draw(ctx, w, h, t)` may animate with t (seconds).
const backgrounds = [
  ['milk-pink','밀크 핑크','#f6ccd9'],
  ['lavender','라벤더','#e8d8f2'],
  ['cream','크림','#fff2dc'],
  ['ice-blue','아이스 블루','#dbeaf7'],
  ['peach','피치','#f9decf'],
  ['mint','민트','#dceee7']
].map(([id,name,color])=>({id,name,draw(c,w,h){c.fillStyle=color;c.fillRect(0,0,w,h);}}));

function heart(c, x, y, s, color) {
  c.fillStyle = color; c.beginPath(); c.moveTo(x, y + s * .9);
  c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .6, y - s * 1.3, x, y - s * .45);
  c.bezierCurveTo(x + s * .6, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); c.fill();
}
function logo(c, x, y, size, color = '#af315b') {
  c.save(); c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * .22; c.strokeStyle = '#fff8ee'; c.lineJoin = 'round'; c.strokeText('SWEET SEOUL', x, y); c.fillStyle = color; c.fillText('SWEET SEOUL', x, y); c.restore();
}
// Single-photo frames reuse the original four-cut artwork, without the internal dividers.
// Artwork stays identical to the three four-cut designs; the large transparent window
// is drawn on its own canvas so drawing a frame never erases the captured photo.
const singleFrameSpecs = [
  { id: 'sweet-pink', name: 'Sweet Pink', rect: [15,98,490,829], opening: [46,193,473,765],
    decorations: [[[461,185],[487,195],[496,220],[497,253],[490,246],[484,224],[475,209],[467,198]]] },
  { id: 'smoothie-swirl', name: 'Smoothie Swirl', rect: [526,98,486,829], opening: [558,193,983,765], decorations: [] },
  { id: 'winter-sweet', name: 'Winter Sweet', rect: [1032,98,490,829], opening: [1069,193,1490,765],
    decorations: [
      [[1454,207],[1456,194],[1464,186],[1471,184],[1475,178],[1484,179],[1490,183],[1496,178],[1503,183],[1505,190],[1511,194],[1512,201],[1505,208],[1503,220],[1494,230],[1481,237],[1469,239],[1461,233],[1456,224]],
      [[1037,488],[1042,481],[1055,478],[1064,471],[1070,461],[1071,453],[1076,449],[1083,451],[1089,458],[1093,469],[1096,482],[1092,493],[1085,502],[1076,509],[1063,512],[1052,509],[1044,503],[1038,497]]
    ] }
];
const singleArt = new Image();
singleArt.src = boards[1];
const singleArtReady = await singleArt.decode().then(() => true, () => false);
function makeSingleOverlay(spec) {
  if (!singleArtReady) return null;
  const [x,y,w,h] = spec.rect, [left,top,right,bottom] = spec.opening;
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const c = out.getContext('2d');
  const drawArt = () => c.drawImage(singleArt,x,y,w,h,0,0,w,h);
  drawArt();
  c.clearRect(left-x,top-y,right-left,bottom-top);
  // Restore the original ribbon / fruit sticker silhouettes which cross the photo window.
  for (const polygon of spec.decorations) {
    c.save();
    c.beginPath();
    polygon.forEach(([px,py],i) => i ? c.lineTo(px-x,py-y) : c.moveTo(px-x,py-y));
    c.closePath(); c.clip(); drawArt(); c.restore();
  }
  return out;
}
const frames = [
  { id: 'none', name: '없음', draw(c,w,h) { logo(c,w*.5,h*.955,w*.04); } },
  ...singleFrameSpecs.map(spec => {
    const overlay = makeSingleOverlay(spec);
    return { id: spec.id, name: spec.name, draw(c,w,h) {
      if (overlay) c.drawImage(overlay,0,0,w,h);
      else { c.save(); c.strokeStyle='#f0a9bf'; c.lineWidth=w*.05; c.strokeRect(w*.025,w*.025,w*.95,h-w*.05); c.restore(); logo(c,w*.5,h*.955,w*.04); }
    }};
  })
];

const expressions = EXPRESSIONS.map(([id,name]) => ({id,name}));

// Manual poses (no camera, or tracking off). `clip` plays one of the body's own motions back and
// forth between two moments (seconds), `side` 1 = with the right arm only; `front` swings the raised arm to the front of the hair.
// The others give directions in the character's body frame (x = the character's left, y = up,
// z = forward): `upper` = shoulder → elbow, `fore` = elbow → wrist, for the left arm; the right
// arm mirrors it unless given.
// A hand: fingers point to `to`, the thumb's side to `face`. `fingers` are directions as seen from
// the hand (towards the thumb, along the fingers, out of the palm), joint by joint.
const curled = [[0, .1, 1], [0, -1, .2], [0, -.3, -.9]], arched = [[0, .95, .3], [0, .45, .9], [0, -.35, .95]];
const FINGER_HEART = { Index: [[0, 1, .2], [.15, .85, .5], [.85, .45, .3]], Thumb: [[.9, .5, .2], [.5, .9, .1], [-.45, .9, .1]], Middle: curled, Ring: curled, Pinky: curled };
const HALF_HEART = { Index: arched, Middle: arched, Ring: arched, Pinky: arched, Thumb: [[0, .1, 1], [0, -.35, .95], [0, -.45, .9]] };
// How an arm hangs when a pose does not use it: a little to the front, so that the long hair does not cut it in two.
const rest = { upper: [.5, -.8, .32], fore: [.12, -.75, .65] };
const poses = [

  { id: 'idle', name: '기본', arms: null },
  { id: 'wave', name: '손 흔들기', clip: { name: 'Wave', hold: [.7, 2.0], front: .45, side: 1 } },
  { id: 'cheer', name: '만세', clip: { name: 'Cheer', hold: [.75, 1.0], front: .45 } },
  { id: 'finger', name: '손하트', hearts: true, arms: { right: { upper: [-.9, .1, .5], fore: [0, .85, .5] } }, hands: { right: { to: [0, 1, .05], face: [1, 0, .1], fingers: FINGER_HEART } }, head: { roll: -.12 } },
  { id: 'cheek', name: '볼하트', hearts: true, clip: { name: 'Cheek Heart', hold: [1.4, 2.2], front: .15, side: 1 } },
  { id: 'both', name: '양손하트', hearts: true, arms: { both: { upper: [.17, -.4, .9], fore: [-.72, .4, .57] } }, hands: { both: { to: [-.35, .95, 0], face: [0, 0, -1], fingers: HALF_HEART } } },
  { id: 'v', name: '브이', clip: { name: 'Peace', hold: [1.0, 1.7], front: .45, side: 1 } },
  { id: 'open', name: '팔 벌리기', arms: { both: { upper: [.95, .15, .25], fore: [.9, .3, .3] } } },
  { id: 'shy', name: '수줍', arms: { both: { upper: [.25, -.7, .66], fore: [-.6, -.2, .77] } }, head: { pitch: .2, roll: .2 } }
];

export default {
  id: 'ddalba',
  name: 'LANEIGE · SWEET SEOUL',
  accent: '#d84472',
  bones: {
    limits: { yaw: .75, pitch: .45, roll: .45, spineYaw: .4, spineRoll: .3, minArmZ: -.35, maxBend: 2.4, maxArmUp: .5 },
  },
  backgrounds, frames, expressions, poses, rest,
  // Gesture → effect and preset pose. `always` = the preset replaces the followed arms too.
  gestures: {
    Victory: { effect: 'sparkle', label: '브이', pose: 'v' },
    Open_Palm: { effect: 'sparkle', label: '손바닥' },
    Closed_Fist: { effect: 'flash', label: '주먹' },
    Thumb_Up: { effect: 'sparkle', label: '엄지' },
    ILoveYou: { effect: 'heart', label: '사랑해' },
    FingerHeart: { effect: 'heart', label: '손하트', pose: 'finger', always: true },
    // Read from the body pose (retarget.js poseGesture). `pose` = preset used when the arms
    // themselves are out of frame.
    HeadHeart: { effect: 'heart', label: '하트', pose: 'both', always: true },
    CheekHeart: { effect: 'heart', label: '볼하트', pose: 'cheek', always: true },
    Wave: { effect: 'sparkle', label: '안녕!', pose: 'wave' }
  },
  // Expression-reactive effects.
  reactions: { smile: 'sparkle', laugh: 'sparkle', kiss: 'heart', wink: 'heart' },
  drawLogo: logo,
  heart,
  output: { width: 1080, height: 1440 }
};
