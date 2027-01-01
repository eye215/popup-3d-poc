import { MathUtils, Matrix4, OrthographicCamera, Vector3 } from '../../vendor/three.module.min.js';

const LOOK_KEY = 'ddalba:visitor-look:v1';
const PAJAMA_DESIGNS = 12;
const MAP_URL = new URL('../../../village-ddalba/index.html?intro=0', location.href);
const standing = [0, -1, 0];
const grip = (to, w) => ({ to: new Vector3(...to).normalize().toArray(), w });

async function prepareStudio(frame) {
  const response = await fetch(MAP_URL);
  if (!response.ok) throw Error('Village renderer unavailable');
  const source = await response.text();
  // Extend only the isolated studio document. The public map and its pose API
  // are unchanged. Refuse a partial adapter if the generated renderer changes.
  const patches = [
    // The standing garment overlay pins both pajama legs to Pelvis. Keep the
    // original thigh, knee and ankle weights in the isolated room renderer.
    ['<script src="garment-fit-1.js"></script>', `<script>const pajamaWeights = RIG.w.SetPj;</script>
      <script src="garment-fit-1.js"></script>
      <script>{
        // Keep fitted sleeve vertices and weights, including any added
        // vertices. Restore only rows influenced by the seated leg rig.
        const unpack = value => typeof value === 'string'
          ? Uint8Array.from(atob(value), c => c.charCodeAt(0)) : new Uint8Array(value);
        const original = unpack(pajamaWeights), fitted = unpack(RIG.w.SetPj);
        const legs = RIG.names.map(name => /^(Thigh|Shin|Foot|Toe)/.test(name));
        for (let i = 0; i < original.length; i += 8) {
          for (let j = i; j < i + 4; j++) {
            if (original[j + 4] && legs[original[j]]) {
              fitted.set(original.subarray(i, i + 8), i);
              break;
            }
          }
        }
        RIG.w.SetPj = fitted.buffer;
      }</script>`],
    ["studio=parent!==window&&location.hash==='#studio'", 'studio=true'],
    ['return{MASK,BEND,clip,begin()', 'return{joint(name,y){const j=id(name)*12;return [G[j+3],G[j+7]+y,G[j+11]]},MASK,BEND,clip,begin()'],
    ["S.aim[RG.BEND[k]]={ypr:e[k]};", "S.aim[RG.BEND[k]]={ypr:e[k]};for(const k in e.legs)S.aim[RG.names.indexOf(k)]=e.legs[k];"],
    ['RG.begin();RG.set(S,0,l.hand>0,l);put(chMe', "RG.begin();RG.set(S,0,l.hand>0,l);a.joints?.(name=>RG.joint(name,y));put(chMe"],
  ];
  let documentSource = source.replace(/<head[^>]*>/i, '$&<base href="' + MAP_URL.href + '">');
  for (const [from, to] of patches) {
    if (!documentSource.includes(from)) throw Error('Village studio pose adapter needs an update');
    documentSource = documentSource.replace(from, to);
  }
  frame.srcdoc = documentSource;
}

