// The printed things: the popup invitation, the ticket to Korea, the arrival stamp and the plane's
// livery. All drawn on canvases, so there are no image files and the text stays sharp.
import { THREE } from '../common/style.js?v=mg-1';

const FONT = '"Pretendard", "Apple SD Gothic Neo", "Noto Sans KR", "Malgun Gothic", system-ui, sans-serif';
const INK = '#6B4F63', BERRY = '#E0627A', PINK = '#F9CBD6', CREAM = '#FFF8EF', BANANA = '#F7D47A';

function texture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function write(g, text, x, y, size, { weight = 800, color = INK, align = 'center', max } = {}) {
  g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color;
  g.font = `${weight} ${size}px ${FONT}`;
  if (max && g.measureText(text).width > max) g.font = `${weight} ${size * max / g.measureText(text).width}px ${FONT}`;
  g.fillText(text, x, y);
}
function berry(g, x, y, s, turn = 0) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s);
  g.fillStyle = '#EE6F85'; g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(-.55, .75, -1, 0, -.78, -.45); g.bezierCurveTo(-.6, -.8, -.2, -.72, 0, -.62); g.bezierCurveTo(.2, -.72, .6, -.8, .78, -.45); g.bezierCurveTo(1, 0, .55, .75, 0, 1); g.fill();
  g.fillStyle = '#FFF1D9'; for (const [a, b] of [[-.42, -.2], [0, -.25], [.42, -.2], [-.22, .15], [.22, .15], [0, .5]]) { g.beginPath(); g.ellipse(a, b, .05, .085, 0, 0, 7); g.fill(); }
  g.fillStyle = '#84B391'; for (let i = -2; i <= 2; i++) { g.save(); g.translate(0, -.62); g.rotate(i * .62); g.beginPath(); g.ellipse(0, -.06 + Math.abs(i) * .08, .13, .34, i * .3, 0, 7); g.fill(); g.restore(); }
  g.restore();
}
function banana(g, x, y, s, turn = 0) {
  g.save(); g.translate(x, y); g.rotate(turn); g.scale(s, s); g.lineCap = 'round';
  g.fillStyle = '#F4CB62'; g.beginPath(); g.moveTo(-.95, -.35); g.quadraticCurveTo(-.55, .85, .95, .35); g.quadraticCurveTo(1.08, .22, .92, .1); g.quadraticCurveTo(-.1, .3, -.72, -.5); g.quadraticCurveTo(-.95, -.6, -.95, -.35); g.fill();
  g.strokeStyle = '#A9825F'; g.lineWidth = .16; g.beginPath(); g.moveTo(-.86, -.5); g.lineTo(-.98, -.7); g.stroke();
  g.restore();
}

const invitation = () => texture(900, 1200, (g, w, h) => {
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h);
  // Awning, like the shop front the visitor lands at.
  const n = 9, sw = w / n;
  for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#FFFFFF' : '#F08DA2'; g.fillRect(i * sw, 0, sw + 1, 120); g.beginPath(); g.arc((i + .5) * sw, 120, sw / 2, 0, Math.PI); g.fill(); }
  write(g, '초대장', w / 2, 285, 54, { color: BERRY, weight: 900 });
  g.fillStyle = PINK; g.beginPath(); g.arc(w / 2, 520, 172, 0, 7); g.fill();
  banana(g, w / 2 + 62, 540, 138, -.55); berry(g, w / 2 - 52, 515, 116, -.18);
  write(g, '딸바', w / 2, 800, 150, { weight: 900, color: BERRY });
  write(g, '팝업스토어', w / 2, 925, 92, { weight: 900 });
  write(g, '딸기와 바나나가 만나는 곳으로', w / 2, 1040, 40, { weight: 700 });
  write(g, '당신을 초대합니다', w / 2, 1096, 40, { weight: 700 });
});
const ticket = () => texture(1400, 620, (g, w, h) => {
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#F08DA2'; g.fillRect(0, 0, w, 124);
  berry(g, 78, 64, 40, -.2); write(g, '딸바항공', 136, 64, 54, { align: 'left', color: '#fff', weight: 900 });
  write(g, '탑승권', 1000, 64, 44, { align: 'right', color: '#fff' });
  write(g, '출발', 70, 200, 32, { align: 'left', weight: 700 }); write(g, '여기', 70, 286, 116, { align: 'left', weight: 900 });
  write(g, '도착', 640, 200, 32, { align: 'left', weight: 700 }); write(g, '한국', 640, 286, 116, { align: 'left', weight: 900, color: BERRY });
  // Flight path with a banana for the plane.
  g.strokeStyle = '#D9B6C3'; g.lineWidth = 7; g.setLineDash([4, 20]); g.lineCap = 'round'; g.beginPath(); g.moveTo(330, 296); g.quadraticCurveTo(460, 214, 596, 296); g.stroke(); g.setLineDash([]);
  banana(g, 462, 250, 48, -.35);
  g.fillStyle = CREAM; g.fillRect(40, 392, 980, 188);
  [['승객', '초대 손님'], ['좌석', '딸기 1번'], ['목적지', '딸바 팝업']].forEach(([a, b], i) => { write(g, a, 76 + i * 320, 442, 30, { align: 'left', weight: 700 }); write(g, b, 76 + i * 320, 512, 54, { align: 'left', weight: 900, max: 290 }); });
  // Stub.
  g.strokeStyle = '#D9B6C3'; g.lineWidth = 6; g.setLineDash([14, 16]); g.beginPath(); g.moveTo(1066, 140); g.lineTo(1066, h - 20); g.stroke(); g.setLineDash([]);
  g.fillStyle = INK; let x = 1130; for (let i = 0; x < 1330; i++) { const bar = [6, 12, 4, 16, 8][(i * 7) % 5]; g.fillRect(x, 400, bar, 150); x += bar + [8, 5, 11][i % 3]; }
  write(g, '한국행', 1232, 250, 84, { weight: 900, color: BERRY }); write(g, '편도', 1232, 330, 40, { weight: 800 });
});
const back = color => texture(64, 64, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 3, 0, 7); g.fill(); } });

