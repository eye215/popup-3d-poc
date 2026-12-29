/* The Olive Young truck: three buttons when you walk up to it, dressing a character for a friend, the picture of the finished kit,
   sending it, and putting the kit on when a friend opens the link. The link carries the outfit code and optional nickname. */
window.setupGift=({S,DR,TK,SM,act,picture,still,landGift})=>{
/* ---- settings ---- */
const LINKS={coupon:'https://www.oliveyoung.co.kr/',kakao:'5ce09d09145161a78a6de6bd6c503200'}; // coupon: where 쿠폰 받기 goes. kakao: the JavaScript key (a public one) of a Kakao app that allows this address
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},$=i=>document.getElementById(i);
const css=el('style');css.textContent=`
@font-face{font-family:Pretendard;font-weight:100 900;src:url('../jjim/minigames/smoothie-experience/fonts/pretendard.woff2') format('woff2');font-display:swap}

#parcel{inset:0;margin:0;padding:0;border:0;width:100%;height:100dvh;max-width:none;max-height:none;overflow:auto;color:white;background:#8e7cbe url('kit/arrival-sky.webp') center/cover no-repeat;text-align:center;font:500 16px/1.4 Pretendard,sans-serif}
#parcel::backdrop{background:#8e7cbe}
#parcel[open]{display:grid;place-items:center}
#parcel .letter{width:min(94vw,60dvh,460px);display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:clamp(12px,4dvh,34px);padding:16px 0}
#parcel header{width:min(92vw,450px);text-shadow:0 2px 16px #42255980}
#parcel .brand{font:500 16px/1.2 Pretendard,sans-serif;letter-spacing:.32em}
#parcel h2{margin:10px 0 0;font:700 clamp(23px,6.5vw,32px)/1.3 Pretendard,sans-serif;letter-spacing:-.035em;word-break:keep-all}
#parcel .present{position:relative;width:100%;aspect-ratio:1216/1293;perspective:760px}
#parcel .case-lid{position:absolute;inset:0;z-index:2;transform-origin:50% 22%;transform-style:preserve-3d}
#parcel .case-lid img,#parcel .name-tag{backface-visibility:hidden}
#parcel .case-lid img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 18px 20px #43214a55)}
#parcel .name-tag{position:absolute;right:10%;top:20%;max-width:38%;padding:.45em .8em .45em 1em;border-radius:.35em;background:#fff1e7;color:#802749;box-shadow:0 4px 8px #66203f55;transform-origin:12% 0;transform:rotate(-12deg);font-size:clamp(10px,3vw,15px);font-weight:750}
#parcel .name-tag::before{content:'✈';margin-right:.35em;color:#b23865}
#parcel .unwrap{position:absolute;z-index:3;left:51.4%;top:83%;transform:translate(-50%,-50%);width:64px;height:64px;padding:0;border:0;border-radius:50%;background:transparent;box-shadow:none;touch-action:manipulation}
#parcel .unwrap::after{content:"";position:absolute;inset:22%;border-radius:50%;box-shadow:0 0 18px 5px #ffc4ef;opacity:0;pointer-events:none}
#parcel .unwrap:focus-visible{outline:2px solid white;outline-offset:3px}
#parcel .open-action,#parcel .wear{width:min(100%,310px);min-height:50px;padding:8px 18px;border:1px solid #fff;border-radius:30px;background:#fff5fa;color:#812149;box-shadow:0 12px 32px #63377338;font:700 16px Pretendard,sans-serif}
#parcel h2:focus{outline:none}
#parcel :focus-visible{outline:2px solid white;outline-offset:4px}
#parcel button:disabled{cursor:wait}
#parcel [hidden]{display:none!important}
#parcel .case-well{position:absolute;inset:22% 3% 0;border-radius:12% 12% 11% 11%;padding:4.5%;
  background:linear-gradient(135deg,#fff1f3,#ee90b5 42%,#ad376e 94%);
  border:2px solid #ffe0dd;box-shadow:inset 0 0 0 4px #f8a9ca,inset 0 0 0 7px #ac376b,0 7px 0 #b14678,0 20px 38px #4c285b70;
  box-sizing:border-box;transform:rotateX(-8deg)}
#parcel .well-content{position:relative;width:auto;max-width:100%;height:100%;aspect-ratio:1216/1293;margin:auto;background:#af4777;border-radius:9%;box-shadow:inset 0 3px 16px #662342a6}
#parcel .kit-tray{display:block;width:100%;height:100%;object-fit:contain;border-radius:9%;box-shadow:0 5px 8px #95385e85}
#parcel .case-lining{position:absolute;inset:18% 2% 2%;border-radius:11%;border:2px solid #ffdeea;box-sizing:border-box;backface-visibility:hidden;
  background:linear-gradient(151deg,#ffdef3ef,#ff8ebac7 48%,#c84c89da);
  box-shadow:inset 0 0 0 4px #ffe8f2, inset 0 0 0 8px #e578a4, inset 0 0 24px #fff5;
  transform:rotateX(180deg)}
#parcel .opened .case-lid{transform:rotateX(-114deg)}
#parcel .opened .case-lid img,#parcel .opened .name-tag{visibility:hidden}
#parcel .case-well.has-art{inset:0;padding:0;border:0;border-radius:0;box-shadow:none;background:none;transform:none;height:auto;margin:auto 0;aspect-ratio:1306/1204}
#parcel .open-shell{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;filter:drop-shadow(0 18px 20px #43214a55)}
#parcel .has-art .well-content{position:absolute;inset:0;width:auto;height:auto;aspect-ratio:auto;background:none;box-shadow:none}
#parcel .has-art .kit-tray{border-radius:0;box-shadow:none;object-fit:fill}
#parcel .present:has(.has-art) .case-lining{display:none}
@media(orientation:landscape) and (max-height:550px){
  #parcel .letter{width:min(94vw,790px);grid-template-columns:52% minmax(0,1fr);gap:16px}
  #parcel header{width:100%;grid-column:2;align-self:end}
  #parcel .present{grid-column:1;grid-row:1/3;width:min(100%,75dvh)}
  #parcel .wear,#parcel .open-action{align-self:start}
}
@media(prefers-reduced-motion:no-preference){
  #parcel[open] .present:not(.opening):not(.opened) .case-lid img{animation:floatCase 4s ease-in-out infinite}
  #parcel[open] .unwrap:not(:disabled)::after{animation:lockGlow 2.8s ease-in-out infinite}
  @keyframes lockGlow{50%{opacity:.62}}
  #parcel[open] .name-tag{animation:swayTag 2.8s ease-in-out infinite}
  #parcel .opening .case-lid{animation:liftLid 1.15s cubic-bezier(.3,.04,.2,1) both}
  #parcel .opening .unwrap{animation:releaseLock .34s ease-out both}
  #parcel .opening .case-well{animation:revealTray 1.15s ease-out both}
  #parcel .opening:has(.has-art) .case-well{animation-name:revealRenderedCase}
  #parcel .opening:has(.has-art) .case-lid{animation-name:liftRenderedLid}
  @keyframes floatCase{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
  @keyframes swayTag{0%,100%{transform:rotate(-12deg)}50%{transform:rotate(-7deg)}}
  @keyframes liftLid{0%,15%{transform:rotateX(0)}80%{transform:rotateX(-120deg)}100%{transform:rotateX(-114deg)}}
  @keyframes releaseLock{50%{filter:brightness(2);transform:translate(-50%,-50%) scale(1.16)}100%{opacity:0}}
  @keyframes liftRenderedLid{
    0%,12%{transform:rotateX(0);opacity:1}
    31%{opacity:1}
    52%,100%{transform:rotateX(-105deg);opacity:0}
  }
  @keyframes revealRenderedCase{
    0%,13%{opacity:0;clip-path:inset(32% 0 0)}
    32%{opacity:1;clip-path:inset(32% 0 0)}
    51%{clip-path:inset(32% 0 0)}
    66%,100%{clip-path:inset(0)}
  }
  @keyframes revealTray{0%,24%{opacity:0}60%{opacity:1}}
}
#near{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:min(360px,calc(100vw - 28px));display:grid;gap:7px}#near[hidden],#kit[hidden],#kit [hidden],#thanks[hidden]{display:none!important}
#near>*{display:flex;align-items:center;justify-content:center;text-align:center;min-height:48px;padding:7px 14px;border-radius:18px;font:400 16px/1.25 Pretendard,sans-serif;word-break:keep-all;text-decoration:none;color:var(--ink);background:#fffafcf2;box-shadow:0 2px 8px #a0406026}#near .main{background:var(--berry);color:#fff}
#near a:focus-visible,#kit :focus-visible{outline:3px solid var(--ink);outline-offset:2px}
/* the sky is the one the friend opens the gift in; --ds-… come from design-system/tokens.css */
#kit{--glass-soft:#ffffff73;--glass-full:#ffffffa6;position:fixed;inset:0;z-index:6;display:grid;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center;gap:12px;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:#b9a6e6 url('kit/arrival-sky.webp') center/cover no-repeat;color:var(--ds-berry-ink);touch-action:manipulation}
#kit .head{width:100%;display:grid;grid-template-columns:44px minmax(0,1fr) 44px;gap:12px;align-items:center}#kit h2{justify-self:center;margin:0;padding:9px 22px;border-radius:99px;background:var(--glass-soft);border:1px solid var(--ds-glass-line);font:var(--ds-title);text-align:center;word-break:keep-all}
#kit svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
#kit .pic{width:100%;height:100%;min-height:0;display:grid;place-items:center}#kit .pic canvas{max-width:100%;max-height:100%;filter:drop-shadow(0 18px 20px #43214a55)}#kit .pic>*{grid-area:1/1}
#kit .packing{z-index:1;box-sizing:border-box;width:min(236px,80%);padding:16px;border-radius:var(--ds-radius-panel,22px);background:#fffafce6;border:1px solid var(--ds-glass-line,#ffffffbf);box-shadow:0 8px 24px #64274926;font:700 18px/1.35 Pretendard,sans-serif;color:var(--ds-berry-ink,#87234d);text-align:center;animation:packing .2s ease-out}@keyframes packing{from{opacity:0}}
#kit .packing span{display:block;height:8px;margin-top:12px;border-radius:99px;overflow:hidden;background:#f8b6ca80}#kit .packing i{display:block;height:100%;border-radius:99px;background:var(--ds-action-pink,#e72e72);transform:scaleX(0);transform-origin:0 0}
#kit .low{position:relative;width:min(420px,100%)}#kit .row{display:flex;align-items:center;gap:12px}#kit .ways{justify-content:center;gap:20px}
#kit button{box-sizing:border-box;min-height:0;flex:none;width:56px;height:56px;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid var(--ds-glass-line);background:var(--glass-full);color:inherit;box-shadow:var(--ds-glass-shadow)}#kit button svg{width:26px;height:26px}#kit button:active{transform:scale(.95)}#kit .yes{background:linear-gradient(var(--ds-strawberry-pink),var(--ds-action-pink));color:#fff}#kit .talk{background:#fee500;color:#3c1e1e}#kit .talk svg{fill:currentColor}#kit .yes:disabled{opacity:.5}
#kit .round{width:44px;height:44px;background:var(--glass-soft)}#kit .round svg{width:24px;height:24px}#kit .back{grid-column:3}#kit h2{grid-area:1/2}
#kit small{position:absolute;bottom:calc(100% + 12px);left:50%;transform:translateX(-50%);z-index:1;box-sizing:border-box;width:max-content;max-width:100%;text-align:center;font:500 14px/1.4 var(--ds-font);word-break:keep-all}#kit small:not(:empty){padding:8px 18px;border-radius:22px;background:#ffffffd9}
#kit label{flex:1;min-width:0;box-sizing:border-box;height:56px;display:flex;align-items:center;gap:10px;background:#ffffffc7;border:1px solid var(--ds-glass-line);border-radius:99px;padding:0 18px}#kit input:focus{outline:0}#kit label:focus-within{outline:3px solid var(--ds-action-pink)}#kit input{flex:1;min-width:0;height:50px;border:0;background:none;font:600 17px/1 var(--ds-font);color:inherit;user-select:text;-webkit-user-select:text}#kit input::placeholder{color:#87234db3}
#thanks{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:max-content;max-width:calc(100vw - 28px);background:#fffafcf2;border-radius:20px;padding:12px 20px;text-align:center;font:400 19px/1.35 Pretendard,sans-serif;word-break:keep-all;pointer-events:none;box-shadow:0 2px 8px #a0406026}
@media(max-height:480px){#near{top:14px;left:14px;right:auto;margin:0}#near>*{min-height:44px}#kit{grid-template:auto 1fr/minmax(0,1fr) minmax(0,1fr);column-gap:16px}#kit .head{grid-column:2}#kit .pic{grid-column:1;grid-row:1/3}#kit .low{grid-column:2;align-self:end}#thanks{top:14px}}`;document.head.append(css);

