# the look of every button: see-through pink glass, line icons without words, a small painted map at the top left, the settings gear alone at the top right,
# names over the heads, a strawberry pin over the smoothie shop, and the pink dressing room. Runs last
import re
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
I=lambda p:'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>'
HAND='<path d="M18 11V6a2 2 0 0 0-4 0M14 10V4a2 2 0 0 0-4 0v2M10 10.500V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.800 0-4.500-.860-5.990-2.340l-3.600-3.600a2 2 0 0 1 2.830-2.820L7 15"/>'
GEAR='<path d="M12.220 2h-.440a2 2 0 0 0-2 2v.180a2 2 0 0 1-1 1.730l-.430.250a2 2 0 0 1-2 0l-.150-.080a2 2 0 0 0-2.730.730l-.220.380a2 2 0 0 0 .730 2.730l.150.100a2 2 0 0 1 1 1.720v.510a2 2 0 0 1-1 1.740l-.150.090a2 2 0 0 0-.730 2.730l.220.380a2 2 0 0 0 2.730.730l.150-.080a2 2 0 0 1 2 0l.430.250a2 2 0 0 1 1 1.730V20a2 2 0 0 0 2 2h.440a2 2 0 0 0 2-2v-.180a2 2 0 0 1 1-1.730l.430-.250a2 2 0 0 1 2 0l.150.080a2 2 0 0 0 2.730-.730l.220-.390a2 2 0 0 0-.730-2.730l-.150-.080a2 2 0 0 1-1-1.740v-.500a2 2 0 0 1 1-1.740l.150-.090a2 2 0 0 0 .730-2.730l-.220-.380a2 2 0 0 0-2.730-.730l-.150.080a2 2 0 0 1-2 0l-.430-.250a2 2 0 0 1-1-1.730V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'
MOVES=[('hi','손인사',HAND),
 ('bow','꾸벅','<circle cx="18" cy="6.500" r="2.700"/><path d="M15.400 7.600C11 7.800 8 10.400 7.200 14.500L4.500 20.500M7.200 14.500l3.600 1.500.7 4.500M11.500 9.500l2.300 4 3.200.7"/>'),
 ('yay','만세','<circle cx="12" cy="9" r="2.800"/><path d="M3.500 3.500 4.700 8.300 8.300 13V20.500h7.400V13l3.600-4.700L20.500 3.500"/>'),
 ('vee','브이','<path d="M8.200 12.200 6.300 4.700a1.900 1.900 0 0 1 3.700-.9l1.900 7.300M12 11.100l2.300-7.400a1.900 1.900 0 0 1 3.600 1.100l-2.400 7.700"/><path d="M12.500 14.600a2 2 0 0 0-1.700-3.400H8.500A3 3 0 0 0 5.500 14.300C5.500 18.500 8 21.500 11.700 21.500s6.300-2.600 6.300-6.200c0-2-1-2.900-2.500-2.900-1.300 0-2.200.8-3 2.200l-1.300 1.900"/>'),
 ('heart','볼하트','<circle cx="10.500" cy="10.500" r="7.500"/><path d="M7.800 9.200v.6M13 9.200v.6M8.700 13.200c1 .9 2.300.9 3.300 0"/><path fill="currentColor" d="M17.600 21.300c-2.300-1.500-3.600-2.700-3.600-4.200 0-2.100 2.500-2.600 3.600-.8 1.100-1.800 3.600-1.300 3.600.8 0 1.500-1.300 2.700-3.600 4.200z"/>'),
 ('heart2','양손하트','<path d="M12 11.500C9.300 9.600 7.900 8.200 7.900 6.400c0-2.600 3-3.200 4.100-1.100 1.100-2.100 4.100-1.500 4.100 1.100 0 1.800-1.400 3.200-4.100 5.100z"/><path d="M2.300 19.500c.3-3.900 1.600-7.200 3.900-9.300M6.200 10.200c1.900 1.300 3.900 2.800 4.300 4.300.4 1.600-1.300 2.300-2.600 1.500l-1.700-1M7.900 16.200l-.6 3.300M21.700 19.500c-.3-3.900-1.600-7.200-3.900-9.300M17.800 10.200c-1.900 1.300-3.900 2.800-4.300 4.300-.4 1.600 1.300 2.300 2.600 1.500l1.700-1M16.100 16.200l.6 3.300"/>')]
