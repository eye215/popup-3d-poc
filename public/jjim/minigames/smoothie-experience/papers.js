// The printed things: blush envelope with a metal seal, the invitation inside it, and the ticket to Korea.
// Drawn on canvases (no image files); each print has a second canvas marking where the gold foil is.
import { THREE, canvasTexture, random, clamp, lerp, DEEP, IVORY, GOLD, INK } from './kit.js?v=op-2';
import { BRAND, drawBrand } from './brand.js?v=op-2';

const SERIF = '"Gowun Batang", serif', TXT = '"Pretendard Variable", "Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
let grain = null;
const paperBump = () => grain ||= (() => { const t = canvasTexture(256, 256, (g, w) => { const d = g.createImageData(w, w), r = random(9); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + r() * 30; d.data.set([v, v, v, 255], i); } g.putImageData(d, 0, 0); g.globalAlpha = .5; g.strokeStyle = '#909090'; for (let i = 0; i < 160; i++) { const x = r() * w, y = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 26 - 13, y + r() * 12 - 6); g.stroke(); } }, false); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4); return t; })();

// `draw(g, w, h, foil)`: called for the colours, then again with foil = true to mark foil only.
function print(w, h, draw) {
  const map = canvasTexture(w, h, g => draw(g, w, h, false));
  const mask = canvasTexture(w / 2, h / 2, g => { g.fillStyle = 'rgb(0,175,0)'; g.fillRect(0, 0, w, h); g.scale(.5, .5); draw(g, w, h, true); }, false);
  // Paper keeps its printed colour in any light: part of it is emitted.
  return new THREE.MeshStandardMaterial({ map, color: '#DEDBD9', metalnessMap: mask, roughnessMap: mask, metalness: 1, roughness: 1, bumpMap: paperBump(), bumpScale: .25, emissive: '#fff', emissiveMap: map, emissiveIntensity: .3 });
}
const FOIL = 'rgb(0,70,235)';
const text = (g, s, x, y, size, { font = TXT, weight = 700, color = INK, align = 'center', gap = 0 } = {}) => { g.textAlign = align; g.textBaseline = 'middle'; g.font = `${font === SERIF ? 400 : weight} ${size}px ${font}`; g.letterSpacing = `${gap}px`; g.fillStyle = g.strokeStyle = color; g.lineJoin = 'round'; if (font === SERIF) { g.lineWidth = size * .018; g.strokeText(s, x + (align === 'center' ? gap / 2 : 0), y); } g.fillText(s, x + (align === 'center' ? gap / 2 : 0), y); };

function shapeRect(w, h, r, notches = null) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y);
  if (notches) { s.lineTo(notches.x - notches.r, -y); s.absarc(notches.x, -y, notches.r, Math.PI, 0, true); }
  s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
  if (notches) { s.lineTo(notches.x + notches.r, y); s.absarc(notches.x, y, notches.r, 0, Math.PI, true); }
  s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;
}
function archShape(w, h) { const s = new THREE.Shape(), x = w / 2, y = h / 2, r = .07; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - x); s.absarc(0, y - x, x, 0, Math.PI, false); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s; }
function card(shape, w, h, front, rear, edgeColor) {
  const uvs = g => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return g; };
  const g = new THREE.Group(), face = uvs(new THREE.ShapeGeometry(shape, 28)), D = .026;
  const a = new THREE.Mesh(face, front), b = new THREE.Mesh(face, rear); a.position.z = D / 2; b.position.z = -D / 2; b.rotation.y = Math.PI;
  const edge = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: D * .8, bevelEnabled: false, curveSegments: 28 }), new THREE.MeshStandardMaterial({ color: edgeColor, roughness: .6 })); edge.position.z = -D * .4;
  g.add(a, b, edge); g.traverse(o => { o.castShadow = o.receiveShadow = true; }); return g;
}
// Back of the papers and envelope lining: fine tone-on-tone lines with the name.
const lining = (bg, line) => canvasTexture(1024, 1024, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); for (let y = 0; y < 9; y++) for (let x = -1; x < 4; x++) drawBrand(g, x * 340 + (y % 2) * 170 + 100, y * 116 + 50, 200, line); });

