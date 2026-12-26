/* Character creation: face, hair, clothes, and accessories (the only tab with a second row). Shown on entry and from the 꾸미기 button. */
window.setupDress=c=>{
const{S,still,chrome}=c,{min,max,tan,atan,sin,cos,PI,exp}=Math,h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),KEEP=[-1,0,0];
const SKIN=[['밝은','#fdd8cd'],['복숭아','#f8c9b2'],['베이지','#e9b592'],['구릿빛','#c98d68'],['초콜릿','#94603f']];
const EYE=[['분홍',''],['보라','#8b5cc4'],['파랑','#4f8fd6'],['초록','#4fa57a'],['갈색','#96603f']];
const HAIR=['긴 웨이브','짧은 곱슬','땋은 머리'];
const HUE=[['딸기 핑크',[1,.515,.62],'#f58aa2'],['솜사탕',[.97,.74,.83],'#f7bdd3'],['라벤더',[.86,.70,.93],'#dbb3ec'],['하늘',[.66,.80,.96],'#a9ccf4'],['바나나',[.99,.87,.56],'#fbdd8c'],['밀크',[.98,.93,.86],'#f8ecdb'],['초코',[.62,.43,.37],'#9c6c5d'],['블랙',[.40,.34,.38],'#5b4d56']];
/* top colour, top pattern, its ink, skirt colour, pattern, ink, ribbon + bag, shoes. '' keeps the original paint */
/* name, cloth, pattern, second colour, ribbon and heart */
const TOP=[['딸기 니트','#fff0e2','0','',''],['바나나 줄무늬 니트','#ffd96f','1','#fff6dc','#e79a3c'],['밀크 하트 니트','#fff6ee','3','#f79cb0','#6fa4dc'],['블루베리 도트 니트','#c9aee8','2','#ffffff','#7d5bc0'],['초코 니트','#a87460','0','','#fff0e2'],['별 후드','','0','','#d8436f'],['파자마 세트','','0','','#f58aa2'],['하트 파자마','','0','','#d8436f'],['바나나 줄무늬 파자마','','0','','#e79a3c'],['하늘 체크 파자마','','0','','#f58aa2']];
/* name, cloth, pattern, second colour, the shoes that go with it */
const BOT=[['딸기 벌룬 치마','#ff9db1','0','',''],['딸바 마블 치마','#f79cb0','4','#ffd96f','#ffd96f'],['바나나 도트 치마','#fff0e2','2','#ffc94a','#ffc94a'],['하늘 벌룬 치마','#a6cdf0','0','','#a6cdf0'],['블루베리 체크 치마','#a98add','5','#ffffff','#c9aee8'],['초코 체크 치마','#f79cb0','5','#fff0e2','#8a5a48'],['프릴 치마','','0','','#d8436f'],['파자마 세트','','0','','#f58aa2'],['하트 파자마','','0','','#d8436f'],['바나나 줄무늬 파자마','','0','','#ffd96f'],['하늘 체크 파자마','','0','','#a6cdf0']];
/* accessories. free: takes a colour. tint: the colour it has by itself ('' follows the outfit) */
const HEAD=[['없음'],['딸기 핀'],['별 핀',[.83,.24,.42]],['리본',[1,.96,.92]],['수면 안대',[1,.816,.784]]],BAG=[['없음'],['입술 가방',[1,.45,.55]],['하트 가방',[1,.84,.97]],['달 가방',[1,.86,.64]]],SHOE=[['통굽 구두',''],['구름 슬리퍼',[1,1,1]],['하트 부츠',[.788,.659,.941]]],HAND=[['없음'],['스무디 컵',''],['딸기'],['바나나']];
const COL=HUE.map(h=>[h[0],h[2]]),LISTS={skin:SKIN,eye:EYE,hair:HAIR,hue:HUE,top:TOP,topc:COL,bot:BOT,botc:COL,head:HEAD,headc:COL,bag:BAG,bagc:COL,shoe:SHOE,shoec:COL,hand:HAND,handc:COL,topp:COL,botp:COL};
const DEF={skin:0,eye:0,hair:0,hue:0,top:0,topc:-1,bot:0,botc:-1,head:1,headc:-1,bag:1,bagc:-1,shoe:0,shoec:-1,hand:1,handc:-1,topp:-1,botp:-1},ORDER=Object.keys(DEF);
/* a look from this browser or from another visitor: anything out of range becomes the default */
const good=(k,v)=>Number.isInteger(v)&&v>=(DEF[k]<0?-1:0)&&v<LISTS[k].length?v:DEF[k];
/* the pajamas are one set: top and skirt always come together */
const SET={top:6,bot:7},isSet=(k,v)=>v>=SET[k],pair=l=>{if((isSet('top',l.top)||isSet('bot',l.bot))&&l.bot!==l.top+1){if(isSet('top',l.top))l.bot=l.top+1;else l.top=l.bot-1;l.botc=l.topc;l.botp=l.topp}return l};
/* pajamas: pattern (3 hearts, 5 gingham, 6 upright stripes), then cloth, pattern and trim colours. Colours by number are COL, then EXTRA; trim 0 keeps the pink it is made with */
const EXTRA=['#fff4e8','#f26b8c','#db4573','#7a4f45','#faa8bd'],PJ={6:[0,[1,.955,.925],0,0],7:[3,[1,.955,.925],9,11],8:[6,[1,.86,.48],8,12],9:[5,[.66,.82,.97],8,10]};
/* another cloth colour brings a pattern and a trim that go with it */
const PJINK=[8,9,8,8,8,9,12,8],PJTRIM=[9,11,9,10,12,10,9,13];
let keep={top:0,bot:0};
let L={...DEF};const D={on:false,L};/* everyone comes in wearing the plain outfit; only a gift link brings another */
const css=document.createElement('style');css.textContent=`
body.dress .top,body.dress .bar,body.dress .side,body.dress #joy,body.dress #quest,body.dress #mi,body.dress #go,body.dress #tag,body.dress #stop,body.dress #tp{display:none!important}
#dr{position:fixed;left:0;right:0;bottom:0;height:46%;min-height:344px;max-height:420px;background:#fffafc;border-radius:26px 26px 0 0;padding:12px 14px calc(12px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;max-width:620px;margin:auto}
#dr[hidden],#drh[hidden]{display:none}#drh{position:fixed;left:0;right:0;top:16px;text-align:center;pointer-events:none;font:400 24px/1.2 Jua,sans-serif}#drh span{display:inline-block;background:var(--card);border-radius:18px;padding:9px 20px}
#dr .tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;background:var(--soft);border-radius:18px;padding:4px}#dr .tabs button,#dr .subs button{padding:0;background:none;border-radius:14px;font:400 18px/1 Jua,sans-serif;min-height:44px}#dr .tabs button[aria-selected=true]{background:#fff;color:var(--berry)}
#dr .subs{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}#dr .subs[hidden]{display:none}#dr .subs button{font-size:16px;background:var(--soft)}#dr .subs button[aria-selected=true]{background:var(--berry);color:#fff}
#dr .opts{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:8px}#dr h2{font-size:14px;font-weight:600;margin:0 4px -4px}
#dr .car{flex:1;min-height:0;max-height:132px;display:grid;grid-template-columns:44px 1fr 44px;gap:4px;align-items:center}#dr .car>button{width:44px;height:44px;min-height:0;padding:0;border-radius:50%;background:var(--soft);display:grid;place-items:center}#dr .car svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}#dr .car>button:disabled{opacity:.35}
#dr .strip{height:100%;display:flex;gap:10px;overflow-x:auto;touch-action:pan-x;overscroll-behavior:contain;scroll-snap-type:x proximity;scrollbar-width:none;padding:4px}#dr .strip::-webkit-scrollbar{display:none}
#dr .card{background:#fdeff4;box-shadow:none;height:100%;min-height:0;aspect-ratio:1;flex:none;padding:0;border-radius:18px;scroll-snap-align:center;display:grid;place-items:center;overflow:hidden}#dr .card canvas{width:100%;height:100%;display:block}#dr .card svg{width:34px;height:34px;fill:none;stroke:#c9a3b4;stroke-width:2.5;stroke-linecap:round}
#dr .card[aria-pressed=true]{outline:3px solid var(--berry);outline-offset:0;background:#fdeff4}
#dr .row{display:grid;grid-template-columns:repeat(8,1fr);justify-items:center}#dr .row.five{grid-template-columns:repeat(5,1fr)}#dr .sw{width:100%;max-width:48px;height:44px;min-height:0;padding:0;background:none;display:grid;place-items:center}#dr .sw i{width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1px #5b2b4526}#dr .sw[aria-pressed=true] i{box-shadow:inset 0 0 0 1px #5b2b4526,0 0 0 3px #fffafc,0 0 0 6px var(--berry)}
#dr .duo b{display:none}#dr .duo.ink{display:none}#dr.two{height:calc(46% + 40px);min-height:384px;max-height:460px}#dr.two .opts{gap:3px}#dr.two .duo{display:grid;grid-template-columns:34px 1fr;align-items:center}#dr.two .duo b{display:block;font:400 15px/1 Jua,sans-serif;color:var(--berry)}#dr .end{display:flex;gap:8px}#dr .end .ok{flex:1}#dr .end [hidden]{display:none}#dr .end button{min-height:50px;font:400 19px/1 Jua,sans-serif;background:var(--soft)}#dr .end .ok{background:var(--berry);color:#fff}#dr button:focus-visible{outline:3px solid var(--ink)}
@media(min-aspect-ratio:1/1){#dr,#dr.two{left:auto;right:14px;top:14px;bottom:14px;height:auto;max-height:560px;min-height:0;width:min(46vw,380px);border-radius:26px}#drh{right:min(46vw,380px)}}
@media(max-height:480px){#dr{gap:6px;padding:10px 12px;max-height:none}#dr .end button{min-height:44px}#drh{font-size:18px;top:10px}}`;document.head.append(css);
const box=document.createElement('div'),head=document.createElement('div');box.id='dr';head.id='drh';box.hidden=head.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','캐릭터 꾸미기');head.innerHTML='<span>내 캐릭터를 꾸며요</span>';
const TABS=['얼굴','머리','옷','소품'],SUBS={2:[['상의','top'],['하의','bot']],3:[['머리장식','head'],['가방','bag'],['신발','shoe'],['손소품','hand']]},at={2:0,3:0};let tab=0,dirty=[];
const tabs=(c,l,a)=>`<div class="${c}" role="tablist">${l.map((t,i)=>`<button role="tab" data-${a}="${i}">${t}</button>`).join('')}</div>`,arrow=(c,d,t)=>`<button class="${c}" aria-label="${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></button>`;
box.innerHTML=tabs('tabs',TABS,'t')+`<div class="subs" role="tablist"></div><div class="opts"></div><div class="end"><button class="no" hidden>취소</button><button class="rnd">랜덤</button><button class="ok">다 골랐어요</button></div>`;document.body.append(head,box);const Q=q=>box.querySelector(q);
const sw=(k,list,col)=>`<div class="row${list.length<6?' five':''}" data-row="${k}">${list.map((x,i)=>`<button class="sw" data-k="${k}" data-v="${i}" aria-label="${x[0]}"><i style="background:${col(x)}"></i></button>`).join('')}</div>`;
const cards=k=>`<div class="car">${arrow('pv','M15 5l-7 7 7 7','이전')}<div class="strip">${LISTS[k].map((x,i)=>`<button class="card" data-k="${k}" data-v="${i}" aria-label="${Array.isArray(x)?x[0]:x}">${x[0]==='없음'?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M6 18 18 6"/></svg>':'<canvas width="176" height="176"></canvas>'}</button>`).join('')}</div>${arrow('nx','M9 5l7 7-7 7','다음')}</div>`;
const slot=()=>SUBS[tab]?SUBS[tab][at[tab]][1]:['','hair'][tab],paletteOf=k=>k==='hair'?'hue':k+'c',colours=k=>k==='hair'||k==='top'||k==='bot'||LISTS[k][L[k]].length>1;
/* the swatch closest to the colour an item has by itself; shoes match the skirt until a colour is picked */
const NAT={top:[5,4,5,2,6,2,5,5,4,3],bot:[0,1,5,3,2,1,0,5,5,4,3],head:[-1,-1,0,5,1],bag:[-1,0,2,4],shoe:[0,5,2],hand:[-1,0]},SHOES=[0,4,4,3,2,6,0,0,0,4,3];
/* the colour a pattern has by itself; items that are not here have no pattern */
const INK={top:{1:5,2:0,3:5,7:0,8:5,9:5},bot:{1:4,2:4,4:5,5:5,8:0,9:5,10:5}},lead=l=>l.bot===2?l.botp:l.botc; // lead: what the shoes follow
const own=(k,l=L)=>k==='shoe'&&!l.shoe?(lead(l)>=0?lead(l):SHOES[l.bot]):(NAT[k]||[])[l[k]]??-1,ownOf=k=>k==='topp'||k==='botp'?INK[k.slice(0,3)][L[k.slice(0,3)]]??-1:own(k.slice(0,-1)),shown=k=>L[k]>=0||DEF[k]>=0?L[k]:ownOf(k);
const mark=()=>{for(const b of box.querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',shown(b.dataset.k)===+b.dataset.v);const k=slot(),p=k&&Q('[data-row]');if(p)p.style.visibility=colours(k)?'':'hidden';box.classList.toggle('two',!!INK[k]&&L[k] in INK[k])};
const ends=()=>{const t=Q('.strip');if(t){Q('.pv').disabled=t.scrollLeft<4;Q('.nx').disabled=t.scrollLeft>t.scrollWidth-t.clientWidth-4}};
const show=(i,j=at[i])=>{tab=i;const sb=Q('.subs');sb.hidden=!SUBS[i];if(SUBS[i]){at[i]=j;sb.innerHTML=SUBS[i].map((x,n)=>`<button role="tab" data-s="${n}">${x[0]}</button>`).join('')}box.querySelectorAll('[data-t]').forEach((b,n)=>b.setAttribute('aria-selected',n===i));box.querySelectorAll('[data-s]').forEach((b,n)=>b.setAttribute('aria-selected',n===j));const k=slot();
  Q('.opts').innerHTML=k?cards(k)+(INK[k]?'<div class="duo"><b>바탕</b>'+sw(k+'c',COL,x=>x[1])+'</div><div class="duo ink"><b>무늬</b>'+sw(k+'p',COL,x=>x[1])+'</div>':sw(paletteOf(k),COL,x=>x[1])):`<h2>피부색</h2>${sw('skin',SKIN,x=>x[1])}<h2>눈 색</h2>${sw('eye',EYE,x=>x[1]||'#d63c62')}`;mark();
  const t=Q('.strip');if(t){const on=t.children[L[k]];const mid=()=>{if(on&&on.isConnected)t.scrollLeft=on.offsetLeft-t.offsetLeft-(t.clientWidth-on.offsetWidth)/2;ends()};t.onscroll=ends;mid();const s0=t.scrollLeft;requestAnimationFrame(()=>{if(t.scrollLeft===s0)mid()});dirty=[...t.children]}};
const repaint=()=>{const t=Q('.strip');if(t)dirty=[...new Set([...dirty,...[...t.children].filter((b,i)=>slot()==='hair'||i===L[slot()]||b.dataset.c)])]};
const set=(k,v)=>{if(DEF[k]<0&&k!=='shoec'&&v===ownOf(k))v=-1;const same=L[k]===v,other=k==='top'?'bot':k==='bot'?'top':'';if(!same&&other){if(isSet(k,v)){if(!isSet(k,L[k]))keep={top:L.top,bot:L.bot};L[other]=v+(k==='top'?1:-1);L[other+'c']=-1}else if(isSet(k,L[k])){L[other]=keep[other];L[other+'c']=-1}}
  L[k]=v;if(!same&&k+'c' in DEF)L[k+'c']=-1;if(!same&&other)L.topp=k==='top'||isSet('top',L.top)?-1:L.topp,L.botp=k==='bot'||isSet('bot',L.bot)?-1:L.botp;if(isSet('top',L.top)){if(k==='topc'||k==='botc')L.topc=L.botc=v;if(k==='topp'||k==='botp')L.topp=L.botp=v}D.v++;mark();repaint();if((k==='top'||k==='bot')&&!same&&!still)spin=1};
const rnd=()=>{const r=k=>Math.random()*LISTS[k].length|0;for(const k of slot()?[slot()]:['skin','eye']){let v=r(k);for(let i=0;v===L[k]&&i<9;i++)v=r(k);if(v!==L[k])set(k,v)}const t=Q('.strip');t?.children[L[slot()]]?.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'})};
box.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.t)show(+d.t);else if(d.s)show(tab,+d.s);else if(d.k){set(d.k,+d.v);if(b.className==='card')b.scrollIntoView({block:'nearest',inline:'center',behavior:still?'auto':'smooth'})}else if(b.className==='rnd')rnd();else if(b.className==='ok')gift?gift.done({...L}):close();else if(b.className==='no')close();else{const t=Q('.strip');t.scrollBy({left:(b.className==='pv'?-1:1)*t.clientWidth*.8,behavior:still?'auto':'smooth'})}};
let was=null,spin=0,cam=null,ang=0,gift=null,mine=null; // gift: dressing someone else; mine: the player's own look meanwhile
function open(first,g){if(D.on)return;gift=g||null;mine=null;if(gift){mine={...L};Object.assign(L,DEF)}head.firstChild.textContent=gift?gift.title:'내 캐릭터를 꾸며요';Q('.ok').textContent=gift?gift.ok:'다 골랐어요';Q('.no').hidden=!gift;was={x:S.x,z:S.z,face:S.face,yaw:S.yaw,view:S.view,g:S.g,gk:S.gk};if(S.view!=='walk')c.view('walk');Object.assign(S,{x:0,z:14.5,face:0,m:0,g:0,gk:0});D.on=true;cam=null;ang=.12;spin=0;box.hidden=head.hidden=false;document.body.classList.add('dress');show(0,0)}
function close(){if(!D.on)return;D.on=false;box.hidden=head.hidden=true;document.body.classList.remove('dress');Object.assign(S,{x:was.x,z:was.z,face:was.face,yaw:was.yaw});if(was.view!=='walk')c.view(was.view);if(gift){Object.assign(L,mine);gift=mine=null;D.v++}}
D.v=0;D.open=open;D.close=close;D.set=set;
D.step=dt=>{if(dirty.length&&D.shot){const b=dirty.shift(),c=b.querySelector('canvas');if(c&&b.isConnected){const k=b.dataset.k,v=+b.dataset.v,on=L[k]===v,l={...L,[k]:v};if(!on&&k!=='hair'){l[k+'c']=-1;if(INK[k])l[k+'p']=-1}b.dataset.c=on&&(L[k+'c']>=0||L[k+'p']>=0)?1:'';D.shot(c,k,l)}}
  if(spin>0)spin=max(0,spin-dt*1.5);const k=1-spin;S.face=ang+(spin>0?k*k*(3-2*k)*2*PI:0)};
D.turn=dx=>{ang+=dx*.012};
/* stand in front; the panel covers part of the screen, so aim the camera to keep the character in the free part */
D.camera=as=>{const r=box.getBoundingClientRect(),W=innerWidth,H=innerHeight,side=W>H,kv=tan((as<1?1.05:.85)/2),kh=kv*as,top=(side?20:74)/H,free=side?1:r.top/H,wide=side?r.left/W:1,face=tab===0,tall=face?1.42:side?2.4:2.12,mid=face?1.32:.98,g=max(.2,free-top-.02),d=max(tall/(2*kv*g),(L.hair===2?2.1:1.62)/(2*kh*wide)),cy=1-(top+free),cx=wide-1;
  const goal=[d,mid,cy,cx];cam=cam?cam.map((v,i)=>v+(goal[i]-v)*(still?1:.16)):goal;const[D0,m,y,x]=cam,ey=1.15,p=atan((m-ey)/D0)-atan(y*kv),w=PI+atan(x*kh),e=[S.x,ey,S.z+D0];return[e,[e[0]+sin(w)*cos(p),ey+sin(p),e[2]+cos(w)*cos(p)]]};
D.pack=()=>ORDER.map(k=>L[k]);D.clean=a=>pair(Object.fromEntries(ORDER.map((k,i)=>[k,good(k,Array.isArray(a)?a[i]:null)])));
/* a look as a short code for a link, one letter for each part */
D.codeOf=l=>ORDER.map(k=>(l[k]+1).toString(36)).join('');D.lookOf=t=>/^[0-9a-z]+$/.test(t)&&t.length===ORDER.length?D.clean([...t].map(x=>parseInt(x,36)-1)):null;
const deep=(c,k=.80)=>c.map((v,i)=>v*[k,k*.92,k*.96][i]);
D.paint=(L=D.L)=>{const t=TOP[L.top],b=BOT[L.bot],q=x=>x?h(x):KEEP,p={skin:h(SKIN[L.skin][1]),eye:q(EYE[L.eye][1]),top:q(t[1]),tink:q(t[3]),acc:q(t[4]),skirt:q(b[1]),sink:q(b[3]),shoe:q(b[4]),cup:KEEP,pat:[+t[2],+b[2]],hide:[2,[0,.165,9][L.shoe],0,isSet('top',L.top)?7:(L.top===5?1:0)+(L.bot===6?2:0)]};
  const ink=(k,i)=>L[k+'p']>=0&&i in INK[k]?h(COL[L[k+'p']][1]):null,ti=ink('top',L.top),bi=ink('bot',L.bot);if(L.topc>=0){const c=h(COL[L.topc][1]);p.acc=deep(c,.86);p.top=c}if(ti){p.tink=ti;p.acc=deep(ti,.86)}
  if(L.botc>=0&&!isSet('bot',L.bot)){const c=h(COL[L.botc][1]);if(L.bot!==2)p.shoe=c;p.skirt=c}if(bi){p.sink=bi;if(L.bot===2)p.shoe=bi}
  p.bag=L.bagc>=0?h(COL[L.bagc][1]):p.acc;if(L.shoec>=0)p.shoe=h(COL[L.shoec][1]);if(L.handc>=0)p.cup=h(COL[L.handc][1]);return p};
/* the colour an accessory is multiplied with */
D.INKS=[...COL.map(c=>h(c[1])),...EXTRA.map(h)];
/* the whole part of a pajama tint says which pattern, which pattern colour and which trim (patch9.py reads them) */
const pj=l=>{const[kind,cloth,ink,trim]=PJ[l.top],c=l.topc;return(c>=0?h(COL[c][1]):cloth).map((v,i)=>v+2*[kind,kind?(l.topp>=0?l.topp:c>=0?PJINK[c]:ink):0,c>=0?PJTRIM[c]:trim][i])};
D.tint=(k,l)=>(k==='top'||k==='bot')&&isSet('top',l.top)?pj(l):k==='top'||k==='bot'?(l[k+'c']>=0?h(COL[l[k+'c']][1]):k==='top'?[.80,.67,.93]:[.86,.27,.45]):l[k+'c']>=0&&LISTS[k][l[k]][1]?h(COL[l[k+'c']][1]):LISTS[k][l[k]][1]||[1,1,1];
D.hue=(l=L)=>HUE[l.hue][1];D.SKIN=SKIN;D.HUE=HUE;D.LISTS=LISTS;D.show=show;
return D};
