/* Character creation: skin, eyes, hair and clothes. Shown on entry and from the 꾸미기 button. */
window.setupDress=c=>{
const{S,still,chrome}=c,{min,max,tan,atan,sin,cos,PI,exp}=Math,h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255),KEEP=[-1,0,0];
const SKIN=[['밝은','#fdd8cd'],['복숭아','#f8c9b2'],['베이지','#e9b592'],['구릿빛','#c98d68'],['초콜릿','#94603f']];
const EYE=[['분홍',''],['보라','#8b5cc4'],['파랑','#4f8fd6'],['초록','#4fa57a'],['갈색','#96603f']];
const HAIR=['긴 웨이브','짧은 곱슬','땋은 머리'];
const HUE=[['딸기 핑크',[1,.515,.62],'#f58aa2'],['솜사탕',[.97,.74,.83],'#f7bdd3'],['라벤더',[.86,.70,.93],'#dbb3ec'],['하늘',[.66,.80,.96],'#a9ccf4'],['바나나',[.99,.87,.56],'#fbdd8c'],['밀크',[.98,.93,.86],'#f8ecdb'],['초코',[.62,.43,.37],'#9c6c5d'],['블랙',[.40,.34,.38],'#5b4d56']];
const INK=[['밀크','#fff0e2'],['딸기','#f79cb0'],['체리','#dd4f70'],['바나나','#ffd96f'],['민트','#a5dcc4'],['하늘','#a6cdf0'],['라벤더','#c9aee8'],['초코','#a87460']];
/* top colour, top pattern, its ink, skirt colour, pattern, ink, ribbon + bag, shoes. '' keeps the original paint */
const FIT=[['딸기 니트','','0','','','0','','',''],['딸바 마블','#fff0e2','0','','#f79cb0','4','#ffd96f','#f0708e','#ffd96f'],['바나나 줄무늬','#ffd96f','1','#fff6dc','#fff0e2','2','#ffc94a','#e79a3c','#ffc94a'],['밀크 하트','#fff6ee','3','#f79cb0','#a6cdf0','0','','#6fa4dc','#a6cdf0'],['블루베리 체크','#c9aee8','2','#ffffff','#a98add','5','#ffffff','#7d5bc0','#c9aee8'],['초코 체크','#a87460','0','','#f79cb0','5','#fff0e2','#fff0e2','#8a5a48']];
const DEF={skin:0,eye:0,hair:0,hue:0,fit:0,top:-1,skirt:-1};let L={...DEF};const D={on:false,L};
try{const v=JSON.parse(localStorage.getItem('village-look-3')||'null');if(v)for(const k in DEF)if(Number.isInteger(v[k]))L[k]=v[k]}catch(e){}
for(const[k,a]of[['skin',SKIN],['eye',EYE],['hair',HAIR],['hue',HUE],['fit',FIT],['top',INK],['skirt',INK]])if(L[k]>=a.length||L[k]<(DEF[k]<0?-1:0))L[k]=DEF[k];
const css=document.createElement('style');css.textContent=`
body.dress .top,body.dress .bar,body.dress .side,body.dress #joy,body.dress #quest,body.dress #mi,body.dress #go,body.dress #tag,body.dress #stop,body.dress #tp{display:none!important}
#dr{position:fixed;left:0;right:0;bottom:0;height:48%;min-height:340px;background:#fffafc;border-radius:26px 26px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;max-width:620px;margin:auto}
#dr[hidden],#drh[hidden]{display:none}#drh{position:fixed;left:0;right:0;top:16px;text-align:center;pointer-events:none;font:400 24px/1.2 Jua,sans-serif}#drh span{display:inline-block;background:var(--card);border-radius:18px;padding:9px 20px}
#dr .tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;background:var(--soft);border-radius:18px;padding:5px}#dr .tabs button{background:none;border-radius:14px;font:400 18px/1 Jua,sans-serif}#dr .tabs button[aria-selected=true]{background:#fff}
#dr .opts{flex:1;overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain}#dr h2{font-size:14px;font-weight:600;margin:0 5px 3px}#dr .row{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 9px;padding:5px}
#dr .sw{width:44px;height:44px;padding:0;border-radius:50%;box-shadow:inset 0 0 0 1px #5b2b4526}#dr .sw[aria-pressed=true],#dr .fit[aria-pressed=true]{outline:3px solid var(--berry);outline-offset:2px}
#dr .chip{background:var(--soft)}#dr .chip[aria-pressed=true]{background:var(--berry)}
#dr .fits{display:grid;grid-template-columns:repeat(3,1fr)}#dr .fit{display:grid;justify-items:center;gap:5px;padding:9px 4px;font-size:13px;background:#fdeff4;color:var(--ink)}#dr .fit i{display:block;width:34px;height:15px}#dr .fit i:first-child{border-radius:8px 8px 3px 3px}#dr .fit i:last-of-type{width:44px;height:15px;border-radius:4px 4px 10px 10px;margin-top:-4px}
#dr .end{display:grid;grid-template-columns:auto 1fr;gap:8px}#dr .end button{min-height:54px;font:400 19px/1 Jua,sans-serif;background:var(--soft)}#dr .end .ok{background:var(--berry);color:#fff}#dr button:focus-visible{outline:3px solid var(--ink)}
@media(min-aspect-ratio:1/1){#dr{left:auto;right:14px;top:14px;bottom:14px;height:auto;min-height:0;width:min(46vw,380px);border-radius:26px}#drh{right:min(46vw,380px)}}
@media(max-height:480px){#dr{gap:8px;padding:10px 12px}#dr .end button{min-height:46px}#drh{font-size:18px;top:10px}}`;document.head.append(css);
const box=document.createElement('div'),head=document.createElement('div');box.id='dr';head.id='drh';box.hidden=head.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-label','캐릭터 꾸미기');head.innerHTML='<span>내 캐릭터를 꾸며요</span>';
const TABS=['얼굴','머리','옷'];let tab=0;
box.innerHTML=`<div class="tabs" role="tablist">${TABS.map((t,i)=>`<button role="tab" data-t="${i}">${t}</button>`).join('')}</div><div class="opts"></div><div class="end"><button class="rnd">랜덤</button><button class="ok">시작하기</button></div>`;document.body.append(head,box);
const sw=(k,list,col)=>`<div class="row">${list.map((x,i)=>`<button class="sw" data-k="${k}" data-v="${i}" aria-label="${x[0]}" title="${x[0]}" style="background:${col(x)}"></button>`).join('')}</div>`;
const dot=(a,p,b,d)=>{a=a||d;b=b||'#f79cb0';return p==='1'?`repeating-linear-gradient(${a} 0 4px,${b} 4px 7px)`:p==='5'?`repeating-linear-gradient(90deg,${b}99 0 5px,transparent 5px 10px),repeating-linear-gradient(${b}99 0 5px,transparent 5px 10px),${a}`:p==='4'?`linear-gradient(100deg,${a} 25%,#fff6ee 40%,${b} 55%,${a} 80%)`:p==='0'?a:`radial-gradient(circle,${b} 30%,transparent 34%) 0 0/9px 8px,${a}`};
const html=[()=>`<h2>피부색</h2>${sw('skin',SKIN,x=>x[1])}<h2>눈 색</h2>${sw('eye',EYE,x=>x[1]||'#d63c62')}`,
  ()=>`<h2>머리 모양</h2><div class="row">${HAIR.map((x,i)=>`<button class="chip" data-k="hair" data-v="${i}">${x}</button>`).join('')}</div><h2>머리색</h2>${sw('hue',HUE,x=>x[2])}`,
  ()=>`<div class="row fits">${FIT.map((x,i)=>`<button class="fit" data-k="fit" data-v="${i}"><i style="background:${dot(x[1],x[2],x[3],'#fff0e2')}"></i><i style="background:${dot(x[4],x[5],x[6],'#f79cb0')}"></i>${x[0]}</button>`).join('')}</div><h2>니트 색</h2>${sw('top',INK,x=>x[1])}<h2>치마 색</h2>${sw('skirt',INK,x=>x[1])}`];