/* ---- at the truck ---- */
const near=el('div',{id:'near',hidden:true},el('a',{href:LINKS.coupon,target:'_blank',rel:'noopener',textContent:'올리브영 쿠폰 받기'}),el('button',{className:'main',textContent:'친구에게 라네즈 딸바 립마스크 의상세트 선물하기'}),el('button',{textContent:'친구에게 공유하기'}));
near.children[1].onclick=()=>dress();near.children[2].onclick=async e=>{const r=await send('LANEIGE 딸바 빌리지','라네즈 딸바 빌리지에서 같이 놀아요!',window.villageShareUrl?.(home())??home());if(r==='copied')flash(e.target,'링크를 복사했어요')};
const flash=(b,t)=>{const o=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=t;clearTimeout(b.wait);b.wait=setTimeout(()=>b.textContent=o,2200)};
const home=()=>new URL('./',location.href.split(/[?#]/)[0]).href;
/* the phone's own share window, or a copied link where there is none */
async function copy(t){try{await navigator.clipboard.writeText(t);return'copied'}catch{const i=el('textarea',{value:t});document.body.append(i);i.select();const ok=document.execCommand('copy');i.remove();return ok?'copied':'failed'}}
async function send(title,text,url){if(navigator.share)try{await navigator.share(title?{title,text,url}:{url});return'sent'}catch(e){if(e.name==='AbortError')return'closed'}return copy(url)}

/* ---- the kit ---- */
const kit=el('div',{id:'kit',hidden:true});kit.setAttribute('role','dialog');kit.setAttribute('aria-modal','true');kit.setAttribute('aria-label','선물 키트');
kit.innerHTML='<div class="head"><button class="no round" aria-label="의상 다시 고르기">'+dsIcon('back')+'</button><h2></h2><button class="back round" aria-label="맵으로 돌아가기" hidden>'+dsIcon('close')+'</button></div><div class="pic"></div><div class="low"><small aria-live="polite"></small><div class="row write"><label>'+dsIcon('pencil')+'<input maxlength="8" aria-label="친구의 캐릭터 이름" placeholder="친구 이름을 적어 주세요" autocomplete="off"></label><button class="yes" aria-label="선물하기">'+dsIcon('check')+'</button></div><div class="row ways" hidden><button class="talk" aria-label="카카오톡으로 선물하기">'+dsIcon('chat')+'</button><button class="link" aria-label="링크 복사">'+dsIcon('link')+'</button><button class="save" aria-label="사진 저장">'+dsIcon('save')+'</button></div></div>';
const thanks=el('div',{id:'thanks',hidden:true,innerHTML:'친구가 보낸<br>라네즈 딸바 의상세트가 도착했어요!'});document.body.append(near,kit,thanks);const K=q=>kit.querySelector(q);
const W=1216,H=1293,DOLL=[98,366,484,986],AT={top:[0,0],bot:[0,1],head:[1,0],bag:[2,0],shoe:[1,1],hand:[2,1]}; // the skirt lies under the top; a set takes both places as one big one
const isSet=()=>look.top>=6&&look.top<11,slot=k=>{const[c,r]=AT[k],y=364+r*256;return!isSet()?[510+c*216,y,714+c*216,y+242]:c?[594+c*188,y,770+c*188,y+242]:[510,364,770,862]},places=()=>Object.keys(AT).filter(k=>k!=='bot'||!isSet());
let art=null,look=null,page=null,base=null,shareBase=null,blob=null,photo=null;
const trayVariant=selection=>selection.top>=6&&selection.top<10?'set':'split';
const trayPath=selection=>'kit/arrival-tray-'+trayVariant(selection)+'-6.webp';
const loadedDepth=new Map();
function loadTrayDepth(selection){
  const variant=trayVariant(selection);
  if(!loadedDepth.has(variant)){
    const image=new Image();
    image.src='kit/tray-depth-'+variant+'-3.png';
    loadedDepth.set(variant,image.decode().then(()=>{
      const canvas=el('canvas',{width:image.width,height:image.height});
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0);
      return ctx.getImageData(0,0,image.width,image.height);
    },error=>{loadedDepth.delete(variant);throw error}));
  }
  return loadedDepth.get(variant);
}
const loadArt=()=>art||(art=Promise.all(['case-2','set-2'].map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('art'));i.src='kit/'+n+'.webp'}))).catch(e=>{art=null;throw e}));
/* where the drawing really is inside its see-through picture */
const trim=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const w=c.width,h=c.height,X=new Uint16Array(w),Y=new Uint16Array(h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>40){X[i]++;Y[j]++}const on=v=>v>w*.012,a=X.findIndex(on),b=Y.findIndex(on),last=v=>{let i=v.length-1;while(i>0&&!on(v[i]))i--;return i},x=last(X),y=last(Y);return x>a?[a,b,x-a+1,y-b+1]:null};
/* how much of its place a thing takes: clothes are the biggest, the small things stay small */
const SIZE={top:1,bot:.95,shoe:.80,bag:.69,head:.66,hand:.74},sizeOf=k=>k==='head'&&look.head>3?(look.head>6?.9:look.head>4?1:.86):SIZE[k];
const put=(g,c,box,pad,from,z=1,[a0,b0,a1,b1]=box,items,kind)=>{const t=from||trim(c);if(!t)return;const[x0,y0,x1,y1]=box,k=Math.min((x1-x0-pad*2)/t[2],(y1-y0-pad*2)/t[3])*z,w=t[2]*k,h=t[3]*k,X=(x0+x1-w)/2,Y=(y0+y1-h)/2,r=Math.max(w,h)*.85,q=g.createRadialGradient(X+w*.3,Y+h*.25,0,X+w*.3,Y+h*.25,r);g.save();g.beginPath();g.roundRect(a0+4,b0+4,a1-a0-8,b1-b0-8,a1-a0>300?90:30);g.clip();q.addColorStop(0,'rgba(255,236,242,.50)');q.addColorStop(1,'rgba(255,236,242,0)');g.fillStyle=q;g.fillRect(a0,b0,a1-a0,b1-b0); // light on the floor behind it, a long soft shadow, then a close one where it lies
  for(const[a,b,sx,sy]of[[.28,30,14,24],[.32,8,4,6]]){g.shadowColor=`rgba(176,52,96,${a})`;g.shadowBlur=b;g.shadowOffsetX=sx;g.shadowOffsetY=sy;g.drawImage(c,...t,X,Y,w,h)}g.restore();
  if(items)items.push({source:c,crop:t,kind});
};
/* the bag with its gold chain lying slack below it: where the chain is fixed on each bag, in parts of its width and height */
const bagBodies=new WeakMap();
const ENDS=[0,[[.12,.34],[.88,.32]],[[.18,.07],[.685,.06]],[[.38,.05],[.70,.74]],[[.10,.42],[.90,.42]],[[.36,.07],[.66,.07]],[[.10,.36],[.90,.36]],[[.14,.50],[.86,.50]]];
const strap=(p,n)=>{const t=trim(p);if(!t||!ENDS[n])return p;const[,,w,h]=t,u=Math.max(w,h),c=el('canvas',{width:w+u*.6|0,height:h+u*.62|0}),g=c.getContext('2d'),ox=(c.width-w)/2,oy=u*.10,[A,B]=ENDS[n].map(([x,y])=>[ox+x*w,oy+y*h]),M=[ox+w*.47,oy+h+u*.30],
  cv=[[A,[A[0]-u*.42,A[1]+u*.10],[M[0]-u*.60,M[1]],M],[M,[M[0]+u*.55,M[1]],[B[0]+u*.42,B[1]+u*.10],B]],pts=[];
  for(const q of cv)for(let i=0;i<=200;i++){const k=i/200,m=1-k;pts.push([0,1].map(d=>m*m*m*q[0][d]+3*m*m*k*q[1][d]+3*m*k*k*q[2][d]+k*k*k*q[3][d]))}
  const L=u*.092,links=[];let run=0,last=pts[0];for(const q of pts){run+=Math.hypot(q[0]-last[0],q[1]-last[1]);if(run>=L*.66){links.push([...q,Math.atan2(q[1]-last[1],q[0]-last[0])]);run=0}last=q}
  g.lineCap='round';const one=([x,y,a],flat)=>{for(const[col,lw,dx]of[['#98541f',.36,0],['#e8ae48',.25,0],['#ffe291',.13,-.04],['#fff8de',.06,-.08]]){g.save();g.translate(x+dx*L,y+dx*L);g.rotate(a);g.strokeStyle=col;g.lineWidth=L*lw;g.beginPath();if(flat){g.moveTo(-L*.36,0);g.lineTo(L*.36,0)}else g.ellipse(0,0,L*.5,L*.32,0,0,7);g.stroke();g.restore()}};
  links.forEach((q,i)=>i%2||one(q));links.forEach((q,i)=>i%2&&one(q,1));g.drawImage(p,...t,ox,oy,w,h);bagBodies.set(c,[ox,oy,w,h]);
  return c};
