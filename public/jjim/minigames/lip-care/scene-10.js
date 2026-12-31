import * as T from '../../vendor/three.module.min.js';

const { sin, cos, PI } = Math;
const mix = T.MathUtils.lerp;
const smooth = T.MathUtils.smootherstep;
const blend = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);

export function createScene(jar, token) {
  const room = new T.Scene();
  const camera = new T.OrthographicCamera(-3, 3, 4, -4, .1, 60);
  const cream = token('milk-cream'), white = token('snow-white'), pink = token('baby-pink');
  const berry = token('strawberry-pink'), gold = token('banana-yellow'), ink = token('berry-ink');
  const lilac = token('lavender-sky'), blue = token('blue-sky');
  const peach = blend(cream, pink, .26), rose = blend(pink, berry, .38);
  const wood = blend(cream, ink, .23);
  const materials = new Map();
  function material(color) {
    if (color.isMaterial) return color;
    if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: .78 }));
    return materials.get(color);
  }
  function place(parent, object, x, y, z) {
    object.position.set(x, y, z);
    parent.add(object);
    return object;
  }
  const group = (parent, x, y, z) => place(parent, new T.Group(), x, y, z);
  const mesh = (parent, geometry, color, x, y, z) =>
    place(parent, new T.Mesh(geometry, material(color)), x, y, z);
  const sphere = new T.SphereGeometry(1, 28, 18);
  function puff(parent, color, x, y, z, w, h = w, d = w) {
    const obj = mesh(parent, sphere, color, x, y, z);
    obj.scale.set(w, h, d);
    return obj;
  }
  // Round each corner by projecting the subdivided faces onto a smaller box.
  const shapes = new Map();
  function box(parent, color, x, y, z, w, h, d, radius = .06) {
    const key = [w, h, d, radius].join('/');
    if (!shapes.has(key)) {
      const r = Math.min(radius, w * .49, h * .49, d * .49);
      const shape = new T.BoxGeometry(w, h, d, 7, 7, 7);
      const { position, normal } = shape.attributes;
      const v = new T.Vector3(), corner = new T.Vector3();
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i);
        corner.set(Math.sign(v.x) * (w / 2 - r), Math.sign(v.y) * (h / 2 - r), Math.sign(v.z) * (d / 2 - r));
        v.set(v.x / w, v.y / h, v.z / d);
        for (const axis of ['x', 'y', 'z']) v[axis] -= Math.sign(v[axis]) / 14;
        v.normalize();
        normal.setXYZ(i, v.x, v.y, v.z);
        corner.addScaledVector(v, r);
        position.setXYZ(i, corner.x, corner.y, corner.z);
      }
      shapes.set(key, shape);
    }
    return mesh(parent, shapes.get(key), color, x, y, z);
  }
  function cord(parent, color, points, radius) {
    const path = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
    return mesh(parent, new T.TubeGeometry(path, 40, radius, 8), color, 0, 0, 0);
  }
  function hoop(parent, color, x, y, z, radius, thickness) {
    return mesh(parent, new T.TorusGeometry(radius, thickness, 12, 64), color, x, y, z);
  }
  function ornament(parent, shape, color, x, y, z, scale) {
    const geo = new T.ExtrudeGeometry(shape, { depth: .18, bevelSize: .055, bevelThickness: .06, bevelSegments: 4 });
    const item = mesh(parent, geo, color, x, y, z);
    item.scale.setScalar(scale);
    return item;
  }
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = PI * i / 5, r = i % 2 ? .54 : 1;
    star[i ? 'lineTo' : 'moveTo'](sin(a) * r, cos(a) * r);
  }
  star.closePath();
  const moon = new T.Shape();
  moon.moveTo(.32, 1);
  moon.bezierCurveTo(-1.4, .92, -1.28, -1.46, .37, -.84);
  moon.quadraticCurveTo(.78, -.66, .89, -.28);
  moon.bezierCurveTo(-.13, -.7, -.52, .48, .32, 1);

  const ambient = new T.HemisphereLight(white, peach, 1.66);
  const key = place(room, new T.DirectionalLight(cream, 1.88), -4, 7, 3);
  room.add(ambient);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .1, far: 22 });
  key.shadow.normalBias = .025;
  key.shadow.bias = -.0003;
  key.shadow.intensity = .52;
  key.shadow.radius = 4;
  const glow = new T.MeshBasicMaterial({color: blend(cream, gold, .52)});
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 128;
  const pen = shadowCanvas.getContext('2d');
  const fade = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
  fade.addColorStop(0, ink + '77');
  fade.addColorStop(.56, ink + '39');
  fade.addColorStop(1, ink + '00');
  pen.fillStyle = fade;
  pen.fillRect(0, 0, 128, 128);
  const shadowMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false });
  function shadow(parent, x, y, z, w, d) {
    const shade = mesh(parent, new T.PlaneGeometry(w, d), shadowMat, x, y, z);
    shade.rotation.x = -PI / 2;
    return shade;
  }

  // Painted panelling, floorboards and a scalloped bedside rug.
  box(room, peach, 0, 4, -2.6, 22, 15, .22);
  for (let i = -12; i <= 12; i++) {
    box(room, cream, i * .62, 4.6, -2.48, .14, 10, .018);
    box(room, white, i * .62, .72, -2.39, .61, 1.45, .2);
    box(room, i % 2 ? cream : blend(cream, pink, .13), i * .62, -.08, 3, .617, .16, 16, .018);
  }
  box(room, cream, 0, 1.46, -2.28, 16, .14, .25);
  box(room, gold, 0, 1.36, -2.25, 16, .036, .2);
  box(room, white, 0, .12, -2.23, 16, .24, .24);
  // The reverse shot looks towards the fourth wall from inside the room.
  const opposite = group(room,0,0,6);
  box(opposite,peach,-8,4,-4, .2,12,10);
  box(opposite,cream,-7.86,1.35,-4,.16,.13,10);
  box(opposite, peach, 0, 4, 0, 19, 12, .2);
  for (let i=-10; i<=10; i++) box(opposite,cream,i*.62,4,-.12,.14,10,.018);
  box(opposite,white,0,1.35,-.14,16,.13,.16);
  const rug = group(room, 0, .035, 2.05);
  shadow(rug, 0, -.02, 0, 6.7, 4.8);
  for (let i = 0; i < 30; i++) {
    const a = i * PI / 15;
    puff(rug, white, 2.22 * cos(a), 0, 1.72 * sin(a), .34, .054, .31);
  }
  puff(rug, white, 0, .012, 0, 2.34, .047, 1.84);
  puff(rug, pink, 0, .035, 0, 2.23, .04, 1.74);
  puff(rug, peach, 0, .056, 0, 2.09, .032, 1.6);
  for (let i = 0; i < 16; i++) {
    const a = i * PI / 8;
    ornament(rug, star, white, 1.84 * cos(a), .095, 1.34 * sin(a), .09).rotation.x = -PI / 2;
  }

  // Arched window with a miniature snowy landscape behind the glazing bars.
  const win = group(room, -.32, 1.68, -2.28);
  const sky = new T.MeshBasicMaterial();
  const arch = new T.Shape();
  arch.moveTo(-1.48, 0);
  arch.lineTo(-1.48, 2.04);
  arch.absarc(0, 2.04, 1.48, PI, 0, true);
  arch.lineTo(1.48, 0);
  mesh(win, new T.ShapeGeometry(arch, 48), sky, 0, 0, 0);
  const trim = [[-1.5, 0, .16]];
  for (let i = 0; i <= 28; i++) trim.push([-1.5 * cos(i * PI / 28), 2.04 + 1.5 * sin(i * PI / 28), .16]);
  trim.push([1.5, 0, .16]);
  cord(win, white, trim, .13);
  box(win, white, 0, 0, .16, 3.52, .17, .52);
  const night = group(win, 0, 0, .045);
  ornament(night, moon, glow, -.57, 2.46, 0, .47).rotation.z = -.22;
  const sun = puff(win, glow, .63, 2.47, .04, .35, .35, .035);
  for (let i = 0; i < 19; i++) {
    const x = sin(i * 41) * 1.24, y = .7 + (i * .761 % 2.35);
    if (Math.hypot(x + .57, y - 2.46) > .56)
      ornament(night, star, glow, x, y, 0, .026 + .02 * (i % 3));
  }
  for (const x of [-1.16, -.79, .39, .88, 1.2]) {
    const h = .54 + .28 * cos(x * 8);
    for (let i = 0; i < 3; i++)
      mesh(win, new T.ConeGeometry(.25 - i * .04, .52, 20), white, x, h * (.38 + i * .36), .09);
  }
  puff(win, white, 0, .08, .11, 1.51, .26, .18);
  box(win, cream, 0, 1.76, .25, .075, 3.5, .07);
  box(win, cream, 0, 1.9, .25, 3, .08, .07);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = 1.27 + i * .17;
      cord(win, pink, [[side * x, 3.75, .31], [side * (x + .08), 2.5, .35],
        [side * (1.64 + .09 * i), 1.05, .39], [side * x, -.29, .4]], .145);
    }
    box(win, gold, side * 1.82, 1.06, .52, .69, .15, .23);
    ornament(win, star, glow, side * 1.82, 1.06, .67, .16);
  }
  box(win, cream, 0, 3.8, .28, 4.6, .13, .2);
  for (const side of [-1, 1]) puff(win, gold, side * 2.32, 3.8, .28, .14);
  for (let i = -5; i <= 5; i++) {
    const x = i * .56, y = 5.98 - .48 * Math.cos(i * 1.91);
    box(room, gold, x, y + 1.5, -1.28, .018, 3, .018);
    ornament(room, star, glow, x, y, -1.28, i % 2 ? .11 : .18);
  }

  const bed = group(room, -1.86, 0, -.14);
  bed.rotation.y = .1;
  shadow(bed, 0, .01, 0, 3.75, 5.4);
  box(bed, rose, 0, .38, 0, 2.37, .54, 3.58, .19);
  const mattress = box(bed, cream, 0, .73, 0, 2.4, .42, 3.54, .2);
  box(bed, pink, 0, 1.1, -1.68, 2.52, 1.76, .29, .14);
  for (let i = -2; i <= 2; i++) {
    puff(bed, pink, i * .46, 1.8 - .085 * i * i, -1.64, .43, .62, .21);
    puff(bed, cream, i * .46, 1.71 - .085 * i * i, -1.42, .052);
  }
  const pillowZ = -1.08;
  for (const side of [-1, 1]) {
    box(bed, white, side * .53, 1.12, pillowZ, 1.08, .47, .77, .225).rotation.x = .23;
    puff(bed, gold, side * 1.16, 1.98, -1.68, .115);
  }
  const quilt = group(bed, 0, .97, .52);
  const bedding = group(quilt, 0, 0, 0);
  const duvet = box(bedding, pink, 0, 0, 0, 2.52, .43, 2.49, .21);
  for (let i = -3; i <= 3; i++) {
    box(bedding, pink, i * .34, .06, .05, .37, .36, 2.46, .175);
    for (let j = 0; j < 3; j++)
      ornament(bedding, star, cream, i * .34, .243, -.34 + .51 * j + .12 * (i % 2), .058).rotation.x = -PI / 2;
  }
  const duvetTrim = box(quilt, white, 0, .18, -.6, 2.55, .26, .42, .12);
  const footboard = box(bed, peach, 0, .56, 1.75, 2.47, .68, .2, .095);
  for (const x of [-1.14, 1.14]) puff(bed, gold, x, .96, 1.75, .106);

  const stand = group(room, -.11, 0, -1.42);
  box(stand, cream, 0, .53, 0, .85, 1, .78);
  box(stand, pink, 0, 1.04, 0, .97, .12, .91);
  box(stand, gold, 0, 1.37, 0, .07, .62, .07);
  mesh(stand, new T.CylinderGeometry(.21, .4, .42, 32), glow, 0, 1.68, 0);
  const lamp = place(stand, new T.PointLight(gold, 2.4, 3), 0, 1.53, .27);

  const vanity = group(room, 1.99, 0, -.74);
  vanity.rotation.y = -.19;
  shadow(vanity, 0, .01, 0, 3.2, 2.1);
  for (const x of [-.86, .86]) {
    box(vanity, peach, x, .64, 0, .62, 1.18, 1.04);
    for (let i = 0; i < 3; i++) {
      box(vanity, white, x, .29 + .35 * i, .53, .56, .32, .1);
      puff(vanity, gold, x, .29 + .35 * i, .62, .063);
    }
  }
  box(vanity, pink, 0, 1.19, 0, 2.56, .2, 1.24);
  box(vanity, white, 0, 1.31, 0, 2.65, .14, 1.32);
  const mirror = group(vanity, .08, 2.54, -.47);
  mirror.scale.y = 1.12;
  hoop(mirror, pink, 0, 0, 0, .94, .143);
  hoop(mirror, gold, 0, 0, .09, .85, .032);
  puff(mirror, token('blue-horizon'), 0, 0, 0, .88, .88, .09);
  for (const x of [-.29, -.09]) {
    box(mirror, white, x, .17, .095, x < -.2 ? .105 : .045, 1.11, .01).rotation.z = -.53;
  }
  for (let i = 0; i < 14; i++) {
    const a = PI * i / 7;
    puff(mirror, glow, .964 * cos(a), .964 * sin(a), .13, .072);
  }
  function bow(parent, x, y, z, size, color) {
    const ribbon = group(parent, x, y, z);
    ribbon.scale.setScalar(size);
    for (const side of [-1, 1]) {
      puff(ribbon, color, side * .21, .04, 0, .24, .15, .11).rotation.z = side * .34;
      box(ribbon, color, side * .14, -.13, 0, .15, .34, .07).rotation.z = side * .57;
    }
    puff(ribbon, color, 0, 0, .03, .13);
  }
  bow(mirror, 0, .97, .17, .93, rose);
  puff(vanity, white, -.7, 1.44, .06, .46, .16, .39);
  puff(vanity, token('blue-horizon'), -.7, 1.55, .06, .38, .065, .31);
  cord(vanity, gold, [[-.71, 1.36, -.35], [-.71, 1.87, -.35], [-.71, 1.91, -.1], [-.71, 1.8, -.06]], .038);
  for (let i = 0; i < 2; i++) {
    const x = .86 + .22 * i, h = .43 - .12 * i;
    box(vanity, i ? lilac : pink, x, 1.38 + h / 2, -.17, .2, h, .2);
    puff(vanity, gold, x, 1.44 + h, -.17, .076);
  }
  const present = group(vanity, .35, 1.39, .25);
  box(present, pink, 0, .035, 0, .89, .07, .62);
  for (const z of [-.29, .29]) box(present, pink, 0, .35, z, .89, .67, .045);
  for (const x of [-.44, .44]) box(present, peach, x, .35, 0, .045, .67, .62);
  for (const z of [-.28, .28])
    cord(present, cream, [[-.24, .64, z], [-.25, .88, z], [0, 1, z], [.25, .88, z], [.24, .64, z]], .029);
  const mark = document.createElement('canvas');
  mark.width = 256; mark.height = 100;
  const print = mark.getContext('2d');
  print.fillStyle = ink;
  print.textAlign = 'center';
  print.font = 'bold 31px sans-serif';
  print.fillText('LANEIGE', 128, 58);
  mesh(present, new T.PlaneGeometry(.62, .25), new T.MeshBasicMaterial({
    map: new T.CanvasTexture(mark), transparent: true, depthWrite: false
  }), 0, .37, .315);
  place(vanity, jar, .36, 1.39, .28);
  jar.scale.setScalar(.32);
  jar.rotation.y = .25;
  const sparkles = [-1, 1, 0].map((s, i) =>
    ornament(vanity, star, glow, .36 + s * .39, 2.08 + i * .12, .42, .1));
  const foam = Array.from({length: 7}, () => puff(room, white, 0, 0, 0, .08));
  const bag = group(room, -2.09, .1, 2.43);
  bag.rotation.y = .31;
  shadow(bag, 0, 0, 0, 1.67, 1.03);
  box(bag, rose, 0, .52, 0, .91, .94, .53, .15);
  box(bag, pink, 0, .52, .14, .92, .95, .37, .14);
  for (const s of [-1, 1]) {
    box(bag, cream, s * .28, .52, .33, .082, .86, .035);
    puff(bag, ink, s * .29, .05, 0, .088);
  }
  hoop(bag, gold, 0, .98, 0, .15, .039);
  ornament(bag, star, gold, 0, .5, .34, .13);

  // Bake shadows for the static furnishings once. Moving props use contact shadows.
  room.traverse(object => {
    if (!object.isMesh || object.material.isMeshBasicMaterial) return;
    object.receiveShadow = true;
    object.castShadow = !foam.includes(object) && object.parent !== present && object.parent !== bag && object.parent !== quilt && object.parent !== bedding;
  });
  shadow(vanity, .36, 1.388, .26, 1.14, .8);
  shadow(vanity, -.7, 1.388, .06, 1.12, .84);
  // The village studio draws the fitted outfit and rig. Align its camera with
  // the room and upload its transparent frame before the WebGL buffer clears.
  const actorMap = new T.CanvasTexture(document.createElement('canvas'));
  actorMap.colorSpace = T.SRGBColorSpace;
  actorMap.generateMipmaps = false;
  actorMap.minFilter = T.LinearFilter;
  const actor = mesh(room, new T.PlaneGeometry(2.5, 2.5),
    new T.MeshBasicMaterial({ map: actorMap, transparent: true, alphaTest: .01 }), 0, 1, 2);
  // The village avatar is composited on a plane. Clip at the projected
  // duvet seam so its lower half cannot reappear past the raised trim.
  const seam = new T.Plane();
  const seamPoint = new T.Vector3(), seamAxis = new T.Vector3(), viewAxis = new T.Vector3();
  actor.material.clippingPlanes = [seam];
  const contact = shadow(room, 0, .14, 2, 1.58, .87);
  const aim = new T.Vector3();
  const actorGoal = new T.Vector3(), previousActor = new T.Vector3(0, 1, 3.74);
  const otherHand = new T.Vector3(), hand = new T.Vector3(), head = new T.Vector3(), projected = new T.Vector3();
  const suitStart = new T.Vector3(-.68, 1.32, 2.03), suitRest = new T.Vector3(-2.87, .1, 1.92);
  const jarRest = jar.position.clone();
  const mirrorRest = new T.Vector3(-.34, 1.13, -1.23);
  const spatulaRest = new T.Vector3(-.05, 1.13, -1.21);
  const portraitRoom = new T.Scene();
  const portraitCamera = new T.Camera();
  const soft = document.createElement('canvas');
  soft.width = soft.height = 512;
  const ctx = soft.getContext('2d');
  const blush = ctx.createRadialGradient(256, 246, 0, 256, 256, 360);
  blush.addColorStop(0, cream);
  blush.addColorStop(.6, peach.getStyle());
  blush.addColorStop(1, pink);
  ctx.fillStyle = blush;
  ctx.fillRect(0, 0, 512, 512);
  const softMap = new T.CanvasTexture(soft);
  softMap.colorSpace = T.SRGBColorSpace;
  const portraitMaterial = new T.MeshBasicMaterial({ map: softMap, transparent: true, depthTest: false, depthWrite: false });
  portraitRoom.add(new T.Mesh(new T.PlaneGeometry(2, 2), portraitMaterial));
  let previousPose = 0, previousRecline = 0;
  const focus = new T.Vector3();
  let span = 6.6, previous = 0, pitch = .36;
  const bagCenter = new T.Vector3();
  let giftPosition = { x: 50, y: 50 };
  const roomPhases = new Set(['lid', 'open', 'scoop', 'lift']);
  const mirrorStages = new Set(['mirror','morningMirror','lower','admire','apply','hydrated','free','roll','done']);
  let anchor;
  const target = new T.Vector3(), wrist = new T.Vector3(), eye = new T.Vector3();

  const faceAim = new T.Vector3();
  const handMirror = group(room, -1.18, 1.57, 1.13);
  box(handMirror, pink, 0, -.26, 0, .13, .38, .09);
  puff(handMirror, pink, 0, .05, 0, .31, .34, .075);
  const reflectedFace = document.createElement('canvas');
  reflectedFace.width = reflectedFace.height = 256;
  const reflected = reflectedFace.getContext('2d');
  reflected.fillStyle = white;
  reflected.fillRect(0, 0, 256, 256);
  const reflectionMap = new T.CanvasTexture(reflectedFace);
  reflectionMap.colorSpace = T.SRGBColorSpace;
  reflectionMap.generateMipmaps = false;
  reflectionMap.minFilter = T.LinearFilter;
  const glass = mesh(handMirror, new T.CircleGeometry(.273, 48),
    new T.MeshBasicMaterial({ map: reflectionMap }), 0, .05, .082);
  const spatula = group(room, -2.25, 1.48, 1.24);
  box(spatula, white, 0, -.13, 0, .07, .29, .05);
  const dab = puff(spatula, pink, 0, .06, 0, .075, .092, .044);
  dab.material = dab.material.clone();
  // Use the furniture's own axes and dimensions, including the bed's yaw.
  const toRoom = (x, y, z) => bed.localToWorld(new T.Vector3(x, y, z));
  const front = Math.max(footboard.position.z + footboard.geometry.parameters.depth / 2,
    .71 + duvet.geometry.parameters.depth / 2);
  const top = mattress.position.y + mattress.geometry.parameters.height / 2;
  const edge = toRoom(0, top + .79, front - .09);
  const pillow = toRoom(0, top + .63, pillowZ + .56);
  const approach = toRoom(0, .14, front + .84);
  const corner = toRoom(duvet.geometry.parameters.width / 2 + .71, .14, front + .84);
  const vanityStart = new T.Vector3(1.36, .14, 1.17);
  const door = new T.Vector3(0, .14, approach.z + 1);
  const floorPoint = new T.Vector3();
  const bedView = new T.Vector3();
  const sink = new T.Vector3(1.25, .14, .73);
  const seatShadow = shadow(bed, 0, 1.23, front - .27, 1.56, .66);
  seatShadow.material = shadowMat.clone();
  let facePosition = { x: 50, y: 50 };
  function jointInRoom(coords, target) {
    return target.set(coords[0] * 1.25, coords[1] * 1.25, .115).applyMatrix4(actor.matrixWorld);
  }
  function draw(renderer, {step, elapsed, avatar, reducedMotion, reactions = 0, reflectionBlend = 0, sampledCream}) {
    if (!renderer.shadowMap.enabled) {
      renderer.localClippingEnabled = true;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    }
    const now = performance.now();
    const ease = reducedMotion ? 1 : 1 - Math.exp(-Math.min(100, now - previous) / 245);
    previous = now;
    const time = elapsed;
    const travel = time;
    const morning = ['admire', 'wake', 'morningMirror', 'free', 'roll', 'done', 'exit', 'return'].includes(step);
    const day = step === 'wake' ? smooth(time, .05, 2.0) : Number(morning);
    const sleep = ['sleep', 'dream', 'effects', 'wake'].includes(step);
    const sleeping = step === 'wake' ? 1 - smooth(travel, 1.36, 2.92)
      : step === 'sleep' ? smooth(travel, .48, 2.04) : Number(sleep);
    const unbox = step === 'unbag';
    const close = roomPhases.has(step);
    const approaching = step === 'toVanity';
    const wash = step === 'wash';
    const mirrorShot = mirrorStages.has(step);
    const reverse = step === 'lower' || step === 'admire';
    const mirrorTime = reverse ? 2.5 - travel :
      ['mirror','morningMirror'].includes(step) ? travel : 2.5;
    const zoom = mirrorShot ? smooth(mirrorTime, .64, 1.62) : 0;
    opposite.visible = mirrorShot && mirrorTime > 1;
    const productZoom = unbox ? smooth(travel, 1.42, 2.64)
      : step === 'lift' ? 1 - smooth(travel, .36, 1.52) : Number(close);
    const heldJar = unbox || close;
    const arc = -1.65 * productZoom;
    anchor = undefined;
    const dim = step === 'sleep' ? smooth(time, 1.27, 2.4) : sleep ? 1 - day : 0;
    ambient.intensity = mix(1.59, 2, day) - dim * .74;
    key.intensity = mix(1.72, 2.05, day) * (1 - dim * .8);
    lamp.intensity = 1.65 * (1 - day) * (1 - dim * .66);
    glow.color.copy(blend(cream, gold, .45)).multiplyScalar(1 - dim * .64);
    night.visible = !day;
    sun.visible = day > .06;
    sun.scale.set(.35, .35, .035).multiplyScalar(Math.max(.01, day));
    sky.color.copy(blend(blend(lilac, ink, .24), blend(blue, white, .36), day));
    const lift = unbox ? smooth(travel, .58, 1.35) : Number(close);
    const overlay = productZoom > 0;
    if (overlay) anchor = {x:0,y:0,r:0,blend:1};
    if (!overlay && jar.parent !== vanity) vanity.add(jar);
    if (!overlay) {
      jar.visible = true;
      jar.position.copy(jarRest);
      jar.scale.setScalar(.214);
      jar.rotation.set(0,.25,0);
      if (mirrorShot || sleep || step === "sit" || step === "exit") jar.position.set(-.22,1.39,.35);
    }
    const handsUp = mirrorShot ? smooth(mirrorTime, .05, .72) : 0;
    // A mirror lying on the nightstand reflects the room, never a stale portrait.
    glass.material.map = handsUp > .75 ? reflectionMap : softMap;
    handMirror.children[0].position.set(0,-.33,0);
    handMirror.children[0].scale.set(1,1,1);
    handMirror.children[0].quaternion.identity();
    handMirror.position.copy(mirrorRest);
    handMirror.rotation.set(-PI / 2, 0, 0);
    spatula.position.copy(spatulaRest);
    spatula.visible = productZoom < .99;
    spatula.scale.setScalar(1-smooth(productZoom,.25,.88));
    spatula.rotation.x = -PI / 2;
    if (sampledCream) dab.material.color.copy(sampledCream);
    dab.visible = !morning && (step === 'sit' || step === 'mirror' || step === 'lift');
    sparkles.forEach((obj, i) => {
      obj.visible = step === 'gift';
      obj.scale.setScalar(.076 + .033 * sin(time * 4 + i * 2));
      obj.rotation.z = time * .38;
    });
    bag.position.copy(suitRest);
    bag.visible = step !== 'checkin';
    const entry = step === 'checkin' ? 1 - smooth(time, 0, 1) : 0;
    const stride = smooth(travel, 0, .72);
    const boarding = step === 'sit', leaving = step === 'exit';
    const onBed = boarding || leaving || mirrorShot || sleep;
    const sit = boarding ? smooth(travel, 1.16, 1.93)
      : leaving ? 1 - smooth(travel, 0, .7) : Number(mirrorShot || sleep);
    if (boarding) {
      floorPoint.copy(vanityStart).lerp(corner, smooth(travel, 0, .61))
        .lerp(approach, smooth(travel, .61, 1.16));
    } else if (leaving) {
      floorPoint.copy(approach).lerp(door, smooth(travel, .7, 1.88));
    } else if (step === 'bag' || approaching) {
      floorPoint.copy(approach).lerp(corner, approaching ? smooth(travel, 0, .48) : 1 - stride);
      if (approaching) floorPoint.lerp(sink, smooth(travel, .48, .96));
    } else if (wash || step === 'pajamas') floorPoint.copy(sink);
    else if (step === 'gift' || heldJar) {
      const reach = unbox ? smooth(travel, 0, .54) * (1 - lift) : 0;
      floorPoint.copy(vanityStart).lerp(sink, step === 'gift' ? 1 - stride : 0);
      floorPoint.x += .74 * reach;
      floorPoint.z -= .37 * reach;
    }
    else floorPoint.set(0, .14, approach.z + entry * 1.26);
    const {x, z} = floorPoint;
    bedView.copy(edge).lerp(pillow, sleeping);
    for (const bubble of foam) bubble.visible = false;

    const aspect = renderer.domElement.clientWidth / renderer.domElement.clientHeight;
    pitch += ((sleep ? mix(.35, 1.22, sleeping) : mirrorShot ? .19 : .38) - pitch) * ease;
    let width = 6.67;
    aim.set(0, 2.07, .1);
    if (wash) { aim.set(1.28, 1.65, 0); width = 3.7; }
    if (mirrorShot) {
      aim.copy(edge);
      aim.y += .31;
      width = 3.6 - 1.45 * smooth(mirrorTime, 0, .72);
    }
    if (step === 'gift') { aim.set(.85, 1.96, -.18); width = 5.35; }
    if (boarding || leaving) {
      aim.set(x, 1.52, z).lerp(edge, sit);
      width = leaving ? mix(3.8, 6.67, smooth(travel, .2, 1.8)) : 4.45;
    }
    if (unbox || close) {
      aim.set(mix(1.83, 1.28, unbox ? lift : 1), mix(1.86, 1.71, unbox ? lift : 1), .52);
      width = unbox ? mix(4.4, 3.2, lift) : 3.2;
    }
    if (heldJar) {
      aim.lerp(target.set(x,1.55,z), productZoom);
      width = mix(width,1.35,productZoom);
    }

    if (sleep) {
      aim.copy(bedView);
      aim.z -= .45 * sleeping;
      width = 3.72 - 1.94 * (step === 'sleep' ? smooth(time, .42, 1.62) : sleeping); }
    if (step === 'bag') { aim.set(-.67, 1.63, 1); width = 5.53; }
    if (step === 'loading') focus.copy(aim);
    focus.lerp(aim, ease);
    const frameWidth = width * Math.max(1, aspect * 1.08);
    span += (frameWidth - span) * ease;
    camera.right = span / 2;
    camera.left = -camera.right;
    camera.top = span / (2 * aspect);
    camera.bottom = -camera.top;
    const range = mix(14, 1.14, productZoom);
    camera.position.setFromSphericalCoords(range, PI / 2 - pitch, arc).add(focus);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    present.getWorldPosition(bagCenter);
    bagCenter.y += .52;
    bagCenter.project(camera);
    giftPosition = { x: (bagCenter.x + 1) * 50, y: (1 - bagCenter.y) * 50 };

    actor.visible = !!avatar && productZoom < .99;
    // Fold at the foot first. The white trim then travels with the cover
    // from the feet to the chest, including when the motion is reversed.
    const cover = smooth(sleeping, .57, 1);
    const folded = smooth(sleeping, .03, .46) * (1 - cover);
    // Anchor the foot and extend the cover up to the neckline.
    quilt.scale.z = 1 - .78 * folded + .35 * cover;
    duvetTrim.scale.z = 1 / Math.sqrt(quilt.scale.z);
    // Finish the quilt at its binding, keeping the pillows exposed.
    const halfDepth = duvet.geometry.parameters.depth / 2;
    const binding = duvetTrim.position.z - duvetTrim.geometry.parameters.depth * duvetTrim.scale.z * .32;
    bedding.scale.z = mix(1, (halfDepth - binding) / (2 * halfDepth), cover);
    bedding.position.z = halfDepth * (1 - bedding.scale.z);
    seatShadow.visible = actor.visible && sit > 0 && sleeping < .5;
    seatShadow.material.opacity = sit * (1 - smooth(sleeping, 0, .5));
    quilt.position.y = mix(.97, 1.24, cover);
    quilt.position.z = front - quilt.scale.z * duvet.geometry.parameters.depth / 2;
    actorGoal.set(x, .14 + cos(pitch) + .18, z - sin(pitch));
    // Lift at the footboard before moving backwards. Reverse on checkout.
    // Keep the contact point and the pose on the same clock even at low FPS.
    if (onBed) {
      const back = smooth(sit, .34, 1);
      actorGoal.x = mix(actorGoal.x, edge.x, back);
      actorGoal.z = mix(actorGoal.z, edge.z, back);
      actorGoal.y = mix(actorGoal.y, edge.y, smooth(sit, 0, .72));
      actorGoal.lerp(pillow, sleeping);
    }
    if (onBed || approaching || wash) previousActor.copy(actorGoal);
    else previousActor.lerp(actorGoal, ease);
    actor.position.copy(previousActor);
    actor.scale.setScalar(mix(1.19, 1, sit));
    actor.quaternion.copy(camera.quaternion);
    contact.visible = actor.visible && sit < .5;
    contact.position.set(previousActor.x, .14, previousActor.z + sin(pitch));
    viewAxis.set(0, 0, 1).applyQuaternion(camera.quaternion);
    // The avatar is a flat studio frame. Its depth must not slice through the
    // footboard. Offset along the orthographic viewing ray (no screen motion)
    // and use only the projected blanket trim to occlude the reclined body.
    if (onBed) actor.position.addScaledVector(viewAxis, 1.6 * sit);
    seamAxis.set(1, 0, 0).applyQuaternion(bed.quaternion);
    const seamNormal = viewAxis.cross(seamAxis).normalize();
    // Clip against the pillow-facing lip of the trim, not its centre.
    seamPoint.copy(duvetTrim.position);
    seamPoint.y += duvetTrim.geometry.parameters.height * .32;
    seamPoint.z -= duvetTrim.geometry.parameters.depth * .36 * duvetTrim.scale.z;
    quilt.localToWorld(seamPoint);
    seamPoint.addScaledVector(seamNormal, -3 * (1 - smooth(sleeping, .29, .55)));
    seam.setFromNormalAndCoplanarPoint(seamNormal, seamPoint);
    previousPose = sit * (1 - sleeping);
    previousRecline = sleeping;
    const bodyYaw = approaching ? mix(-1.5, -2.6, smooth(travel, .32, .71))
      : wash || step === 'pajamas' ? -2.6
      : step === 'checkin' ? PI : step === 'bag' ? mix(PI, 1.54, stride)
      : step === 'gift' ? mix(-2.6,-2.36,stride)
      : heldJar ? mix(-2.36,0,lift) + arc
      : boarding ? 1.27 * sin(PI * smooth(travel,0,1.26))
      : leaving ? -.67 * (1 - sit)
      : sleep ? mix(.14, -.1, sleeping) : mirrorShot ? .12 : 0;
    const legs = sit * (1 - smooth(sleeping,.19,.84));
    const turn = -.95 * sin(PI * smooth(sleeping,0,.89));
    if (avatar && actor.visible && reflectionBlend < 1) {
      const pajamas = !['loading', 'checkin', 'bag', 'toVanity', 'wash'].includes(step) &&
        !(step === 'exit' && time > .64) && step !== 'return';
      const reaction = reactions / 4 * Number(step === 'dream' || step === 'effects');
      const poseOptions = { pajamas,
        motion: sleep && step !== 'wake' ? 'sleep' : heldJar ? 'unbag' : step,
        time: close ? 2 : time, legs, turn,
        pitch: pitch,
        yaw: bodyYaw,
        seated: previousPose,
        recline: previousRecline, reaction };
      const pose = avatar.draw(512, poseOptions);
      actorMap.image = pose.image;
      actorMap.needsUpdate = true;
      actor.material.color.setScalar(1 - dim * .48);
      actor.updateMatrixWorld();
      if (pose.joints['Head']) {
        jointInRoom(pose.joints['Head'], head);
        if (wash) {
          const lather = smooth(time, .14, .45) * (1 - smooth(time, 1.13, 1.44));
          foam.forEach((bubble, i) => {
            const angle = i * 2.4 + time;
            bubble.visible = lather > 0;
            bubble.position.set(.25 + .15 * cos(angle), -.18 + .1 * sin(3 * angle), .12)
              .applyQuaternion(camera.quaternion).add(head);
            bubble.scale.setScalar(lather * (.072 + .022 * sin(2 * angle)));
          });
        }
        projected.copy(head).addScaledVector(camera.up, -.065).project(camera);
        facePosition = { x: (projected.x + 1) * 50, y: (1 - projected.y) * 50 };
      }
      if (pose.joints['Hand.L']) {
        jointInRoom(pose.joints['Hand.L'], hand);
        if (mirrorShot) {
          // Place the handle in the palm. The silvered side faces the seated actor.
          wrist.copy(hand);
          target.copy(head).add(new T.Vector3(.07, -.02, .52));
          handMirror.position.lerp(target, handsUp);
          handMirror.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(.06,PI,0)),handsUp);
          const handle = handMirror.children[0];
          const localGrip = handMirror.worldToLocal(wrist);
          const base = target.set(0,-.22,0);
          localGrip.lerp(new T.Vector3(0,-.47,0),1-handsUp);
          localGrip.y = Math.min(localGrip.y,-.31);
          localGrip.z = Math.min(localGrip.z,0);
          handle.position.copy(base).lerp(localGrip,.5);
          handle.scale.y = Math.max(.38,localGrip.distanceTo(base)+.1) / .38;
          handle.quaternion.setFromUnitVectors(camera.up,base.sub(localGrip).normalize());
        }
        if (step === 'bag' || (step === 'checkin' && time > .46)) {
          bag.visible = true;
          bag.position.copy(hand).addScaledVector(camera.up, -.79);
          if (step === 'bag') bag.position.lerp(suitRest, smooth(time, .34, 1.24));
        }
        if (heldJar && pose.joints['Hand.R']) {
          jointInRoom(pose.joints['Hand.R'], otherHand);
          hand.lerp(otherHand,.5);
          hand.y -= .18;
          hand.z += .1;
          const put = step === 'lift' ? smooth(travel,1.54,2.16) : 0;
          vanity.worldToLocal(hand);
          hand.lerp(target.set(-.22,1.39,.35),put);
          if (unbox && travel < 1.25) {
            // Keep the palm and the rim together while drawing the pot through the opening.
            const grip = smooth(travel,.14,.58) * (1-smooth(travel,.82,1.25));
            const pick = target.copy(jarRest);
            pick.y += .28 + .78*smooth(travel,.54,.9);
            vanity.localToWorld(pick);
            pick.sub(otherHand);
            pick.z = 0;
            actor.position.addScaledVector(pick,grip);
          }
          if (!overlay) {
            const receive = smooth(travel,.86,1.45);
            jar.position.lerp(hand, receive);
            jar.position.y += .78 * smooth(travel,.54,.9) * (1-receive);
            jar.rotation.y = mix(.25,-vanity.rotation.y,receive);
          } else {
            vanity.localToWorld(hand).project(camera);
            const {clientWidth:w,clientHeight:h} = renderer.domElement;
            anchor = { x:(hand.x+1)*w/2, y:(hand.y+1)*h/2, r:.214*w/span, blend:productZoom };
          }
        }
        if ((mirrorShot && !morning || boarding || step === 'lift') && pose.joints['Hand.R']) {
          jointInRoom(pose.joints['Hand.R'], hand);
          const grip = boarding || step === 'lift' ? 1 : reverse ? handsUp : 1;
          spatula.position.lerp(hand, grip);
          spatula.position.y += .14 * grip;
          spatula.rotation.x *= 1 - grip;
        }
      }
      if (mirrorShot && pose.joints.Head) {
        const px = (pose.joints.Head[0] + 1) * 256;
        const py = (1 - pose.joints.Head[1]) * 256;
        reflected.fillStyle = cream;
        reflected.fillRect(0, 0, 256, 256);
        reflected.save();
        reflected.translate(256, 0);
        reflected.scale(-1, 1);
        reflected.drawImage(pose.image, px - 112, py - 148, 224, 224, 0, 0, 256, 256);
        reflected.restore();
        reflectionMap.needsUpdate = true;
        // Orbit the same mirror, then dolly down the reflected face to the mouth.
        const orbit = smooth(mirrorTime,.64,1.46);
        const detail = smooth(mirrorTime,1.42,2.16);
        glass.getWorldPosition(faceAim);
        faceAim.y -= .059 * detail;
        faceAim.x -= .002 * detail;
        target.copy(focus).lerp(faceAim, smooth(mirrorTime,.51,1.04));
        const distance = mix(14,.34,smooth(orbit,.24,.75));
        eye.setFromSphericalCoords(distance,PI/2-mix(pitch,.06,orbit),PI*orbit);
        camera.position.copy(target).add(eye);
        camera.lookAt(target);
        // The village compositor is view-dependent. Keep its front view on the
        // glass, then draw the same rig from the orbiting camera for the room.
        if (orbit > 0 && orbit < .76) {
          const side = avatar.draw(512, {...poseOptions, yaw:bodyYaw + PI*orbit});
          actorMap.image = side.image;
          actor.quaternion.copy(camera.quaternion);
          actor.position.addScaledVector(eye.normalize(),-.08);
        }
        if (orbit >= .76) actor.visible = false;
        spatula.visible = spatula.visible && orbit < .72;
        const lipSpan = .061 * Math.max(1/.86, aspect/1.14);
        const frame = mix(span,mix(.57*Math.max(1,aspect),lipSpan,detail),zoom);
        camera.right = frame / 2;
        camera.left = -camera.right;
        camera.top = camera.right / aspect;
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();
      }
    }
    if (reflectionBlend < 1) renderer.render(room, camera);
    else renderer.clear();
    if (reflectionBlend > 0) {
      renderer.autoClear = false;
      renderer.clearDepth();
      portraitMaterial.opacity = reflectionBlend;
      renderer.render(portraitRoom, portraitCamera);
    }
    return anchor;
  }
  return { draw, giftScreen: () => giftPosition, faceScreen: () => facePosition };
}
