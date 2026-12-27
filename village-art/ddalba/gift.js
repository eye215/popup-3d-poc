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
#parcel .case-well.has-art{inset:0;padding:0;border:0;border-radius:0;box-shadow:none;background:none;transform:none;inset:0}
#parcel .open-shell{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;border-radius:8px;box-shadow:0 14px 26px #42234c25}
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
#kit{position:fixed;inset:0;z-index:6;display:grid;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center;gap:10px;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#fbdfe9,#f8cbd9);touch-action:manipulation}
#kit h2{font:400 24px/1.25 Pretendard,sans-serif;margin:4px 0 0;text-align:center;word-break:keep-all}#kit .pic{width:100%;height:100%;min-height:0;display:grid;place-items:center}#kit .pic canvas{max-width:100%;max-height:100%;border-radius:22px;box-shadow:0 8px 28px #a0406033}
#kit .low{width:min(420px,100%);display:grid;gap:8px}#kit .ways{display:grid;gap:8px}#kit .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#kit button{min-height:52px;font:400 19px/1.2 Pretendard,sans-serif;background:#fffafc}#kit .yes{background:var(--berry);color:#fff}#kit .talk{background:#fee500;color:#3c1e1e}#kit small{text-align:center;font-size:13px;min-height:18px}
#kit label{display:flex;align-items:center;gap:10px;background:#fffafc99;border-radius:14px;padding:0 6px 0 14px;font:400 16px/1 Pretendard,sans-serif;white-space:nowrap}#kit input:focus{outline:0}#kit label:focus-within{outline:3px solid var(--berry)}#kit input{flex:1;height:44px;border:0;background:none;font:400 18px/1 Pretendard,sans-serif;color:var(--berry);user-select:text;-webkit-user-select:text}
#thanks{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:max-content;max-width:calc(100vw - 28px);background:#fffafcf2;border-radius:20px;padding:12px 20px;text-align:center;font:400 19px/1.35 Pretendard,sans-serif;word-break:keep-all;pointer-events:none;box-shadow:0 2px 8px #a0406026}
@media(max-height:480px){#near{top:14px;left:14px;right:auto;margin:0}#near>*{min-height:44px}#kit{grid-template:auto 1fr/minmax(0,1fr) minmax(0,1fr);column-gap:16px}#kit h2{grid-column:2;font-size:20px}#kit .pic{grid-column:1;grid-row:1/3}#kit .low{grid-column:2;align-self:end}#kit button{min-height:44px;font-size:17px}#thanks{top:14px}}`;document.head.append(css);

/* ---- at the truck ---- */
const near=el('div',{id:'near',hidden:true},el('a',{href:LINKS.coupon,target:'_blank',rel:'noopener',textContent:'올리브영 쿠폰 받기'}),el('button',{className:'main',textContent:'친구에게 라네즈 딸바 립마스크 의상세트 선물하기'}),el('button',{textContent:'친구에게 공유하기'}));
near.children[1].onclick=()=>dress();near.children[2].onclick=async e=>{const r=await send('LANEIGE 딸바 빌리지','라네즈 딸바 빌리지에서 같이 놀아요!',home());if(r==='copied')flash(e.target,'링크를 복사했어요')};
const flash=(b,t)=>{const o=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=t;clearTimeout(b.wait);b.wait=setTimeout(()=>b.textContent=o,2200)};
const home=()=>new URL('./',location.href.split(/[?#]/)[0]).href;
/* the phone's own share window, or a copied link where there is none */
async function copy(t){try{await navigator.clipboard.writeText(t);return'copied'}catch{const i=el('textarea',{value:t});document.body.append(i);i.select();const ok=document.execCommand('copy');i.remove();return ok?'copied':'failed'}}
async function send(title,text,url){if(navigator.share)try{await navigator.share(title?{title,text,url}:{url});return'sent'}catch(e){if(e.name==='AbortError')return'closed'}return copy(url)}

/* ---- the kit ---- */
const kit=el('div',{id:'kit',hidden:true});kit.setAttribute('role','dialog');kit.setAttribute('aria-modal','true');kit.setAttribute('aria-label','선물 키트');
kit.innerHTML='<h2></h2><div class="pic"></div><div class="low"><label>이름표<input maxlength="8" placeholder="친구의 캐릭터 이름" autocomplete="off"></label><div class="two ask"><button class="no">아니요</button><button class="yes">네</button></div><div class="ways" hidden><button class="talk">카카오톡으로 선물하기</button><div class="two"><button class="link">링크 복사</button><button class="save">사진 저장</button></div><button class="back">돌아가기</button></div><small aria-live="polite"></small></div>';
const thanks=el('div',{id:'thanks',hidden:true,innerHTML:'친구가 보낸<br>라네즈 딸바 의상세트가 도착했어요!'});document.body.append(near,kit,thanks);const K=q=>kit.querySelector(q);
const W=1216,H=1293,DOLL=[98,366,484,986],AT={top:[0,0],bot:[0,1],head:[1,0],bag:[2,0],shoe:[1,1],hand:[2,1]}; // the skirt lies under the top; a set takes both places as one big one
const isSet=()=>look.top>=6,slot=k=>{const[c,r]=AT[k],y=364+r*256;return!isSet()?[510+c*216,y,714+c*216,y+242]:c?[594+c*188,y,770+c*188,y+242]:[510,364,770,862]},places=()=>Object.keys(AT).filter(k=>k!=='bot'||!isSet());
let art=null,look=null,page=null,base=null,shareBase=null,blob=null,photo=null;
const trayVariant=selection=>selection.top>=6&&selection.top!==10?'set':'split';
const trayPath=selection=>'kit/arrival-tray-'+trayVariant(selection)+'.webp';
const loadedDepth=new Map();
function loadTrayDepth(selection){
  const variant=trayVariant(selection);
  if(!loadedDepth.has(variant)){
    const image=new Image();
    image.src='kit/tray-depth-'+variant+'.png';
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
const SIZE={top:1,bot:.95,shoe:.80,bag:.69,head:.66,hand:.74},sizeOf=k=>k==='head'&&look.head===4?.86:SIZE[k];
const put=(g,c,box,pad,from,z=1,[a0,b0,a1,b1]=box,items,kind)=>{const t=from||trim(c);if(!t)return;const[x0,y0,x1,y1]=box,k=Math.min((x1-x0-pad*2)/t[2],(y1-y0-pad*2)/t[3])*z,w=t[2]*k,h=t[3]*k,X=(x0+x1-w)/2,Y=(y0+y1-h)/2,r=Math.max(w,h)*.85,q=g.createRadialGradient(X+w*.3,Y+h*.25,0,X+w*.3,Y+h*.25,r);g.save();g.beginPath();g.roundRect(a0+4,b0+4,a1-a0-8,b1-b0-8,a1-a0>300?90:30);g.clip();q.addColorStop(0,'rgba(255,236,242,.50)');q.addColorStop(1,'rgba(255,236,242,0)');g.fillStyle=q;g.fillRect(a0,b0,a1-a0,b1-b0); // light on the floor behind it, a long soft shadow, then a close one where it lies
  for(const[a,b,sx,sy]of[[.28,30,14,24],[.32,8,4,6]]){g.shadowColor=`rgba(176,52,96,${a})`;g.shadowBlur=b;g.shadowOffsetX=sx;g.shadowOffsetY=sy;g.drawImage(c,...t,X,Y,w,h)}g.restore();
  if(items)items.push({source:c,crop:t,kind});
};
/* the bag with its gold chain resting above it: where the chain is fixed on each bag, in parts of its width and height */
const bagBodies=new WeakMap();
const bagSurfaces=new WeakMap();
const ENDS=[0,[[.12,.34],[.88,.32]],[[.18,.07],[.685,.06]],[[.38,.05],[.70,.74]]];
const strap=(p,n)=>{const t=trim(p);if(!t||!ENDS[n])return p;const[,,w,h]=t,u=Math.max(w,h),c=el('canvas',{width:w+u*.6|0,height:h+u*.75|0}),g=c.getContext('2d'),ox=(c.width-w)/2,oy=u*.59,[A,B]=ENDS[n].map(([x,y])=>[ox+x*w,oy+y*h]),M=[ox+w*.47,oy-u*.38],
  cv=[[A,[A[0]-u*.42,A[1]-u*.16],[M[0]-u*.62,M[1]],M],[M,[M[0]+u*.55,M[1]],[B[0]+u*.40,B[1]-u*.12],B]],pts=[];
  for(const q of cv)for(let i=0;i<=200;i++){const k=i/200,m=1-k;pts.push([0,1].map(d=>m*m*m*q[0][d]+3*m*m*k*q[1][d]+3*m*k*k*q[2][d]+k*k*k*q[3][d]))}
  const L=u*.062,links=[];let run=0,last=pts[0];for(const q of pts){run+=Math.hypot(q[0]-last[0],q[1]-last[1]);if(run>=L*.66){links.push([...q,Math.atan2(q[1]-last[1],q[0]-last[0])]);run=0}last=q}
  g.lineCap='round';const one=([x,y,a],flat)=>{for(const[col,lw,dx]of[['#98541f',.36,0],['#e8ae48',.25,0],['#ffe291',.13,-.04],['#fff8de',.06,-.08]]){g.save();g.translate(x+dx*L,y+dx*L);g.rotate(a);g.strokeStyle=col;g.lineWidth=L*lw;g.beginPath();if(flat){g.moveTo(-L*.36,0);g.lineTo(L*.36,0)}else g.ellipse(0,0,L*.5,L*.32,0,0,7);g.stroke();g.restore()}};
  links.forEach((q,i)=>i%2||one(q));links.forEach((q,i)=>i%2&&one(q,1));g.drawImage(p,...t,ox,oy,w,h);bagBodies.set(c,[ox,oy,w,h]);
  if(p.kitSurface){
    const surface=el('canvas',{width:c.width,height:c.height});
    surface.getContext('2d').drawImage(p.kitSurface,...t,ox,oy,w,h);
    bagSurfaces.set(c,surface);
  }
  if(p.kitReceiver){
    const layer=name=>{
      const image=el('canvas',{width:c.width,height:c.height});
      image.getContext('2d').drawImage(p.kitReceiver[name],ox-t[0],oy-t[1]);
      return image;
    };
    c.kitReceiver={underside:layer('underside'),shadow:layer('shadow'),contactLimit:p.kitReceiver.contactLimit};
  }
  return c};
let body=null;const loadBody=()=>body||(body=Promise.all([new Promise((ok,no)=>{const s=el('script',{src:'kit/base-3.js'});s.onload=ok;s.onerror=()=>no(Error('body'));document.head.append(s)}),new Promise((ok,no)=>{const i=new Image;i.onload=()=>{window.MODELS.BasePaint=i;ok()};i.onerror=()=>no(Error('paint'));i.src='kit/base-2.webp'})]).catch(e=>{body=null;throw e}));
const pilotParts=new Set(['doll','top','bot','shoe','bag']);
const kitPilot=selection=>DR.codeOf(selection)==='233760702020141000a9'&&
  new URLSearchParams(location.search).get('kitPilot')==='1';

async function build(items){const[[back,setPart]]=await Promise.all([loadArt(),loadBody()]);for(let i=0;i<60&&DR.prints(look).some(DR.wait);i++)await new Promise(r=>setTimeout(r,100)); // pictures of printed cloth
  await document.fonts?.load('600 40px Pretendard','딸바').catch(()=>{});const c=el('canvas',{width:W,height:H}),g=c.getContext('2d');g.drawImage(back,0,0,W,H);if(isSet())g.drawImage(setPart,490,340);
  const pilot=!!items&&kitPilot(look);
  put(g,picture('doll',look,900,pilot),DOLL,14,null,1,DOLL,items,'doll');
  const jar=look.top===10; // the lip mask jar: its lid lies above it, and it goes without a bag
  for(const k of places()){if(items&&k==='hand')continue;if((!look[k]||jar&&k==='bag')&&['head','bag','hand'].includes(k)){const[a,b,x,y]=slot(k);g.save();g.translate((a+x)/2,(b+y)/2);g.fillStyle='#fff6';for(const[u,v,r]of[[-22,8,24],[24,-20,15],[26,30,11]]){g.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,m=i%2?r*.28:r;g.lineTo(u+Math.sin(q)*m,v-Math.cos(q)*m)}g.fill()}g.restore();continue}
    let p=picture(k,k==='shoe'&&look.shoe===2?{...look,top:0,bot:0}:look,k==='top'?640:440,pilot&&pilotParts.has(k)),b=slot(k);if(k==='bag')p=strap(p,look.bag);if(jar&&k==='top'){put(g,picture('lid',look,440),[b[0],b[1]+22,b[2],b[1]+168],14,null,1,slot(k),items,'lid');b[1]+=162}
    put(g,p,b,k==='top'||k==='bot'?9:10,null,sizeOf(k),slot(k),items,k)}

  /* light falling into the case from the top left, and a little depth at the other end */
  g.save();g.beginPath();g.roundRect(88,350,1068,756,70);g.clip();for(const[m,x,y,r,c0]of[['soft-light',170,330,820,'rgba(255,246,240,.30)'],['multiply',1120,1120,640,'rgba(240,150,176,.22)']]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c0);q.addColorStop(1,c0.replace(/[\d.]+\)$/,'0)'));g.globalCompositeOperation=m;g.fillStyle=q;g.fillRect(0,0,W,H)}g.restore();
  /* the glass over the things: one thin slanted shine, at the same spot in every place */
  for(const[x,y,X,Y]of[DOLL,...places().map(slot)]){const w=X-x,h=Y-y;g.save();g.beginPath();g.roundRect(x+12,y+12,w-24,h-24,w>300?84:24);g.clip();const q=(w+h*.62),n=1+.62*.62,at=t=>[x+q*t/n,y+q*t*.62/n],l=g.createLinearGradient(...at(.24),...at(.64));for(const[t,a]of[[0,0],[.2,.07],[.62,.03],[.68,0],[.8,0],[.83,.05],[.9,.04],[.93,0],[1,0]])l.addColorStop(t,`rgba(255,246,250,${a})`);g.fillStyle=l;g.fillRect(x,y,w,h);g.restore()}
  base=c}
// Exact squared Euclidean distance, using the lower envelope of parabolas
// on the rows and then the columns. No finite grid directions are privileged.
function squaredDistance(mask,width,height,target){
  const n=Math.max(width,height),d=new Float32Array(width*height);
  const values=new Float32Array(n),sites=new Int32Array(n),edges=new Float64Array(n+1);
  const far=(width+height)**2;
  for(let i=0;i<mask.length;i++)d[i]=mask[i]===target?0:far;

  function transform(start,stride,length){
    for(let q=0;q<length;q++)values[q]=d[start+q*stride];
    let k=0;
    sites[0]=0;edges[0]=-Infinity;edges[1]=Infinity;
    for(let q=1;q<length;q++){
      let s;
      for(;;){
        const p=sites[k];
        s=(values[q]+q*q-values[p]-p*p)/(2*(q-p));
        if(s>edges[k])break;
        k--;
      }
      sites[++k]=q;edges[k]=s;edges[k+1]=Infinity;
    }
    k=0;
    for(let q=0;q<length;q++){
      while(edges[k+1]<q)k++;
      const p=sites[k];
      d[start+q*stride]=(q-p)**2+values[p];
    }
  }

  for(let y=0;y<height;y++)transform(y*width,1,width);
  for(let x=0;x<width;x++)transform(x,width,height);
  return d;
}

// Corners of the open case's inner tray in artwork coordinates. All parts,
// relief and shadows share the same plane before this projective transform.
const planeWidth=390,planeHeight=250,reliefScale=4;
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
  ctx.scale(2,2);
  ctx.clip(trayRim);
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(projected,0,0,480,458);
  ctx.restore();
}

// Fixed rounded wells from the reference, in the plane of the open lid artwork.
const moldSlots={
  "doll":[7,12,126,160,24],"tag":[13,189,126,44,14],
  "clothes":[152,8,89,136,17],"top":[154,7,88,60,14],"bot":[151,77,88,64,15],
  "head":[250,7,64,62,14],"bag":[334,5,66,58,15],"shoe":[242,78,68,66,15],"spare":[320,80,72,64,15],
  "jar":[151,150,92,82,18],"spoon":[258,153,30,84,13],"mirror":[302,154,85,84,19]
};
const trayWidth=planeWidth*reliefScale,trayHeight=planeHeight*reliefScale;

const kitPartScale={doll:1.18,top:1.13,bot:1.08,set:1.22,shoe:1.13,bag:1.17,jar:1.08};
const protrusion={doll:.68,top:.39,bot:.35,set:.39,shoe:.57,bag:.65,head:.48,lid:.64,jar:.68,spoon:.35,mirror:.52};

// Spatial profile used when a color render has no aligned depth buffer.
// Keep the main body seated below loose accessories and raised features.
function partHeight(kind,x,y,bag){
  if(kind==='doll')return .19+.76*(1-smooth(.23,.59,y))+.12*(1-smooth(.18,.36,Math.abs(x-.5)));
  if(kind==='bag'&&bag){
    const [left,top,right,bottom]=bag;
    return .18+.78*smooth(left-.04,left+.06,x)*(1-smooth(right-.06,right+.04,x))*
      smooth(top-.04,top+.06,y)*(1-smooth(bottom-.06,bottom+.04,y));
  }
  if(kind==='head')return .39+.56*(1-smooth(.13,.46,Math.hypot(x-.5,y-.42)));
  if(kind==='jar'||kind==='lid')return .42+.56*(1-smooth(.23,.92,y));
  if(kind==='shoe')return .36+.49*smooth(.28,.86,y);
  return .32+.63*(1-smooth(.12,.51,Math.abs(x-.5)));
}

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

function drawKitPart({source,crop,position,kind,slot},trayDepth){
  const [x,y,width,height]=position;
  const raised=protrusion[kind],doll=kind==='doll';
  const receiver=source.kitReceiver;
  const softFinish=receiver&&doll&&source.kitSoftFinish;
  const pad=17;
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
  }
  ctx.save();
  align();
  ctx.imageSmoothingQuality='high';
  drawPocketPart(ctx,source,crop,width,height,receiver?null:kind);
  ctx.restore();
  const part=ctx.getImageData(0,0,w,h).data;
  const surface=source.kitSurface||bagSurfaces.get(source);
  let geometry,lowHeight=0,highHeight=0;
  ctx.clearRect(0,0,w,h);
  if(surface){
    ctx.save();
    align();
    drawPocketPart(ctx,surface,crop,width,height,receiver?null:kind,source);
    ctx.restore();
    geometry=ctx.getImageData(0,0,w,h).data;
    const heights=[];
    for(let i=0;i<geometry.length;i+=16){
      if(geometry[i+3]>235)heights.push(geometry[i]);
    }
    heights.sort((a,b)=>a-b);
    lowHeight=heights[Math.floor(heights.length*.07)]||0;
    highHeight=heights[Math.floor(heights.length*.94)]||0;
    ctx.clearRect(0,0,w,h);
  }
  const bagBody=kind==='bag'?bagBodies.get(source):null;
  let bodyBounds;
  if(bagBody){
    const [bx,by,bw,bh]=bagBody,[cx,cy,cw,ch]=crop;
    bodyBounds=[(bx-cx)/cw,(by-cy)/ch,(bx+bw-cx)/cw,(by+bh-cy)/ch];
  }
  let underside,projected;
  if(receiver){
    ctx.save();
    align();
    drawPocketPart(ctx,receiver.underside,crop,width,height,null);
    ctx.restore();
    underside=ctx.getImageData(0,0,w,h).data;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    align();
    const [sx,sy,sw,sh]=crop,scale=width/sw;
    ctx.drawImage(receiver.shadow,-width/2-sx*scale,-height/2-sy*height/sh,
      receiver.shadow.width*scale,receiver.shadow.height*height/sh);
    ctx.restore();
    projected=ctx.getImageData(0,0,w,h).data;
    ctx.clearRect(0,0,w,h);
  }
  const [slotX,slotY,slotW,slotH]=moldSlots[slot];
  const withinSlot=(row,col)=>{
    const x=col/reliefScale,y=row/reliefScale;
    return x>slotX&&x<slotX+slotW&&y>slotY&&y<slotY+slotH;
  };
  // A padded doll pocket has two broad supports. Sample proximity around
  // the torso and heels separately for AO, while leaving the cast plane flat.
  const supportDepth=[255,255];
  if(underside&&doll){
    for(let row=1;row<h-1;row++){
      const y=(row-centerY)/(height*reliefScale)+.5;
      if(y<.59)continue;
      const support=y>.82?1:0;
      for(let col=1;col<w-1;col++){
        const k=(row*w+col)*4;
        if(underside[k+3]>245)supportDepth[support]=Math.min(supportDepth[support],underside[k]);
      }
    }
  }
  const finishDepth=[255,255,255,255,255];
  const contactTolerance=[14,18,10,21,21];
  let feetCenter=.5;
  if(softFinish){
    let first=w,last=-1;
    const footRow=Math.max(1,Math.round(centerY+height*reliefScale*.39));
    for(let row=footRow;row<h-1;row++){
      for(let col=1;col<w-1;col++){
        if(underside[(row*w+col)*4+3]<220)continue;
        first=Math.min(first,col);
        last=Math.max(last,col);
      }
    }
    if(last>first)feetCenter=((first+last)/2-centerX)/(width*reliefScale)+.5;
  }
  const contactRegion=(x,y)=>y>.83?(x<feetCenter?3:4):y<.53?0:Math.abs(x-.5)>.235?2:1;
  if(softFinish){
    for(let row=1;row<h-1;row++){
      const y=(row-centerY)/(height*reliefScale)+.5;
      for(let col=1;col<w-1;col++){
        const k=(row*w+col)*4;
        if(underside[k+3]<245)continue;
        const x=(col-centerX)/(width*reliefScale)+.5;
        const zone=contactRegion(x,y);
        finishDepth[zone]=Math.min(finishDepth[zone],underside[k]);
      }
    }
  }
  const heightMap=new Float32Array(w*h);
  const contactMask=new Uint8Array(w*h),castMask=new Uint8Array(w*h);
  const supportMask=receiver&&doll?new Uint8Array(w*h):null;
  const finishMasks=softFinish?finishDepth.map(()=>new Uint8Array(w*h)):null;
  for(let row=1;row<h-1;row++){
    const y=(row-centerY)/(height*reliefScale)+.5;
    for(let col=1;col<w-1;col++){
      const i=row*w+col;
      if(projected&&projected[i*4+3]>96)castMask[i]=1;
      if(part[i*4+3]<96)continue;
      const x=(col-centerX)/(width*reliefScale)+.5;
      const fallback=partHeight(kind,x,y,bodyBounds);
      const k=i*4;
      const useSurface=geometry&&geometry[k+3]>125&&highHeight-lowHeight>8;
      const volume=useSurface?fallback*.30+.70*smooth(lowHeight,highHeight,geometry[k]):fallback;
      const lift=volume+raised-.7;
      heightMap[i]=lift;
      // The doll rests on its torso and legs. Only low strands supported by
      // the cavity floor contribute contact near the hair.
      const onFloor=doll?(y>.49||useSurface&&volume<.38):kind!=='bag'||volume>.53;
      const resting=underside?underside[k+3]>140&&underside[k]<=receiver.contactLimit:
        onFloor&&lift<raised+(doll?-.01:.12);
      if(valid(top+row,left+col)&&depthAt(top+row,left+col)>4){
        if(resting)contactMask[i]=1;
        if(supportMask&&y>.59&&underside[k+3]>190&&underside[k]<supportDepth[y>.82?1:0]+14) supportMask[i]=1;
        if(finishMasks&&underside[k+3]>190){
          const zone=contactRegion(x,y);
          if(underside[k]<=finishDepth[zone]+contactTolerance[zone])finishMasks[zone][i]=1;
        }
      }
      if(!projected&&lift>.24){
        const reach=(doll?.64:1)*(1.4+5.8*lift);
        const offsetX=Math.round(reach*.59*reliefScale);
        const offsetY=Math.round(reach*reliefScale);
        if(row+offsetY<h&&col+offsetX<w)castMask[(row+offsetY)*w+col+offsetX]=1;
      }
    }
  }
  const contact=squaredDistance(contactMask,w,h,1);
  const cast=squaredDistance(castMask,w,h,1);
  const castInterior=receiver?squaredDistance(castMask,w,h,0):null;
  const nearbySupport=supportMask?squaredDistance(supportMask,w,h,1):null;
  const finishDistance=finishMasks?.map(mask=>squaredDistance(mask,w,h,1));
  const roseBrown=softFinish?[96,36,58]:[117,35,63];
  // A tight contact core remains attached to the foot. Its softer
  // secondary shadow extends down the well in the direction of the light.
  const shadowWeights=[.28,.40,.18,.70,.70];
  const shadowReaches=[2.5,3.3,2.5,4.0,4.0];
  const shadowWidths=[1.6,2.0,1.6,2.35,2.35];
  const out=ctx.createImageData(w,h);
  for(let row=1;row<h-1;row++){
    for(let col=1;col<w-1;col++){
      if(!valid(top+row,left+col))continue;
      const i=row*w+col,j=i*4,rawAlpha=part[j+3];
      const p=depthAt(top+row,left+col);
      const castGap=Math.sqrt(cast[i])/reliefScale;
      const castAlpha=receiver?
        (doll?.105:.145)*smooth(-4,4,(Math.sqrt(castInterior[i])-Math.sqrt(cast[i]))/reliefScale):
        (doll?.13:.10+.13*raised)*Math.exp(-.5*(castGap/2.0)**2)*(1-smooth(4,7,castGap));
      const contactY=receiver?row:Math.max(0,row-Math.round(1.25*reliefScale));
      const gap=Math.sqrt(contact[contactY*w+col])/reliefScale;
      const contactAlpha=(receiver?.66:.54)*smooth(1.2,5,p)*Math.exp(-.5*(gap/(receiver?.95:1.15))**2);
      const supportGap=nearbySupport?Math.sqrt(nearbySupport[contactY*w+col])/reliefScale:gap;
      const occlusion=receiver?.24*smooth(3,7,p)*Math.exp(-.5*(Math.min(gap,supportGap)/1.65)**2):0;
      const floorMask=receiver?(withinSlot(top+row,left+col)?smooth(1.2,4.5,p):0):1;
      let downward=0;
      if(finishDistance){
        for(let zone=0;zone<finishDistance.length;zone++){
          const offset=Math.max(0,row-Math.round(shadowReaches[zone]*reliefScale))*w+
            Math.max(0,col-Math.round(.65*reliefScale));
          const distance=Math.sqrt(finishDistance[zone][offset])/reliefScale;
          const falloff=shadowWeights[zone]*Math.exp(-.5*(distance/shadowWidths[zone])**2);
          const edgeDistance=Math.sqrt(finishDistance[zone][i])/reliefScale;
          const anchor=zone>=3?.36*Math.exp(-.5*(edgeDistance/1.35)**2):0;
          downward=Math.max(downward,1-(1-falloff)*(1-anchor));
        }
      }
      const shadow=floorMask*(1-(1-castAlpha)*(1-contactAlpha)*(1-occlusion)*(1-downward));

      const alpha=smooth(4,246,rawAlpha);
      const dy=(depthAt(top+row+2,left+col)-depthAt(top+row-2,left+col))*reliefScale*.25;
      const lip=receiver?smooth(.7,2,p)*(1-smooth(3,5,p)):
        (1-smooth(5,14,p))*smooth(0,2,p);
      const frontWall=smooth(.12,.91,-dy)*lip;
      const submerged=1-smooth(.15,.65,heightMap[i]);
      const item=alpha*(1-.82*frontWall*submerged);
      const shadowAlpha=shadow*(1-item);
      const combined=item+shadowAlpha;
      if(combined<.001)continue;
      out.data[j]=(roseBrown[0]*shadowAlpha+part[j]*item)/combined;
      out.data[j+1]=(roseBrown[1]*shadowAlpha+part[j+1]*item)/combined;
      out.data[j+2]=(roseBrown[2]*shadowAlpha+part[j+2]*item)/combined;
      out.data[j+3]=combined*255;
    }
  }
  ctx.putImageData(out,0,0);
  return {canvas:tile,x:left/reliefScale,y:top/reliefScale,width:w/reliefScale,height:h/reliefScale};
}

// Tint the photographed floor in the pilot, leaving the walls, lips and frame intact.
function paintPilotFloor(flat,depth){
  const plate=el('canvas',{width:depth.width,height:depth.height});
  const ctx=plate.getContext('2d'),image=ctx.createImageData(plate.width,plate.height);
  for(let i=0;i<image.data.length;i+=4){
    const floor=depth.data[i]*.08;
    if(floor<=3)continue;
    const grain=((Math.imul(i+37,2654435761)>>>23)%13-6)*.9;
    image.data[i]=145+grain;
    image.data[i+1]=49+grain;
    image.data[i+2]=87+grain;
    image.data[i+3]=Math.round(35*smooth(6,13,floor)+16*smooth(3,8,floor)*(1-smooth(8,13,floor)));
  }
  ctx.putImageData(image,0,0);
  const target=flat.getContext('2d');
  target.drawImage(plate,0,0,planeWidth,planeHeight);
}

// Object positions use the same 480 by 458 coordinate space as the empty tray.
function packSuitcase(items,artwork,trayDepth,selection){
  const tray=el('canvas',{width:960,height:916});
  const flat=flatTray(),g=flat.getContext('2d');
  g.scale(reliefScale,reliefScale);
  function slotFit(key,inset=10){
    const [x,y,w,h]=moldSlots[key];
    return [x+w/2,y+h/2,w-inset*2,h-inset*2];
  }

  const clothes=slotFit('clothes',8);
  const positions={
    doll:slotFit('doll',14),
    top:slotFit('top',8),
    bot:slotFit('bot',8),
    head:slotFit('head',9),
    shoe:slotFit('shoe',7),
    bag:slotFit('bag',6)
  };
  if(trayVariant(selection)==='set')positions.top=clothes;
  if(selection.top===10){
    positions.lid=slotFit('top',12);
    positions.top=slotFit('bot',8);
  }

  const pieces=[];
  function place(source,crop,[x,y,maxWidth,maxHeight],kind){
    const slot=kind==='set'?'clothes':kind==='lid'?'top':kind;
    const [,,slotWidth,slotHeight]=moldSlots[slot];
    const [, , imageWidth,imageHeight]=crop;
    const preferred=.96*(kitPartScale[kind]||1)*Math.min(maxWidth/imageWidth,maxHeight/imageHeight);
    const scale=Math.min(preferred,(slotWidth-4)/imageWidth,(slotHeight-4)/imageHeight);
    pieces.push({source,crop,kind,slot,position:[x,y,crop[2]*scale,crop[3]*scale]});
  }

  for(const {source,crop,kind} of items){
    const category=kind==='top'&&selection.top>=6&&selection.top!==10?'set':kind;
    place(source,crop,positions[kind],category);
  }

  function placeAccessory(kind,crop,outline,inset){
    const [x,y,w,h]=crop;
    const scale=3;
    const image=el('canvas',{width:w*scale,height:h*scale}),ctx=image.getContext('2d');
    ctx.scale(scale,scale);
    ctx.translate(-x,-y);
    ctx.clip(new Path2D(outline));
    ctx.drawImage(artwork,0,0,480,H/W*480);
    place(image,[0,0,image.width,image.height],slotFit(kind,inset),kind);
  }

  placeAccessory('jar',[220,354,73,78],
    'M224 361 Q225 354 254 354 Q287 354 290 360 L289 422 Q283 429 255 431 Q229 429 223 423Z',9);
  placeAccessory('spoon',[310,355,23,77],
    'M320 357 Q327 355 329 368 Q331 377 323 388 L326 421 Q326 429 321 430 Q315 430 315 421 L317 388 Q311 379 313 369 Q315 359 320 357Z',7);
  placeAccessory('mirror',[361,351,75,84],
    'M373 356 C383 349 393 351 400 360 Q402 363 407 362 C420 357 432 362 434 374 C439 393 420 404 399 410 C396 416 394 425 389 431 Q383 438 374 431 Q368 428 371 420 L379 405 C370 397 364 386 363 376 Q362 364 373 356Z',8);

  if(pieces.some(piece=>piece.source.kitReceiver))paintPilotFloor(flat,trayDepth);
  for(const piece of pieces){
    const tile=drawKitPart(piece,trayDepth);
    g.drawImage(tile.canvas,tile.x,tile.y,tile.width,tile.height);
  }
  paintProjectedTray(tray,flat,[25,128,465,407]);
  return tray;
}

function drawVelvetTag(canvas,label){
  if(!label)return;
  const flat=flatTray(),g=flat.getContext('2d');
  g.scale(reliefScale,reliefScale);
  const [x,y,w,h]=moldSlots.tag;
  g.translate(x+w/2,y+h/2);
  g.scale(.79,.79);
  const outline=new Path2D();
  outline.roundRect(-53,-13,106,26,7);
  g.save();
  g.filter=`blur(${2.5*reliefScale}px)`;
  g.translate(2,3.6);
  g.fillStyle='rgba(114,34,64,.36)';
  g.fill(outline);
  g.restore();
  g.save();
  g.filter=`blur(${.75*reliefScale}px)`;
  g.translate(.6,1.35);
  g.fillStyle='rgba(103,32,58,.48)';
  g.fill(outline);
  g.restore();
  g.fillStyle='#fff1dc';
  g.fill(outline);
  g.strokeStyle='#d7a88f';
  g.setLineDash([2,2]);
  g.beginPath();
  g.roundRect(-49,-9,98,18,5);
  g.stroke();
  g.fillStyle='#953853';
  g.textAlign='center';
  g.textBaseline='middle';
  g.font='700 16px Pretendard,sans-serif';
  g.fillText(label+' ♡',0,1,90);
  paintProjectedTray(canvas,flat,[50,330,232,404]);
}

async function prepareShareImage(items,selection){
  const shell=new Image();
  shell.src=trayPath(selection);
  const [[artwork],trayDepth]=await Promise.all([loadArt(),loadTrayDepth(selection),shell.decode()]);
  const tray=packSuitcase(items,artwork,trayDepth,selection);
  const canvas=el('canvas',{width:tray.width,height:tray.height});
  const g=canvas.getContext('2d');
  const backdrop=g.createLinearGradient(0,0,0,canvas.height);
  backdrop.addColorStop(0,'#dfd4f9');
  backdrop.addColorStop(1,'#ffddd9');
  g.fillStyle=backdrop;
  g.fillRect(0,0,canvas.width,canvas.height);
  g.drawImage(shell,0,0,canvas.width,canvas.height);
  g.drawImage(tray,0,0);
  return canvas;
}
const recipient=()=>DR.giftName(K('input').value.trim());
function drawTag(canvas,label){const g=canvas.getContext('2d');const t=(label||'딸바')+' ♡';g.fillStyle='#d0487a';g.textAlign='center';g.textBaseline='middle';let z=44;do g.font=`600 ${z}px Pretendard,sans-serif`;while(g.measureText(t).width>200&&(z-=2)>20);g.fillText(t,332,1104,200)}
function name(){
  page.getContext('2d').drawImage(base,0,0);
  drawTag(page,recipient());
}
const ready=()=>{
  const image=shareBase?el('canvas',{width:shareBase.width,height:shareBase.height}):page;
  if(shareBase){
    image.getContext('2d').drawImage(shareBase,0,0);
    drawVelvetTag(image,recipient());
  }
  blob=new Promise(r=>image.toBlob(r,'image/jpeg',.92));photo=null;if(LINKS.kakao)photo=Promise.race([new Promise(r=>setTimeout(r,9000,null)),talk().then(async k=>(await k.Share.uploadImage({file:[new File([await blob],'laneige-kit.jpg',{type:'image/jpeg'})]})).infos.original.url).catch(()=>null)])};
const code=()=>DR.codeOf(look),giftLink=()=>{
  const url=new URL('gift/',home());
  url.searchParams.set('k',code());
  if(recipient())url.searchParams.set('name',recipient());
  return url.href;
};
let sdk=null;const talk=()=>sdk||(sdk=new Promise((ok,no)=>{const s=el('script',{src:'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js',crossOrigin:'anonymous'});s.onload=()=>{Kakao.isInitialized()||Kakao.init(LINKS.kakao);ok(Kakao)};s.onerror=()=>{sdk=null;no(Error('kakao'))};document.head.append(s)}));
const stage=ask=>{K('h2').textContent=ask?'이대로 선물하시겠습니까?':'친구에게 선물을 보내요';K('.ask').hidden=!ask;K('label').hidden=!ask;K('.ways').hidden=ask;K('small').textContent=''};
function dress(){DR.open(false,{title:'친구에게 줄 의상세트를 골라요',ok:'완성하기',done:finish})}
async function finish(l){look=l;kit.hidden=false;stage(true);K('.yes').disabled=true;K('small').textContent='키트를 포장하고 있어요';K('.pic').replaceChildren();await new Promise(r=>setTimeout(r,30));
  shareBase=null;
  try{
    const items=[];
    await build(items);
    if(kit.hidden||look!==l)return;
    const prepared=await prepareShareImage(items,l).catch(()=>null);
    if(kit.hidden||look!==l)return;
    shareBase=prepared;
    page=el('canvas',{width:W,height:H});page.setAttribute('role','img');page.setAttribute('aria-label','고른 옷이 담긴 라네즈 선물 키트');name();K('.pic').replaceChildren(page);K('.yes').disabled=false;K('small').textContent=''}catch(e){console.error(e);K('small').textContent='키트를 만들지 못했어요. 아니요를 누르고 다시 해 주세요'}}
function returnToDress(){
  K('input').blur();
  K('.pic').replaceChildren();
  base=page=shareBase=null;
  kit.hidden=true;
  DR.resetCamera();
}
K('input').oninput=()=>base&&page&&name();for(const t of['keydown','keyup'])kit.addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Escape')returnToDress()});
K('.no').onclick=returnToDress;K('.yes').onclick=()=>{
  if(K('input').value.trim()&&!recipient()){
    K('small').textContent='사용할 수 없는 이름이에요. 한글, 영어, 숫자로 8자까지 적어 주세요.';
    K('input').focus();
    return;
  }
  stage(false);ready();
};
const leave=()=>{K('input').value='';kit.hidden=true;DR.close();base=page=null};K('.back').onclick=leave;
K('.talk').onclick=async()=>{const url=giftLink(),title='라네즈 딸바 립마스크 온라인 팝업',text='온라인 팝업에서 올리브영 할인도 받으세요';let r='';
  if(LINKS.kakao){K('small').textContent='사진을 준비하고 있어요';const img=await photo;if(img)try{Kakao.Share.sendDefault({objectType:'feed',content:{title,description:text,imageUrl:img,imageWidth:shareBase?.width||W,imageHeight:shareBase?.height||H,link:{mobileWebUrl:url,webUrl:url}},buttons:[{title:'선물 열어보기',link:{mobileWebUrl:url,webUrl:url}}]});r='sent'}catch{}}
  if(!r&&navigator.share&&navigator.canShare){
    const jpg=await blob;
    if(jpg)try{
      const data={url,files:[new File([jpg],'laneige-kit.jpg',{type:'image/jpeg'})]};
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
    const [artwork]=await loadArt();
    await build(items);
    well.classList.toggle('has-art',!!trayDepth);
    openShell.hidden=!trayDepth;
    const tray=trayDepth?packSuitcase(items,artwork,trayDepth,incoming):base;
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
  Object.assign(DR.L,incoming);
  DR.wearName(giftName);
  DR.cup=incoming.hand===1;
  S.face=S.yaw+Math.PI;
  if(DR.cup)SM.receiveDrink();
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