let body=null;const loadBody=()=>body||(body=Promise.all([new Promise((ok,no)=>{const s=el('script',{src:'kit/base-3.js'});s.onload=ok;s.onerror=()=>no(Error('body'));document.head.append(s)}),new Promise((ok,no)=>{const i=new Image;i.onload=()=>{window.MODELS.BasePaint=i;ok()};i.onerror=()=>no(Error('paint'));i.src='kit/base-2.webp'})]).catch(e=>{body=null;throw e}));
/* The shade a real thing throws on itself: creases, between strands and under the chin (ambient occlusion), and
   the soft shadow of the key light from the top left. Both are read from the height the photograph kept. */
// Where the bow comes off the braided hair the model has a gap, and one looks into the head. Small gaps are filled from their rim.
function mend(d,high,inside,w,h){
  const mark=new Uint8Array(w*h),wide=Math.round(w*.004),most=w*h*.004;
  for(let i=0;i<w*h;i++){
    if(mark[i]||inside[i*4+2]<40||d[i*4+3]<60)continue;
    const part=[i];mark[i]=1;
    for(let k=0;k<part.length;k++)for(const j of [part[k]-1,part[k]+1,part[k]-w,part[k]+w])
      if(j>=0&&j<w*h&&!mark[j]&&inside[j*4+2]>=40&&d[j*4+3]>=60){mark[j]=1;part.push(j)}
    if(part.length<4||part.length>most)continue;
    const gap=new Set();
    for(const j of part)for(let v=-wide;v<=wide;v++)for(let u=-wide;u<=wide;u++)gap.add(j+v*w+u);
    let open=[...gap].filter(j=>j>w&&j<w*h-w&&d[j*4+3]>=60);
    const left=new Set(open);
    while(open.length){
      const now=[];
      for(const j of open){
        const near=[j-1,j+1,j-w,j+w,j-w-1,j-w+1,j+w-1,j+w+1].filter(q=>!left.has(q)&&d[q*4+3]>=60);
        if(near.length>1)now.push([j,near]);
      }
      if(!now.length)break;
      const mean=now.map(([j,near])=>[0,1,2].map(k=>near.reduce((a,q)=>a+d[q*4+k],0)/near.length).concat(near.reduce((a,q)=>a+high[q],0)/near.length));
      now.forEach(([j],n)=>{for(let k=0;k<3;k++)d[j*4+k]=mean[n][k];high[j]=mean[n][3];left.delete(j)});
      open=open.filter(j=>left.has(j));
    }
    // and smoothed, so no seams meet in the middle
    for(let turn=0;turn<wide*5;turn++)for(const j of gap)if(d[j*4+3]>=60&&j>w&&j<w*h-w){
      const q=[j-1,j+1,j-w,j+w];if(q.some(x=>d[x*4+3]<60))continue;
      for(let k=0;k<3;k++)d[j*4+k]=(d[q[0]*4+k]+d[q[1]*4+k]+d[q[2]*4+k]+d[q[3]*4+k])/4;
      high[j]=(high[q[0]]+high[q[1]]+high[q[2]]+high[q[3]])/4;
    }
  }
}
function sculpt(c,kind){
  const high=c.kitSurface?.kitHigh;
  if(!high)return c;
  const w=c.width,h=c.height,g=c.getContext('2d'),im=g.getImageData(0,0,w,h),d=im.data,up=c.kitRise;
  const H=new Float32Array(w*h),shade=new Float32Array(w*h);
  if(kind==='doll')mend(d,high,c.kitSurface.getContext('2d').getImageData(0,0,w,h).data,w,h);
  for(let i=0;i<H.length;i++)H[i]=d[i*4+3]>60?high[i]*up:-1e4;
  const reach=w*.075,rays=[];
  for(let a=0;a<10;a++)for(let k=0;k<4;k++){
    const t=reach*[.10,.26,.55,1][k],q=(a+.5*(k%2))*Math.PI/5;
    rays.push([Math.round(Math.sin(q)*t),Math.round(Math.cos(q)*t),t,a]);
  }
  const long=w*.20,steps=14,slope=.62,march=[];
  for(let k=1;k<=steps;k++){const t=long*(k/steps)**1.5+1.5;march.push([Math.round(-.63*t),Math.round(-.77*t),t])}
  const at=(x,y)=>x<0||y<0||x>=w||y>=h?-1e4:H[y*w+x];
  // the shade is soft, so one reading does for four pixels
  for(let Y=0;Y<h-1;Y+=2)for(let X=0;X<w-1;X+=2){
    const four=[Y*w+X,Y*w+X+1,Y*w+w+X,Y*w+w+X+1],i=four.find(j=>H[j]>-1e3);
    if(i===undefined)continue;
    const x=i%w,y=i/w|0,z=H[i];
    let shut=0,best=0,last=0;
    for(const [dx,dy,t,a] of rays){
      if(a!==last){shut+=best;best=0;last=a}
      const r=(at(x+dx,y+dy)-z)/t-.12;
      if(r>best)best=Math.min(1,r*(1-.45*t/reach));
    }
    shut=(shut+best)/10;
    let dark=0;
    for(const [dx,dy,t] of march){const o=(at(x+dx,y+dy)-z-t*slope-1)/(2+t*.28);if(o>dark)dark=o}
    shade[four[0]]=shade[four[1]]=shade[four[2]]=shade[four[3]]=1-(1-Math.min(.78,shut*1.25))*(1-.26*Math.min(1,dark));
  }
  // a hem: a sewn line runs just inside the lower edge, and the edge itself rolls away
  const sewn=kind==='top'||kind==='bot',hem=w*.020;
  const soft=new Float32Array(w*h),b=2,force=kind==='doll'?.50:sewn?.80:.74;
  for(let y=b;y<h-b;y++)for(let x=b;x<w-b;x++){
    const i=y*w+x;if(H[i]<-1e3)continue;
    let sum=0,n=0;
    for(let v=-b;v<=b;v++)for(let u=-b;u<=b;u++){const j=i+v*w+u;if(H[j]>-1e3){sum+=shade[j];n++}}
    soft[i]=sum/n*force;
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,j=i*4;if(H[i]<-1e3)continue;
    let s=soft[i],glow=0;
    if(sewn){let e=0;while(e<hem*2&&at(x,y+e)>-1e3)e++;const q=e/hem;s=1-(1-s)*(1-.42*Math.exp(-(((q-1)/.13)**2)));glow=.15*Math.exp(-(((q-.72)/.16)**2));if(q<.4)s=1-(1-s)*(.70+.75*q)}
    // shade keeps the colour of the thing and takes a little of the pink around it
    for(let k=0;k<3;k++){const v=d[j+k]/255;let o=Math.pow(v,1+.62*s)*(1-s*[.03,.13,.10][k]);o+=(1-o)*glow;d[j+k]=o*255}
  }
  // one light for every thing in the case: a soft highlight from the top left, the pink of the tray thrown back from below right,
  // and on cloth the folds read a little deeper. All of it comes from the height of the thing itself.
  const wide=Math.max(2,Math.round(w*.007)),blurred=(src,r)=>{
    let a=src;
    for(const step of [1,w]){
      const o=new Float32Array(w*h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=y*w+x;if(H[i]<-1e3)continue;let sum=0,n=0;
        for(let k=-r;k<=r;k++){const u=step===1?x+k:x,v=step===1?y:y+k;if(u<0||v<0||u>=w||v>=h)continue;const j=v*w+u;if(H[j]>-1e3){sum+=a[j];n++}}
        o[i]=sum/n;
      }
      a=o;
    }
    return a;
  };
  const near=blurred(H,wide),far=sewn||kind==='doll'?blurred(H,wide*4):null,gleam=kind==='doll'?.27:sewn?.03:.035,bounce=kind==='doll'?.20:.16;
  let head=h,foot=0;for(let i=0;i<w*h;i++)if(H[i]>-1e3){head=Math.min(head,i/w|0);foot=i/w|0}
  const span=foot-head,chin=head+span*.375;
  const white=new Float32Array(w*h);
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,j=i*4;if(H[i]<-1e3)continue;
    const L=near[i-1],R=near[i+1],U=near[i-w],D=near[i+w];
    // the doll is no shinier than the things beside it; its hair already has its light, the same as in the dressing room
    let nx=L&&R?(L-R)*.5:0,ny=U&&D?(U-D)*.5:0;
    const l=1/Math.hypot(nx,ny,1);nx*=l;ny*=l;
    const key=Math.max(0,-nx*.52-ny*.60+l*.61),hi=gleam*smooth(.80,.99,key),low=bounce*smooth(.15,.95,nx*.55+ny*.75);
    const cloth=kind==='doll'&&y>chin?smooth(.20,.10,(Math.max(d[j],d[j+1],d[j+2])-Math.min(d[j],d[j+1],d[j+2]))/Math.max(1,d[j],d[j+1],d[j+2]))*smooth(150,190,Math.min(d[j],d[j+1],d[j+2])):0;
    white[i]=cloth;
    const fold=far&&(sewn||cloth)?Math.max(-1,Math.min(1,(near[i]-far[i])/(w*.012))):0;
    // skin and the white clothes are pale and lose their shape beside the hair: what turns away from the light goes peach, what turns to it gets a soft pearl, and what looks at the camera keeps its milky colour
    let body=0;
    if(kind==='doll'){const lo=Math.min(d[j+1],d[j+2])/255;body=d[j]>=d[j+2]-6?smooth(.42,.62,lo):0}
    const face=body?smooth(chin+span*.012,chin-span*.004,y):0; // the face more, the body lightly
    const away=body*(.46*smooth(.62,.0,key)*(1-face)+.46*smooth(.66,.0,key)*face),pearl=body*(.05+.035*face)*smooth(.66,.97,key),shine=kind==='doll'?hi*.03+.015*(1-cloth)*smooth(.55,.98,key):hi; // on skin and hair one wide, soft light
    for(let k=0;k<3;k++){
      let v=d[j+k]/255;
      if(body){v*=1-away*[.10,.34,.40][k];v+=(1-v)*pearl*[1,.96,.94][k]}
      if(cloth){const f=Math.max(-1,Math.min(1,fold*2.2));v=f<0?v*(1+f*cloth*[.07,.165,.145][k]):v;v*=1-cloth*[.055,.125,.11][k]*smooth(.74,.30,key)} // the folds of the white clothes: a middle tone, warm, not grey
      else if(fold)v=fold<0?v*(1+fold*[.10,.20,.17][k]):v+(1-v)*fold*.10;
      v+=(1-v)*shine*[1,.95,.93][k];
      v+=([.98,.60,.74][k]-v)*low*(kind==='doll'?.6+.4*body:1);
      d[j+k]=v*255;
    }
  }
  // the white clothes have a thickness: a light roll along the neck and the hems, and a soft shade on the skin right beside it
  if(kind==='doll'){
    const out=w*.011,edge=[];
    for(let q=1;q<=4;q++)edge.push(Math.round(out*q/4));
    for(let y=edge[3];y<h-edge[3];y++)for(let x=1;x<w-1;x++){
      const i=y*w+x,j=i*4;if(H[i]<-1e3||y<chin)continue;
      let above=0,below=0;
      for(const q of edge){above+=white[i-q*w];below+=1-white[i+q*w]}
      above/=4;below/=4;
      const own=white[i];
      const cast=(1-own)*above,roll=own*smooth(.45,.95,below),lift=own*smooth(.05,.35,below)*(1-smooth(.45,.8,below));
      for(let k=0;k<3;k++){let v=d[j+k]/255;v*=1-cast*[.13,.27,.25][k];v*=1-roll*[.03,.085,.075][k];v+=(1-v)*lift*.35;d[j+k]=v*255}
    }
  }
  // crisp: every pixel moves away from the average of its neighbours
  const old=new Uint8ClampedArray(d),crisp=kind==='doll'?.12:.26;
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x,j=i*4;if(H[i]<-1e3||H[i-1]<-1e3||H[i+1]<-1e3||H[i-w]<-1e3||H[i+w]<-1e3)continue;
    for(let k=0;k<3;k++)d[j+k]=old[j+k]+crisp*(old[j+k]*4-old[j+k-4]-old[j+k+4]-old[j+k-w*4]-old[j+k+w*4])/4*1.6;
  }
  g.putImageData(im,0,0);
  return c;
}
// lets the screen draw and take a tap before the next piece of work
let packed=null; // tells the packing card how far it is
const pause=()=>packed?.()||new Promise(done=>{const t=setTimeout(done,120);requestAnimationFrame(()=>{clearTimeout(t);setTimeout(done,0)})});
async function build(items){const mine=look;const[[back,setPart]]=await Promise.all([loadArt(),loadBody()]);for(let i=0;i<60&&DR.prints(look).some(DR.wait);i++)await new Promise(r=>setTimeout(r,100)); // pictures of printed cloth
  await Promise.race([DR.pics(look),new Promise(r=>setTimeout(r,6000))]); // and of hair, hats and the rabbit bag
  await document.fonts?.load('600 40px Pretendard','딸바').catch(()=>{});const c=el('canvas',{width:W,height:H}),g=c.getContext('2d');g.drawImage(back,0,0,W,H);if(isSet())g.drawImage(setPart,490,340);
  await pause();const doll=picture('doll',look,1020);await pause();put(g,sculpt(doll,'doll'),DOLL,14,null,1,DOLL,items,'doll');
  const jar=look.top===10; // the lip mask jar: its lid lies above it, and it goes without a bag
  for(const k of places()){await pause();if(look!==mine)return;if((!look[k]||jar&&k==='bag')&&['head','bag','hand'].includes(k)){const[a,b,x,y]=slot(k);g.save();g.translate((a+x)/2,(b+y)/2);g.fillStyle='#fff6';for(const[u,v,r]of[[-22,8,24],[24,-20,15],[26,30,11]]){g.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,m=i%2?r*.28:r;g.lineTo(u+Math.sin(q)*m,v-Math.cos(q)*m)}g.fill()}g.restore();continue}
    let p=sculpt(picture(k,k==='shoe'&&(look.shoe===2||look.shoe>3)?{...look,top:0,bot:0}:look,k==='top'?640:440),k),b=slot(k);if(k==='bag')p=strap(p,look.bag);if(jar&&k==='top'){put(g,sculpt(picture('lid',look,440),'lid'),[b[0],b[1]+22,b[2],b[1]+168],14,null,1,slot(k),items,'lid');b[1]+=162}
    put(g,p,b,k==='top'||k==='bot'?9:10,null,sizeOf(k),slot(k),items,k)}

  /* light falling into the case from the top left, and a little depth at the other end */
  g.save();g.beginPath();g.roundRect(88,350,1068,756,70);g.clip();for(const[m,x,y,r,c0]of[['soft-light',170,330,820,'rgba(255,246,240,.30)'],['multiply',1120,1120,640,'rgba(240,150,176,.22)']]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c0);q.addColorStop(1,c0.replace(/[\d.]+\)$/,'0)'));g.globalCompositeOperation=m;g.fillStyle=q;g.fillRect(0,0,W,H)}g.restore();
  /* the glass over the things: one thin slanted shine, at the same spot in every place */
  for(const[x,y,X,Y]of[DOLL,...places().map(slot)]){const w=X-x,h=Y-y;g.save();g.beginPath();g.roundRect(x+12,y+12,w-24,h-24,w>300?84:24);g.clip();const q=(w+h*.62),n=1+.62*.62,at=t=>[x+q*t/n,y+q*t*.62/n],l=g.createLinearGradient(...at(.24),...at(.64));for(const[t,a]of[[0,0],[.2,.07],[.62,.03],[.68,0],[.8,0],[.83,.05],[.9,.04],[.93,0],[1,0]])l.addColorStop(t,`rgba(255,246,250,${a})`);g.fillStyle=l;g.fillRect(x,y,w,h);g.restore()}
  base=c}
