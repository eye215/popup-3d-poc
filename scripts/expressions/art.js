// Draws the expression textures. Coordinates are "units" (1/1024 of the 0.32 m wide front projection).
export const X0 = 47, Y0 = 390, W = 800, H = 500, TW = 2048, TH = 1280;
const mir = p => p.map(([x, y]) => [894 - x, y]);
const sh = (p, dy, dx = 0) => p.map(([x, y]) => [x + dx, y + dy]);

// ---- shapes traced from the reference sheet (right-hand side of the picture) ----
const BROW = {
  happy: [[575,447],[582,432],[605,420],[635,418],[670,427],[710,449],[735,470],[754,490,1],[725,472],[695,452],[660,440],[625,437],[597,443]],
  joy: [[567,470],[575,455],[592,446],[620,446],[660,455],[705,475],[735,492],[754,506,1],[725,492],[695,480],[660,471],[625,467],[590,469]],
  surprised: [[571,437],[580,422],[600,410],[625,410],[660,422],[700,445],[730,472],[746,491,1],[720,470],[690,449],[655,434],[620,430],[592,434]],
  sad: [[547,456],[560,465],[590,485],[625,502],[660,514],[686,518,1],[650,519],[610,511],[575,497],[552,478],[544,463]],
  angry: [[537,572],[545,573],[565,571],[590,562],[625,542],[675,517],[732,501,1],[690,522],[645,550],[605,572],[570,589],[550,590],[537,581]],
  wink: [[556,481],[562,467],[585,457],[620,459],[660,469],[705,490],[732,505],[751,519,1],[720,502],[685,490],[650,481],[610,477],[580,479]],
  smug: [[539,496],[545,485],[565,477],[600,480],[645,490],[695,507],[730,522],[752,533,1],[715,520],[675,507],[625,501],[580,499]],
  boredR: [[519,477],[526,474],[550,480],[590,480],[635,465],[680,445],[721,426,1],[685,450],[645,477],[600,497],[560,506],[535,500],[522,487]],
  boredL: [[312,515],[300,502],[280,495],[245,497],[205,505],[160,522],[122,545,1],[165,527],[205,518],[245,515],[285,516]],
};
const OPEN = [[123,622],[130,612],[150,594],[160,588],[180,580],[195,578],[210,573],[235,568],[255,570],[275,575],[293,580],[310,592],[322,605],[330,620],[335,640],[337,660],[336,685],[330,702],[318,718],[300,729],[280,735],[250,738],[230,736],[210,732],[190,726],[170,716],[150,700],[135,680],[125,655],[122,635]];
const LID = {
  closed: { band: [[542,680,1],[560,655],[590,630],[620,616],[650,612],[685,616],[720,630],[745,645],[765,656],[792,645,1],[780,663],[760,671],[740,665],[710,650],[670,639],[630,639],[600,645],[570,660]],
    lashes: [[660,615,673,593],[697,618,721,592],[727,631,756,609],[752,646,776,628]],
    crease: [[550,650],[575,617],[605,602],[640,597],[685,601],[725,614]] },
  smug: { band: [[539,692,1],[552,667],[580,655],[620,648],[660,645],[710,645],[760,648],[795,641,1],[778,660],[755,665],[710,661],[660,659],[610,661],[575,668],[552,682]],
    lashes: [[662,647,674,636],[700,646,719,625],[733,648,752,632],[757,649,777,630]],
    crease: [[546,668],[565,645],[600,633],[645,629],[700,633]] },
  bored: { band: [[531,643,1],[560,639],[635,639],[710,637],[760,635],[797,627,1],[777,643],[735,649],[660,651],[585,650],[550,648]],
    lashes: [[700,638,711,631],[738,637,757,621]],
    crease: [[545,634],[562,624],[600,621],[660,620],[720,622]] },
};
export const LID_DY = { closed: 15, smug: -9, bored: 0 };

