// Original Sweet Seoul Korean-style photo frames. Transparent photo apertures are
// identical at every render scale; the booth composites photos destination-over.
const themes = [
  { name: '한복의 봄빛', bg:'#fff0f3', ink:'#a95170', trim:'#e6b4c6', accent:'#d17b9b', kind:'hanbok' },
  { name: '달빛 창호', bg:'#f1effa', ink:'#625b88', trim:'#c5bfdf', accent:'#9186ba', kind:'lattice' },
  { name: '서울 엽서', bg:'#fff6e4', ink:'#8e604d', trim:'#e9c7a4', accent:'#da9a88', kind:'postcard' }
];
const strip = [[22,24,316,185],[22,221,316,185],[22,418,316,185],[22,615,316,185]];
const grid = [[24,25,264,264],[312,25,264,264],[24,313,264,264],[312,313,264,264]];
export const frames = [
  ...themes.map((t,i)=>({name:t.name,kind:'세로형',theme:i,rect:[0,0,360,920],holes:strip.map(a=>[...a])})),
  ...themes.map((t,i)=>({name:t.name,kind:'2×2',theme:i,rect:[0,0,600,690],holes:grid.map(a=>[...a])}))
];
export const loadFrames = async ()=>{};
const font = '"Apple SD Gothic Neo","Noto Sans KR",Arial,sans-serif';
function line(c,x,y,X,Y,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();}
function blossom(c,x,y,r,t){
 c.save();c.translate(x,y);c.fillStyle=t.accent;
 for(let i=0;i<5;i++){const a=i*Math.PI*2/5;c.beginPath();c.ellipse(Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.49,r*.36,a,0,Math.PI*2);c.fill();}
 c.fillStyle='#fff7e8';c.beginPath();c.arc(0,0,r*.23,0,Math.PI*2);c.fill();c.restore();
}
function ribbon(c,x,y,s,t){
 c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle=t.ink;c.lineWidth=1.7;c.fillStyle=t.accent;
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-24,-18,-32,5,-8,7);c.lineTo(0,0);c.bezierCurveTo(24,-18,32,5,8,7);c.closePath();c.fill();c.stroke();
 c.beginPath();c.moveTo(-3,5);c.bezierCurveTo(-6,15,-10,23,-22,26);c.moveTo(3,5);c.bezierCurveTo(6,15,10,23,22,26);c.stroke();c.restore();
}
function lattice(c,x,y,w,h,t){
 c.strokeStyle=t.trim;c.lineWidth=1.25;c.strokeRect(x,y,w,h);
 const d=Math.min(w,h)/3;for(let i=1;i<3;i++){line(c,x+i*w/3,y,x+i*w/3,y+h,t.trim);line(c,x,y+i*h/3,x+w,y+i*h/3,t.trim);}
 c.save();c.translate(x+w/2,y+h/2);c.rotate(Math.PI/4);c.strokeRect(-d*.35,-d*.35,d*.7,d*.7);c.restore();
}
function stamp(c,x,y,s,t){
 c.save();c.translate(x,y);c.rotate(-.12);c.strokeStyle=t.accent;c.lineWidth=1.8;c.setLineDash([3,2]);c.strokeRect(-s/2,-s/2,s,s);c.setLineDash([]);
 c.fillStyle=t.ink;c.font='600 '+(s*.16)+'px '+font;c.textAlign='center';c.fillText('SEOUL',0,s*.29);
 c.beginPath();c.moveTo(-s*.24,s*.12);c.lineTo(s*.23,s*.12);c.moveTo(0,s*.12);c.lineTo(0,-s*.25);c.moveTo(-s*.055,-s*.12);c.lineTo(s*.055,-s*.12);c.strokeStyle=t.ink;c.stroke();c.restore();
}
function themeArt(c,w,h,t,footer){
 c.strokeStyle=t.trim;c.lineWidth=1.2;c.strokeRect(6,6,w-12,h-12);
 if(t.kind==='hanbok'){
  line(c,10,footer+14,55,h-10,t.trim,2);line(c,w-10,footer+14,w-55,h-10,t.trim,2);
  blossom(c,25,footer+24,11,t);blossom(c,42,footer+43,7,t);blossom(c,w-25,footer+24,11,t);blossom(c,w-42,footer+43,7,t);
  ribbon(c,w/2,footer+18,.75,t);
 }else if(t.kind==='lattice'){
  for(const x of [10,w-40]){lattice(c,x,10,30,30,t);lattice(c,x,h-40,30,30,t);}
  c.fillStyle='#fff8df';c.beginPath();c.arc(w/2,footer+21,13,0,Math.PI*2);c.fill();
  line(c,56,footer+22,w/2-22,footer+22,t.trim);line(c,w/2+22,footer+22,w-56,footer+22,t.trim);
 }else{
  stamp(c,w-42,footer+40,45,t);
  for(let i=0;i<3;i++)line(c,16,footer+25+i*5,47,footer+25+i*5,t.trim);
  c.strokeStyle=t.trim;c.lineWidth=1;c.setLineDash([3,4]);c.beginPath();c.moveTo(14,footer+5);c.lineTo(w-14,footer+5);c.stroke();c.setLineDash([]);
 }
}
export function frameCanvas(index,scale=1){
 const f=frames[index];if(!f)throw new RangeError('Unknown photo frame');
 const [, ,w,h]=f.rect,t=themes[f.theme],footer=Math.max(...f.holes.map(a=>a[1]+a[3]));
 const canvas=document.createElement('canvas');canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
 const c=canvas.getContext('2d');c.scale(canvas.width/w,canvas.height/h);
 c.fillStyle=t.bg;c.fillRect(0,0,w,h);
 themeArt(c,w,h,t,footer);
 for(const [x,y,hw,hh] of f.holes){c.strokeStyle=t.trim;c.lineWidth=2;c.strokeRect(x-1,y-1,hw+2,hh+2);}
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=t.ink;
 c.font='600 18px '+font;c.fillText('LANEIGE',w/2,footer+57);
 c.font='500 12px '+font;c.fillText('SWEET SEOUL  ·  KOREA EXCLUSIVE',w/2,footer+77);
 for(const [x,y,hw,hh] of f.holes)c.clearRect(x,y,hw,hh);
 return canvas;
}
