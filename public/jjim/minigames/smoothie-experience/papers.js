// The VIP flight invitation: a folded card tied with cord and a wax seal. Pressing the seal lets the cover
// swing up; the boarding pass sits in the pocket below. The watercolour is `art/*.webp` (the supplied design
// without lettering); every word is drawn on top from brand.js, so it can be changed without new artwork.
import { ease } from '../common/style.js?v=mg-1';
import { THREE, canvasTexture, random, clamp, lerp } from './kit.js?v=op-10';
import { BRAND, INVITE, drawBrand } from './brand.js?v=op-10';

const BROWN = '#64291A', SERIF = '"Newsreader", "Noto Serif KR", serif', KO = '"Noto Serif KR", serif';
const PX = 1014, FH = 324, U = 2.4 / PX;                       // the artwork's pixels → world units
export const FOLDER = { w: PX * U, h: FH * U }, OPENED = 2.1; // seconds from pressing the seal to all at rest
// Departure, seconds from pressing the button: the pass rises, its stub tears off, the card shuts, the seal lands back on it, it
// shrinks into the plane, and the plane flies off to the right.
export const LEAVE = { tear: .5, torn: 1.2, back: 1.5, close: 1.85, shut: 2.55, melt: 2.95, fly: 3.75, gone: 6.3 };
const TICKET = big => ({ w: 922, h: big ? 299 : 245, cut: big ? 794 : 814 }); // cut = the perforation
// Upper edge of the pocket, sampled from the artwork every 13 px.
const EDGE = [50, 45, 41, 36, 32, 29, 26, 23, 21, 19, 17, 15, 14, 13, 12, 11, 11, 11, 10, 10, 11, 11, 12, 13, 14, 15, 16, 18, 20, 23, 25, 28, 31, 34, 38, 52, 66, 73, 76, 77, 76, 71, 63, 48, 37, 34, 30, 28, 25, 22, 20, 18, 16, 15, 14, 12, 12, 11, 11, 11, 11, 11, 12, 13, 14, 15, 16, 18, 19, 22, 23, 26, 28, 31, 34, 38, 42, 46, 50];

const art = {};
export const loadArt = () => Promise.all(['cover', 'inner', 'pocket'].map(async n => { const i = new Image(); i.src = new URL(`art/${n}.webp?v=op-10`, import.meta.url).href; try { await i.decode(); art[n] = i; } catch (e) { console.warn(`Invitation artwork ${n} unavailable`, e); } }));
const paint = (g, name, w, h) => { g.fillStyle = '#FBE3E0'; g.fillRect(0, 0, w, h); if (art[name]) g.drawImage(art[name], 0, 0, w, h); };

function words(g, s, x, y, size, { font = SERIF, weight = 600, italic = false, align = 'center', gap = 0, color = BROWN, max = 0 } = {}) {
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.font = `${italic ? 'italic ' : ''}${weight} ${size}px ${font}`; g.letterSpacing = `${gap}px`; g.fillStyle = color;
  const w = g.measureText(s).width - gap, k = max && w > max ? max / w : 1; g.save(); g.translate(x - (align === 'center' ? w * k / 2 : 0), y); g.scale(k, k); g.fillText(s, 0, 0); g.restore(); return w * k;
}
const star = (g, x, y, r) => { g.fillStyle = BROWN; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r * .9, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r * .9, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
const line = (g, x, y, x2, y2, w = 1.6) => { g.strokeStyle = BROWN; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); };
// An airliner flying right, about 2 wide, y up. Used for the boarding pass and pressed into the wax.
const PLANE = [[1, .02], [.9, .09], [.3, .12], [-.16, .62], [-.3, .62], [-.08, .12], [-.62, .1], [-.82, .34], [-.93, .34], [-.84, .03], [-.93, -.24], [-.82, -.24], [-.62, -.06], [-.08, -.09], [-.36, -.6], [-.22, -.6], [.26, -.1], [.9, -.05]];
const plane2d = (g, x, y, s) => { g.fillStyle = BROWN; g.beginPath(); PLANE.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](x + a * s, y - b * s)); g.closePath(); g.fill(); };