SHOT='<path d="M14.500 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.300"/>'
SHIRT='<path d="M20.400 3.500 16 2a4 4 0 0 1-8 0L3.600 3.500a2 2 0 0 0-1.300 2.200l.6 3.500a1 1 0 0 0 1 .8H6v10c0 1.100.9 2 2 2h8a2 2 0 0 0 2-2V10h2.100a1 1 0 0 0 1-.8l.6-3.500a2 2 0 0 0-1.300-2.200z"/>'
SPARK='<path d="M12 21v-8M12 3v3.500M5 10h3.500M15.500 10H19M7 5l2.500 2.500M17 5l-2.500 2.500M7.500 14.500 9.500 12.500M16.500 14.500 14.500 12.500"/>'
b=lambda i,t,p,x='':f'<button class="ib" id="{i}" aria-label="{t}"{x}>{I(p)}</button>'
i=s.index('<div class="bar">');j=s.index('<div id="set"',i)
s=s[:i]+'<div class="bar"><button id="mp" aria-label="지도 크게 보기"><canvas id="mini"></canvas></button>'+b('st','설정',GEAR,' aria-expanded="false" aria-controls="set"')+'</div>\n<div class="side"><div id="moves" hidden>'+''.join(b(*m) for m in MOVES)+'</div>'+b('mv','모션',HAND,' aria-expanded="false" aria-controls="moves"')+b('photo','사진',SHOT)+b('hr','꾸미기',SHIRT)+b('fw','폭죽 다섯 발',SPARK)+'</div>\n<div id="spin" hidden aria-hidden="true"><svg viewBox="0 0 60 84"><path class="p" d="M30 82C27 72 5 62 5 40a25 25 0 0 1 50 0C55 62 33 72 30 82z"/><path class="z" d="M35 9l2-6M45 13l5-6M52 21l7-4"/></svg><i></i></div>\n'+s[j:]
# no running any more: neither a button nor a key
r("$('run').onclick=()=>press($('run'),S.run=!S.run);","")
r("const q=S.run||K('ShiftLeft','ShiftRight')?.53:1;basis=S.yaw;x=sin(basis-go)*q;y=cos(basis-go)*q}}","basis=S.yaw;x=sin(basis-go);y=cos(basis-go)}}")
r("v=(S.run||K('ShiftLeft','ShiftRight')?9:4.8)*l;","v=4.8*l;");r("S.walk+=v*dt*(v>6?1.75:2.3);pose(S,l*(v>6?2:1),dt);","S.walk+=v*dt*2.3;pose(S,l,dt);")
# --- styles
CSS='''
:root{--ink:#6e2348;--berry:#c93468;--pick:#d62d62;--soft:#ffe3ec;--card:#fff4eeee;--glass:#ffd9e67a}body.night{--glass:#ffe3edc4}
body{font-family:Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
.bar{left:0;right:0;top:0;height:0;display:block;pointer-events:none}.bar>*{pointer-events:auto}
.ib{width:46px;height:46px;min-height:0;border-radius:50%;background:var(--glass);border:1.5px solid #fffd;box-shadow:0 3px 7px #b04f7a2b}.ib svg{width:25px;height:25px;stroke-width:1.9}
.ib[aria-expanded=true]{background:var(--glass);color:var(--ink);box-shadow:0 0 0 2.5px #ffdc8c,0 0 9px 2px #ffd98a}
#st{position:fixed;right:calc(16px + env(safe-area-inset-right));top:calc(16px + env(safe-area-inset-top))}
#mp{position:fixed;left:calc(12px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));width:112px;height:122px;min-height:0;padding:0;border:4.5px solid #fff4f1;border-radius:50%/52% 52% 48% 48%;background:#f9cad9;overflow:hidden;box-shadow:0 4px 12px #a04a7a40}#mini{width:100%;height:100%;display:block}
body:has(#back:not([hidden])) #mp,body:has(#back:not([hidden])) #spin{display:none}
.side{left:calc(14px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom));display:flex;gap:9px}
#moves{bottom:calc(100% + 9px);display:flex!important;gap:2px;width:min(258px,calc(100vw - 132px));padding:3.5px;border:1.5px solid #fffd;border-radius:99px;background:var(--glass);left:-4px}#moves[hidden]{display:none!important}#moves .ib{flex:1;min-width:0;width:auto;height:auto;aspect-ratio:1;box-shadow:none;border-width:1.3px;background:#ffeef533}#moves .ib svg{width:23px;height:23px}
#joy,#joy{right:calc(14px + env(safe-area-inset-right));bottom:calc(20px + env(safe-area-inset-bottom));width:104px;height:104px;background:var(--glass);border:1.5px solid #fffe;box-shadow:0 3px 9px #b04f7a26}#nub{width:46px;height:46px;margin:-23px;background:#ffeaf26b;border:1.5px solid #fffe}
#set{top:calc(72px + env(safe-area-inset-top));right:14px;background:#fff1f3f7;border:1.5px solid #fff;border-radius:26px;box-shadow:0 6px 18px #b04f7a33}#set h2{font:750 16px/1.3 Pretendard,sans-serif}#set button{border-radius:99px;font-weight:650}#set button:not([aria-pressed=true]),#map button:not([aria-pressed=true]){background:#ffdce7}
#back,#stop{background:var(--card);border:1.5px solid #fff;border-radius:99px;min-height:46px;padding:0 18px;font-weight:700;box-shadow:0 3px 8px #b04f7a26}#back{left:14px;top:calc(16px + env(safe-area-inset-top));bottom:auto}#back[hidden]{display:none!important}
#map{background:#7a2a5259}#map div{background:#fff1f3;border:1.5px solid #fff;border-radius:28px}#map canvas{border-radius:18px}#map button{border-radius:99px;font-weight:650}
#truck,#pbtag,#tag{background:#fff4eef2;color:#8a1f45;border:1.5px solid #fff;font:700 14px/1.2 Pretendard,sans-serif;padding:7px 14px;box-shadow:0 2px 7px #b04f7a33}
#spin{position:fixed;left:0;top:0;width:52px;height:73px;pointer-events:none;filter:drop-shadow(0 0 5px #ffd27a)}#spin[hidden]{display:none}#spin svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}#spin .p{fill:#fff6ee;stroke:#f3bd58;stroke-width:2.2}#spin .z{fill:none;stroke:#f5b94e;stroke-width:3.6;stroke-linecap:round}#spin i{position:absolute;left:11px;top:19px;width:30px;height:30px;background:url(ui/icons-1.webp) 0 0/400% 100%}
/* what else shows up on the way: under the small map, in the same cream and pink */
body #quest{top:148px!important}body #near,body #wnear,body #snap,body #thanks,body #prize{top:148px}
body #quest .card{border:1.5px solid #fff;border-radius:22px;box-shadow:0 2px 7px #b04f7a26}
body #near>*,body #wnear button{border:1.5px solid #fff;border-radius:99px;background:#fff4eef2;color:var(--ink);font-weight:700}body #near .main,body #wnear .main,body #mi,body #snap,body #go{background:linear-gradient(165deg,#ee6f9d,#d23c70 75%);color:#fff;border:1.5px solid #fffb}
body #snap{font:700 17px/1.2 Pretendard,sans-serif}
body #mi{border-radius:99px;min-height:54px;font-size:18px;padding:0 26px}
body #fw{position:static;font-size:14px;font-weight:750}#fw:disabled svg{display:none}
@media(min-height:481px){body:not(.picking) #go,body #mi{bottom:calc(146px + env(safe-area-inset-bottom));top:auto}}
@media(max-height:480px){body #quest{top:12px!important}body #near,body #wnear,body #snap,body #prize{top:14px;left:138px;right:auto;margin:0}body #thanks{top:14px}#mp{width:96px;height:104px;top:10px}#joy,#joy{width:96px;height:96px}}
'''
r('</style></head><body>',CSS+'</style></head><body>')
s=re.sub(r'font:400 (\d+)px/([\d.]+(?:px)?) Jua,sans-serif',r'font:750 \1px/\2 Pretendard,sans-serif',s)
# --- the painted map: one picture of the whole village, shown small around the player and whole in the window
i=s.index('function drawMap(){');j=s.index('let last=0,fc=0,ft=0;function loop',i)
s=s[:i]+'''const art=new Image;let chart=null;art.onload=()=>chart=null;art.src='ui/icons-1.webp';
const RANGE=42,PPM=16;/* metres each way from the fountain, dots for a metre */
function paintMap(){const N=RANGE*2*PPM,c=chart=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),X=v=>(v+RANGE)*PPM,disc=(x,z,r,f)=>{g.beginPath();g.arc(X(x),X(z),r*PPM,0,TAU);g.fillStyle=f;g.fill()},pic=(n,x,z,m)=>art.naturalWidth&&g.drawImage(art,n*160,0,160,160,X(x)-m*PPM/2,X(z)-m*PPM/2,m*PPM,m*PPM);
  g.fillStyle='#f4e4f2';g.fillRect(0,0,N,N);g.lineCap='round';const line=(x0,z0,x1,z1,w,f)=>{g.strokeStyle=f;g.lineWidth=w*PPM;g.beginPath();g.moveTo(X(x0),X(z0));g.lineTo(X(x1),X(z1));g.stroke()};
  line(0,0,0,RANGE,L.path*2+1.4,'#fdf0f3');disc(0,0,L.plaza+.8,'#fdf0f3');disc(0,0,L.plaza,'#f8c3d4');line(0,14,0,RANGE,L.path*2,'#f8c3d4');
  for(let k=0;k<8;k++){const a=k*TAU/8+TAU/16;line(sin(a)*8,cos(a)*8,sin(a)*(L.plaza-1),cos(a)*(L.plaza-1),1.7,'#fbdbe3')}line(0,8,0,RANGE,2.2,'#fbdbe3');disc(0,0,10.4,'#fce3e9');disc(0,0,7.2,'#f9cbd9');pic(2,0,-.6,11);
  for(const t of[...trees].sort((a,b)=>a.z-b.z)){disc(t.x,t.z+1.5,2.1,'#fff8fa');g.fillStyle='#a8674f';g.fillRect(X(t.x)-.4*PPM,X(t.z+.9),.8*PPM,1.5*PPM);const b=g.createRadialGradient(X(t.x-.6),X(t.z-1.3),1,X(t.x),X(t.z-.4),2*PPM);b.addColorStop(0,'#b9c579');b.addColorStop(1,'#7f8f4c');g.beginPath();g.ellipse(X(t.x),X(t.z-.4),1.75*PPM,1.9*PPM,0,0,TAU);g.fillStyle=b;g.fill()}
  const tile=(x,z,yaw,w,d,f,e)=>{g.save();g.translate(X(x),X(z));g.rotate(-yaw);g.fillStyle=f;g.strokeStyle='#fff6f4';g.lineWidth=5;g.beginPath();g.roundRect?g.roundRect(-w*PPM/2,-d*PPM/2,w*PPM,d*PPM,8):g.rect(-w*PPM/2,-d*PPM/2,w*PPM,d*PPM);g.stroke();g.fill();if(e){g.fillStyle=e;g.fillRect(-w*PPM/2+6,-d*PPM/5,w*PPM-12,d*PPM/2.500)}g.restore()};
  tile(TK.x,TK.z,TK.yaw||Math.atan2(TK.x,TK.z),6.4,3.4,'#f58fb2','#fff1f4');tile(PB.x,PB.z,PB.yaw,3.2,3,'#e0487c','#ffd9e6');pic(1,shop.x,shop.z,13)}
const arrow=(g,x,y,k)=>{g.save();g.translate(x,y);g.rotate(PI-S.face);g.scale(k,k);g.beginPath();g.moveTo(0,-9);g.lineTo(7.500,7);g.quadraticCurveTo(7.500,9,5.500,8);g.lineTo(0,4);g.lineTo(-5.500,8);g.quadraticCurveTo(-7.500,9,-7.500,7);g.closePath();g.lineJoin='round';g.lineWidth=3.500;g.strokeStyle='#fff';g.stroke();g.fillStyle='#e0173f';g.fill();g.restore()};
let miniT=0;function miniMap(t){if(t-miniT<80||DR.on||SM.on||S.view!=='walk')return;miniT=t;const c=$('mini'),r=min(2.500,devicePixelRatio||1),W=Math.round(c.clientWidth*r),H=Math.round(c.clientHeight*r);if(!W)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}if(!chart)paintMap();
  const g=c.getContext('2d'),m=50,k=W/m,cx=clamp(S.x*.55,-RANGE+m/2,RANGE-m/2),cz=S.z*.55,at=(x,z)=>[(x-cx)*k+W/2,(z-cz)*k+H/2];g.fillStyle='#f4e4f2';g.fillRect(0,0,W,H);g.imageSmoothingQuality='high';g.drawImage(chart,...at(-RANGE,-RANGE),RANGE*2*k,RANGE*2*k);
  for(const o of WE.list){const[x,y]=at(o.x,o.z);g.beginPath();g.arc(x,y,3.200*r,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(x,y,2.100*r,0,TAU);g.fillStyle='#8a6cc8';g.fill()}arrow(g,...at(S.x,S.z),1.080*r)}
function drawMap(){const c=$('mc'),g=c.getContext('2d'),k=640/84,X=v=>(v+RANGE)*k;if(!chart)paintMap();g.imageSmoothingQuality='high';g.drawImage(chart,0,0,640,640);g.font='750 23px Pretendard,sans-serif';g.textAlign='center';g.lineJoin='round';
  for(const[t,x,z]of[['크림 분수',0,9.500],['스무디샵',shop.x,shop.z+9],['포토부스',PB.x+1,PB.z+5.200],['올리브영',TK.x-4,TK.z-3.200],['비행기',8.500,38]]){g.lineWidth=6;g.strokeStyle='#fff6f4';g.strokeText(t,X(x),X(z));g.fillStyle='#6e2348';g.fillText(t,X(x),X(z))}
  for(const o of WE.list){g.beginPath();g.arc(X(o.x),X(o.z),10,0,TAU);g.fillStyle='#fff';g.fill();g.beginPath();g.arc(X(o.x),X(o.z),7,0,TAU);g.fillStyle='#8a6cc8';g.fill()}arrow(g,X(S.x),X(min(S.z,40)),1.900)}
/* the strawberry over the smoothie shop, for whoever has not started there yet */
function pin(vp,top){const e=$('spin'),x=shop.x,y=shop.y+7,z=shop.z,cw=vp[3]*x+vp[7]*y+vp[11]*z+vp[15],cx=((vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/cw+1)*innerWidth/2,cy=(1-(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/cw)*innerHeight/2,on=!top&&S.view==='walk'&&!DR.on&&!SM.on&&!GF.open&&!WI.on&&$('tag').hidden&&cw>1&&cx>30&&cx<innerWidth-30&&cy>90&&cy<innerHeight*.6&&!(cx<150&&cy<230)&&!(cx>innerWidth-80&&cy<150)&&hypot(S.x-x,S.z-z)>9;if(e.hidden===on)e.hidden=!on;if(on)e.style.transform=`translate(${cx-26}px,${cy-73}px)`}
'''+s[j:]
r("last=t;step(dt);render();","last=t;step(dt);render();miniMap(t);")
r("$('fps').textContent=","document.body.classList.toggle('night',SKY.tone.dark>.35);$('fps').textContent=")
r("  {GF.step(0);DR.signs(","  pin(vp,top);if(DR.on)DR.spots(vp);\n  {GF.step(0);DR.signs(")
# --- the dressing room: only the character, in front of a picture of the room that keeps its size and floor with the character
r("const seen=(x,z,r)=>{if(top||!O.cull)return true;","const room=DR.on&&!studio,seen=(x,z,r)=>{if(room)return false;if(top||!O.cull)return true;")
r("  for(const p of parts){if(p.truck&&!TK.on)continue;","  if(!room)for(const p of parts){if(p.truck&&!TK.on)continue;")
r("gl.uniform1f(mesh.u.gloss,0);draw(AP.c);if(AP.on&&","gl.uniform1f(mesh.u.gloss,0);if(!room)draw(AP.c);if(AP.on&&")
r("  SM.opaque();gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.12);[tree,far,mound,bench,lamp].forEach(draw);","  if(!room)SM.opaque();gl.uniform1i(mesh.u.mode,0);gl.uniform1f(mesh.u.gloss,.12);if(!room)[tree,far,mound,bench,lamp].forEach(draw);")
r("gl.bindVertexArray(none);use(ground,vp,e,fog);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);\n  if(!top){use(sky","gl.bindVertexArray(none);if(room){const f=i=>vp[i]*S.x+vp[8+i]*S.z+vp[12+i],q=f(3),x=f(0)/q,y=f(1)/q,q1=q+vp[7],m=(f(1)+vp[5])/q1-y;use(backdrop,vp,e,0);gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,roomTex);gl.uniform1i(backdrop.u.pic,11);gl.uniform4f(backdrop.u.at,x,y,m,as);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);gl.activeTexture(gl.TEXTURE0)}else{use(ground,vp,e,fog);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}\n  if(!top&&!room){use(sky")
r("if(shopOn)partsOf(true);SM.glass();","if(shopOn)partsOf(true);if(!room)SM.glass();")
r("gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);","if(!room)gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ns);")
r("  if(!top){gl.bindVertexArray(hv);use(halo","  if(!top&&!room){gl.bindVertexArray(hv);use(halo")
r("  if(!top&&!still){gl.bindVertexArray(none);use(flake","  if(!top&&!still&&!room){gl.bindVertexArray(none);use(flake")
# the plain shorts are tucked in under the hoodie too, as they are under the jacket
r("k==='bot'&&l.top===12&&l.bot===12?'SuitBot'","k==='bot'&&(l.top===12||l.top===5)&&l.bot===12?'SuitBot'")
# printed hoodies: the folds keep a light, warm shade of the cloth instead of grey and brown
r("else{int i=int(K1.w-20.5)*5;vec4 hem=","else{m=mix(vec3(1.,.985,.965),K2/.93,.42);float S=mix(1.,K2.r/.86,.42);int i=int(K1.w-20.5)*5;vec4 hem=")
r("if(K1.w>59.5){if(on){","if(K1.w>59.5){m=mix(vec3(1.,.985,.965),K2/.93,.42);if(on){")
r("vec2(0.,px*2.38)).rgb;at=int(K1.y+.5);","vec2(0.,px*2.38)).rgb;at=int(K1.y+.5);if(at==23&&Dy<1)c=pow(c,vec3(.55,.78,.72));") # the pink checks
r("c=hem.rgb*K2.r/.86;","c=hem.rgb*S;");r("c=hd*K2.r/.86;","c=hd*S;");r("c=sl.rgb*K2.r/.86;","c=sl.rgb*S;");r("{c=hd*K2;kind=6.;}","{c=hd*m;kind=6.;}")
r("const flake=prog(","""const backdrop=prog(`out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,.99999,1);}`,`in vec2 q;uniform sampler2D pic;uniform vec4 at;out vec4 o;void main(){vec2 m=(q-at.xy)/at.z;m.x*=at.w;vec2 u=vec2(300.+m.x*195.,600.-m.y*195.)/vec2(595.,820.);u.y=max(u.y,.002);o=vec4(texture(pic,u).rgb,1);vec2 s=(m-vec2(0.,.035))/vec2(.40,.115);o.rgb*=mix(vec3(1),vec3(.90,.70,.78),smoothstep(1.,.15,length(s)));}`);
const roomTex=gl.createTexture();{const put=i=>{gl.activeTexture(gl.TEXTURE11);gl.bindTexture(gl.TEXTURE_2D,roomTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);if(i)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([243,150,178,255]));for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT]]/* a wide screen sees the hall go on */)gl.texParameteri(gl.TEXTURE_2D,k,v);gl.activeTexture(gl.TEXTURE0)},i=new Image;put();i.onload=()=>put(i);if(!studio)i.src='ui/room-2.webp'}
const flake=prog(""")
open(d+'/index.html','w').write(s)
m=open(d+'/mission-18.js').read();m=re.sub(r'font:400 (\d+)px/([\d.]+(?:px)?) Jua,sans-serif',r'font:750 \1px/\2 Pretendard,sans-serif',m);assert 'Jua' not in m,m[m.index('Jua')-80:m.index('Jua')+40];open(d+'/mission-18.js','w').write(m)
