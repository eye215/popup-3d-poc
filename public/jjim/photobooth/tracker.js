// Camera + MediaPipe recognition, on its own loop (separate from rendering).
// Everything runs in this browser tab: the video never leaves the device, and the library's
// built-in usage logging is blocked (see guardNetwork) so nothing is sent anywhere.
const BASE = new URL('../vendor/mediapipe/', import.meta.url).href;

// MediaPipe Tasks posts anonymous usage stats to a Google endpoint every minute. The booth
// promises "no server", so any request leaving this site from now on is refused.
let guarded = false;
export function guardNetwork() {
  if (guarded) return; guarded = true;
  const native = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if (url.origin !== location.origin && url.protocol !== 'blob:' && url.protocol !== 'data:') return Promise.reject(new TypeError('Blocked by photo booth privacy guard: ' + url.origin));
    return native(input, init);
  };
  if (navigator.sendBeacon) navigator.sendBeacon = () => false;
}

export async function openCamera(video, facing = 'user', active = () => true) {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no-camera-api'), { code: 'unsupported' });
  // Video only: the booth never asks for the microphone.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 960 }, frameRate: { ideal: 30, max: 30 } } });
  try{
    if(!active())throw Error('Camera request cancelled');
    video.srcObject=stream;video.muted=true;video.playsInline=true;
    await video.play();
    if(!active()||!video.videoWidth)throw Error('Camera preview unavailable');
    return stream;
  }catch(error){
    stream.getTracks().forEach(t=>t.stop());
    if(video.srcObject===stream){video.pause();video.srcObject=null;}
    throw error;
  }
}
export function closeCamera(video, stream) {
  stream?.getTracks().forEach(t => t.stop());
  if (video) { video.pause(); video.srcObject = null; }
}

// Loads the three tasks. `want` selects which ones (face, pose, hands).
export async function createTracker(want = { face: true, pose: true, hands: true }, onProgress = () => {}) {
  guardNetwork();
  const vision = await import('../vendor/mediapipe/vision_bundle.mjs');
  const { FilesetResolver, FaceLandmarker, PoseLandmarker, GestureRecognizer } = vision;
  onProgress('엔진 준비 중');
  const fileset = await FilesetResolver.forVisionTasks(BASE + 'wasm');
  const make = async (Task, file, options) => {
    for (const delegate of ['GPU', 'CPU']) {
      try { return { task: await Task.createFromOptions(fileset, { baseOptions: { modelAssetPath: BASE + 'models/' + file, delegate }, runningMode: 'VIDEO', ...options }), delegate }; }
      catch (error) { if (delegate === 'CPU') throw error; console.warn(`${file}: GPU delegate failed, using CPU`, error); }
    }
  };
  const tasks = {};
  if (want.face) { onProgress('얼굴 인식 모델'); tasks.face = await make(FaceLandmarker, 'face_landmarker.task', { numFaces: want.people || 2, outputFaceBlendshapes: true, outputFacialTransformationMatrixes: true }); }
  if (want.pose) { onProgress('몸 인식 모델'); tasks.pose = await make(PoseLandmarker, 'pose_landmarker_lite.task', { numPoses: want.people || 2 }); }
  if (want.hands) { onProgress('손 인식 모델'); tasks.hands = await make(GestureRecognizer, 'gesture_recognizer.task', { numHands: 2 * (want.people || 2) }); }

  const stats = { hz: 0, inferMs: 0, latencyMs: 0, delegate: Object.fromEntries(Object.entries(tasks).map(([k, v]) => [k, v.delegate])), ticks: 0 };
  let timer = 0, running = false, lastTs = -1, tick = 0, interval = 50, lastTick = 0;
  // `people`: one entry per person ({ face, pose, hands }), left to right in the camera image.
  // `face` / `pose` / `hands` stay as the first person's, for single-person callers.
  const latest = { people: [], faces: [], poses: [], face: null, pose: null, hands: null, at: 0 };

  function step(video, onResult) {
    if (!running) return;
    const start = performance.now();
    if (video.readyState >= 2 && video.videoWidth) {
      let ts = Math.round(start); if (ts <= lastTs) ts = lastTs + 1; lastTs = ts;
      try {
        if (tasks.face) latest.faces = readFaces(tasks.face.task.detectForVideo(video, ts), video.videoHeight / video.videoWidth);
        // The face goes every time, body and hands take turns: blinks and glances are short.
        if (tasks.pose && (tick % 2 === 0 || !tasks.hands)) latest.poses = readPoses(tasks.pose.task.detectForVideo(video, ts));
        if (tasks.hands && tick % 2 === 1) latest.allHands = readHands(tasks.hands.task.recognizeForVideo(video, ts));
        latest.people = groupPeople(latest.faces, latest.poses, latest.allHands || []);
        latest.face = latest.people[0]?.face || null; latest.pose = latest.people[0]?.pose || null; latest.hands = latest.people[0]?.hands || null;
      } catch (error) { console.warn('recognition failed', error); }
      latest.at = performance.now(); tick++;
      const ms = latest.at - start;
      stats.inferMs = stats.inferMs ? stats.inferMs * .9 + ms * .1 : ms;
      stats.latencyMs = stats.inferMs + interval / 2; // capture → result, on average
      const gap = start - lastTick; lastTick = start; if (gap > 0 && gap < 2000) stats.hz = stats.hz ? stats.hz * .9 + 1000 / gap * .1 : 1000 / gap;
      stats.ticks++;
      onResult(latest);
    }
    // Adaptive rate: leave the main thread ~40% idle for rendering; 15–30 Hz on most phones.
    interval = Math.min(200, Math.max(33, stats.inferMs * 1.4));
    timer = setTimeout(() => step(video, onResult), Math.max(4, interval - (performance.now() - start)));
  }
  return {
    stats, latest,
    start(video, onResult) { if (running) return; running = true; step(video, onResult); },
    stop() { running = false; clearTimeout(timer); latest.face = latest.pose = latest.hands = latest.allHands = null; latest.people = []; latest.faces = []; latest.poses = []; },
    close() { this.stop(); for (const t of Object.values(tasks)) try { t.task.close(); } catch { /* already closed */ } }
  };
}