// Corners of the open case's inner tray in artwork coordinates. All parts,
// relief and shadows share the same plane before this projective transform.
const planeWidth=390,planeHeight=250,reliefScale=5;
const trayRim=new Path2D('M30 166 Q42 154 60 153 L355 133 Q385 130 397 156 L449 342 Q462 365 440 374 L105 401 Q69 405 56 372 L23 191 Q19 177 30 166Z');
const trayProjection=(()=>{
  const tl=[34.8,155.1],tr=[375.6,134],br=[451.2,374.8],bl=[75.6,402.1];
  const [x,y]=tl;
  const [dx1,dy1]=tr.map((value,i)=>value-br[i]);
  const [dx2,dy2]=bl.map((value,i)=>value-br[i]);
  const [dx3,dy3]=tl.map((value,i)=>value-tr[i]+br[i]-bl[i]);
  const det=dx1*dy2-dx2*dy1;
  const p=(dx3*dy2-dx2*dy3)/det,q=(dx1*dy3-dx3*dy1)/det;
  const a=tr[0]*(1+p)-x,b=bl[0]*(1+q)-x;
  const c=tr[1]*(1+p)-y,d=bl[1]*(1+q)-y;

  return {
    toArt(localX,localY){
      const u=localX/planeWidth,v=localY/planeHeight;
      const w=1+p*u+q*v;
      return [(a*u+b*v+x)/w,(c*u+d*v+y)/w];
    },
    toPlane(artX,artY){
      const A=a-artX*p,B=b-artX*q,C=c-artY*p,D=d-artY*q;
      const X=artX-x,Y=artY-y,scale=1/(A*D-B*C);
      return [(X*D-B*Y)*scale*planeWidth,(A*Y-X*C)*scale*planeHeight];
    }
  };
})();