export const CARD = { w: 1.5, h: 2.05 }, TICKET = { w: 2.15, h: .98 };
export function createInvitation(picture) {
  const front = print(1080, 1476, (g, w, h, foil) => {
    const gold = foil ? FOIL : GOLD;
    if (!foil) { g.fillStyle = IVORY; g.fillRect(0, 0, w, h); const l = g.createRadialGradient(w / 2, 640, 40, w / 2, 640, 430); l.addColorStop(0, '#F8DEDD'); l.addColorStop(1, 'rgba(248,222,221,0)'); g.fillStyle = l; g.fillRect(0, 0, w, h); }
    const d = 46; g.strokeStyle = gold; g.lineWidth = 4; g.beginPath(); g.moveTo(d, h - d); g.lineTo(d, w / 2); g.arc(w / 2, w / 2, w / 2 - d, Math.PI, 0); g.lineTo(w - d, h - d); g.closePath(); g.stroke();
    drawBrand(g, w / 2, 262, 520, foil ? FOIL : INK);
    if (!foil) { g.save(); g.shadowColor = 'rgba(110,50,60,.28)'; g.shadowBlur = 40; g.shadowOffsetY = 26; g.drawImage(picture, w / 2 - 245, 380, 490, 490); g.restore(); }
    text(g, '초대합니다', w / 2, 985, 122, { font: SERIF, color: foil ? 'rgb(0,175,0)' : INK });
    g.fillStyle = gold; g.fillRect(w / 2 - 34, 1086, 68, 4);
    if (foil) return;
    text(g, BRAND.event, w / 2, 1172, 66, { weight: 700, color: DEEP }); if (BRAND.product) text(g, BRAND.product, w / 2, 1246, 46, { weight: 500 });
    text(g, '당신을 기다리고 있어요', w / 2, BRAND.product ? 1330 : 1286, 46, { weight: 500 });
  });
  const rear = new THREE.MeshStandardMaterial({ map: lining(IVORY, '#EBDCD6'), roughness: .7 });
  return card(archShape(CARD.w, CARD.h), CARD.w, CARD.h, front, rear, GOLD);
}
export function createTicket(picture) {
  const CUT = 1050;
  const front = print(1440, 656, (g, w, h, foil) => {
    const gold = foil ? FOIL : GOLD, c = (CUT + w) / 2;
    if (!foil) {
      g.fillStyle = '#FFFDFA'; g.fillRect(0, 0, w, h); const l = g.createLinearGradient(CUT, 0, w, h); l.addColorStop(0, '#F3D3D5'); l.addColorStop(1, '#E3AEB6'); g.fillStyle = l; g.fillRect(CUT, 0, w - CUT, h);
      const r = g.createRadialGradient(850, 250, 20, 850, 250, 330); r.addColorStop(0, '#FBE6E2'); r.addColorStop(1, 'rgba(251,230,226,0)'); g.fillStyle = r; g.fillRect(500, 0, CUT - 500, h);
      g.save(); g.shadowColor = 'rgba(110,50,60,.26)'; g.shadowBlur = 28; g.shadowOffsetY = 18; g.drawImage(picture, 690, 96, 310, 310); g.restore();
      text(g, '한국행', 70, 262, 176, { font: SERIF, align: 'left' });
      [['타는 사람', '초대 손님', 74], ['좌석', '1A', 392], ['도착', BRAND.event, 610]].forEach(([a, b, x]) => { text(g, a, x, 492, 34, { align: 'left', weight: 600, color: DEEP }); text(g, b, x, 552, 50, { align: 'left', weight: 700 }); });
      if (BRAND.product) text(g, BRAND.product, 74, 396, 36, { align: 'left', weight: 500 });
      text(g, '한국행', c, 250, 76, { font: SERIF }); text(g, '1A', c, 336, 46, { weight: 600 });
      g.fillStyle = INK; const q = random(31); for (let x = CUT + 74; x < w - 78;) { const b = 2 + Math.floor(q() * 4) * 2; g.fillRect(x, 430, b, 130); x += b + 4 + Math.floor(q() * 3) * 4; }
      g.fillStyle = '#C98F9A'; for (let y = 60; y < h - 44; y += 24) g.fillRect(CUT - 1, y, 3, 11);
    }
    drawBrand(g, 242, 104, 336, foil ? FOIL : INK); drawBrand(g, c, 104, 250, foil ? FOIL : INK);
    g.fillStyle = gold; g.fillRect(74, 436, CUT - 148, 3);
  });
  const rear = new THREE.MeshStandardMaterial({ map: lining('#F1CFD2', '#E4B4BA'), roughness: .7 });
  const g = card(shapeRect(TICKET.w, TICKET.h, .06, { x: (CUT / 1440 - .5) * TICKET.w, r: .055 }), TICKET.w, TICKET.h, front, rear, GOLD);
  const ink = canvasTexture(512, 512, (c, w) => { c.translate(w / 2, w / 2); c.rotate(-.2); c.strokeStyle = DEEP; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 226, 0, 7); c.stroke(); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 208, 0, 7); c.stroke(); drawBrand(c, 0, -52, 270, DEEP); text(c, '출발', 0, 56, 112, { font: SERIF, color: DEEP });
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; const r = random(3); for (let i = 0; i < 420; i++) { c.globalAlpha = r() * .7; c.beginPath(); c.arc(r() * w, r() * w, r() * 3.6, 0, 7); c.fill(); } });
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(.66, .66), new THREE.MeshBasicMaterial({ map: ink, transparent: true, toneMapped: false, depthWrite: false })); stamp.position.set(.2, -.1, .022); stamp.visible = false; stamp.renderOrder = 5; g.add(stamp); g.userData.stamp = stamp; return g;
}
// Envelope, W×H, flap side towards the viewer. The invitation sits between the back panel and the pocket.
export const ENV = { w: 2.1, h: 1.45 };
export function createEnvelope() {
  const { w, h } = ENV, x = w / 2, y = h / 2, g = new THREE.Group();
  const paper = new THREE.MeshPhysicalMaterial({ color: '#F0C9CC', roughness: .5, sheen: .5, sheenRoughness: .4, sheenColor: '#FFF1EC', bumpMap: paperBump(), bumpScale: .22, side: THREE.DoubleSide, emissive: '#E9B4BA', emissiveIntensity: .2 }), lighter = paper.clone(); lighter.color.set('#F6D8D8');
  const inside = new THREE.MeshStandardMaterial({ map: lining('#FCF6EF', '#E9D3C2'), roughness: .7, side: THREE.DoubleSide });
  const flat = (pts, m, z, parent = g) => { const s = new THREE.Shape(); pts.forEach(([a, b], i) => i ? s.lineTo(a, b) : s.moveTo(a, b)); const geo = new THREE.ShapeGeometry(s), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / w + .5); const o = new THREE.Mesh(geo, m); o.position.z = z; o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  flat([[-x, -y], [x, -y], [x, y], [-x, y]], paper, -.03); flat([[-x + .02, -y], [x - .02, -y], [x - .02, y - .01], [-x + .02, y - .01]], inside, -.026);
  flat([[-x, -y], [-x, y], [-.02, -.02]], paper, .024); flat([[x, -y], [x, y], [.02, -.02]], paper, .024); flat([[-x, -y], [x, -y], [.12, .07], [-.12, .07]], lighter, .03);
  const flap = new THREE.Group(); flap.position.set(0, y, .036); g.add(flap);
  const tri = [[-x, 0], [-.13, -h * .59], [-.05, -h * .625], [.05, -h * .625], [.13, -h * .59], [x, 0]]; flat(tri, lighter, 0, flap); flat(tri.map(([a, b]) => [a * .97, b * .97]), inside, -.004, flap);
  // Champagne metal seal, pressed with the name.
  const wax = new THREE.MeshStandardMaterial({ color: '#DDBB8C', metalness: 1, roughness: .27 }), seal = new THREE.Mesh(new THREE.CylinderGeometry(.185, .2, .04, 72).rotateX(Math.PI / 2), wax); seal.position.set(0, -h * .56, .02); flap.add(seal);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.168, .007, 12, 72), wax); ring.position.set(0, -h * .56, .042); flap.add(ring);
  const mark = new THREE.Mesh(new THREE.PlaneGeometry(.26, .13), new THREE.MeshStandardMaterial({ map: canvasTexture(512, 256, (c, k, l) => drawBrand(c, k / 2, l / 2, k * .94, '#7A5636')), transparent: true, roughness: .5 })); mark.position.set(0, -h * .56, .043); flap.add(mark);
  // 0 closed … 1 folded back behind the envelope.
  g.userData.open = k => { seal.visible = ring.visible = mark.visible = k < .5; flap.rotation.x = -k * Math.PI * .985; flap.position.z = lerp(.036, -.034, clamp(k * 1.4 - .2, 0, 1)); };
  return g;
}
