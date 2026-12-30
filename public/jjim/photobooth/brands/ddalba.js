import { EXPRESSIONS } from '../../expression/expressions.js';
import { atlas, atlasReady } from './sweet-seoul-atlas.js';
const atlasLoaded = await atlasReady;

const FONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif';

// Backgrounds are drawn (no image downloads); `draw(ctx, w, h, t)` may animate with t (seconds).
const koreanBackgrounds = [
  {id:'hanok-snow',name:'겨울 한옥',column:0,row:0,focus:.5},
  {id:'seoul-sunset',name:'서울의 노을',column:1,row:0,focus:.7},
  {id:'silk-screen',name:'달빛 병풍',column:0,row:1,focus:.5},
  {id:'palace-garden',name:'눈 내린 궁궐',column:1,row:1,focus:.6}
].map(b=>({...b,draw(c,w,h){
  if(!atlasLoaded){c.fillStyle='#f4e5ec';c.fillRect(0,0,w,h);return;}
  const tileW=atlas.naturalWidth/2,tileH=atlas.naturalHeight/2,aw=tileW-2,ah=tileH-2;
  const scale=Math.max(w/aw,h/ah),sw=w/scale,sh=h/scale;
  const sx=b.column*tileW+1+(aw-sw)*b.focus,sy=b.row*tileH+1+(ah-sh)*.5;
  c.drawImage(atlas,sx,sy,sw,sh,0,0,w,h);
}}));
const backgrounds = [
  ...koreanBackgrounds,
  { id: 'pastel', name: '파스텔', draw(c, w, h) {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#ffe3ec'); g.addColorStop(.5, '#fff4dc'); g.addColorStop(1, '#dff1ff'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 26; i++) { const x = (i * 197) % w, y = (i * 331) % h; c.beginPath(); c.arc(x, y, w * (.012 + (i % 4) * .006), 0, 7); c.fill(); }
  } },
  { id: 'night', name: '별밤', draw(c, w, h, t = 0) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1c2350'); g.addColorStop(1, '#5a3c7a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = (i * 263) % w, y = (i * 151) % (h * .8); const a = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)); c.fillStyle = `rgba(255,250,220,${a})`; c.beginPath(); c.arc(x, y, w * (.002 + (i % 3) * .0015), 0, 7); c.fill(); }
    c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(w * .8, h * .14, w * .07, 0, 7); c.fill(); c.fillStyle = '#2a2d5e'; c.beginPath(); c.arc(w * .77, h * .125, w * .065, 0, 7); c.fill();
  }, animated: true },
  { id: 'hearts', name: '하트', draw(c, w, h) {
    c.fillStyle = '#ffd1dc'; c.fillRect(0, 0, w, h);
    for (let y = 0, row = 0; y < h + w * .1; y += w * .1, row++) for (let x = row % 2 ? w * .05 : 0; x < w + w * .1; x += w * .1) heart(c, x, y, w * .028, 'rgba(255,255,255,.6)');
  } }
];

function heart(c, x, y, s, color) {
  c.fillStyle = color; c.beginPath(); c.moveTo(x, y + s * .9);
  c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .6, y - s * 1.3, x, y - s * .45);
  c.bezierCurveTo(x + s * .6, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); c.fill();
}
function logo(c, x, y, size, color = '#af315b') {
  c.save(); c.font = `900 ${size}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = size * .22; c.strokeStyle = '#fff8ee'; c.lineJoin = 'round'; c.strokeText('SWEET SEOUL', x, y); c.fillStyle = color; c.fillText('SWEET SEOUL', x, y); c.restore();
}
const stamp = () => { const d = new Date(); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };

// Frames draw over the finished photo. `inset` is how much of each edge they cover (0..1),
// so the live preview can show the same border.
const frames = [
  { id: 'none', name: '없음', draw(c, w, h) { logo(c, w * .5, h * .955, w * .04); } },
  { id: 'polaroid', name: '폴라로이드', draw(c, w, h) {
    const side = w * .045, bottom = h * .14; c.fillStyle = '#fffdf8';
    c.fillRect(0, 0, w, side); c.fillRect(0, 0, side, h); c.fillRect(w - side, 0, side, h); c.fillRect(0, h - bottom, w, bottom);
    logo(c, w / 2, h - bottom * .55, w * .07); c.fillStyle = '#b27692'; c.font = `600 ${w * .028}px ${FONT}`; c.textAlign = 'right'; c.fillText(stamp(), w - side * 1.4, h - bottom * .22);
  } },
  { id: 'sticker', name: '스티커', draw(c, w, h) {
    c.lineWidth = w * .035; c.strokeStyle = '#ff9fb4'; c.strokeRect(w * .02, w * .02, w - w * .04, h - w * .04);
    c.setLineDash([w * .02, w * .02]); c.lineWidth = w * .006; c.strokeStyle = '#fff'; c.strokeRect(w * .045, w * .045, w - w * .09, h - w * .09); c.setLineDash([]);
    heart(c, w * .1, h * .08, w * .04, '#ff7d9c'); heart(c, w * .9, h * .88, w * .05, '#ffb0c2'); logo(c, w * .5, h * .93, w * .06, '#d94f74');
  } },
  { id: 'film', name: '필름', draw(c, w, h) {
    const band = w * .085; c.fillStyle = '#211a17'; c.fillRect(0, 0, band, h); c.fillRect(w - band, 0, band, h);
    c.fillStyle = '#f4ead9'; for (let y = h * .02; y < h; y += h * .06) { c.fillRect(band * .3, y, band * .4, h * .03); c.fillRect(w - band * .7, y, band * .4, h * .03); }
    logo(c, w / 2, h * .94, w * .055, '#3a2620');
  } }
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