let grain = null;
const bump = () => grain ||= (() => { const t = canvasTexture(256, 256, (g, w) => { const d = g.createImageData(w, w), r = random(9); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + r() * 30; d.data.set([v, v, v, 255], i); } g.putImageData(d, 0, 0); }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
// Paper shows the artwork's own colours: no tone mapping or gloss, and part of the print is emitted.
const paper = map => new THREE.MeshPhysicalMaterial({ map, specularIntensity: 0, color: '#969DA3', toneMapped: false, roughness: .8, bumpMap: bump(), bumpScale: .2, emissive: '#fff', emissiveMap: map, emissiveIntensity: .5 });
// `draw` works in artwork pixels, `w`×`h`; `fine` = canvas pixels per artwork pixel, set to the size on screen
// so small lettering is not blurred by scaling.
let fine = 2;
const printed = (w, h, draw) => paper(canvasTexture(Math.round(w * fine), Math.round(h * fine), g => { g.scale(fine, fine); draw(g); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); }));

function drawCover(g, big) {
  g.save(); g.scale(PX / 931, FH / 297); paint(g, 'cover', 931, 297);
  g.strokeStyle = BROWN; g.lineWidth = 1.7; g.beginPath(); g.moveTo(262, 178); g.bezierCurveTo(400, 226, 560, 222, 651, 153); g.stroke();
  const x = 478, a = big ? 25 : 20, y = big ? 58 : 60, w = words(g, INVITE.top, x, y, a, { gap: a * .22, max: 330 }) / 2 + 20;
  if (!big) { line(g, x - w - 28, y - 7, x - w, y - 7); line(g, x + w, y - 7, x + w + 28, y - 7); }
  words(g, INVITE.title, x, big ? 134 : 133, big ? 94 : 88, { italic: true, weight: 500, gap: 9, max: 300 }); words(g, INVITE.kind, x - 10, big ? 176 : 170, big ? 23 : 20, { gap: big ? 3 : 4, max: 300 });
  g.restore();
}
function drawInner(g, big) {
  paint(g, 'inner', PX, FH); star(g, PX / 2, big ? 42 : 50, 17);
  words(g, INVITE.greeting, PX / 2, big ? 132 : 128, big ? 86 : 74, { italic: true, weight: 500, gap: -.6, max: 520 }); words(g, INVITE.message, PX / 2, big ? 194 : 180, big ? 39 : 31, { font: KO, weight: 500, gap: -.8, max: 560 });
  if (BRAND.product) words(g, BRAND.product, PX / 2, big ? 242 : 222, big ? 34 : 26, { font: KO, weight: 500, max: 480 });
}
function drawTicket(g, big) {
  const { w, h, cut } = TICKET(big), f = INVITE, small = big ? 20 : 14, head = big ? 58 : 52; g.fillStyle = '#FEEEE9'; g.fillRect(0, 0, w, h); g.fillStyle = '#FBC3CE'; g.fillRect(0, 0, w, head);
  const field = (label, value, x, y, size, max) => { words(g, label, x, y, small, { gap: small * .12, align: 'left' }); return x + words(g, value, x, y + size * 1.12 + (big ? 3 : 6), size, { align: 'left', gap: .5, max }); };
  const arrow = (x, y, s) => { line(g, x, y, x + s, y, 3); g.beginPath(); g.moveTo(x + s * .66, y - s * .3); g.lineTo(x + s, y); g.lineTo(x + s * .66, y + s * .3); g.stroke(); };
  const passEnd = (big ? 52 : 57) + words(g, f.pass, big ? 52 : 57, head / 2 + (big ? 9 : 7), big ? 27 : 20, { gap: big ? 3.4 : 3, align: 'left', max: 520 }); line(g, passEnd + 26, head / 2, cut - 24, head / 2, 1.4); plane2d(g, big ? 851 : 867, head / 2, big ? 30 : 25);
  g.fillStyle = '#B4796E'; for (let y = 7; y < h; y += 10) { g.beginPath(); g.arc(cut, y, big ? 2.4 : 1.9, 0, 7); g.fill(); }
  if (big) { const end = field(f.fromLabel, f.from, 52, 84, 43, 230); arrow(Math.max(end + 28, 190), 120, 40); field(f.toLabel, f.to, Math.max(end + 96, 268), 84, 43, 300); line(g, 52, 150, cut - 24, 150, 1); [[f.flightLabel, f.flight, 52, 190], [f.dateLabel, f.date, 268], [f.seatLabel, f.seat, 600]].forEach(([a, b, x, max = 300]) => field(a, b, x, 180, 36, max)); }
  else {
    const end = field(f.fromLabel, f.from, 57, 91, 27, 140); arrow((end + 300) / 2 - 16, 116, 32); field(f.toLabel, f.to, 300, 91, 27, 76);
    for (const x of [384, 548, 726]) line(g, x, 80, x, 142, 1); field(f.flightLabel, f.flight, 408, 91, 25, 124); field(f.dateLabel, f.date, 572, 91, 25, 140); field(f.seatLabel, f.seat, 754, 91, 25, 70);
  }
  g.fillStyle = BROWN; const r = random(31), x = big ? 826 : 842; for (let y = big ? 78 : 74; y < h - 12;) { const b = 1 + Math.floor(r() * 4); g.fillRect(x, y, 50, b); y += b + 1.5 + Math.floor(r() * 3); }
}

// Flat piece of the artwork; `s` is its outline in pixels with y down, relative to (0, 0) at its top left.
function piece(s, w, h, map) { const g = new THREE.ShapeGeometry(s, 16), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); uv.setXY(i, x / w, 1 - y / h); p.setXY(i, (x - w / 2) * U, (h / 2 - y) * U); }
  const n = g.index; for (let i = 0; i < n.count; i += 3) { const a = n.getX(i); n.setX(i, n.getX(i + 1)); n.setX(i + 1, a); } g.computeVertexNormals(); const m = new THREE.Mesh(g, map); m.castShadow = m.receiveShadow = true; return m; }
