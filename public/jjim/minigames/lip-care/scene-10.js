import * as T from '../../vendor/three.module.min.js';

const { sin, cos, PI } = Math;
const mix = T.MathUtils.lerp;
const smooth = T.MathUtils.smootherstep;
const blend = (a, b, t) => new T.Color(a).lerp(new T.Color(b), t);

export function createScene(jar, token) {
  const room = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, .025, 60);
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
  const moonlight = glow.clone();
  moonlight.transparent = true;
  ornament(night, moon, moonlight, -.57, 2.46, 0, .47).rotation.z = -.22;
  const sun = puff(win, glow, .63, 2.47, .04, .35, .35, .035);
  for (let i = 0; i < 19; i++) {
    const x = sin(i * 41) * 1.24, y = .7 + (i * .761 % 2.35);
    if (Math.hypot(x + .57, y - 2.46) > .56)
      ornament(night, star, moonlight, x, y, 0, .026 + .02 * (i % 3));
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
  const present = group(vanity, .12, 1.39, .39);
  present.scale.setScalar(.68);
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
  place(vanity, jar, .12, 1.39, .39);
  jar.scale.setScalar(.148);
  jar.rotation.y = .25;
  const sparkles = [-1, 1, 0].map((s, i) =>
    ornament(vanity, star, glow, .12 + s * .29, 1.84 + i * .08, .56, .1));
  const bag = group(room, -2.87, .1, 1.92);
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
    object.castShadow = object.parent !== present && object.parent !== bag && object.parent !== quilt && object.parent !== bedding;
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
  const actorGoal = new T.Vector3();
  const hand = new T.Vector3(), head = new T.Vector3(), projected = new T.Vector3();
  const jarRest = jar.position.clone();
  const palm = new T.Vector3();
  const mirrorRest = new T.Vector3(-.34, 1.13, -1.23);
  const spatulaRest = new T.Vector3(-.05, 1.13, -1.21);
  const focus = new T.Vector3();
  let lastStep, distance = 12, previous = 0, pitch = .36;
  const bagCenter = new T.Vector3();
  let giftPosition = { x: 50, y: 50 };
  const roomPhases = new Set(['lid', 'open', 'scoop', 'lift']);
  const mirrorStages = new Set(['mirror','morningMirror','lower','admire','apply','hydrated','free','roll','done']);
  const target = new T.Vector3(), productFocus = new T.Vector3(), mouth = new T.Vector3();
  const mirrorFocus = new T.Vector3();
  const mirrorGrip = new T.Vector3(), mirrorNormal = new T.Vector3();

  const handMirror = group(room, -1.18, 1.57, 1.13);
  box(handMirror, pink, 0, -.26, 0, .13, .38, .09);
  puff(handMirror, pink, 0, .05, .025, .31, .318, .061);
  handMirror.scale.setScalar(.78);
  hoop(handMirror, gold, 0, .05, .083, .28, .014);
  mesh(handMirror, new T.CylinderGeometry(.28, .29, .045, 48), pink,
    0, .05, .06).rotation.x = PI / 2;
  const reflection = document.createElement('canvas');
  reflection.width = reflection.height = 1024;
  const reflected = reflection.getContext('2d');
  const reflectionMap = new T.CanvasTexture(reflection);
  reflectionMap.colorSpace = T.SRGBColorSpace;
  const glassMaterial = new T.MeshBasicMaterial({ map: reflectionMap });
  const glass = mesh(handMirror, new T.CircleGeometry(.273, 48), glassMaterial, 0, .05, .09);
  const virtual = { eye: new T.Vector3(), projection: new T.Matrix4() };
  const glassView = new T.Matrix4();
  const rigOrigin = new T.Vector3();
  // Reflect the viewer through the glass. Its four edges define an off-axis
  // frustum in the original rig, with the glass itself as the near plane.
  function reflectAvatar(avatar, pose) {
    const eye = glass.worldToLocal(virtual.eye.copy(camera.position));
    if (eye.z <= .005) return;
    const radius = glass.geometry.parameters.radius;
    virtual.projection.makePerspective(eye.x - radius, eye.x + radius,
      radius - eye.y, -radius - eye.y, eye.z, eye.z + 4);
    eye.z *= -1;
    glass.localToWorld(eye).sub(rigOrigin);
    glassView.makeRotationY(PI).premultiply(handMirror.matrixWorld);
    glassView.setPosition(eye).invert();
    virtual.projection.multiply(glassView);
    const { image } = avatar.draw(reflection.width, { ...pose, reflection: virtual });
    reflected.fillStyle = cream;
    reflected.fillRect(0, 0, reflection.width, reflection.height);
    reflected.setTransform(-1, 0, 0, 1, reflection.width, 0);
    reflected.drawImage(image, 0, 0);
    reflectionMap.needsUpdate = true;
  }
  const gripAngles = new T.Euler();
  const tip = new T.Vector3();
  // Use the furniture's own axes and dimensions, including the bed's yaw.
  const toRoom = (x, y, z) => bed.localToWorld(new T.Vector3(x, y, z));
  const front = Math.max(footboard.position.z + footboard.geometry.parameters.depth / 2,
    .71 + duvet.geometry.parameters.depth / 2);
  const top = mattress.position.y + mattress.geometry.parameters.height / 2;
  const edge = toRoom(0, top + .79, front + .08);
  const pillow = toRoom(0, top + .63, pillowZ + .56);
  const approach = toRoom(0, .14, front + .84);
  const door = new T.Vector3(0, .14, approach.z + 1);
  const floorPoint = new T.Vector3();
  const bedView = new T.Vector3();
  const wardrobe = new T.Vector3(1.36, .14, .72);
  const entryYaw = -Math.atan2(wardrobe.x, wardrobe.z - approach.z);
  const exitYaw = -Math.atan2(door.x - approach.x, door.z - approach.z);
  const seatShadow = shadow(bed, 0, 1.23, front - .27, 1.56, .66);
  seatShadow.material = shadowMat.clone();
  let facePosition = { x: 50, y: 50 };
  function jointInRoom(coords, target) {
    return target.set(coords[0] * 1.25, coords[1] * 1.25, .115).applyMatrix4(actor.matrixWorld);
  }
  function draw(renderer, {step, elapsed, avatar, reducedMotion, reactions = 0, sampledCream, rotation, point, progress, heading, poseProduct}) {
    if (!renderer.shadowMap.enabled) {
      renderer.localClippingEnabled = true;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = T.PCFShadowMap;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
    }
    const now = performance.now();
    const stable = ['lid', 'scoop', 'apply', 'hydrated', 'free', 'roll', 'done'].includes(step);
    const resized = camera.aspect !== renderer.domElement.clientWidth / renderer.domElement.clientHeight;
    const seatedCut = step === 'mirror' && lastStep !== step;
    lastStep = step;
    const ease = reducedMotion || resized || seatedCut ? 1 : stable && elapsed >= .4 ? 0
      : 1 - Math.exp(-Math.min(100, now - previous) / 150);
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
    const mirrorShot = mirrorStages.has(step);
    const reverse = step === 'lower' || step === 'admire';
    const mirrorTime = reverse ? 2.54 - travel :
      ['mirror','morningMirror'].includes(step) ? travel : 2.5;
    const upperBody = mirrorShot ? smooth(mirrorTime, .18, 1.26) : 0;
    // Pass outside the shoulder, then move between the face and glass.
    const approachGlass = mirrorShot ? smooth(mirrorTime, .45, 1.36) : 0;
    const faceZoom = mirrorShot ? smooth(mirrorTime, .96, 1.68) : 0;
    const lipZoom = mirrorShot ? smooth(mirrorTime, 1.67, 2.25) : 0;
    const orbit = mirrorShot ? -.72 * (step === 'mirror' ? 1 : smooth(mirrorTime, 0, .73))
      - .74 * approachGlass - 1.08 * faceZoom : 0;
    const detail = mirrorShot ? smooth(mirrorTime, 2.22, 2.5) : 0;
    const productZoom = unbox ? smooth(travel, 1.08, 2.03) : Number(close);
    const dreamZoom = step === 'sleep' ? smooth(time, 2.04, 3.23)
      : step === 'wake' ? 1 - smooth(time, 0, .94) : Number(sleep);
    const heldJar = unbox || close;
    const dim = step === 'sleep' ? smooth(time, 1.27, 2.4) : sleep ? 1 - day : 0;
    ambient.intensity = mix(1.59, 2, day) - dim * .45;
    key.intensity = mix(1.72, 2.05, day) * (1 - dim * .55);
    lamp.intensity = 1.65 * (1 - day) * (1 - dim * .38);
    glow.color.copy(blend(cream, gold, .45)).multiplyScalar(1 - dim * .64);
    night.visible = day < 1;
    moonlight.opacity = 1 - day;
    moonlight.color.copy(glow.color);
    sun.visible = day > .06;
    sun.scale.set(.35, .35, .035).multiplyScalar(Math.max(.01, day));
    sky.color.copy(blend(blend(lilac, ink, .24), blend(blue, white, .36), day));

    const productPhase = step === 'lid' ? 'choose' : close ? step : unbox || step === 'gift' || step === 'pajamas'
      || step === 'checkin' || step === 'bag' || approaching || step === 'loading' ? 'choose' : 'used';
    const applicator = poseProduct(productPhase, time, rotation, point, progress, heading);
    jar.position.copy(jarRest);
    jar.scale.setScalar(.148);
    jar.rotation.set(0, .25, 0);
    const handsUp = step === 'mirror' ? 1 : mirrorShot ? smooth(mirrorTime, .05, .72) : 0;
    handMirror.visible = handsUp > 0;
    handMirror.position.copy(mirrorRest);
    handMirror.rotation.set(PI / 2, 0, 0);

    sparkles.forEach((obj, i) => {
      obj.visible = step === 'gift';
      obj.scale.setScalar(.076 + .033 * sin(time * 4 + i * 2));
      obj.rotation.z = time * .38;
    });
    const entry = step === 'checkin' ? 1 - smooth(time, 0, .72) : 0;
    const stride = smooth(travel, .2, .72);
    const leaving = step === 'exit';
    const onBed = leaving || mirrorShot || sleep;
    const sit = leaving ? 1 - smooth(travel, 0, .7) : Number(mirrorShot || sleep);
    if (leaving) {
      floorPoint.copy(approach).lerp(door, smooth(travel, .7, 1.88));
    } else if (step === 'bag' || approaching) {
      floorPoint.set(0, .14, approach.z).lerp(wardrobe,
        approaching ? .38 + .62 * smooth(travel, 0, .68) : .38 * stride);
    } else if (step === 'pajamas') floorPoint.copy(wardrobe);
    else if (step === 'gift' || heldJar) floorPoint.copy(wardrobe);
    else floorPoint.set(0, .14, approach.z + entry * 1.26);
    const {x, z} = floorPoint;
    bedView.copy(edge).lerp(pillow, sleeping);
    const aspect = renderer.domElement.clientWidth / renderer.domElement.clientHeight;
    const scoopPitch = step === 'open' ? smooth(time, 0, .86) : Number(step === 'scoop' || step === 'lift');
    const overhead = sin(PI * approachGlass) ** 2;
    const shotPitch = sleep ? mix(.35, 1.11, sleeping) : mirrorShot ? mix(.17, -.04, faceZoom) + .22 * overhead
      : mix(step === 'gift' || unbox || step === 'pajamas' ? .15 : .32, mix(.27, 1.07, scoopPitch), productZoom);
    pitch += (shotPitch - pitch) * (mirrorShot ? 1 : ease);
    let width = 2.12;
    aim.set(x, 1.03, z - .23);
    if (step === 'gift') { aim.set(1.55, 1.15, .53); width = 2.34; }
    if (leaving) {
      aim.set(x, 1.52, z).lerp(edge, sit);
      width = mix(2.12, 1.62, sit);
    }
    if (heldJar) {
      const show = unbox ? smooth(time, .24, .92) : 1;
      aim.set(1.55, 1.15, .53).lerp(target.set(x + .15, 1.14, z), show).lerp(productFocus, productZoom);
      width = mix(mix(2.34, 2.1, show), .58, productZoom);
    }
    if (mirrorShot) {
      aim.copy(edge);
      aim.x += .21;
      aim.y += .13;
      aim.lerp(mirrorFocus, upperBody);
      width = mix(1.49, .61, upperBody);
      width = mix(width, .44, faceZoom);
    }
    if (sleep) {
      aim.copy(bedView);
      aim.lerp(head, sleeping * .82);
      aim.lerp(mouth, dreamZoom);
      width = mix(mix(1.65, 1.68, sleeping), .56, dreamZoom);
    }
    if (step === 'pajamas') aim.lerp(target.set(1.55, 1.15, .53), smooth(time, 0, .56));
    if (step === 'loading' || step === 'checkin') focus.copy(aim);
    focus.lerp(aim, mirrorShot ? 1 : ease);
    const framing = Math.max(1, 1 / aspect);
    const portraitCrop = Math.min(framing, 1.12);
    // A wider lens lets the camera pass the handle before turning
    // square to the glass, without fading the character out.
    // In portrait, expand the vertical field instead of backing the
    // camera into the hair as it reaches the mirror.
    const lens = T.MathUtils.degToRad((38 + 47 * approachGlass) / 2);
    const vertical = Math.tan(lens) * mix(1, framing, approachGlass);
    // Zoom optically once inside the rim. Match the lip game's width
    // constraint in portrait and its height constraint in landscape.
    const lipSpan = .043 * Math.max(1, Math.min(1.28, aspect));
    const dolly = mix(1, lipSpan / .44, lipZoom);
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(vertical * dolly));
    camera.near = mix(.025, .005, lipZoom);
    const range = width * mix(portraitCrop, framing, Math.max(productZoom, approachGlass, sleeping)) / (2 * vertical);
    distance += (range - distance) * (mirrorShot ? 1 : ease);
    camera.aspect = aspect;
    camera.position.setFromSphericalCoords(distance, PI / 2 - pitch, orbit).add(focus);
    camera.position.z += .41 * upperBody * (1 - faceZoom);
    camera.lookAt(mirrorShot ? target.copy(focus).lerp(mouth, lipZoom) : focus);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    present.getWorldPosition(bagCenter);
    bagCenter.y += .27;
    bagCenter.project(camera);
    giftPosition = { x: (bagCenter.x + 1) * 50, y: (1 - bagCenter.y) * 50 };

    actor.visible = !!avatar;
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
    actorGoal.set(x, 1.09, z - .23);
    // Keep the contact point and the pose on the same clock even at low FPS.
    if (onBed) {
      const back = smooth(sit, .34, 1);
      actorGoal.x = mix(actorGoal.x, edge.x, back);
      actorGoal.z = mix(actorGoal.z, edge.z, back);
      actorGoal.y = mix(actorGoal.y, edge.y, smooth(sit, 0, .72));
      actorGoal.lerp(pillow, sleeping);
      // Settle the hips as the legs clear the folded duvet.
      actorGoal.y -= .09 * sin(PI * sleeping);
    }
    actor.position.copy(actorGoal);
    actor.quaternion.copy(camera.quaternion);
    contact.visible = actor.visible && sit < .5;
    contact.position.set(actorGoal.x, .14, actorGoal.z);
    viewAxis.set(0, 0, 1).applyQuaternion(camera.quaternion);
    seamAxis.set(1, 0, 0).applyQuaternion(bed.quaternion);
    const viewYaw = Math.atan2(viewAxis.x, viewAxis.z);
    const viewPitch = Math.asin(viewAxis.y);
    const seamNormal = viewAxis.cross(seamAxis).normalize();
    // Clip against the pillow-facing lip of the trim, not its centre.
    seamPoint.copy(duvetTrim.position);
    seamPoint.y += duvetTrim.geometry.parameters.height * .32;
    seamPoint.z -= duvetTrim.geometry.parameters.depth * .36 * duvetTrim.scale.z;
    quilt.localToWorld(seamPoint);
    seamPoint.addScaledVector(seamNormal, -3 * (1 - smooth(sleeping, .29, .55)));
    seam.setFromNormalAndCoplanarPoint(seamNormal, seamPoint);
    // The studio moves its eye around a fixed rig, hence the inverse heading.
    const bodyYaw = step === 'checkin' ? -PI
      : step === 'bag' ? mix(-PI, entryYaw, smooth(time, 0, .2))
      : approaching ? entryYaw
      : step === 'pajamas' ? mix(entryYaw, -.66, smooth(time, 0, .53))
      : step === 'gift' ? -.66
      : unbox ? -.66 * (1 - smooth(time, .18, .82))
      : leaving ? exitYaw * (1 - sit)
      : sleep ? -.1 * sleeping : 0;
    const legs = sit * (1 - smooth(sleeping,.19,.84));
    const turn = -.62 * sin(PI * smooth(sleeping,0,.89));
    if (actor.visible && detail < 1) {
      const pajamas = !['loading', 'checkin', 'bag', 'toVanity', 'return'].includes(step) &&
        !(step === 'exit' && time > 1.52);
      const reaction = reactions / 4 * Number(step === 'dream' || step === 'effects');
      const poseOptions = { pajamas,
        motion: sleep && step !== 'wake' ? 'sleep' : step,
        time: close || stable ? 2.54 : time, legs, turn,
        pitch: viewPitch,
        yaw: bodyYaw + viewYaw,
        seated: sit * (1 - sleeping),
        recline: sleeping, reaction };
      const pose = avatar.draw(mirrorShot || sleep ? 1024 : 512, poseOptions);
      // Snapshot once so a resized WebGL canvas cannot leave the previous
      // outfit or pose in the room while the glass shows the new frame.
      if (actorMap.image.width !== pose.image.width) {
        actorMap.dispose();
        actorMap.image.width = actorMap.image.height = pose.image.width;
      }
      const frame = actorMap.image.getContext('2d');
      frame.globalCompositeOperation = 'copy';
      frame.drawImage(pose.image, 0, 0);
      actorMap.needsUpdate = true;
      actor.material.color.setScalar(1 - dim * .28);
      actor.updateMatrixWorld();
      if (handMirror.visible) {
        rigOrigin.copy(actor.position);
        rigOrigin.y -= 1;
        mirrorGrip.fromArray(pose.anchors['Hand.L']).add(rigOrigin);
        mirrorGrip.y += .21;
        handMirror.position.lerp(mirrorGrip, handsUp);
        mirrorNormal.fromArray(pose.anchors.Head).add(rigOrigin);
        mirrorNormal.y += .11;
        handMirror.lookAt(mirrorNormal);
        glass.getWorldPosition(mirrorFocus);
        glass.localToWorld(mouth.set(.035, -.105, 0));
        reflectAvatar(avatar, poseOptions);
      }
      if (sleep && pose.joints['Head']) {
        jointInRoom(pose.joints.Head, head);
        mouth.set(pose.joints.Head[0] * 1.25 - .038, pose.joints.Head[1] * 1.25 + .17, 0).applyMatrix4(actor.matrixWorld);
        projected.copy(mouth).project(camera);
        facePosition = { x: (projected.x + 1) * 50, y: (1 - projected.y) * 50 };
      }
      if (pose.joints['Hand.L']) {
        jointInRoom(pose.joints['Hand.L'], hand);
        if (heldJar) {
          // Move in the vanity's coordinates, anchored to the original rig.
          palm.copy(hand).add(target.set(.125, .04 + .14 * sin(pitch), .17).applyQuaternion(camera.quaternion));
          jar.position.lerp(vanity.worldToLocal(palm), unbox ? smooth(time, .28, .89) : 1);
          if (unbox) jar.position.y += .73 * smooth(time, .05, .32) * (1 - smooth(time, .34, .89));
          jar.localToWorld(productFocus.set(0, step === 'lid' || unbox ? .91 : 1.12, 0));
        }
        // Keep the jar's applicator through pickup, use and set-down.
        if (applicator && productPhase === 'used' && pose.joints['Hand.R']) {
          const { tool: spatula, scoop: dab } = applicator;
          const grip = morning || sleep ? 0 : reverse ? handsUp : 1;
          jointInRoom(pose.joints['Hand.R'], hand);
          tip.copy(spatulaRest).lerp(hand.add(target.set(-.097, .052, .008)), grip);
          spatula.position.copy(jar.worldToLocal(tip));
          gripAngles.set(mix(-PI / 2, 0, grip), -.25, -.51 * grip);
          spatula.rotation.copy(gripAngles);
          dab.visible = grip > 0 && !reverse;
          if (sampledCream) dab.material.color.copy(sampledCream);
        }
      }
    }
    if (!actor.visible && heldJar) {
      jar.position.set(.1, 1.5, .85);
      jar.localToWorld(productFocus.set(0, 1, 0));
    }
    if (detail < 1) renderer.render(room, camera);
    else renderer.clear();
    return { detail };
  }
  return { camera, draw, giftScreen: () => giftPosition, faceScreen: () => facePosition };
}