let c; // 2D context
function curve(p, closed = true) { // Catmull-Rom, a third element of 1 marks a sharp corner
  const n = p.length, at = i => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  c.beginPath(); c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), k = 1 / 6;
    const t1 = b[2] ? [0, 0] : [(d[0] - a[0]) * k, (d[1] - a[1]) * k], t2 = d[2] ? [0, 0] : [(e[0] - b[0]) * k, (e[1] - b[1]) * k];
    c.bezierCurveTo(b[0] + t1[0], b[1] + t1[1], d[0] - t2[0], d[1] - t2[1], d[0], d[1]);
  }
  if (closed) c.closePath();
}
const lin = (x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const rad = (x, y, r, ...s) => { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach(([o, k]) => g.addColorStop(o, k)); return g; };
const soft = (px, f) => { c.save(); c.filter = `blur(${px * TW / W}px)`; f(); c.restore(); };
const keep = p => p.map((q, i) => q); // keeps the sharp flag
const mirS = p => p.map(([x, y, s]) => [894 - x, y, s]), shS = (p, dy) => p.map(([x, y, s]) => [x, y + dy, s]);

function brow(pts, dy, inv) {
  let p = shS(pts, dy); if (inv) p = p.map(([x, y, s]) => [...inv(x, y), s]);
  const xs = p.map(q => q[0]), tip = p.find(q => q[2]), inner = Math.abs(tip[0] - Math.min(...xs)) < 1 ? Math.max(...xs) : Math.min(...xs);
  soft(.7, () => { curve(p); c.fillStyle = lin(inner, 0, tip[0], 0, [0, '#eba99d'], [.45, '#e3978c'], [1, '#c4756c']); c.fill(); });
}
function lash([x0, y0, x1, y1], dy, m) {
  const f = x => m ? 894 - x : x, w = 3.1, k = m ? -1 : 1;
  c.beginPath(); c.moveTo(f(x0 - 6), y0 + dy + 3);
  c.quadraticCurveTo(f(x1 - 3), y0 + dy - 2, f(x1), y1 + dy);
  c.quadraticCurveTo(f(x1 + 1), y0 + dy + 1, f(x0 + w * 2.6), y0 + dy + 5); c.closePath(); c.fill();
}
function lid(kind, m) {
  const L = LID[kind], dy = LID_DY[kind], M = m ? mirS : keep, b = M(shS(L.band, dy)), cr = M(shS(L.crease, dy));
  soft(2.2, () => { curve(cr, false); c.lineWidth = 9; c.lineCap = 'round'; c.strokeStyle = 'rgba(240,150,138,.30)'; c.stroke(); });
  soft(.9, () => { curve(cr, false); c.lineWidth = 2.6; c.lineCap = 'round'; c.strokeStyle = 'rgba(226,132,120,.62)'; c.stroke(); });
  soft(2.5, () => { curve(b); c.fillStyle = 'rgba(190,95,85,.35)'; c.fill(); });
  soft(.45, () => {
    c.fillStyle = '#7d4e48'; L.lashes.forEach(l => lash(l, dy, m));
    const ys = b.map(q => q[1]); curve(b); c.fillStyle = lin(0, Math.min(...ys), 0, Math.max(...ys), [0, '#9a6860'], [.5, '#84544d'], [1, '#6f423d']); c.fill();
  });
}
function halfEye(kind, m, s, neutral) { // squashed original eye below a lowered lid
  const B = 740, M = m ? (p => p) : mir, L = LID[kind], dy = LID_DY[kind];
  const drop = p => p.map(([x, y]) => [x, B - (B - y) * s]);
  const grow = OPEN.map(([x, y]) => { const dx = x - 230, d = y - 655, l = Math.hypot(dx, d); return [x + dx / l * 7, y + d / l * (d > 0 ? 3 : 7)]; });
  const clipLid = () => { // everything below the middle of the lash band
    const band = (m ? mirS : keep)(shS(L.band, dy)), t = L.band.findIndex((q, i) => i && q[2]);
    c.beginPath(); band.slice(0, t + 1).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y + 4)); c.lineTo(band[t][0], 900); c.lineTo(band[0][0], 900); c.closePath(); c.clip();
  };
  c.save(); c.beginPath(); c.rect(m ? 130 : 600, 722, 165, 40); c.clip(); soft(0.01, () => {}); // original lower lashes
  const lashMask = new OffscreenCanvas(TW, TH), g = lashMask.getContext('2d');
  g.filter = 'blur(8px)'; g.setTransform(TW / W, 0, 0, TH / H, -X0 * TW / W, -Y0 * TH / H);
  g.beginPath(); (m ? [[135,722],[285,736],[285,757],[160,757],[135,745]] : mir([[135,722],[285,736],[285,757],[160,757],[135,745]])).forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.fill();
  g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(neutral, 0, 0);
  c.drawImage(lashMask, X0, Y0, W, H); c.restore();
  const e = new OffscreenCanvas(TW, TH), old = c; c = e.getContext('2d'); c.setTransform(TW / W, 0, 0, TH / H, -X0 * TW / W, -Y0 * TH / H);
  soft(1.2, () => { curve(M(drop(grow))); c.fill(); });
  c.globalCompositeOperation = 'source-in'; c.save(); c.translate(0, B * (1 - s) + 17); // keep most of the star below the lid
  c.scale(1, s); c.drawImage(neutral, X0, Y0, W, H); c.restore();
  c = old; c.save(); clipLid(); c.drawImage(e, X0, Y0, W, H);
  c.globalCompositeOperation = 'multiply'; curve(M(drop(OPEN))); const y = 650; c.fillStyle = lin(0, y, 0, y + 28, [0, 'rgba(150,60,70,.6)'], [1, 'rgba(255,255,255,0)']); c.fill(); c.restore();
}
const hatch = (ls, a) => soft(1.1, () => { c.strokeStyle = `rgba(240,98,112,${a})`; c.lineCap = 'round'; c.lineWidth = 2.6; ls.forEach(([x0, y0, x1, y1]) => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 - 3, (y0 + y1) / 2 - 3, x1, y1); c.stroke(); }); });
const blush = (a, y = 748) => [235, 659].forEach(x => { c.save(); c.translate(x, y); c.scale(1.45, 1); c.fillStyle = rad(0, 0, 62, [0, `rgba(255,130,140,${a})`], [.5, `rgba(255,130,140,${a * .55})`], [1, 'rgba(255,130,140,0)']); c.fillRect(-90, -90, 180, 180); c.restore(); });