// Cuts the people out of the camera picture, for standing in one place with friends. `canvas` holds the
// newest cutout; picture and mask are taken from the same moment.
export async function createCutter() {
  guardNetwork();
  const { FilesetResolver, ImageSegmenter } = await import('../vendor/mediapipe/vision_bundle.mjs');
  const fileset = await FilesetResolver.forVisionTasks(BASE + 'wasm');
  let task = null;
  for (const delegate of ['GPU', 'CPU']) {
    try { task = await ImageSegmenter.createFromOptions(fileset, { baseOptions: { modelAssetPath: BASE + 'models/selfie_segmenter.tflite', delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false }); break; }
    catch (error) { if (delegate === 'CPU') throw error; console.warn('cutter: GPU delegate failed, using CPU', error); }
  }
  const canvas = document.createElement('canvas'), shape = document.createElement('canvas'), c = canvas.getContext('2d'), sc = shape.getContext('2d');
  canvas.width = canvas.height = 0;
  let lastTs = 0, image = null;
  return {
    canvas,
    update(video) {
      if (video.readyState < 2 || !video.videoWidth) return;
      const ts = lastTs = Math.max(lastTs + 1, Math.round(performance.now()));
      task.segmentForVideo(video, ts, result => {
        const mask = result.confidenceMasks?.at(-1); if (!mask) return;
        const p = mask.getAsFloat32Array();
        if (shape.width !== mask.width || shape.height !== mask.height || !image) { shape.width = mask.width; shape.height = mask.height; image = sc.createImageData(mask.width, mask.height); }
        // A soft edge, a little inside the outline so that no background shows around the hair.
        for (let i = 0; i < p.length; i++) { const t = Math.max(0, Math.min(1, (p[i] - .3) / .4)); image.data[i * 4 + 3] = 255 * t * t * (3 - 2 * t); }
        sc.putImageData(image, 0, 0);
        const k = Math.min(1, 960 / video.videoHeight), w = Math.round(video.videoWidth * k), h = Math.round(video.videoHeight * k);
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        c.globalCompositeOperation = 'copy'; c.drawImage(video, 0, 0, w, h);
        c.globalCompositeOperation = 'destination-in'; c.drawImage(shape, 0, 0, w, h);
      });
    },
    close() { task.close(); }
  };
}

// ---- Result readers: plain numbers only, nothing kept beyond the latest frame. ----
const readFaces = (result, aspect) => (result.faceLandmarks || []).map((_, i) => readFace(result, i, aspect)).filter(Boolean);
const readPoses = result => (result.landmarks || []).map((_, i) => readPose(result, i)).filter(Boolean);
// Pair each body with the face nearest its nose, give each person the hands nearest them,
// and order people left to right (camera image x).
export function groupPeople(faces, poses, hands) {
  const people = [], used = new Set();
  for (const pose of poses) {
    const nose = pose.image[0]; let best = -1, bestD = .2;
    faces.forEach((f, i) => { if (used.has(i) || !f.box) return; const d = Math.hypot(f.box.cx - nose.x, f.box.cy - nose.y); if (d < bestD) { bestD = d; best = i; } });
    if (best >= 0) used.add(best);
    people.push({ face: best >= 0 ? faces[best] : null, pose, x: (pose.image[11].x + pose.image[12].x) / 2 });
  }
  faces.forEach((f, i) => { if (!used.has(i)) people.push({ face: f, pose: null, x: f.box?.cx ?? .5 }); });
  people.sort((a, b) => a.x - b.x);
  for (const p of people) p.hands = [];
  for (const h of hands) {
    let best = null, bestD = Infinity;
    for (const p of people) { const d = Math.abs(h.points[0].x - p.x); if (d < bestD) { bestD = d; best = p; } }
    best?.hands.push(h);
  }
  for (const p of people) { if (!p.hands.length) p.hands = null; p.size = p.face?.box ? p.face.box.w : p.pose ? Math.abs(p.pose.image[11].x - p.pose.image[12].x) / 2 : 0; }
  return people;
}
function readFace(result, i = 0, aspect = 1) {
  const m = result.facialTransformationMatrixes?.[i]?.data, shapes = result.faceBlendshapes?.[i]?.categories;
  if (!m || !shapes) return null;
  const s = Object.fromEntries(shapes.map(c => [c.categoryName, c.score]));
  // Column-major rotation part: yaw (turn), pitch (nod), roll (tilt) in the camera's frame.
  const r00 = m[0], r10 = m[1], r20 = m[2], r21 = m[6], r22 = m[10];
  const eyes = readEyes(result.faceLandmarks?.[i]), look = k => (s['eyeLook' + k + 'Left'] ?? 0) + (s['eyeLook' + k + 'Right'] ?? 0);
  let left = s.eyeBlinkLeft ?? 0, right = s.eyeBlinkRight ?? 0;
  // Which eye is which is read from the picture itself, not from the names.
  if (eyes && Math.abs(left - right) > .12 && (left > right) !== (eyes.openL < eyes.openR)) [left, right] = [right, left];
  return {
    lookX: eyes?.look ?? 0, lookY: (look('Up') - look('Down')) / 2,
    yaw: Math.atan2(-r20, Math.hypot(r21, r22)), pitch: Math.atan2(r21, r22), roll: Math.atan2(r10, r00),
    blinkL: left, blinkR: right,
    smile: ((s.mouthSmileLeft ?? 0) + (s.mouthSmileRight ?? 0)) / 2,
    jaw: s.jawOpen ?? 0, pucker: s.mouthPucker ?? 0, funnel: s.mouthFunnel ?? 0,
    pout: readPout(result.faceLandmarks?.[i], aspect),
    browUp: [s.browOuterUpLeft, s.browOuterUpRight].map(v => (s.browInnerUp ?? 0) * .35 + (v ?? 0) * .65), browDown: [s.browDownLeft ?? 0, s.browDownRight ?? 0], cheek: ((s.cheekSquintLeft ?? 0) + (s.cheekSquintRight ?? 0)) / 2,
    // Face box in normalised image coords (for cheek-heart detection).
    box: faceBox(result.faceLandmarks?.[i])
  };
}
// How open the person's left and right eye are, and where the irises sit between the corners (-1..1, + = right in the camera picture).
export function readEyes(p) {
  if (!p || p.length < 478) return null;
  const d = (a, b) => Math.hypot(p[a].x - p[b].x, p[a].y - p[b].y);
  const eye = (a, b, up, low, iris) => { // a, b: the corners, left to right in the picture
    const x = p[b].x - p[a].x, y = p[b].y - p[a].y, l = x * x + y * y || 1e-9;
    return { open: d(up, low) / Math.sqrt(l), look: ((p[iris].x - p[a].x) * x + (p[iris].y - p[a].y) * y) / l - .5 };
  };
  const r = eye(33, 133, 159, 145, 468), l = eye(362, 263, 386, 374, 473);
  return { openL: l.open, openR: r.open, look: Math.max(-1, Math.min(1, (l.look + r.look) / 2 / .16)) };
}
// Lips pushed out, 0..1, from their shape: about a third as tall as wide at rest, and two thirds or more in a pout, with the
// corners pulled in. The model's own score for a pout stays at 0 for lips that are a little open.
export function readPout(p, aspect = 1) {
  if (!p || p.length < 468) return 0;
  const d = (a, b) => Math.hypot(p[a].x - p[b].x, (p[a].y - p[b].y) * aspect, p[a].z - p[b].z), step = (a, b, v) => Math.max(0, Math.min(1, (v - a) / (b - a)));
  const wide = d(61, 291) || 1e-6;
  return step(.44, .60, d(0, 17) / wide) * (1 - step(.60, .68, wide / (d(33, 263) || 1e-6)));
}
function faceBox(points) {
  if (!points) return null; let x0 = 1, y0 = 1, x1 = 0, y1 = 0;
  for (const p of points) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
  return { x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
}
function readPose(result, i = 0) {
  const world = result.worldLandmarks?.[i], image = result.landmarks?.[i];
  if (!world || !image) return null;
  return { world: world.map(p => ({ x: p.x, y: p.y, z: p.z, v: p.visibility ?? 1 })), image: image.map(p => ({ x: p.x, y: p.y, v: p.visibility ?? 1 })) };
}
function readHands(result) {
  const out = [];
  (result.landmarks || []).forEach((points, i) => {
    const g = result.gestures?.[i]?.[0];
    out.push({ gesture: g && g.score > .55 ? g.categoryName : 'None', score: g?.score ?? 0, side: result.handedness?.[i]?.[0]?.categoryName, points: points.map(p => ({ x: p.x, y: p.y, z: p.z })), world: result.worldLandmarks?.[i]?.map(p => ({ x: p.x, y: p.y, z: p.z })) });
  });
  return out;
}
