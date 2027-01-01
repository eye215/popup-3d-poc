import { marbleWrap } from './marble-1.js';
// Adapted from 3D 소셜 오락실 / lips.
import * as T from "../../vendor/three.module.min.js";
import { balmShader } from "./material-4.js";
import { contour, size } from "./surface-2.js";
function group(parent) {
  const obj = new T.Group();
  parent.add(obj);
  return obj;
}
function texture(w, h, draw) {
  const a = document.createElement("canvas");
  a.width = w;
  a.height = h;
  draw(a.getContext("2d"));
  const t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function packaging(parent, lid) {
  const profile = lid ? [
    [0, 0],
    [0.925, 0],
    [0.968, 0.014],
    [0.978, 0.05],
    [0.978, 0.591],
    [0.97, 0.63],
    [0.95, 0.65],
    [0.91, 0.66],
    [0, 0.66]
  ] : [
    [0, 0],
    [0.82, 0],
    [0.94, 0.026],
    [0.984, 0.065],
    [1, 0.15],
    [1, 1.04],
    [0.988, 1.09],
    [0.94, 1.12],
    [0.9, 1.12],
    [0.9, 1.24],
    [0.914, 1.255],
    [0.913, 1.29],
    [0.88, 1.31],
    [0.844, 1.3],
    [0.831, 1.28],
    [0.831, 0.88],
    [0, 0.88]
  ];
  const geo = new T.LatheGeometry(
    profile.map(([x, y]) => new T.Vector2(x, y)),
    112,
    -Math.PI
  );
  const uv = geo.attributes.uv;
  const h = lid ? 0.66 : 1.31;
  for (let i = 0; i < uv.count; i++) uv.setY(i, profile[i % profile.length][1] / h);
  const map = texture(2048, 512, () => {
  });
  const jar = new T.Mesh(geo, new T.MeshBasicMaterial({ map }));
  jar.position.y = lid ? 1.13 : 0;
  parent.add(jar);
  function paint(item) {
    const c = map.image.getContext("2d");
    c.fillStyle = lid ? item.lid : item.body;
    c.fillRect(0, 0, 2048, 512);
    if (!lid) {
      c.drawImage(marbleWrap(item), 0, 76, 2048, 398);
      const frost = c.createLinearGradient(0, 76, 0, 474);
      frost.addColorStop(0, item.lid);
      frost.addColorStop(.09, item.milk + '25');
      frost.addColorStop(.87, item.milk + '22');
      frost.addColorStop(1, item.lid);
      c.fillStyle = frost;
      c.fillRect(0, 76, 2048, 398);
    }
    const light = c.createLinearGradient(0, 0, 2048, 0);
    light.addColorStop(0, "#fff4");
    light.addColorStop(1, "#fff4");
    for (const [x, color] of [
      [0, "#390b3538"],
      [0.06, "#fff6"],
      [0.18, "#fff2"],
      [0.26, "#fff9"],
      [0.32, "#fff4"],
      [0.51, "#fff0"],
      [0.72, "#3f071c33"],
      [0.84, "#48061e55"],
      [0.94, "#fff1"],
      [0.98, "#fff6"],
      [1, "#fff3"]
    ])
      light.addColorStop(0.25 + x * 0.5, color);
    c.fillStyle = light;
    c.fillRect(0, 0, 2048, 512);
    if (lid) {
      c.fillStyle = item.lid;
      c.fillRect(0, 0, 2048, 8);
    }
    const edge = c.createLinearGradient(0, 0, 0, 512);
    const bands = lid ? [
      [0, "#fff8"],
      [0.05, "#fff4"],
      [0.2, "#fff1"],
      [0.85, "#48001919"],
      [0.96, "#8c073d3b"],
      [0.984, "#fff6"],
      [1, "#41021d55"]
    ] : [
      [0, "#fff5"],
      [0.02, "#fffa"],
      [0.045, "#78041e66"],
      [0.08, "#fff7"],
      [0.14, "#50031977"],
      [0.16, "#fff4"],
      [0.46, "#fff0"],
      [0.8, "#5c08232b"],
      [0.875, "#fff4"],
      [0.916, "#fffb"],
      [0.96, "#fff6"],
      [1, "#57062966"]
    ];
    for (const [y, value] of bands) edge.addColorStop(y, value);
    c.fillStyle = edge;
    c.fillRect(0, 0, 2048, 512);
    c.fillStyle = item.ink;
    c.textAlign = "center";
    c.shadowColor = item.milk;
    c.shadowBlur = 3;
    if (!lid) {
      c.font = "500 55px Arial";
      c.fillText("L A N E I G E", 1024, 238, 434);
      c.font = "500 25px Arial";
      c.fillText("LIP SLEEPING MASK EX", 1024, 314, 380);
      c.font = "bold 23px Arial";
      c.fillText("[ " + item.label + " ]", 1024, 354);
      c.font = "21px Arial";
      c.fillText("20 g / 0.70 oz.", 1024, 424);
    }
    map.needsUpdate = true;
  }
  return { jar, paint };
}
function lipGeometry(upper) {
  const shape = new T.PlaneGeometry(2, 1, 176, 54);
  const pos = shape.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), t = pos.getY(i) + 0.5;
    const { seam, top, bottom } = contour(x);
    const edge = 1 - x * x;
    const y = upper ? seam + (top - seam) * t : bottom + (seam - bottom) * t;
    const swell = Math.pow(Math.max(0, Math.sin(t * Math.PI)), 0.68);
    const z = edge ** 0.69 * ((upper ? 0.139 : 0.187) * swell + 0.03 * (upper ? 1 - t : t));
    pos.setXYZ(i, x, y, z);
    shape.attributes.uv.setXY(i, (x + 1) / 2, (y + 1) / 2);
  }
  shape.computeVertexNormals();
  return shape;
}
function applicator(parent) {
  const tool = group(parent);
  const shape = new T.Shape();
  shape.moveTo(-0.1, -0.06);
  shape.bezierCurveTo(-0.19, 0.18, 0.06, 0.19, 0.29, 0.093);
  shape.lineTo(1.33, 0.064);
  shape.quadraticCurveTo(1.42, 0, 1.33, -0.064);
  shape.lineTo(0.29, -0.093);
  shape.bezierCurveTo(0.11, -0.14, -0.06, -0.18, -0.1, -0.06);
  const handle = new T.Mesh(
    new T.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelThickness: 0.018,
      bevelSize: 0.017,
      bevelSegments: 6
    }),
    new T.MeshStandardMaterial({ color: "#fff8f6", roughness: 0.21 })
  );
  tool.add(handle);
  const pad = new T.Mesh(
    new T.SphereGeometry(1, 44, 28),
    new T.MeshStandardMaterial({ color: "#ffccd8", roughness: 0.17 })
  );
  pad.position.set(0.042, 0, 0.05);
  pad.scale.set(0.232, 0.152, 0.055);
  tool.add(pad);
  const pearl = new T.SphereGeometry(1, 60, 38);
  const pos = pearl.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    pos.setXYZ(
      i,
      0.242 * x,
      0.147 * y * (1 - 0.46 * x),
      0.121 * z + 0.078 * x * x + 9e-3 * Math.cos(y * 7 + 2 * x)
    );
  }
  pearl.computeVertexNormals();
  const scoop = new T.Mesh(
    pearl,
    new T.MeshPhysicalMaterial({ roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 })
  );
  scoop.position.set(0.01, 0, 0.127);
  tool.add(scoop);
  tool.rotation.z = 0.72;
  const shade = texture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 63);
    g.addColorStop(0, "#5010235e");
    g.addColorStop(1, "#50102300");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  const shadow = new T.Mesh(
    new T.PlaneGeometry(0.88, 0.55),
    new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })
  );
  shadow.position.set(0.11, -0.09, -0.12);
  tool.add(shadow);
  return { tool, scoop };
}
export function studio() {
  const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1e4);
  camera.position.z = 4e3;
  const key = new T.DirectionalLight("#fff6ed", 2.35);
  key.position.set(-4, 6, 4);
  const rim = new T.DirectionalLight("#ffeffa", 1.8);
  rim.position.set(5, 4, 1);
  scene.add(key, rim, new T.HemisphereLight("#fffaff", "#e9bfda", 1.6));
  const root = group(scene);
  const jar = group(root);
  const body = packaging(jar, false), cap = packaging(jar, true);
  const field = new T.DataTexture(new Uint8Array(size * size * 4), size, size);
  field.magFilter = field.minFilter = T.LinearFilter;
  // Keep the scooped surface intact when the lip mask starts tracking coverage.
  const coating = field.clone();
  coating.source = new T.Source({ ...field.image, data: field.image.data.slice() });
  const cream = balmShader(field), skin = balmShader(coating, true);
  const disk = new T.PlaneGeometry(2, 2, size, size);
  const pos = disk.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const r = Math.hypot(x, y);
    const k = 1 / Math.max(1, r);
    pos.setXYZ(i, x * k, y * k, 0);
    disk.attributes.uv.setXY(i, (x * k + 1) / 2, (y * k + 1) / 2);
  }
  disk.computeVertexNormals();
  const balm = new T.Mesh(disk, cream);
  balm.scale.setScalar(0.841);
  balm.rotation.x = -Math.PI / 2;
  balm.position.y = 1.2;
  jar.add(balm);
  // The room stays in place beneath the opaque macro view.
  const backdrop = new T.Mesh(new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ transparent: true, depthWrite: false }));
  backdrop.renderOrder = -1;
  scene.add(backdrop);
  const mouth = group(root);
  for (const upper of [true, false]) mouth.add(new T.Mesh(lipGeometry(upper), skin));
  const { tool, scoop } = applicator(root);
  const productApplicator = applicator(jar);
  const { tool: productTool, scoop: productScoop } = productApplicator;
  let scale = 1, viewportHeight = 1;
  let lastTime = 0;
  function select(item) {
    backdrop.material.map?.dispose();
    backdrop.material.map = texture(256, 256, ctx => {
      const wash = ctx.createRadialGradient(128, 112, 12, 128, 112, 185);
      wash.addColorStop(0, item.milk);
      wash.addColorStop(1, item.lid);
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, 256, 256);
    });
    body.paint(item);
    cap.paint(item);
    for (const m of [skin, cream]) m.uniforms.tint.value.set(item.tint).convertLinearToSRGB();
    scoop.material.color.set(item.tint);
    productScoop.material.color.set(item.tint);
    scoop.material.roughness = .48;
    scoop.material.clearcoat = .3;
  }
  const coral = new T.Color(), creamColor = new T.Color(.985, .86, .81).convertSRGBToLinear();
  const bananaColor = new T.Color(.99, .78, .38).convertSRGBToLinear();
  const trackColor = new T.Color(0, 0, 0);
  const sample = new T.Color();
  let samples = 0;
  function sampleCream({x, y}) {
    const radius = Math.hypot(x, y), angle = Math.atan2(x, y);
    if (radius > 1) return;
    const phase = angle + 2 * radius - .9 + .2 * Math.sin(angle * 3 + 1);
    const wing = (a, b, inner) => {
      const d = Math.abs(T.MathUtils.euclideanModulo(phase - (a+b)/2 + Math.PI, 2*Math.PI) - Math.PI);
      const w = (b-a)/2 * T.MathUtils.smoothstep(radius, inner-.18, 1.05) ** .7;
      return (1 - T.MathUtils.smoothstep(d-w, -.16, .13)) * T.MathUtils.smoothstep(radius, inner-.1, inner+.12);
    };
    const banana = Math.max(wing(.55,1.75,.30),wing(2.55,3.6,.32),wing(-2,-1.25,.42));
    const milk = Math.max(wing(1.85,2.35,.35),wing(-1.15,-.55,.4),wing(-2.75,-2.25,.42));
    coral.copy(cream.uniforms.tint.value).convertSRGBToLinear();
    sample.copy(coral).lerp(bananaColor, banana*.95).lerp(creamColor, milk*.95);
    trackColor.lerp(sample, 1 / ++samples);
    scoop.material.color.copy(trackColor);
    productScoop.material.color.copy(trackColor);
  }
  function update(surface) {
    const target = surface.phase === 'scoop' ? field : coating;
    target.image.data = surface.data;
    target.needsUpdate = true;
    if (target === coating && samples) skin.uniforms.tint.value.copy(trackColor).convertLinearToSRGB();
  }
  const ray = new T.Raycaster();
  const cursor = new T.Vector2();
  const inverseJar = new T.Matrix4();
  const localRay = new T.Ray();
  const intersect = new T.Vector3();
  const surfacePlane = new T.Plane(new T.Vector3(0, 1, 0), -balm.position.y);
  const lidCenter = new T.Vector3(), lidEdge = new T.Vector3();
  const shot = (x, y) => ({ x: root.position.x + x * scale,
    y: viewportHeight - root.position.y - y * scale, scale });

  function productPoint(px, py, camera, width, height) {
    cursor.set(px / width * 2 - 1, 1 - py / height * 2);
    ray.setFromCamera(cursor, camera);
    inverseJar.copy(jar.matrixWorld).invert();
    localRay.copy(ray.ray).applyMatrix4(inverseJar);
    if (!localRay.intersectPlane(surfacePlane, intersect)) return null;
    return { x: intersect.x / balm.scale.x, y: -intersect.z / balm.scale.y };
  }

  function lidScreen(camera, width, height) {
    jar.localToWorld(lidCenter.set(0, 1.53, 0)).project(camera);
    jar.localToWorld(lidEdge.set(.978, 1.53, 0)).project(camera);
    return { x: (1 + lidCenter.x) * width / 2, y: (1 - lidCenter.y) * height / 2,
      radius: lidCenter.distanceTo(lidEdge.setZ(lidCenter.z)) * width / 2 };
  }

  function poseProduct(phase, time, rotation, point, progress, heading) {
    const opening = phase === 'open';
    const digging = phase === 'scoop' || phase === 'lift';
    const opened = opening ? T.MathUtils.smootherstep(time, 0, .86) : Number(digging || phase === 'used');
    body.jar.visible = balm.visible = phase !== 'used';
    cap.jar.visible = opened < 1;
    cap.jar.rotation.y = rotation + .3 * opened;
    cap.jar.position.set(2.8 * opened, 1.13 + rotation * .057 + 1.5 * opened, -.68 * opened);
    productTool.visible = digging || phase === 'used' || opening;
    if (!productTool.visible) return;
    productScoop.visible = digging;
    if (phase === 'used') return productApplicator;
    cream.uniforms.time.value = time;
    const contact = point ?? { x: .34, y: .26 };
    const lift = phase === 'lift' ? .18 + .65 * T.MathUtils.smootherstep(time, 0, .55) : point ? 0 : .14;
    productTool.position.set(contact.x * balm.scale.x, balm.position.y + lift, -contact.y * balm.scale.y);
    productTool.rotation.set(-Math.PI / 2, 0, point && Number.isFinite(heading) ? heading + Math.PI : .76);
    productTool.scale.setScalar(.72 * (opening ? T.MathUtils.smootherstep(time, .54, .86) : 1));
    const amount = Math.sqrt(progress);
    productScoop.scale.set(1.17 * amount, 1.27 * amount, 1.65 * amount);
    return productApplicator;
  }

  function draw(renderer, rect, phase, time, progress, pen, options = {}) {
    viewportHeight = rect.height;
    camera.left = 0;
    camera.bottom = 0;
    camera.right = rect.width;
    camera.top = rect.height;
    camera.updateProjectionMatrix();
    const { detail, heading } = options;
    const reveal = T.MathUtils.smootherstep(detail, .25, 1);
    backdrop.material.color.set(phase === "morning" || phase === "result" ? 0xe5e0ff : 0xffffff);
    backdrop.position.set(rect.width / 2, rect.height / 2, -1);
    backdrop.scale.set(rect.width, rect.height, 1);
    backdrop.material.opacity = T.MathUtils.smootherstep(detail, 0, .65);
    root.visible = reveal > 0;
    // Reserve only the measured result panel, including the bottom safe area.
    const remaining = Math.max(0, rect.height - options.inset);
    const settle = options.inset ? T.MathUtils.smootherstep(options.settle, 0, 1) * reveal : 0;
    const available = T.MathUtils.lerp(rect.height, remaining, settle);

    scale = Math.min(rect.width * .41, available * .52) * (.78 + .22 * reveal);
    const gap = Math.min(available / 2, scale * .43 + 28);
    const center = T.MathUtils.lerp(rect.height / 2, remaining - gap, settle);
    root.position.set(rect.width / 2, rect.height - center, 0);
    root.scale.setScalar(scale);
    cream.uniforms.time.value = skin.uniforms.time.value = time;
    skin.uniforms.complete.value = Number(phase === "coated" || phase === "morning" || phase === "result");
    skin.uniforms.alpha.value = reveal;
    skin.transparent = skin.uniforms.alpha.value < 1;
    skin.uniforms.polished.value = phase === "result" ? 1 : 0;
    tool.visible = phase === 'apply';
    const contact = pen ?? { x: .46, y: .1 };
    if (!tool.visible) tool.position.set(contact.x, contact.y, 1.85);
    const glide = pen || time <= lastTime ? 1 : 1 - Math.exp(-15 * (time - lastTime));
    lastTime = time;
    tool.position.x += (contact.x - tool.position.x) * glide;
    tool.position.y += (contact.y - tool.position.y) * glide;
    tool.position.z = 1.85;
    tool.scale.setScalar(.6);
    tool.rotation.x = pen ? .28 + .16 * pen.y : .18;
    tool.rotation.y = pen ? -.24 * pen.x : 0;
    const targetAngle = pen && Number.isFinite(heading) ? heading + Math.PI : .76;
    tool.rotation.z += Math.atan2(Math.sin(targetAngle - tool.rotation.z), Math.cos(targetAngle - tool.rotation.z)) * .2;
    scoop.scale.setScalar(Math.max(0, 1 - progress));
    scoop.rotation.y = -.19;
    scoop.rotation.x = 0.12 * Math.sin(time * 2);
    renderer.render(scene, camera);
  }
  return {
    lidScreen,
    productPoint,
    poseProduct,
    lipScreen: shot,
    select,
    roomJar: () => jar,
    draw,
    point: (x, y) => ({ x: (x - root.position.x) / scale, y: (viewportHeight - y - root.position.y) / scale }),
    update,
    sampleCream,
    resetSample() { samples = 0; },
    creamColor() { return samples ? trackColor : scoop.material.color; },
    dispose() {
      field.dispose();
      coating.dispose();
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        obj.material?.map?.dispose();
        obj.material?.dispose();
      });
    }
  };
}