// ---- mouths ----
export const MOUTH_OPEN = sh([[386,756],[397,793],[410,815],[430,829],[451.5,833],[473,829],[493,815],[506,793],[517,756],[495,762],[451.5,766],[408,762]], 20, -4.5);
function mouthOpen() {
  const s = p => p.map(([x, y, k]) => [x - 4.5, y + 20, k]);
  soft(3, () => { curve(s([[380,752],[395,806],[425,838],[451.5,843],[478,838],[508,806],[523,752],[451.5,752]])); c.fillStyle = 'rgba(214,110,100,.30)'; c.fill(); });
  soft(.7, () => { curve(s([[383,753,1],[392,792],[405,817],[427,834],[451.5,839],[476,834],[498,817],[511,792],[520,753,1],[495,750],[467,747],[451.5,750],[436,747],[408,750]])); c.fillStyle = lin(0, 767, 0, 860, [0, '#ee7076'], [.2, '#f07f83'], [.75, '#f2737b'], [1, '#ff9a9c']); c.fill(); });
  soft(.5, () => { curve(s([[386,756,1],[397,793],[410,815],[430,829],[451.5,833],[473,829],[493,815],[506,793],[517,756,1],[495,762],[451.5,766],[408,762]])); c.fillStyle = lin(0, 776, 0, 853, [0, '#96202f'], [.5, '#b5293a'], [1, '#d23a4c']); c.fill(); });
  c.save(); curve(s([[386,756,1],[397,793],[410,815],[430,829],[451.5,833],[473,829],[493,815],[506,793],[517,756,1],[495,762],[451.5,766],[408,762]])); c.clip();
  soft(1.3, () => { c.beginPath(); c.ellipse(447, 850, 49, 36, 0, 0, 7); c.fillStyle = rad(447, 838, 50, [0, '#ff8088'], [.6, '#f7616f'], [1, '#e2475a']); c.fill(); });
  soft(2, () => { c.beginPath(); c.moveTo(447, 824); c.lineTo(447, 850); c.strokeStyle = 'rgba(205,50,70,.45)'; c.lineWidth = 3; c.stroke(); });
  soft(.7, () => { curve([[408,781,1],[447,785],[486,781,1],[470,790],[447,793],[424,790]]); c.fillStyle = lin(0, 781, 0, 793, [0, '#f3dcd8'], [1, '#fffaf6']); c.fill(); });
  c.restore();
  soft(1, () => { c.beginPath(); c.ellipse(447, 856, 16, 1.6, 0, 0, 7); c.fillStyle = 'rgba(255,225,220,.75)'; c.fill(); });
}
export const MOUTH_O = [447, 821, 23, 20];
function mouthO() {
  soft(3, () => { c.beginPath(); c.ellipse(447, 820, 36, 42, 0, 0, 7); c.fillStyle = 'rgba(214,110,100,.28)'; c.fill(); });
  soft(.8, () => { curve([[447,785],[437,781],[425,789],[417,807],[416,828],[422,845],[435,855],[447,857],[459,855],[472,845],[478,828],[477,807],[469,789],[457,781]]); c.fillStyle = lin(0, 781, 0, 857, [0, '#fb9a98'], [.3, '#f1757b'], [.65, '#ee6871'], [1, '#ff9b9e']); c.fill(); });
  soft(.7, () => { const [x, y, a, b] = MOUTH_O; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = lin(0, y - b, 0, y + b, [0, '#7e1a28'], [.55, '#a92c3b'], [1, '#d4505c']); c.fill(); });
  soft(1.1, () => { c.beginPath(); c.ellipse(447, 848, 13, 2, 0, 0, 7); c.fillStyle = 'rgba(255,230,226,.8)'; c.fill(); });
}
function smileLine(p, w) { // stroke tapering at both ends plus a soft lower lip
  const q = p.map(([x, y], i) => [x, y + 1.2 + w * Math.sin(Math.PI * i / (p.length - 1)), i % (p.length - 1) ? 0 : 1]).reverse();
  const lip = p.map(([x, y], i) => [x, y + 3 + 9 * Math.sin(Math.PI * i / (p.length - 1)) ** 1.3, 0]).reverse();
  soft(2.4, () => { curve([...p, ...lip.map(([x, y]) => [x, y + 3])]); c.fillStyle = 'rgba(225,120,110,.35)'; c.fill(); });
  soft(1.1, () => { curve([...p, ...lip]); c.fillStyle = '#f98f92'; c.fill(); });
  soft(.5, () => { curve([...p, ...q]); c.fillStyle = '#cf3a4a'; c.fill(); });
}
function mouthWink() {
  smileLine([[387,794],[405,807],[430,816],[460,819],[490,819],[515,810],[530,796]], 3.2);
  const t = [[455,818,1],[470,800],[482,775],[495,759],[510,753],[525,759],[532,777],[530,796],[517,810],[495,819]];
  soft(2.4, () => { curve(sh(t, 1, 0)); c.fillStyle = 'rgba(200,80,80,.35)'; c.fill(); });
  soft(.6, () => { curve(t); c.fillStyle = lin(495, 755, 515, 822, [0, '#ff8c94'], [.55, '#f56a78'], [1, '#d9445a']); c.fill(); });
  soft(1.5, () => { c.beginPath(); c.moveTo(512, 778); c.quadraticCurveTo(511, 798, 499, 812); c.strokeStyle = 'rgba(205,50,75,.55)'; c.lineWidth = 2.6; c.stroke(); });
  soft(1.2, () => { c.beginPath(); c.ellipse(495, 772, 2.6, 8, .45, 0, 7); c.fillStyle = 'rgba(255,235,235,.85)'; c.fill(); });
}
function mouthBored() {
  const s = p => shS(p, -10);
  soft(2.6, () => { curve(s([[429,840],[460,822],[480,800],[498,794],[514,802],[523,830],[505,841],[480,843]])); c.fillStyle = 'rgba(214,110,100,.35)'; c.fill(); });
  soft(.8, () => { curve(s([[431,839,1],[455,827],[470,824],[500,824],[521,828,1],[507,837],[485,840],[462,836]])); c.fillStyle = lin(0, 814, 0, 830, [0, '#ee6f77'], [1, '#ff9c9d']); c.fill(); });
  soft(.7, () => { curve(s([[456,826,1],[470,815],[480,802],[497,796],[512,802],[518,814],[521,828,1],[500,824],[475,824]])); c.fillStyle = lin(0, 786, 0, 818, [0, '#f98f90'], [1, '#ea6470']); c.fill(); });
  soft(1.6, () => { curve(s([[482,822],[490,810],[502,808],[513,820],[500,823]])); c.fillStyle = 'rgba(200,55,72,.5)'; c.fill(); });
  soft(.5, () => { curve(s([[429,840,1],[450,828],[470,823],[485,824],[500,822.5],[521,828,1],[500,826],[485,827.5],[470,827],[452,831]])); c.fillStyle = '#bb2f40'; c.fill(); });
}
export const TEAR = [676, 779, 23, 37];
function tear() {
  const t = [[653,735,1],[668,744],[688,756],[699,778],[695,802],[678,815],[660,806],[653,788],[655,765]];
  soft(2.5, () => { curve(sh(t, 3)); c.fillStyle = 'rgba(225,110,115,.38)'; c.fill(); });
  soft(.6, () => { curve(t); c.fillStyle = lin(655, 745, 695, 815, [0, 'rgba(255,236,238,.72)'], [.5, 'rgba(255,214,218,.55)'], [1, 'rgba(255,246,248,.92)']); c.fill(); curve(t); c.strokeStyle = 'rgba(255,250,250,.7)'; c.lineWidth = 1.4; c.stroke(); });
  soft(.8, () => { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(663, 771, 3.4, 10, .12, 0, 7); c.fill(); c.beginPath(); c.ellipse(687, 799, 3.4, 4.6, .6, 0, 7); c.fill(); });
}

