// The six four-cut frames, shared by the booth (booth.js) and the page for shooting with friends (fourcut.js).
import { boards } from './fourcut-assets.js';
const names = ['Sweet Pink', 'Smoothie Swirl', 'Winter Sweet'];
const images = boards.map(src => { const im = new Image(); im.src = src; return im; });

function koreanFrame(index) {
  const winter=index===7||index===9, grid=index>=8, w=368, h=grid?500:991, c=document.createElement('canvas');
  c.width=w;c.height=h;const x=c.getContext('2d');const ink=winter?'#9b536b':'#9a6549',blush=winter?'#f3c7d2':'#f7dfcf';
  x.fillStyle=blush;x.fillRect(0,0,w,h);x.strokeStyle=ink;x.lineWidth=3;x.strokeRect(5,5,w-10,h-10);x.strokeStyle=winter?'#d58a9c':'#c58b65';x.lineWidth=1.4;x.strokeRect(13,13,w-26,h-26);
  x.globalAlpha=.5;for(let y=grid?22:34;y<h-(grid?75:110);y+=24){x.strokeRect(17,y,13,17);x.strokeRect(w-30,y,13,17);}x.globalAlpha=1;
  const holes=grid?[[42,58,132,166],[194,58,132,166],[42,238,132,166],[194,238,132,166]]:Array.from({length:4},(_,i)=>[42,62+i*207,284,197]);holes.forEach(([a,b,cw,ch])=>x.clearRect(a,b,cw,ch));
  x.fillStyle=ink;x.textAlign='center';x.font='bold 14px serif';x.fillText('LANEIGE',w/2,h-48);x.font='bold 12px serif';x.fillText('SWEET SEOUL',w/2,h-30);
  if(!winter){x.strokeStyle='#bd805c';x.lineWidth=3;x.strokeRect(20,20,54,28);x.strokeRect(w-74,20,54,28);x.fillStyle='#fff5e9';for(const [cx,cy,r] of [[48,47,9],[67,35,7],[w-48,47,9]]){x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();}x.fillStyle='#b96f53';x.fillRect(w-78,48,8,36);x.fillRect(w-84,46,20,5);}
  else{x.strokeStyle='#c77d91';x.lineWidth=3;x.beginPath();x.moveTo(w-104,24);x.bezierCurveTo(w-25,8,w-25,62,w-74,60);x.bezierCurveTo(w-116,58,w-95,94,w-56,88);x.stroke();x.fillStyle='#b96b7d';for(const [cx,cy] of [[48,42],[65,28],[76,48]]){x.beginPath();x.arc(cx,cy,7,0,Math.PI*2);x.fill();}x.fillStyle='#fff2df';x.beginPath();x.arc(w-51,42,17,0,Math.PI*2);x.fill();}
  return c;
}
const korean = [6,7,8,9].map(index => {
  const c=koreanFrame(index), ph=(c.height-62-130-30)/4;
  return {name:index===6?'Sweet Seoul · Hanok':'Korean Winter · Maehwa',kind:index<8?'세로형':'2×2',rect:[0,0,c.width,c.height],holes:index<8?Array.from({length:4},(_,i)=>[42,62+i*(ph+10),c.width-84,ph]):[[42,58,132,166],[194,58,132,166],[42,238,132,166],[194,238,132,166]]};
});

const stripXs = [[133,501,177,459],[578,953,626,907],[1030,1402,1076,1358]];
const gridXs = [[15,505,46,252,265,473],[526,1012,558,763,776,983],[1032,1522,1069,1271,1284,1490]];
// rect = the frame on its board, holes = the four pictures inside the frame, all [x, y, w, h].
export const frames = [
  ...stripXs.map((a, i) => ({ name: names[i], kind: '세로형', board: 0, rect: [a[0],14,a[1]-a[0],995], holes: [[66,236],[255,425],[444,614],[632,804]].map(([t,b]) => [a[2]-a[0],t-14,a[3]-a[2],b-t]) })),
  ...gridXs.map((a, i) => ({ name: names[i], kind: '2×2', board: 1, rect: [a[0],98,a[1]-a[0],829], holes: [[193,472],[484,765]].flatMap(([t,b]) => [[a[2]-a[0],t-98,a[3]-a[2],b-t],[a[4]-a[0],t-98,a[5]-a[4],b-t]]) }))
  ,...korean
];
// A little wider than the white, so no white line is left around a picture.
for (const f of frames) f.holes = f.holes.map(([x, y, w, h]) => [x - 2, y - 2, w + 4, h + 4]);
export const loadFrames = () => Promise.all(images.map(im => im.decode()));

// Each hole is cut out straight, except for the stickers that reach into it (with their white rim).
// The pictures go underneath ('destination-over').
const cut = [];
function cutout(index) {
  if (cut[index]) return cut[index];
  const { board, rect: [x, y, w, h], holes } = frames[index], c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(images[board], x, y, w, h, 0, 0, w, h);
  const image = ctx.getImageData(0, 0, w, h), d = image.data;
  for (const [hx, hy, hw, hh] of holes) {
    const keep = new Uint8Array(w * h), rim = 5;
    if (names[index % 3] === 'Winter Sweet') for (let py = hy + 7; py < hy + hh - 7; py++) for (let px = hx + 7; px < hx + hw - 7; px++) {
      const i = (py * w + px) * 4;
      if (Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 90) continue;
      for (let v = -rim; v <= rim; v++) for (let u = -rim; u <= rim; u++) if (u * u + v * v <= rim * rim) keep[(py + v) * w + px + u] = 1;
    }
    for (let py = hy; py < hy + hh; py++) for (let px = hx; px < hx + hw; px++) {
      // At the very edge the frame's own colour starts: there the pixel a little further in decides.
      const u = Math.max(hx + 7, Math.min(hx + hw - 8, px)), v = Math.max(hy + 7, Math.min(hy + hh - 8, py));
      const tip = index === 2 && px + x < 1111 && (py + y > 414 && py + y < 428 || py + y > 440 && py + y < 451 && px + x < 1096); // the end of the banana lies along the edge
      if (!keep[v * w + u] && !tip) d[(py * w + px) * 4 + 3] = 0;
    }
  }
  ctx.putImageData(image, 0, 0);
  return cut[index] = c;
}
export function frameCanvas(index, scale = 1) {
  if (index >= 6) { const from=koreanFrame(index), c=document.createElement('canvas'); c.width=Math.round(from.width*scale); c.height=Math.round(from.height*scale); c.getContext('2d').drawImage(from,0,0,c.width,c.height); return c; }
  const from = cutout(index), c = document.createElement('canvas');
  c.width = Math.round(from.width * scale); c.height = Math.round(from.height * scale);
  c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
  return c;
}