export async function loadAvatar() {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = '객실 캐릭터 렌더러';
  const ready = new Promise((resolve, reject) => {
    frame.onload = resolve;
    frame.onerror = reject;
  });
  try {
    await prepareStudio(frame);
    document.body.append(frame);
    await ready;
    const studio = frame.contentWindow;
    if (!studio.photoRenderer) throw Error('Village renderer unavailable');
    // Studio mode initializes the renderer without exposing the live village.
    // Use the same dress codec locally without calling startLook or writing a save.
    const dress = studio.village?.DR ?? studio.setupDress({ S: {}, still: true });
    const canvas = frame.contentDocument.getElementById('gl');
    let saved;
    try { saved = JSON.parse(localStorage.getItem(LOOK_KEY)); } catch { /* use the base outfit */ }
    const visiting = new URLSearchParams(location.search).get('look');
    const original = dress.lookOf(visiting || '') || (Array.isArray(saved) ? dress.clean(saved) : { ...dress.L });
    const alreadyWearingPajamas = original.top >= 6 && original.top <= 9;
    const pajamaCount = dress.FILES.filter(file => /^p\d+$/.test(file)).length || PAJAMA_DESIGNS;
    const pajamaLook = { ...original, top: 6, bot: 7, topd: 1 + Math.floor(Math.random() * pajamaCount),
      botd: 0, topc: -1, botc: -1, topp: -1, botp: -1, shoe: 3, shoec: -1, bag: 0 };
    const normalCode = dress.codeOf(original);
    const sleepCode = alreadyWearingPajamas ? normalCode : dress.codeOf({ ...pajamaLook, hand: 0 });
    const camera = new OrthographicCamera(-1.25, 1.25, 1.25, -1.25, .1, 25);
    const vp = new Matrix4();
    const body = new Matrix4(), undoPivot = new Matrix4();
    const project = new Vector3();
    const joints = {}, anchors = {};
    const jointNames = ['Hand.L', 'Hand.R', 'Head'];
    const smooth = MathUtils.smootherstep;
    const faces = ['happy', 'joy'].map(name => {
      const image = new Image();
      image.src = '../../../village-ddalba/face-' + name + '-1.webp';
      return image;
    });

    return {
      draw(size, { reflection, pajamas, motion, time, pitch, yaw, seated = 0, recline = 0, reaction = 0, turn = 0, legs = seated }) {
        if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
        camera.position.setFromSphericalCoords(5, Math.PI / 2 - pitch, yaw);
        camera.position.y += 1;
        camera.lookAt(0, 1, 0);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        const breath = motion === 'sleep' ? .012 * Math.sin(performance.now() * .0025) : 0;
        body.makeTranslation(0, .48, 0)
          .multiply(new Matrix4().makeRotationY(turn))
          .multiply(new Matrix4().makeRotationX(-Math.PI / 2 * recline + breath))
          .multiply(undoPivot.makeTranslation(0, -.48, 0));
        vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(body);
        if (reflection) vp.copy(reflection.projection).multiply(body);
        const aim = { head: [0, 0, 0] };
        let gaze = null;
        const mix = [];
        const walking = { checkin: .72, bag: .52, toVanity: .68, exit: 1.18 }[motion] ?? 0;
        const walkingTime = motion === 'exit' ? time - .7 : motion === 'bag' ? time - .2 : time;
        if (walkingTime >= 0 && walkingTime < walking) {
          mix.push(['Walk', (walkingTime * 1.3) % .85, 1 - smooth(walkingTime, walking * .75, walking), false]);
        }
        if (motion === 'checkin' && time >= 1 || motion === 'bag') {
          aim.head[1] = -.22 * Math.sin(Math.min(1, time) * Math.PI);
          aim.up = [{ to: [-.48, -.32, .55], w: .72 }];
          aim.fore = [{ to: [0, .24, .82], w: .72 }];
        }
        if (motion === 'wake') {
          const stretch = smooth(time, .26, .66) * (1 - smooth(time, 1.01, 1.43));
          if (stretch > 0) mix.push(['Cheer', .86, stretch, false]);
          const brace = smooth(time, 1.15, 1.54) * (1 - smooth(time, 2.3, 2.84));
          if (brace > 0) {
            aim.up = [grip([.42, -.7, -.45], brace), grip([-.42, -.7, -.45], brace)];
            aim.fore = [grip([.05, -.88, -.47], brace), grip([-.05, -.88, -.47], brace)];
          }
        }
        const blink = motion === 'sleep' ? smooth(recline, .55, .93) * (1 - .55 * reaction) : motion === 'wake' ? 1 - smooth(time, .17, .86) : 0;
        const closeEyes = blink > 0 && faces.every(image => image.naturalWidth > 0);
        if (legs > .001) {
          aim.legs = {};
          for (const [side, sign] of [['L', 1], ['R', -1]]) {
            aim.legs['Thigh.' + side] = grip([sign * .09, .08, .99], legs);
            aim.legs['Shin.' + side] = grip(standing, legs);
          }
        }
        if (['mirror', 'apply', 'hydrated', 'lower', 'morningMirror', 'free', 'roll', 'done', 'admire'].includes(motion)) {
          const hold = ['lower','admire'].includes(motion) ? 1 - smooth(time, 1.74, 2.48) : motion === 'mirror' ? 1 : smooth(time, .05, .72);
          aim.head = [.54 * hold, .08 * hold, 0];
          gaze = [0, 0, .12 * hold, -.08 * hold];
          const curl = [[0, .8, .6], [0, .15, 1], [0, -.75, .66]];
          const fingers = { Index: curl, Middle: curl, Ring: curl, Pinky: curl };
          aim.hand = [{ to: [-.65, .1, .75], face: [0, 1, 0], fingers, w: hold },
            { to: [.58, .22, .78], face: [-.24, .94, 0], fingers,
              w: ['mirror', 'apply', 'hydrated', 'lower'].includes(motion) ? hold : 0 }];
          aim.up = [grip([.46, -.26, .85], hold), grip([-.34, -.62, .71], hold)];
          aim.fore = [grip([.22, .51, .83], hold), grip([-.12, .44, .89], hold)];
        }
        if (['gift', 'unbag', 'lid', 'open', 'scoop', 'lift'].includes(motion)) {
          const hold = motion === 'gift' ? smooth(time, 0, .42) : 1;
          const reach = motion === 'unbag' ? 1 - smooth(time, .28, .87) : Number(motion === 'gift');
          aim.head = [.17 * hold, -.14 * reach, 0];
          aim.up = [grip([.46, -.47, .75], hold), grip(standing, 0)];
          aim.fore = [grip([-.29 + .62 * reach, -.19 + .06 * reach, .83], hold), grip(standing, 0)];
        }
        if (motion === 'sleep') aim.head = [-.12, -.04, reaction * .08 + breath];
        const image = studio.photoRenderer(pajamas ? sleepCode : normalCode, [{
          expression: closeEyes || motion === 'admire' ? faces[0] : null,
          closed: closeEyes ? faces[1] : null,
          eyes: closeEyes ? [blink, blink, 0, 0] : gaze,
          lips: motion === 'sleep' ? [.12 + .55 * reaction, 0, 0] : motion === 'admire' ? [.64, 0, 0] : null,
          vp: vp.elements, eye: (reflection?.eye ?? camera.position).toArray(), aim, mix, free: true,
          joints(joint) {
            for (const name of jointNames) {
              const anchor = joint(name);
              anchors[name] = anchor;
              project.fromArray(anchor).applyMatrix4(vp);
              joints[name] = [project.x, project.y];
            }
          },
        }]);
        return { image, joints, anchors };
      },
    };
  } catch (error) {
    frame.remove();
    throw error;
  }
}