// ---- lid lowering used by sad / angry: moves the original eye art together with the mesh ----
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function lidDrop(kind, x, y) {
  const u = x > 447 ? 894 - x : x; let D = kind == 'sad' ? 16 : kind == 'angry' ? 13 + 17 * ss(120, 290, u) : 0;
  D *= ss(70, 120, u) * (1 - ss(318, 385, u));
  const t = y < 480 || y > 742 ? 0 : y < 550 ? ss(480, 550, y) : y < 572 ? 1 : (742 - y) / 170;
  return D * t;
}
export function mouthBend(kind, x, y) { // corners pulled down
  const D = kind == 'sad' ? 6 : kind == 'angry' ? 9 : 0, u = Math.abs(x - 447);
  return D * (ss(12, 52, u) * (1 - ss(66, 135, u)) - .25 * (1 - ss(0, 35, u))) * (1 - ss(18, 48, Math.abs(y - 819)));
}
const inv = kind => (x, y) => { let v = y; for (let i = 0; i < 30; i++) v = y - lidDrop(kind, x, v); return [x, v]; };

export const NAMES = ['neutral', 'happy', 'joy', 'surprised', 'sad', 'angry', 'wink', 'smug', 'bored', 'blink'];
export function paint(name, canvas, neutral, plate) {
  canvas.width = TW; canvas.height = TH; c = canvas.getContext('2d'); c.drawImage(neutral, 0, 0);
  c.setTransform(TW / W, 0, 0, TH / H, -X0 * TW / W, -Y0 * TH / H);
  const clear = (x, y, w, h) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.drawImage(plate, X0, Y0, W, H); c.restore(); };
  // the plate equals the original outside its erased areas, so rectangular clears leave no edges
  const brows = () => { clear(60, 400, 387, 109); clear(447, 400, 387, 109); }, browR = () => clear(447, 400, 387, 109);
  const eyes = () => clear(60, 509, 774, 256), eyeR = () => clear(475, 509, 360, 256), mouth = () => clear(360, 771, 175, 100);
  const pair = (k, dy, f) => { brow(BROW[k], dy, f); brow(mirS(BROW[k]), dy, f); };
  switch (name) {
    case 'happy': brows(); mouth(); pair('happy', 23); mouthOpen(); break;
    case 'joy': brows(); eyes(); mouth(); blush(.3); pair('joy', 14); lid('closed', 0); lid('closed', 1); mouthOpen();
      hatch([[167,762,195,732],[192,764,220,730],[222,763,247,732],[250,758,272,736],[607,760,640,729],[632,763,662,729],[662,761,690,731],[690,757,712,737]], .5); break;
    case 'surprised': brows(); mouth(); pair('surprised', 18); mouthO(); break;
    case 'sad': brows(); pair('sad', -8, inv('sad')); tear(); break;
    case 'angry': brows(); pair('angry', -10, inv('angry')); break;
    case 'wink': browR(); eyeR(); mouth(); brow(BROW.wink, 0); lid('closed', 0); mouthWink(); break;
    case 'smug': brows(); eyes(); mouth(); blush(.32, 765); pair('smug', -8); for (const m of [0, 1]) { halfEye('smug', m, .66, neutral); lid('smug', m); }
      smileLine(sh([[395,814],[410,824],[430,831],[447,833],[467,831],[485,824],[498,814]], -13), 2.8);
      hatch([[184,800,210,769],[213,802,242,770],[244,801,268,772],[272,798,292,774],[600,798,626,768],[630,801,658,770],[660,800,684,770],[686,797,706,773]], .62); break;
    case 'bored': brows(); eyes(); mouth(); brow(BROW.boredR, -8); brow(BROW.boredL, -8); for (const m of [0, 1]) { halfEye('bored', m, .66, neutral); lid('bored', m); } mouthBored(); break;
    case 'blink': eyes(); lid('closed', 0); lid('closed', 1); break;
  }
}
