import { EXPRESSIONS } from '../../expression/expressions.js';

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
  ,{id:'sweet-seoul-hanok',name:'Sweet Seoul · Hanok',draw(c,w,h){koreanSquare(c,w,h,false);}},
  {id:'korean-winter-maehwa',name:'Korean Winter · Maehwa',draw(c,w,h){koreanSquare(c,w,h,true);}}
];

function koreanSquare(c,w,h,winter=false){
  const ink=winter?'#98566b':'#895b45', rose=winter?'#d9879c':'#c88769';
  const paper=winter?'#f5e0e3':'#f8e8d9';
  c.save();
  // Match the 1×4 concepts: warm paper, delicate double border and restrained Korean details.
  c.fillStyle=paper;c.fillRect(0,0,w,h*.055);c.fillRect(0,h*.91,w,h*.09);
  c.strokeStyle=ink;c.lineWidth=Math.max(3,w*.006);c.strokeRect(w*.025,h*.018,w*.95,h*.964);
  c.strokeStyle=rose;c.lineWidth=Math.max(1,w*.002);c.strokeRect(w*.04,h*.032,w*.92,h*.936);
  // Window-lattice corner details.
  c.strokeStyle=rose;c.lineWidth=Math.max(2,w*.004);
  for(const [x,y,sx,sy] of [[w*.055,h*.065,1,1],[w*.945,h*.065,-1,1],[w*.055,h*.885,1,-1],[w*.945,h*.885,-1,-1]]){
    c.beginPath();c.moveTo(x,y+sy*h*.075);c.lineTo(x,y);c.lineTo(x+sx*w*.12,y);c.stroke();
    c.beginPath();c.moveTo(x+sx*w*.035,y);c.lineTo(x+sx*w*.035,y+sy*h*.04);c.lineTo(x+sx*w*.075,y+sy*h*.04);c.stroke();
  }
  if(winter){
    // Moonlit Hanok: snowy roof, moon and a small plum branch.
    c.fillStyle='#fff0c9';c.beginPath();c.arc(w*.79,h*.105,w*.052,0,Math.PI*2);c.fill();
    c.fillStyle='#79647c';c.beginPath();c.moveTo(w*.04,h*.16);c.lineTo(w*.28,h*.105);c.lineTo(w*.47,h*.16);c.lineTo(w*.45,h*.18);c.lineTo(w*.27,h*.14);c.lineTo(w*.06,h*.19);c.closePath();c.fill();
    c.strokeStyle='#8c5b65';c.lineWidth=w*.009;c.beginPath();c.moveTo(w*.94,h*.77);c.quadraticCurveTo(w*.84,h*.7,w*.9,h*.61);c.moveTo(w*.9,h*.69);c.quadraticCurveTo(w*.82,h*.62,w*.8,h*.58);c.stroke();
    c.fillStyle='#d88a9a';for(const [x,y] of [[.9,.61],[.8,.58],[.86,.66],[.94,.7]]){c.beginPath();c.arc(w*x,h*y,w*.012,0,Math.PI*2);c.fill();}
  }else{
    // Hanok Paper: soft plum blossoms and a warm lantern at the upper edge.
    c.strokeStyle='#8e5e4b';c.lineWidth=w*.009;c.beginPath();c.moveTo(w*.05,h*.17);c.quadraticCurveTo(w*.18,h*.09,w*.31,h*.14);c.quadraticCurveTo(w*.37,h*.16,w*.42,h*.1);c.stroke();
    for(const [x,y] of [[.09,.13],[.16,.105],[.23,.14],[.34,.12]]){c.fillStyle='#fff8ef';c.beginPath();c.arc(w*x,h*y,w*.022,0,Math.PI*2);c.fill();c.strokeStyle='#d9a28d';c.lineWidth=1;c.stroke();c.fillStyle='#d78b83';c.beginPath();c.arc(w*x,h*y,w*.005,0,Math.PI*2);c.fill();}
    c.strokeStyle='#6c4435';c.lineWidth=w*.006;c.beginPath();c.moveTo(w*.79,h*.035);c.lineTo(w*.79,h*.09);c.stroke();
    c.fillStyle='#f5b96d';c.strokeStyle='#8b5941';c.lineWidth=w*.004;c.fillRect(w*.755,h*.09,w*.07,h*.085);c.strokeRect(w*.755,h*.09,w*.07,h*.085);
  }
  // Bottom label band mirrors the four-cut frame's quiet brand lockup.
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font=`600 ${w*.027}px Georgia,serif`;c.fillText('LANEIGE',w*.5,h*.94);
  c.font=`700 ${w*.034}px Georgia,serif`;c.fillText('SWEET SEOUL',w*.5,h*.972);
  c.restore();
}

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