function resample(source,srcScale,width,height,dstScale,map,bounds=[0,0,width,height]){
  const src=source.getContext('2d').getImageData(0,0,source.width,source.height);
  const canvas=el('canvas',{width:width*dstScale,height:height*dstScale});
  const ctx=canvas.getContext('2d'),out=ctx.createImageData(canvas.width,canvas.height);
  const [left,top,right,bottom]=bounds.map(value=>Math.round(value*dstScale));
  for(let row=top;row<bottom;row++){
    for(let col=left;col<right;col++){
      const [sx,sy]=map((col+.5)/dstScale,(row+.5)/dstScale);
      const x=sx*srcScale-.5,y=sy*srcScale-.5;
      const i=Math.floor(x),j=Math.floor(y);
      if(i<0||j<0||i>=src.width-1||j>=src.height-1)continue;
      const fx=x-i,fy=y-j,base=(j*src.width+i)*4,next=base+src.width*4;
      const a=src.data[base+3]*(1-fx)*(1-fy),b=src.data[base+7]*fx*(1-fy);
      const c=src.data[next+3]*(1-fx)*fy,d=src.data[next+7]*fx*fy;
      const alpha=a+b+c+d;
      if(!alpha)continue;
      const target=(row*out.width+col)*4;
      for(let channel=0;channel<3;channel++){
        const index=base+channel,lower=next+channel;
        out.data[target+channel]=(src.data[index]*a+src.data[index+4]*b+
          src.data[lower]*c+src.data[lower+4]*d)/alpha;
      }
      out.data[target+3]=alpha;
    }
  }
  ctx.putImageData(out,0,0);
  return canvas;
}

function flatTray(){
  return el('canvas',{width:planeWidth*reliefScale,height:planeHeight*reliefScale});
}

function paintProjectedTray(target,flat,bounds){
  const projected=resample(flat,reliefScale,480,458,reliefScale,trayProjection.toPlane,bounds);
  const ctx=target.getContext('2d');
  ctx.save();
  ctx.scale(target.width/480,target.height/458);
  ctx.clip(trayRim);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(projected,0,0,480,458);
  ctx.restore();
}

// Fixed rounded wells from the reference, in the plane of the open lid artwork.
const moldSlots={
  "doll":[14,12,138,166,24],"tag":[16,184,130,46,14],
  "clothes":[167,10,75,134,17],"top":[167,10,76,68,15],"bot":[167,84,76,60,15],
  "head":[251,11,66,66,15],"bag":[324,12,70,65,15],"shoe":[252,84,66,60,15],"spare":[326,85,68,61,15],
  "jar":[164,152,86,75,18],"spoon":[262,153,34,74,13],"mirror":[307,153,86,76,19]
};
const trayWidth=planeWidth*reliefScale,trayHeight=planeHeight*reliefScale;

// how much bigger each thing lies in its well than the even margin allows
const ZOOM={doll:1.04,set:1.12,top:1.13,shoe:.97,bag:.88,bot:1.06,head:.68,hand:.86};
const smooth=(a,b,value)=>{
  const t=Math.max(0,Math.min(1,(value-a)/(b-a)));
  return t*t*(3-2*t);
};

function drawPocketPart(ctx,source,crop,width,height,kind,reference=source){
  const [sx,sy,sw,sh]=crop;
  if(kind==='shoe'){
    // Find the clear gap in the original pair. Move each shoe inward while
    // keeping both in a single pocket. A joined silhouette is drawn intact.
    const size=64,sample=el('canvas',{width:size,height:size})
      .getContext('2d',{willReadFrequently:true});
    sample.drawImage(reference,...crop,0,0,size,size);
    const {data}=sample.getImageData(0,0,size,size);
    const empty=[];
    for(let x=24;x<=40;x++){
      let pixels=0;
      for(let y=0;y<size;y++)if(data[(y*size+x)*4+3]>95)pixels++;
      if(pixels<=2)empty.push(x);
    }
    if(empty.length>1){
      const center=empty[Math.floor(empty.length/2)];
      const split=Math.round(sw*center/size);
      const inward=Math.min(2.3,width*empty.length/size*.3);
      const half=width*split/sw;
      ctx.drawImage(source,sx,sy,split,sh,-width/2+inward,-height/2,half,height);
      ctx.drawImage(source,sx+split,sy,sw-split,sh,-width/2+half-inward,-height/2,width-half,height);
      return;
    }
  }
  ctx.drawImage(source,...crop,-width/2,-height/2,width,height);
}

// A long straw makes the cup small and pushes it aside: most of what stands above the drink is cut off, and the cup itself is what lies in the middle.
function shortStraw(source,[sx,sy,sw,sh]){
  const {data}=source.getContext('2d').getImageData(sx,sy,sw,sh),row=y=>{
    let a=sw,b=-1;
    for(let x=0;x<sw;x++)if(data[(y*sw+x)*4+3]>95){a=Math.min(a,x);b=x}
    return [a,b];
  };
  let straw=0;
  while(straw<sh*.6){const [a,b]=row(straw);if(b-a>sw*.34)break;straw++}
  const cut=Math.round(straw*.9);
  let left=sw,right=0,low=sw,high=0;
  for(let y=cut;y<sh;y++){
    const [a,b]=row(y);
    left=Math.min(left,a);right=Math.max(right,b);
    if(y>sh*.6){low=Math.min(low,a);high=Math.max(high,b)}
  }
  const pad=2,x0=Math.max(0,left-pad),x1=Math.min(sw,right+pad);
  return {crop:[sx+x0,sy+cut,x1-x0,sh-cut],aside:((x0+x1)-(low+high))/2};
}

// Some skirts reach far up under the top, like the neck of a bottle. In the case the waistband stays and most of that neck is left out.
function shortWaist(source,[sx,sy,sw,sh]){
  const {data}=source.getContext('2d').getImageData(sx,sy,sw,sh),wide=y=>{
    let a=sw,b=-1;
    for(let x=0;x<sw;x++)if(data[(y*sw+x)*4+3]>95){a=Math.min(a,x);b=x}
    return b-a;
  };
  const waist=wide(Math.round(sh*.12));
  let neck=Math.round(sh*.12);
  while(neck<sh&&wide(neck)<waist*1.12)neck++;
  if(waist>sw*.6||neck<sh*.28)return {source,crop:[sx,sy,sw,sh]};
  const band=Math.round(sh*.13),cut=Math.round((neck-band)*.86);
  const canvas=el('canvas',{width:sw,height:sh-cut}),g=canvas.getContext('2d');
  g.drawImage(source,sx,sy+band+cut,sw,sh-band-cut,0,band,sw,sh-band-cut);
  g.drawImage(source,sx,sy,sw,band,0,0,sw,band);
  return {source:canvas,crop:[0,0,sw,sh-cut]};
}

