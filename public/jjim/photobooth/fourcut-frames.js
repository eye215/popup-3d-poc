// The six four-cut frames, shared by the booth (booth.js) and the page for shooting with friends (fourcut.js).
import { boards } from './fourcut-assets.js';
const names = ['Sweet Pink', 'Smoothie Swirl', 'Winter Sweet'];
const images = boards.map(src => { const im = new Image(); im.src = src; return im; });
const koreanDesigns = [
  {id:'hanok-paper',name:'Hanok Paper',w:256,strip:[[32,77,193,158],[32,245,193,156],[32,411,193,157],[32,577,193,159]],grid:[[57,108,297,219],[364,108,298,219],[57,337,297,220],[364,337,298,220]]},
  {id:'norigae-ribbon',name:'Norigae Ribbon',w:250,strip:[[29,79,191,158],[29,247,191,157],[29,414,191,157],[29,580,191,159]],grid:[[54,108,300,219],[364,108,300,219],[54,337,300,220],[364,337,300,220]]},
  {id:'moonlit-hanok',name:'Moonlit Hanok',w:251,strip:[[29,81,193,157],[29,248,193,155],[29,414,193,158],[29,581,193,161]],grid:[[57,108,297,219],[364,108,297,219],[57,337,297,220],[364,337,297,220]]}
];
const korean = koreanDesigns.flatMap(d=>['strip','grid','single'].map(kind=>{
  const im=new Image();im.src=new URL(d.id+'-'+kind+(kind==='strip'?'':'-v2')+'.webp',import.meta.url).href;return im;
}));
const stripXs = [[133,501,177,459],[578,953,626,907],[1030,1402,1076,1358]];
const gridXs = [[15,505,46,252,265,473],[526,1012,558,763,776,983],[1032,1522,1069,1271,1284,1490]];
// rect = the frame on its board, holes = the four pictures inside the frame, all [x, y, w, h].
export const frames = [
  ...stripXs.map((a, i) => ({ name: names[i], kind: '세로형', board: 0, rect: [a[0],14,a[1]-a[0],995], holes: [[66,236],[255,425],[444,614],[632,804]].map(([t,b]) => [a[2]-a[0],t-14,a[3]-a[2],b-t]) })),
  ...gridXs.map((a, i) => ({ name: names[i], kind: '2×2', board: 1, rect: [a[0],98,a[1]-a[0],829], holes: [[193,472],[484,765]].flatMap(([t,b]) => [[a[2]-a[0],t-98,a[3]-a[2],b-t],[a[4]-a[0],t-98,a[5]-a[4],b-t]]) }))
];
// A little wider than the white, so no white line is left around a picture.
for (const f of frames) f.holes = f.holes.map(([x, y, w, h]) => [x - 2, y - 2, w + 4, h + 4]);
// Preserve legacy indices 0–5. The three reference designs appear in all layouts.
frames.push(
  ...koreanDesigns.map((d,i)=>({name:d.name,kind:'세로형',board:2+3*i,rect:[0,0,d.w,905],holes:d.strip})),
  ...koreanDesigns.map((d,i)=>({name:d.name,kind:'2×2',board:3+3*i,rect:[0,0,720,720],holes:d.grid}))
);
export const layoutOf = f => f?.kind === '세로형' ? 'strip' : f?.kind === '2×2' ? 'grid' : null;
export const loadFrames = () => Promise.all([...images,...korean].map(im => im.decode()));

// Each hole is cut out straight, except for the stickers that reach into it (with their white rim).
// The pictures go underneath ('destination-over').
const cut = [];
function cutout(index) {
  if (cut[index]) return cut[index];
  const { board, rect: [x, y, w, h], holes } = frames[index], c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(board < 2 ? images[board] : korean[board-2], x, y, w, h, 0, 0, w, h);
  // Korean assets already include precisely cut transparent photo apertures.
  if(board>=2)return cut[index]=c;
  const image = ctx.getImageData(0, 0, w, h), d = image.data;
  for (const [hx, hy, hw, hh] of holes) {
    const keep = new Uint8Array(w * h), rim = 5;
    if (board < 2 && names[index % 3] === 'Winter Sweet') for (let py = hy + 7; py < hy + hh - 7; py++) for (let px = hx + 7; px < hx + hw - 7; px++) {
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
  const from = cutout(index), c = document.createElement('canvas');
  c.width = Math.round(from.width * scale); c.height = Math.round(from.height * scale);
  c.getContext('2d').drawImage(from, 0, 0, c.width, c.height);
  return c;
}


// Square siblings: reuse the actual existing 2×2 border, product artwork and header.
// Only the interior partition is removed; old IDs remain accepted by the booth.
export const singleFrames = names.map((name,i)=>({id:'single-'+i,name}));
singleFrames.push(...koreanDesigns.map(d=>({id:'single-'+d.id,name:d.name})));
singleFrames.push({id:'no-border',name:'No Border'});
const singleCache=new Map();
export function singleFrameCanvas(id, size=480){
  if(singleCache.has(id+'-'+size))return singleCache.get(id+'-'+size);
  const out=document.createElement('canvas');out.width=out.height=size;
  if(id!=='no-border'){
    const i=singleFrames.findIndex(f=>f.id===id);
    if(i<0)throw Error('Unknown single frame');
    if(i>=3){out.getContext('2d').drawImage(korean[(i-3)*3+2],0,0,size,size);singleCache.set(id+'-'+size,out);return out;}
    const f=frames[i+3],src=cutout(i+3),c=out.getContext('2d');
    const x=Math.min(...f.holes.map(a=>a[0])),y=Math.min(...f.holes.map(a=>a[1]));
    const right=Math.max(...f.holes.map(a=>a[0]+a[2])),bottom=Math.max(...f.holes.map(a=>a[1]+a[3]));
    // Preserve the original art proportions, including the illustrated footer.
    const k=size/src.width, top=Math.round(y*k), foot=Math.round((src.height-bottom)*k);
    const left=Math.round(x*k), edge=Math.round((src.width-right)*k), mid=size-top-foot;
    c.drawImage(src,0,0,src.width,y,0,0,size,top);
    c.drawImage(src,0,bottom,src.width,src.height-bottom,0,size-foot,size,foot);
    c.drawImage(src,0,y,x,bottom-y,0,top,left,mid);
    c.drawImage(src,right,y,src.width-right,bottom-y,size-edge,top,edge,mid);
  }
  singleCache.set(id+'-'+size,out);return out;
}