// A card `w`×`h` with rounded corners (and side notches for the ticket), printed on both sides.
function card(w, h, r, front, rear, notch = 0) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r);
  if (notch) { s.lineTo(x, -notch); s.absarc(x, 0, notch, -Math.PI / 2, Math.PI / 2, true); }
  s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r);
  if (notch) { s.lineTo(-x, notch); s.absarc(-x, 0, notch, Math.PI / 2, -Math.PI / 2, true); }
  s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  const face = new THREE.ShapeGeometry(s, 10), p = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  // Print is unlit and not tone mapped, so the invitation reads clearly in any light.
  const print = map => new THREE.MeshBasicMaterial({ map, toneMapped: false, fog: false });
  const g = new THREE.Group(), depth = .022;
  const edge = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 }), new THREE.MeshBasicMaterial({ color: '#EBD3D6', toneMapped: false, fog: false })); edge.position.z = -depth * .3; edge.scale.set(.998, .998, .6);
  const a = new THREE.Mesh(face, print(front)); a.position.z = depth / 2;
  const b = new THREE.Mesh(face, print(rear)); b.position.z = -depth / 2; b.rotation.y = Math.PI;
  g.add(edge, a, b); return g;
}
export const createInvitation = () => card(1.5, 2, .09, invitation(), back('#F4A9BA'));
export function createTicket() {
  const g = card(2.1, .93, .07, ticket(), back(BANANA), .07);
  const ink = texture(420, 420, (c, w) => {
    c.translate(w / 2, w / 2); c.rotate(-.22); c.strokeStyle = c.fillStyle = '#C8405E'; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 186, 0, 7); c.stroke(); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 160, 0, 7); c.stroke();
    write(c, '출발', 0, -38, 112, { weight: 900, color: '#C8405E' }); write(c, '딸바항공', 0, 66, 50, { weight: 900, color: '#C8405E' });
  });
  const stamp = new THREE.Mesh(new THREE.PlaneGeometry(.56, .56), new THREE.MeshBasicMaterial({ map: ink, transparent: true, toneMapped: false, fog: false, depthWrite: false }));
  stamp.position.set(.42, -.02, .02); stamp.visible = false; stamp.renderOrder = 3; g.add(stamp); g.userData.stamp = stamp; return g;
}
export const liveryTexture = () => texture(1024, 200, (g, w, h) => { berry(g, 110, h / 2, 74, -.2); write(g, '딸바항공', 220, h / 2 + 4, 156, { align: 'left', weight: 900, color: BERRY }); });
export const tailTexture = () => texture(256, 256, (g, w) => { g.fillStyle = '#FFF8EF'; g.beginPath(); g.arc(w / 2, w / 2, 124, 0, 7); g.fill(); berry(g, w / 2, w / 2 + 6, 84, -.15); });
export const signTexture = () => texture(1200, 260, (g, w, h) => { berry(g, 130, h / 2, 78, -.2); banana(g, w - 135, h / 2, 88, -.4); write(g, '딸바 팝업스토어', w / 2, h / 2 + 4, 116, { weight: 900, color: BERRY, max: 690 }); });