// The tray leans in the picture, and laying a thing on its plane as it is would skew it. The things keep their own shape,
// turned a little like the tray: the lean of the plane is taken out before it is put in again.
function upright(x,y,turn=-.075){
  const flat=1204/458/(1306/480),e=1,[ax,ay]=trayProjection.toArt(x-e,y),[bx,by]=trayProjection.toArt(x+e,y);
  const [cx,cy]=trayProjection.toArt(x,y-e),[dx,dy]=trayProjection.toArt(x,y+e);
  const a=(bx-ax)/2,b=(by-ay)/2*flat,c=(dx-cx)/2,d=(dy-cy)/2*flat,det=a*d-b*c,size=Math.sqrt(det);
  const m=size*Math.cos(turn),n=size*Math.sin(turn);
  return [(d*m-c*n)/det,(a*n-b*m)/det,(-d*n-c*m)/det,(a*m+b*n)/det,0,0];
}

// Shadows in three layers, each thing its own: touching, near and spread. [strength, blur, how far down] in picture pixels (1280 wide)
const SHADOWS={
  doll:[[0.53,2.5,1.8],[.60,3.6,6],[.52,10,14]],
  arm:[[.26,2.6,5],[.24,7,11]],
  foot:[[0.38,3.4,2.8]],
  top:[[0.45,2.2,2.6],[.52,4,6.5],[.28,10,11]],
  set:[[0.45,2.2,2.6],[.52,4,6.5],[.28,10,11]],
  bot:[[0.48,2.5,3],[.54,4.5,7],[.28,11,12]],
  shoe:[[0.48,1.8,2.4],[.50,3.2,5],[.24,8,8]],
  head:[[0.46,2.8,3.2],[.54,4.5,7],[.28,8,10]],
  bag:[[0.45,2.3,2.6],[.50,3.6,5.5],[.26,9,9]],
  chain:[[0.46,1.7,2],[.28,2.2,3.4],[0,8,5]],
  hand:[[0.43,2.0,2.4],[.48,3.6,5.5],[.26,9,9]],
  lid:[[0.48,3.0,3],[.38,4.5,7],[.18,11,12]]
};
// A soft copy of an outline (0 to 255), moved by dx, dy. Worked out here and not with the blur of the canvas: Safari on iPhone has none, and there every shadow had a hard edge.
function soften(source,w,h,sigma,dx=0,dy=0){
  let a=new Float32Array(w*h),b=new Float32Array(w*h);
  const X=Math.round(dx),Y=Math.round(dy);
  for(let y=Math.max(0,Y);y<Math.min(h,h+Y);y++)for(let x=Math.max(0,X);x<Math.min(w,w+X);x++)a[y*w+x]=source[(y-Y)*w+x-X];
  // three boxes one after the other make a round blur
  const wide=Math.sqrt(12*sigma*sigma/3+1);
  let low=Math.floor(wide);if(low%2===0)low--;
  const small=Math.round((12*sigma*sigma-3*low*low-12*low-9)/(-4*low-4));
  const box=(from,to,lines,length,line,step,r)=>{
    const n=1/(2*r+1);
    for(let i=0;i<lines;i++){
      const o=i*line;let sum=0;
      for(let k=0;k<Math.min(r,length);k++)sum+=from[o+k*step];
      for(let k=0;k<length;k++){
        if(k+r<length)sum+=from[o+(k+r)*step];
        if(k-r-1>=0)sum-=from[o+(k-r-1)*step];
        to[o+k*step]=sum*n;
      }
    }
  };
  for(let t=0;t<3;t++){
    const radius=((t<small?low:low+2)-1)/2;
    if(radius<1)continue;
    box(a,b,h,w,w,1,radius);
    box(b,a,w,h,1,w,radius);
  }
  return a;
}
function drawKitPart({source,crop,position,kind},trayDepth){
  const [x,y,width,height]=position;
  const doll=kind==='doll';
  const pad=doll?30:22;
  const w=Math.ceil((width+pad*2)*reliefScale),h=Math.ceil((height+pad*2)*reliefScale);
  const tile=el('canvas',{width:w,height:h});
  const ctx=tile.getContext('2d',{willReadFrequently:true});
  const left=Math.round(x*reliefScale-w/2),top=Math.round(y*reliefScale-h/2);
  const centerX=x*reliefScale-left,centerY=y*reliefScale-top;
  const depthAt=(row,col)=>trayDepth.data[(Math.floor(row*trayDepth.height/trayHeight)*trayDepth.width+
    Math.floor(col*trayDepth.width/trayWidth))*4]*.08;
  const valid=(row,col)=>row>1&&row<trayHeight-2&&col>0&&col<trayWidth-1;

  function align(){
    ctx.translate(centerX,centerY);
    ctx.scale(reliefScale,reliefScale);
    ctx.transform(...upright(x,y,doll||kind==='set'?-.165:undefined));
  }
  ctx.save();
  align();
  ctx.imageSmoothingQuality='high';
  drawPocketPart(ctx,source,crop,width,height,kind);
  ctx.restore();
  const part=ctx.getImageData(0,0,w,h).data;
  ctx.clearRect(0,0,w,h);
  const bagBody=kind==='bag'?bagBodies.get(source):null;
  let bodyBounds;
  if(bagBody){
    const [bx,by,bw,bh]=bagBody,[cx,cy,cw,ch]=crop;
    bodyBounds=[(bx-cx)/cw,(by-cy)/ch,(bx+bw-cx)/cw,(by+bh-cy)/ch];
  }
  const under=new Float32Array(w*h),unit=planeWidth/1000*reliefScale;
  const chain=bagBody&&bodyBounds;
  function throwShadow(layers,keep){
    const mask=new Float32Array(w*h);
    for(let i=0;i<w*h;i++)if(part[i*4+3]>20&&(!keep||keep(i%w,i/w|0)))mask[i]=part[i*4+3];
    for(const [strength,blur,down] of layers){
      if(!strength)continue;
      const soft=soften(mask,w,h,blur*unit);
      // long shadows are swept out, so they stay joined to the thing
      const sweep=down>3?3:1,steps=[];
      for(let k=1;k<=sweep;k++)steps.push([Math.round(down*.62*unit*k/sweep),Math.round(down*unit*k/sweep)]);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        let open=1;
        for(const [dx,dy] of steps)if(x>=dx&&y>=dy)open*=1-soft[(y-dy)*w+x-dx]/255;
        if(open<1)under[y*w+x]=1-(1-under[y*w+x])*(1-strength*(1-open));
      }
    }
  }
  const layers=SHADOWS[kind]||SHADOWS.top;
  const inBody=(q,r)=>{
    const u=(q-centerX)/(width*reliefScale)+.5,v=(r-centerY)/(height*reliefScale)+.5;
    return u>bodyBounds[0]-.02&&u<bodyBounds[2]+.02&&v>bodyBounds[1]-.02&&v<bodyBounds[3]+.02;
  };
  if(chain){
    throwShadow(layers,inBody);
    throwShadow(SHADOWS.chain,(q,r)=>!inBody(q,r));
  }else if(doll){
    // back, hair and feet touch the floor: short and dark. The arms are a little off it: only a pale, soft shade
    const arm=(q,r)=>{const u=Math.abs(q-centerX)/(height*reliefScale),v=(r-centerY)/(height*reliefScale)+.5;return u>.085&&u<.25&&v>.47&&v<.70};
    throwShadow(layers,(q,r)=>!arm(q,r));
    throwShadow(SHADOWS.arm,arm);
    throwShadow(SHADOWS.foot,(q,r)=>(r-centerY)/(height*reliefScale)>.38);
  }else throwShadow(layers);
  // The thing lies in the well, not on the picture of it. The edges that turn down to the floor take the deep pink of the tray,
  // most on the side away from the light; the wall above throws a little shade on it, and its colours are as warm and as deep as the case.
  const outline=new Float32Array(w*h);
  for(let i=0;i<w*h;i++)outline[i]=part[i*4+3];
  const near=(blur,dx,dy)=>soften(outline,w,h,blur*unit,dx*unit,dy*unit);
  const small=doll?1:.8,soft=near(1,0,0),rim=near(3.2*small,0,0),turn=near(8*small,-5*small,-6*small),deep=[.88,.47,.54],tall=height*reliefScale;
  function settle(i,row){
    const j=i*4,thick=chain&&!inBody(i%w,row)?0:smooth(.34,.48,rim[i]/255); // a chain or a straw is too thin to turn away
    const edge=thick*Math.min(1,Math.max(0,1-rim[i]/255)*1.9),away=thick*Math.min(1,Math.max(0,1-turn[i]/255)*1.7);
    const wall=.16*smooth(.46,0,(row-centerY)/tall+.5),k=1-(1-.16*edge*edge)*(1-.30*away)*(1-wall);
    const hi=Math.max(part[j],part[j+1],part[j+2]),sat=(hi-Math.min(part[j],part[j+1],part[j+2]))/Math.max(1,hi);
    const calm=doll?.17*smooth(.22,.42,sat)*smooth(150,205,hi):0,grey=.3*part[j]+.59*part[j+1]+.11*part[j+2]; // bright hair must not turn neon in the pink light
    for(let q=0;q<3;q++){
      let v=(part[j+q]*(1-calm)+grey*calm)/255;
      v=v+(v-grey/255)*.10;      // as clear a colour as the jar and the mirror in the picture
      v=Math.pow(Math.max(0,v),[.82,.93,.90][q])*[1.0,.975,.985][q]; // and its pink light: brown and grey shades turn rose, the lightest stay as they are
      v=Math.min(1,v*v*(3-2*v)*.22+v*.78);
      part[j+q]=255*v*(1-k*(1-deep[q]));
    }
  }
  const out=ctx.createImageData(w,h);
  for(let row=1;row<h-1;row++){
    for(let col=1;col<w-1;col++){
      if(!valid(top+row,left+col))continue;
      const i=row*w+col,j=i*4,rawAlpha=part[j+3];
      // a little towards the middle, so the shadow under the feet is not cut off at the foot of the wall
      const inward=(q,mid)=>Math.max(2,q-Math.sign(q-mid)*Math.min(Math.abs(q-mid),16*reliefScale)|0);
      const p=depthAt(Math.min(trayHeight-3,top+inward(row,centerY)),Math.min(trayWidth-2,left+inward(col,centerX)));
      const shadow=p>.3?under[i]*smooth(.3,2.4,p):0;

      const alpha=Math.min(smooth(4,246,rawAlpha),smooth(.36,.72,soft[i]/255)); // a soft outline, not a cut one
      if(rawAlpha)settle(i,row);
      const item=alpha;
      const shadowAlpha=shadow*(1-item);
      const combined=item+shadowAlpha;
      if(combined<.001)continue;
      out.data[j]=(166*shadowAlpha+part[j]*item)/combined;
      out.data[j+1]=(66*shadowAlpha+part[j+1]*item)/combined;
      out.data[j+2]=(84*shadowAlpha+part[j+2]*item)/combined;
      out.data[j+3]=combined*255;
    }
  }
  ctx.putImageData(out,0,0);
  return {canvas:tile,x:left/reliefScale,y:top/reliefScale,width:w/reliefScale,height:h/reliefScale};
}

