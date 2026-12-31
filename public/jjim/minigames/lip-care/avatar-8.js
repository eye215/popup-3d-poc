import { BufferGeometry, BufferAttribute, MathUtils, Matrix4, OrthographicCamera, Vector3 } from '../../vendor/three.module.min.js';

const LOOK_KEY = 'ddalba:visitor-look:v1';
const PAJAMA_DESIGNS = 12;
const MAP_URL = new URL('../../../village-ddalba/index.html?intro=0', location.href);
const standing = [0, -1, 0];
const grip = (to, w) => ({ to: new Vector3(...to).normalize().toArray(), w });

// Keep the village hand and forearm connected. Use the rest-pose wrist
// as the grip pivot and keep the elbow outside the product close-up.
function forearm(studio, side) {
  const bytes = data => typeof data === 'string'
    ? Uint8Array.from(atob(data), c => c.charCodeAt(0)).buffer : data;
  const model = studio.MODELS['RigArm' + side];
  const positions = new Float32Array(bytes(model.p)).slice();
  const indices = new Uint16Array(bytes(model.i));
  const inverseBind = new Float32Array(bytes(studio.RIG.ib));
  function joint(name) {
    const k = studio.RIG.names.indexOf(name + '.' + side) * 12;
    const m = new Matrix4().set(...inverseBind.subarray(k, k + 12), 0, 0, 0, 1);
    return new Vector3().setFromMatrixPosition(m.invert());
  }
  const wrist = joint('Hand');
  const elbow = joint('Forearm').sub(wrist);
  const length = elbow.length();
  const axis = elbow.clone().normalize();
  const pos = new Vector3(), keep = [], faces = [];
  for (let i = 0; i < positions.length; i += 3) {
    pos.fromArray(positions, i).sub(wrist);
    const along = pos.dot(axis);
    keep.push(along < length * .95);
    // Extend only the far end beyond the edge of wide landscape views.
    pos.addScaledVector(axis, Math.max(0, along - length * .38) * 2.5);
    pos.toArray(positions, i);
  }
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i], b = indices[i + 1], c = indices[i + 2];
    if (keep[a] && keep[b] && keep[c]) faces.push(a, b, c);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setIndex(faces);
  // Village normals include a fourth component for animation metadata.
  const normal = new Int8Array(bytes(model.n));
  const normals = new Int8Array(positions.length);
  for (let i = 0; i < normal.length; i += 4) normals.set(normal.subarray(i, i + 3), i * 3 / 4);
  geometry.setAttribute('normal', new BufferAttribute(normals, 3, true));
  return geometry;
}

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
      <script>RIG.w.SetPj = pajamaWeights;</script>`],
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
    const joints = {};
    const jointNames = ['Hand.L', 'Hand.R', 'Head'];
    const smooth = MathUtils.smootherstep;
    const faces = ['happy', 'joy'].map(name => {
      const image = new Image();
      image.src = '../../../village-ddalba/face-' + name + '-1.webp';
      return image;
    });

    return {
      hands: { left: forearm(studio, 'L'), right: forearm(studio, 'R'), skin: dress.SKIN[original.skin][1] },
      draw(size, { pajamas, motion, time, pitch, yaw, seated = 0, recline = 0, reaction = 0, turn = 0, legs = seated }) {
        if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
        camera.position.setFromSphericalCoords(5, Math.PI / 2 - pitch, yaw);
        camera.position.y += 1;
        camera.lookAt(0, 1, 0);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
        const wash = motion === 'wash' ? smooth(time, 0, .4) * (1 - smooth(time, 1.06, 1.46)) : 0;
        const reach = motion === 'unbag' ? smooth(time, .08, .58) * (1 - smooth(time, .74, 1.36)) : 0;
        const breath = motion === 'sleep' ? .012 * Math.sin(performance.now() * .0025) : 0;
        body.makeTranslation(0, .48, 0)
          .multiply(new Matrix4().makeRotationY(turn))
          .multiply(new Matrix4().makeRotationX(.5 * wash + .29 * reach - Math.PI / 2 * recline + breath))
          .multiply(undoPivot.makeTranslation(0, -.48, 0));
        vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(body);
        const lift = Math.sin(time * 5);
        const aim = { head: [0, 0, 0] };
        const mix = [];
        const walking = { checkin: 1, bag: .72, toVanity: .96, sit: 1.16, unbag: .54, exit: 1.18 }[motion] ?? 0;
        const walkingTime = motion === 'exit' ? time - .7 : time;
        if (walkingTime >= 0 && walkingTime < walking) {
          mix.push(['Walk', (walkingTime * 1.3) % .85, 1 - smooth(walkingTime, walking * .75, walking), false]);
        }
        if (motion === 'checkin' && time >= 1 || motion === 'bag') {
          aim.head[1] = -.22 * Math.sin(Math.min(1, time) * Math.PI);
          aim.up = [{ to: [-.48, -.32, .55], w: .72 }];
          aim.fore = [{ to: [0, .24, .82], w: .72 }];
        }
        if (motion === 'wash') {
          aim.head[1] = -.32 * wash;
          aim.up = [{ to: [-.42, .28, .64], w: wash }, { to: [.42, .28, .64], w: wash }];
          aim.fore = [{ to: [.28, .69 + .15 * lift, .41], w: wash }, { to: [-.28, .68 - .15 * lift, .45], w: wash }];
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
        const blink = motion === 'sleep' ? smooth(recline, .55, .93) : motion === 'wake' ? 1 - smooth(time, .17, .86) : 0;
        const closeEyes = blink > 0 && faces.every(image => image.naturalWidth > 0);
        if (legs > .001) {
          aim.legs = {};
          for (const [side, sign] of [['L', 1], ['R', -1]]) {
            aim.legs['Thigh.' + side] = grip([sign * .05, -.08, .99], legs);
            aim.legs['Shin.' + side] = grip(standing, legs);
          }
        }
        if (['mirror', 'lower', 'morningMirror', 'admire'].includes(motion)) {
          const hold = ['lower','admire'].includes(motion) ? 1 - smooth(time, 1.74, 2.48) : smooth(time, .05, .72);
          aim.head = [.09 * hold, -.1 * hold, motion === 'admire' ? .11 * hold : 0];
          aim.up = [grip([.14, -.21, .96], hold), grip([-.28, -.53, .81], hold)];
          aim.fore = [grip([-.46, .82, .39], hold), grip([.15, .69, .71], hold)];
        }
        if (motion === 'sleep') aim.head = [-.12, -.04, reaction * .08 + breath];
        if (motion === 'unbag' || motion === 'sit') {
          const carry = motion === 'sit';
          const cradle = carry ? 1 : smooth(time, .56, 1.35);
          aim.head = [-.13, -.18 * (1 - cradle), 0];
          aim.up = [1, -1].map(side => grip([side * .25, -.68 + reach, .66], carry && side > 0 ? 0 : Math.max(reach, cradle)));
          aim.fore = [1, -1].map(side => grip([-side * .42, .43 - .69 * reach, .78], carry && side > 0 ? 0 : Math.max(reach, cradle)));
        }
        const image = studio.photoRenderer(pajamas ? sleepCode : normalCode, [{
          expression: closeEyes || motion === 'admire' ? faces[0] : null,
          closed: closeEyes ? faces[1] : null,
          eyes: closeEyes ? [blink, blink, 0, 0] : null,
          lips: motion === 'sleep' ? [.12 + .55 * reaction, 0, 0] : null,
          vp: vp.elements, eye: camera.position.toArray(), aim, mix, free: true,
          joints(joint) {
            for (const name of jointNames) {
              project.fromArray(joint(name)).applyMatrix4(vp);
              joints[name] = [project.x, project.y];
            }
          },
        }]);
        return { image, joints };
      },
    };
  } catch (error) {
    frame.remove();
    throw error;
  }
}