const box = (w, h) => new THREE.Shape([[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)));

function createSeal() {
  // One turned profile gives the flat middle, the thick rolled rim and the pressed ring line.
  const wax = new THREE.MeshPhysicalMaterial({ roughness: .34, clearcoat: .45, clearcoatRoughness: .3, sheen: .4, sheenColor: '#FFE1E4', emissive: '#D98A9C', emissiveIntensity: .06, map: canvasTexture(256, 256, (g, w) => { g.fillStyle = '#E9B6BB'; g.fillRect(0, 0, w, w); const r = random(5); g.filter = 'blur(9px)'; for (let i = 0; i < 26; i++) { g.strokeStyle = ['#DD8FA2', '#F2CFC8', '#ECBDB6'][i % 3]; g.lineWidth = 5 + r() * 12; g.globalAlpha = .6; g.beginPath(); g.moveTo(r() * w, r() * w); g.bezierCurveTo(r() * w, r() * w, r() * w, r() * w, r() * w, r() * w); g.stroke(); } }) });
  const g = new THREE.Group(), prof = [[0, .02], [.088, .02], [.089, .027], [.0925, .027], [.0935, .02], [.099, .019], [.104, .036], [.112, .052], [.122, .056], [.132, .048], [.139, .026], [.139, 0]].reverse().map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.LatheGeometry(prof, 96), p = body.attributes.position, uv = body.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 + .018 * Math.sin(Math.atan2(z, x) * 3 + 1) * clamp(Math.hypot(x, z) / .139, 0, 1); p.setX(i, x * k); p.setZ(i, z * k); uv.setXY(i, x * 3.4 + .5, z * 3.4 + .5); } body.rotateX(Math.PI / 2); body.computeVertexNormals();
  g.add(new THREE.Mesh(body, wax)); const mark = new THREE.ExtrudeGeometry(new THREE.Shape(PLANE.map(([x, y]) => new THREE.Vector2(x * .074, y * .074))), { depth: .003, bevelEnabled: true, bevelSize: .003, bevelThickness: .007, bevelSegments: 4 }), light = wax.clone(); light.map = null; light.color.set('#F1BFC3');
  const m = new THREE.Mesh(mark, light); m.position.z = .0195; m.rotation.z = .1; g.add(m); g.traverse(o => { o.castShadow = o.receiveShadow = true; }); return g;
}
function createCord(h) {
  // Two strands of twisted twine round the card.
  const twist = canvasTexture(64, 64, (g, w) => { g.fillStyle = '#F4E4D3'; g.fillRect(0, 0, w, w); g.strokeStyle = '#E2CBB6'; g.lineWidth = 7; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(-8, i * 32 + 36); g.lineTo(w + 8, i * 32 - 4); g.stroke(); } }); twist.wrapS = twist.wrapT = THREE.RepeatWrapping; twist.repeat.set(34, 1);
  const m = new THREE.MeshStandardMaterial({ map: twist, bumpMap: twist, bumpScale: 1, roughness: .85 }), g = new THREE.Group();
  for (const x of [-.023, .023]) { const y = h / 2 + .012, c = new THREE.CatmullRomCurve3([[x, y, -.02], [x, y, .012], [x * 1.02, y - .03, .024], [x * .9, 0, .026], [x * 1.02, -y + .03, .024], [x, -y, .012], [x, -y, -.02]].map(q => new THREE.Vector3(...q)), false, 'centripetal'); const o = new THREE.Mesh(new THREE.TubeGeometry(c, 90, .0115, 10), m); o.castShadow = o.receiveShadow = true; g.add(o); }
  return g;
}