// Object positions use the same 480 by 458 coordinate space as the empty tray.
async function packSuitcase(items,trayDepth,selection){
  const tray=el('canvas',{width:1920,height:1770});
  const flat=flatTray(),g=flat.getContext('2d');
  g.scale(reliefScale,reliefScale);
  function slotFit(key,inset=10){
    const [x,y,w,h]=moldSlots[key];
    return [x+w/2,y+h/2,w-inset*2,h-inset*2];
  }

  const clothes=slotFit('clothes',5);
  clothes[0]-=5;clothes[1]+=3; // the wide sleeves lie high up, where the leaning well is further to the left
  const positions={
    doll:slotFit('doll',10),
    // the same air round every outline
    top:slotFit('top',4),
    bot:slotFit('bot',4),
    head:slotFit('head',5.5),
    shoe:slotFit('shoe',5.5),
    bag:slotFit('bag',6),
    hand:slotFit('spare',2)
  };
  // the floor of a well lies a little below the middle of its rim, as the camera looks in from the front
  for(const [kind,dx,dy] of [['doll',0,moldSlots.doll[3]*.02],['top',1,4],['head',-3,4],['bag',-4,4],['bot',1,4],['shoe',-2,3],['hand',0,-1]]){positions[kind][0]+=dx;positions[kind][1]+=dy}
  if(trayVariant(selection)==='set')positions.top=clothes;
  if(selection.top===10){
    positions.lid=slotFit('top',12);
    positions.top=slotFit('bot',8);
  }

  const pieces=[];
  function place(source,crop,[x,y,maxWidth,maxHeight],kind){
    const scale=(ZOOM[kind]?.96*ZOOM[kind]:1)*Math.min(maxWidth/crop[2],maxHeight/crop[3]);
    pieces.push({source,crop,kind,position:[x,y,crop[2]*scale,crop[3]*scale]});
  }

  for(const {source,crop,kind} of items){
    const category=kind==='top'&&trayVariant(selection)==='set'?'set':kind;
    if(kind==='hand'&&selection.hand===1){
      const cup=shortStraw(source,crop),[x,y,w,h]=positions.hand,k=Math.min(w/cup.crop[2],h/cup.crop[3]);
      place(source,cup.crop,[x+cup.aside*k,y,w,h],category);
    }else if(kind==='bot'){
      const skirt=shortWaist(source,crop);
      place(skirt.source,skirt.crop,positions.bot,category);
    }else place(source,crop,positions[kind],category);
  }

  for(const piece of pieces){
    await pause();
    const tile=drawKitPart(piece,trayDepth);
    g.drawImage(tile.canvas,tile.x,tile.y,tile.width,tile.height);
  }
  await pause();
  paintProjectedTray(tray,flat,[25,128,465,407]);
  return tray;
}

// the name on the plate, in the slant of the design picture (1306 wide)
function drawVelvetTag(canvas,label){
  const g=canvas.getContext('2d');
  g.save();
  g.scale(canvas.width/1306,canvas.height/1204);
  g.translate(433,945);
  g.rotate(-.045);
  g.textAlign='center';
  g.textBaseline='middle';
  const text=label?label+' ♡':'♡';
  let size=30;
  do g.font=`700 ${size}px Pretendard,sans-serif`;while(g.measureText(text).width>146&&--size>15);
  g.fillStyle='#e23a80';
  g.fillText(text,0,0);
  g.restore();
}

async function loadShell(selection){
  const image=new Image();
  image.src=trayPath(selection);
  await image.decode();
  const canvas=el('canvas',{width:1920,height:1770});
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  return canvas;
}
async function prepareShareImage(items,selection){
  const [trayDepth,shell]=await Promise.all([loadTrayDepth(selection),loadShell(selection)]);
  const tray=await packSuitcase(items,trayDepth,selection);
  const canvas=el('canvas',{width:tray.width,height:tray.height});
  const g=canvas.getContext('2d');
  g.drawImage(shell,0,0,canvas.width,canvas.height);
  g.drawImage(tray,0,0);
  return canvas;
}
let sky=null;
const loadSky=()=>sky||(sky=(async()=>{const image=new Image();image.src='kit/arrival-sky.webp';await image.decode();return image})().catch(error=>{sky=null;throw error}));
// the case has nothing behind it on the page. A photo needs a ground: the sky the friend will see it in
async function photograph(kit){
  if(!shareBase)return kit;
  const {width,height}=kit,canvas=el('canvas',{width,height}),g=canvas.getContext('2d');
  const ground=g.createLinearGradient(0,0,0,height);
  ground.addColorStop(0,'#cdbdf3');
  ground.addColorStop(1,'#f6d3e6');
  g.fillStyle=ground;
  g.fillRect(0,0,width,height);
  const image=await loadSky().catch(()=>null);
  if(image){
    const k=Math.max(width/image.width,height/image.height),w=image.width*k,h=image.height*k;
    g.drawImage(image,(width-w)/2,height-h,w,h);
  }
  g.shadowColor='#43214a66';
  g.shadowBlur=60;
  g.shadowOffsetY=36;
  g.drawImage(kit,0,0);
  return canvas;
}
const recipient=()=>DR.giftName(K('input').value.trim());
function drawTag(canvas,label){const g=canvas.getContext('2d');const t=(label||'딸바')+' ♡';g.fillStyle='#d0487a';g.textAlign='center';g.textBaseline='middle';let z=44;do g.font=`600 ${z}px Pretendard,sans-serif`;while(g.measureText(t).width>200&&(z-=2)>20);g.fillText(t,332,1104,200)}
// the sender sees the very case the friend will open; the older drawing only when that one could not be loaded
function name(){
  const g=page.getContext('2d');
  g.clearRect(0,0,page.width,page.height);
  g.drawImage(shareBase||base,0,0);
  (shareBase?drawVelvetTag:drawTag)(page,recipient());
}
const ready=()=>{
  blob=photograph(page).then(c=>new Promise(r=>c.toBlob(r,'image/jpeg',.92)));photo=null;if(LINKS.kakao)photo=Promise.race([new Promise(r=>setTimeout(r,9000,null)),talk().then(async k=>(await k.Share.uploadImage({file:[new File([await blob],'laneige-kit.jpg',{type:'image/jpeg'})]})).infos.original.url).catch(()=>null)])};
const code=()=>DR.codeOf(look),giftLink=()=>{
  const url=new URL('gift/',home());
  url.searchParams.set('k',code());
  if(recipient())url.searchParams.set('name',recipient());
  return url.href;
};
let sdk=null;const talk=()=>sdk||(sdk=new Promise((ok,no)=>{const s=el('script',{src:'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js',crossOrigin:'anonymous'});s.onload=()=>{Kakao.isInitialized()||Kakao.init(LINKS.kakao);ok(Kakao)};s.onerror=()=>{sdk=null;no(Error('kakao'))};document.head.append(s)}));
const stage=ask=>{K('h2').textContent=ask?'이대로 선물할까요?':'친구에게 보내요';K('.no').hidden=K('.write').hidden=!ask;K('.back').hidden=ask;K('.ways').hidden=ask;K('small').textContent=''};
function dress(){
  // fetched while the friend's clothes are being chosen, so packing starts at once
  for(const get of [loadArt,loadBody])get().catch(()=>{});
  for(const top of [0,6]){loadTrayDepth({top}).catch(()=>{});new Image().src=trayPath({top})}
  loadSky().catch(()=>{});
  DR.open(false,{title:'친구에게 줄 의상세트를 골라요',ok:'완성하기',done:finish})}