const mark=()=>{for(const b of box.querySelectorAll('[data-k]'))b.setAttribute('aria-pressed',L[b.dataset.k]===+b.dataset.v)};
const show=i=>{tab=i;box.querySelectorAll('[data-t]').forEach((b,j)=>b.setAttribute('aria-selected',j===i));const o=box.querySelector('.opts');o.innerHTML=html[i]();o.scrollTop=0;mark()};
const set=(k,v)=>{if((k==='top'||k==='skirt')&&L[k]===v)v=-1;L[k]=v;if(k==='fit')L.top=L.skirt=-1;D.v++;mark();spin=max(spin,k==='fit'&&!still?1:0)};
box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t)show(+b.dataset.t);else if(b.dataset.k)set(b.dataset.k,+b.dataset.v);
  else if(b.className==='rnd'){const r=a=>Math.random()*a.length|0;Object.assign(L,{skin:r(SKIN),eye:r(EYE),hair:r(HAIR),hue:r(HUE),fit:r(FIT),top:-1,skirt:-1});mark()}else close()};
let was=null,spin=0,cam=null,ang=0;
function open(first){if(D.on)return;was={x:S.x,z:S.z,face:S.face,yaw:S.yaw,view:S.view,g:S.g,gk:S.gk};if(S.view!=='walk')c.view('walk');Object.assign(S,{x:0,z:14.5,face:0,m:0,g:0,gk:0});D.on=true;cam=null;ang=.12;spin=0;box.hidden=head.hidden=false;document.body.classList.add('dress');box.querySelector('.ok').textContent=first?'시작하기':'다 골랐어요';show(first?0:2)}
function close(){if(!D.on)return;D.on=false;box.hidden=head.hidden=true;document.body.classList.remove('dress');Object.assign(S,{x:was.x,z:was.z,face:was.face,yaw:was.yaw});if(was.view!=='walk')c.view(was.view);try{localStorage.setItem('village-look-3',JSON.stringify(L))}catch(e){}}
D.v=0;D.open=open;D.close=close;D.set=set;
D.step=dt=>{if(spin>0)spin=max(0,spin-dt*1.5);const k=1-spin;S.face=ang+(spin>0?k*k*(3-2*k)*2*PI:0)};
D.turn=dx=>{ang+=dx*.012};
/* stand in front; the panel covers part of the screen, so aim the camera to keep the character in the free part */
D.camera=as=>{const r=box.getBoundingClientRect(),W=innerWidth,H=innerHeight,side=W>H,kv=tan((as<1?1.05:.85)/2),kh=kv*as,top=(side?20:74)/H,free=side?1:r.top/H,wide=side?r.left/W:1,face=tab<2,tall=face?1.42:side?2.4:2.12,mid=face?1.32:.98,g=max(.2,free-top-.02),d=max(tall/(2*kv*g),(L.hair===2?2.1:1.62)/(2*kh*wide)),cy=1-(top+free),cx=wide-1;
  const goal=[d,mid,cy,cx];cam=cam?cam.map((v,i)=>v+(goal[i]-v)*(still?1:.16)):goal;const[D0,m,y,x]=cam,ey=1.15,p=atan((m-ey)/D0)-atan(y*kv),w=PI+atan(x*kh),e=[S.x,ey,S.z+D0];return[e,[e[0]+sin(w)*cos(p),ey+sin(p),e[2]+cos(w)*cos(p)]]};
/* another visitor's look arrives as a list in this order; anything out of range becomes the default */
const ORDER=['skin','eye','hair','hue','fit','top','skirt'],SIZE=[SKIN,EYE,HAIR,HUE,FIT,INK,INK].map(a=>a.length);
D.pack=()=>ORDER.map(k=>L[k]);D.clean=a=>Object.fromEntries(ORDER.map((k,i)=>{const v=Array.isArray(a)?a[i]:null;return[k,Number.isInteger(v)&&v>=(DEF[k]<0?-1:0)&&v<SIZE[i]?v:DEF[k]]}));
D.paint=(L=D.L)=>{const f=FIT[L.fit],q=x=>x?h(x):KEEP,t=L.top<0?f[1]:INK[L.top][1],s=L.skirt<0?f[4]:INK[L.skirt][1];
  return{skin:h(SKIN[L.skin][1]),eye:q(EYE[L.eye][1]),top:q(t),tink:q(f[3]),skirt:q(s),sink:q(f[6]),acc:q(f[7]),shoe:q(f[8]),pat:[+f[2],+f[5]]}};
D.hue=(l=L)=>HUE[l.hue][1];D.SKIN=SKIN;D.FIT=FIT;D.INK=INK;D.HUE=HUE;
return D};