export const shutting = leave => ease.inOutCubic(clamp((leave - LEAVE.close) / (LEAVE.shut - LEAVE.close), 0, 1));
// Origin = middle of the closed card. `big` uses larger lettering for narrow screens.
export function createFolder(big, density = 2) {
  fine = clamp(density, 1, 2.5);
  const { h } = FOLDER, g = new THREE.Group(), blush = new THREE.MeshStandardMaterial({ color: '#F7CBD0', roughness: .6 });
  const slab = (z, parent, y = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(FOLDER.w, h, .012), blush); m.position.set(0, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); };
  slab(-.007, g); const bed = piece(box(PX, FH), PX, FH, paper(canvasTexture(64, 64, (c, w) => { c.fillStyle = '#FCEAE5'; c.fillRect(0, 0, w, w); }))); g.add(bed);
  // The pass is two pieces of one print that meet along the perforation, with matching little teeth.
  const T = TICKET(big), r = 34, teeth = Array.from({ length: Math.floor(T.h / 5) }, (_, i) => [T.cut + (i % 2 ? 1.6 : -1.6), 2 + i * 5]), art = printed(T.w, T.h, c => drawTicket(c, big)), pass = new THREE.Group(), stub = new THREE.Group(); g.add(pass);
  const left = new THREE.Shape(); left.moveTo(r, 0); left.lineTo(T.cut, 0); teeth.forEach(p => left.lineTo(...p)); left.lineTo(T.cut, T.h); left.lineTo(0, T.h); left.lineTo(0, r); left.quadraticCurveTo(0, 0, r, 0);
  const right = new THREE.Shape(); right.moveTo(T.cut, 0); right.lineTo(T.w - r, 0); right.quadraticCurveTo(T.w, 0, T.w, r); right.lineTo(T.w, T.h); right.lineTo(T.cut, T.h); [...teeth].reverse().forEach(p => right.lineTo(...p)); right.closePath();
  const loose = art.clone(); loose.transparent = true; loose.side = THREE.DoubleSide;
  // The stub turns about the foot of the perforation, so it opens from the top down.
  const HX = (T.cut - T.w / 2) * U, HY = -T.h / 2 * U, tab = piece(right, T.w, T.h, loose); tab.position.set(-HX, -HY, 0); stub.add(tab); pass.add(piece(left, T.w, T.h, art), stub);
  const ps = new THREE.Shape(); EDGE.forEach((y, i) => ps[i ? 'lineTo' : 'moveTo'](i * 13, y)); ps.lineTo(PX, 137); ps.lineTo(0, 137); ps.closePath();
  const pocket = piece(ps, PX, 137, paper(canvasTexture(PX * 2, 274, c => { c.scale(2, 2); paint(c, 'pocket', PX, 137); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); EDGE.forEach((y, i) => c[i ? 'lineTo' : 'moveTo'](i * 13, y)); c.stroke(); }))); pocket.position.set(0, (-FH / 2 + 68.5) * U, .02); g.add(pocket);

  const flap = new THREE.Group(); flap.position.set(0, h / 2, .034); g.add(flap); slab(0, flap, -h / 2);
  const cover = piece(box(PX, FH), PX, FH, printed(PX, FH, c => drawCover(c, big))); cover.position.set(0, -h / 2, .0075); flap.add(cover);
  const inner = piece(box(PX, FH), PX, FH, printed(PX, FH, c => drawInner(c, big))); inner.position.set(0, -h / 2, -.0075); inner.rotation.x = Math.PI; flap.add(inner);

  const SX = (200 / 931 - .5) * FOLDER.w, SY = (.5 - 164 / 297) * h, tie = new THREE.Group(), seal = createSeal(), cord = createCord(h); seal.position.set(SX, SY, .068); cord.position.set(SX, 0, .042); tie.add(cord, seal); g.add(tie);

  // k = seconds since the seal was pressed (0 = closed); `beat` 0..1 is the seal's idle nudge; `leave` = seconds
  // since departure began (see LEAVE).
  const y0 = (FH / 2 - 25 - T.h / 2) * U, lift = (big ? 60 : 0) * U;
  g.userData.open = (k, beat = 0, leave = 0) => {
    const press = Math.sin(clamp(k / .18, 0, 1) * Math.PI), off = clamp((k - .16) / .75, 0, 1);
    seal.scale.setScalar(1 + beat * .07 - press * .12); tie.visible = off < 1;
    seal.position.set(SX - off * .35, SY + Math.sin(off * Math.PI * .9) * .3 - off * off * 2.6, .068 + off * 1.3); seal.rotation.set(off * 2.4, off * 1.6, -off * 1.2);
    cord.position.set(SX - off * .12, -(off ** 2) * 3, .042 + ease.outCubic(off) * .5); cord.rotation.set(off * .5, 0, off * .5); cord.scale.set(1 + off * 3, 1, 1);
    // Shut again: the seal drops back on, without its cord.
    const land = clamp((leave - LEAVE.shut + .12) / .24, 0, 1); cord.visible = !land; if (land) { tie.visible = true; seal.rotation.set(0, 0, 0); seal.position.set(SX, SY, .046 + (1 - land * land) * .5); seal.scale.setScalar(1 + (1 - land) * .5); }
    const u = ease.inOutCubic(clamp((k - .4) / .95, 0, 1)) * (1 - shutting(leave)); flap.rotation.x = -u * Math.PI; flap.position.z = lerp(.034, .001, u);
    // Tucked low at first, the pass slides up as the cover clears it.
    pass.position.set(0, y0 + lerp(big ? 0 : -50 * U, lift, clamp(ease.outBack(clamp((k - 1.15) / .7, 0, 1), 1.4), 0, 1.2)), .009);
    // Leaving: up and clear of the pocket, rip, and the rest slides back in before the cover shuts.
    const back = ease.inOutCubic(clamp((leave - LEAVE.back) / (LEAVE.close - LEAVE.back + .1), 0, 1)), up = ease.outCubic(clamp(leave / .45, 0, 1)) * (1 - back), rip = clamp((leave - LEAVE.tear) / (LEAVE.torn - LEAVE.tear), 0, 1), fly = clamp((leave - LEAVE.torn) / .5, 0, 1);
    pass.position.y += up * 95 * U - back * (big ? 60 : 50) * U; pass.position.z += .08 * clamp(up * 4 - 3, 0, 1);
    pass.rotation.z = Math.sin(rip * Math.PI) * .02 + Math.sin(rip * 40) * .003 * (1 - rip);
    stub.position.set(HX + fly * .42, HY + Math.sin(fly * 2) * .16, fly * .35); stub.rotation.set(0, -rip * .45 - fly * .8, -(rip ** 1.3) * .2 - fly * .7); loose.opacity = 1 - fly ** 2; stub.visible = fly < 1; tab.castShadow = !fly;
  };
  g.userData.open(0); g.userData.seal = seal; return g;
}