async function finish(l){look=l;kit.hidden=false;stage(true);K('.yes').disabled=true;K('small').textContent='';
  const bar=el('i'),card=el('div',{className:'packing',role:'status'},'선물을 포장하고 있어요',el('span',{},bar));let steps=0;
  const mine=packed=()=>{bar.style.transform='scaleX('+Math.min(1,++steps/18)+')'};
  K('.pic').replaceChildren(card);base=page=shareBase=null;await pause();await pause();
  const show=()=>{
    page=el('canvas',shareBase?{width:shareBase.width,height:shareBase.height}:{width:W,height:H});
    page.setAttribute('role','img');
    page.setAttribute('aria-label','고른 옷이 담긴 라네즈 선물 키트');
    name();
    K('.pic').replaceChildren(page,card);
  };
  try{
    // the empty case is there at once, so the name can be written while the things are packed
    const shell=await loadShell(l).catch(()=>null);
    if(kit.hidden||look!==l)return;
    if(shell){shareBase=shell;show();await pause()}
    const items=[];
    await build(items);
    if(kit.hidden||look!==l)return;
    const prepared=await prepareShareImage(items,l).catch(()=>null);
    if(kit.hidden||look!==l)return;
    shareBase=prepared;
    show();K('.yes').disabled=false;K('small').textContent=''}catch(e){console.error(e);K('small').textContent='키트를 만들지 못했어요. 뒤로 갔다가 다시 해 주세요'}finally{card.remove();if(packed===mine)packed=null}}
function returnToDress(){
  K('input').blur();
  K('.pic').replaceChildren();
  base=page=shareBase=null;
  kit.hidden=true;
  DR.resetCamera();
}
K('input').oninput=()=>page&&name();for(const t of['keydown','keyup'])kit.addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Escape')returnToDress()});
K('.no').onclick=returnToDress;K('.yes').onclick=()=>{
  if(K('input').value.trim()&&!recipient()){
    K('small').textContent='사용할 수 없는 이름이에요. 한글, 영어, 숫자로 8자까지 적어 주세요.';
    K('input').focus();
    return;
  }
  stage(false);ready();
};
const leave=()=>{K('input').value='';kit.hidden=true;DR.close();base=page=null};K('.back').onclick=leave;
K('.talk').onclick=async()=>{const url=giftLink(),title=DR.nick()+'님이 선물을 보냈어요',text='확인해 보세요! 라네즈 딸바 온라인 팝업에서 열려요';let r='';
  if(LINKS.kakao){K('small').textContent='사진을 준비하고 있어요';const img=await photo;if(img)try{Kakao.Share.sendDefault({objectType:'feed',content:{title,description:text,imageUrl:img,imageWidth:shareBase?.width||W,imageHeight:shareBase?.height||H,link:{mobileWebUrl:url,webUrl:url}},buttons:[{title:'선물 열어보기',link:{mobileWebUrl:url,webUrl:url}}]});r='sent'}catch{}}
  if(!r&&navigator.share&&navigator.canShare){
    const jpg=await blob;
    if(jpg)try{
      const data={title,text:title+'. 확인해 보세요!',url,files:[new File([jpg],'laneige-kit.jpg',{type:'image/jpeg'})]};
      if(navigator.canShare(data)){await navigator.share(data);r='sent'}
    }catch(e){if(e.name==='AbortError')r='closed'}
  }
  if(!r)r=await send(undefined,undefined,url);K('small').textContent={sent:'선물을 보냈어요',copied:'링크를 복사했어요. 카카오톡에 붙여 넣어 주세요',failed:'링크를 복사하지 못했어요',closed:''}[r]};
K('.link').onclick=async()=>{K('small').textContent=await copy(giftLink())==='copied'?'선물 링크를 복사했어요':'링크를 복사하지 못했어요'};
/* phones keep pictures through the share window; elsewhere it is a download */
K('.save').onclick=async()=>{const f=new File([await blob],'laneige-kit.jpg',{type:'image/jpeg'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}const a=el('a',{href:URL.createObjectURL(f),download:f.name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);K('small').textContent='사진을 저장했어요'};

/* ---- a friend opens the link ---- */
let left=0, incoming=null, giftName='';
const parcel=el('dialog',{id:'parcel',innerHTML:`
<div class="letter">
  <header>
    <div class="brand">LANEIGE</div>
    <h2 tabindex="-1" aria-live="polite">친구의 선물이 도착했어요</h2>
  </header>
  <div class="present">
    <div class="case-well" hidden><img class="open-shell" alt="" hidden><div class="well-content"></div></div>
    <div class="case-lid" aria-hidden="true">
      <img alt="">
      <span class="name-tag" hidden></span>
      <div class="case-lining"></div>
    </div>
    <button class="unwrap" type="button" aria-label="하트 잠금 열기"></button>
  </div>
  <button class="open-action" type="button">선물 열어보기</button>
  <button class="wear" type="button" hidden>입고 빌리지로 가기</button>
</div>`});
parcel.setAttribute('aria-label','선물 키트');
document.body.append(parcel);
const unwrap=parcel.querySelector('.unwrap'),wear=parcel.querySelector('.wear'),heading=parcel.querySelector('h2');
parcel.oncancel=e=>e.preventDefault();
parcel.onkeydown=parcel.onkeyup=e=>e.stopPropagation();
const present=parcel.querySelector('.present');
const lid=parcel.querySelector('.case-lid');
const well=parcel.querySelector('.case-well');
const contents=parcel.querySelector('.well-content');
const openShell=parcel.querySelector('.open-shell');
let shellReady;
const tag=parcel.querySelector('.name-tag');
const openAction=parcel.querySelector('.open-action');
unwrap.onclick=openAction.onclick=async()=>{
  if(openAction.disabled)return;
  unwrap.disabled=openAction.disabled=true;
  openAction.textContent='선물을 열고 있어요…';
  look=incoming;
  const items=[];
  try{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const trayDepth=await shellReady;
    await build(items);
    well.classList.toggle('has-art',!!trayDepth);
    openShell.hidden=!trayDepth;
    const tray=trayDepth?await packSuitcase(items,trayDepth,incoming):base;
    if(trayDepth)drawVelvetTag(tray,giftName);
    else drawTag(tray,giftName);
    tray.className='kit-tray';
    tray.setAttribute('role','img');
    tray.setAttribute('aria-label','친구가 고른 의상 키트');
    contents.prepend(tray);
    well.hidden=false;
    present.classList.add('opening');
    await Promise.allSettled(present.getAnimations({subtree:true})
      .filter(animation=>animation.animationName!=='swayTag').map(animation=>animation.finished));
    if(!giftName)heading.textContent='친구가 고른 딸바 의상세트';
  }catch(error){
    console.warn(error);
    heading.textContent='사진을 불러오지 못했어요. 바로 입어볼까요?';
  }
  present.classList.replace('opening','opened');
  lid.hidden=well.hidden||well.classList.contains('has-art');
  unwrap.hidden=openAction.hidden=true;
  wear.hidden=false;
  wear.focus({preventScroll:true});
};
wear.onclick=()=>{
  Object.assign(DR.L,incoming,{hand:0}); // the clothes only: a smoothie in the hand and the footprints are for whoever makes one
  DR.wearName(giftName);
  S.face=S.yaw+Math.PI;
  landGift();
  left=7;
  incoming=base=look=null;
  parcel.close();
  parcel.remove();
};
const G={
arrive(){
  const query=new URLSearchParams(location.search),k=query.get('gift');
  incoming=k&&DR.lookOf(k);
  giftName=DR.giftName(query.get('name'));
  if(incoming&&giftName){
    heading.textContent=giftName+'님을 위한 선물';
    tag.hidden=false;
    tag.textContent=giftName;
    thanks.textContent=giftName+'님, 선물 받은 옷이 잘 어울려요!';
  }
  return !!incoming;
},
step(dt){
  if(incoming){
    if(!parcel.open&&!window.openingOn&&!$('opening')){
      lid.querySelector('img').src='kit/arrival-case.webp';
      openShell.src=trayPath(incoming);
      shellReady=Promise.all([loadTrayDepth(incoming),openShell.decode()]).then(([depth])=>depth,()=>null);
      parcel.showModal();
      heading.focus({preventScroll:true});
      Promise.all([loadArt(),loadBody()]).catch(()=>{}); // build retries on tap
    }
    return;
  }
if(left>0&&!window.openingOn){if(left===7){act(S,2,3);thanks.hidden=false}left-=dt;if($('mi'))$('mi').hidden=true;if(left<=0)thanks.hidden=true}
  const on=!DR.on&&!SM.on&&kit.hidden&&S.view==='walk'&&!(left>0)&&!TK.quiet&&Math.hypot(S.x-TK.x,S.z-TK.z)<8;if(near.hidden===on)near.hidden=!on;if(on){const q=$('quest'),r=q&&!q.hidden&&q.getBoundingClientRect(),y=r&&r.height&&innerHeight>480?r.bottom+8+'px':'';if(near.style.top!==y)near.style.top=y;TK.tag.hidden=true}},
get unwrapping(){return parcel.open},get open(){return!!incoming||!kit.hidden},finish,dress,code,giftLink,LINKS};return G};
