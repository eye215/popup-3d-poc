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
#parcel .letter{width:min(91vw,59dvh,460px);display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;gap:clamp(12px,4dvh,34px);padding:16px 0}
#parcel header{width:min(92vw,450px);text-shadow:0 2px 16px #42255980}
#parcel .brand{font:500 16px/1.2 Pretendard,sans-serif;letter-spacing:.32em}
#parcel h2{margin:10px 0 0;font:700 clamp(20px,5.5vw,29px)/1.3 Pretendard,sans-serif;letter-spacing:-.035em;word-break:keep-all}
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
#parcel .case-well.has-art{inset:0;padding:0;border:0;border-radius:0;box-shadow:none;background:none;transform:none;inset:2% -2% 2%}
#parcel .open-shell{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;filter:drop-shadow(0 18px 22px #42234c45)}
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
let art=null,look=null,page=null,base=null,blob=null,photo=null;
const loadArt=()=>art||(art=Promise.all(['case-2','set-2'].map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('art'));i.src='kit/'+n+'.webp'}))).catch(e=>{art=null;throw e}));
/* where the drawing really is inside its see-through picture */
const trim=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const w=c.width,h=c.height,X=new Uint16Array(w),Y=new Uint16Array(h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>40){X[i]++;Y[j]++}const on=v=>v>w*.012,a=X.findIndex(on),b=Y.findIndex(on),last=v=>{let i=v.length-1;while(i>0&&!on(v[i]))i--;return i},x=last(X),y=last(Y);return x>a?[a,b,x-a+1,y-b+1]:null};
/* how much of its place a thing takes: clothes are the biggest, the small things stay small */
const SIZE={top:1,bot:.95,shoe:.80,bag:.69,head:.66,hand:.74},sizeOf=k=>k==='head'&&look.head===4?.86:SIZE[k];
const put=(g,c,box,pad,from,z=1,[a0,b0,a1,b1]=box,items,kind)=>{const t=from||trim(c);if(!t)return;const[x0,y0,x1,y1]=box,k=Math.min((x1-x0-pad*2)/t[2],(y1-y0-pad*2)/t[3])*z,w=t[2]*k,h=t[3]*k,X=(x0+x1-w)/2,Y=(y0+y1-h)/2,r=Math.max(w,h)*.85,q=g.createRadialGradient(X+w*.3,Y+h*.25,0,X+w*.3,Y+h*.25,r);g.save();g.beginPath();g.roundRect(a0+4,b0+4,a1-a0-8,b1-b0-8,a1-a0>300?90:30);g.clip();q.addColorStop(0,'rgba(255,236,242,.50)');q.addColorStop(1,'rgba(255,236,242,0)');g.fillStyle=q;g.fillRect(a0,b0,a1-a0,b1-b0); // light on the floor behind it, a long soft shadow, then a close one where it lies
  for(const[a,b,sx,sy]of[[.28,30,14,24],[.32,8,4,6]]){g.shadowColor=`rgba(176,52,96,${a})`;g.shadowBlur=b;g.shadowOffsetX=sx;g.shadowOffsetY=sy;g.drawImage(c,...t,X,Y,w,h)}g.restore();
  if(items)items.push({source:c,crop:t,kind});
};
/* the bag with its gold chain hanging slack under it: where the chain is fixed on each bag, in parts of its width and height */
const ENDS=[0,[[.12,.34],[.88,.32]],[[.18,.07],[.685,.06]],[[.38,.05],[.70,.74]]];
const strap=(p,n)=>{const t=trim(p);if(!t||!ENDS[n])return p;const[,,w,h]=t,u=Math.max(w,h),c=el('canvas',{width:w+u*.6|0,height:h+u*.75|0}),g=c.getContext('2d'),ox=(c.width-w)/2,oy=u*.12,[A,B]=ENDS[n].map(([x,y])=>[ox+x*w,oy+y*h]),M=[ox+w*.47,oy+h+u*.40],
  cv=[[A,[A[0]-u*.42,A[1]-u*.16],[M[0]-u*.62,M[1]],M],[M,[M[0]+u*.55,M[1]],[B[0]+u*.40,B[1]-u*.12],B]],pts=[];
  for(const q of cv)for(let i=0;i<=200;i++){const k=i/200,m=1-k;pts.push([0,1].map(d=>m*m*m*q[0][d]+3*m*m*k*q[1][d]+3*m*k*k*q[2][d]+k*k*k*q[3][d]))}
  const L=u*.062,links=[];let run=0,last=pts[0];for(const q of pts){run+=Math.hypot(q[0]-last[0],q[1]-last[1]);if(run>=L*.66){links.push([...q,Math.atan2(q[1]-last[1],q[0]-last[0])]);run=0}last=q}
  g.lineCap='round';const one=([x,y,a],flat)=>{for(const[col,lw,dx]of[['#a8641f',.36,0],['#f0bd55',.24,0],['#fff4c9',.09,-.05]]){g.save();g.translate(x+dx*L,y+dx*L);g.rotate(a);g.strokeStyle=col;g.lineWidth=L*lw;g.beginPath();if(flat){g.moveTo(-L*.36,0);g.lineTo(L*.36,0)}else g.ellipse(0,0,L*.5,L*.32,0,0,7);g.stroke();g.restore()}};
  links.forEach((q,i)=>i%2||one(q));links.forEach((q,i)=>i%2&&one(q,1));g.drawImage(p,...t,ox,oy,w,h);return c};
let body=null;const loadBody=()=>body||(body=Promise.all([new Promise((ok,no)=>{const s=el('script',{src:'kit/base-2.js'});s.onload=ok;s.onerror=()=>no(Error('body'));document.head.append(s)}),new Promise((ok,no)=>{const i=new Image;i.onload=()=>{window.MODELS.BasePaint=i;ok()};i.onerror=()=>no(Error('paint'));i.src='kit/base-2.webp'})]).catch(e=>{body=null;throw e}));
async function build(items){const[[back,setPart]]=await Promise.all([loadArt(),loadBody()]);for(let i=0;i<60&&DR.prints(look).some(DR.wait);i++)await new Promise(r=>setTimeout(r,100)); // pictures of printed cloth
  await document.fonts?.load('600 40px Pretendard','딸바').catch(()=>{});const c=el('canvas',{width:W,height:H}),g=c.getContext('2d');g.drawImage(back,0,0,W,H);if(isSet())g.drawImage(setPart,490,340);
  put(g,picture('doll',look,900),DOLL,14,[205,90,490,770],1,DOLL,items,'doll'); // always the same part of the picture, so every doll is as tall as the next
  const jar=look.top===10; // the lip mask jar: its lid lies above it, and it goes without a bag
  for(const k of places()){if(items&&k==='hand')continue;if((!look[k]||jar&&k==='bag')&&['head','bag','hand'].includes(k)){const[a,b,x,y]=slot(k);g.save();g.translate((a+x)/2,(b+y)/2);g.fillStyle='#fff6';for(const[u,v,r]of[[-22,8,24],[24,-20,15],[26,30,11]]){g.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,m=i%2?r*.28:r;g.lineTo(u+Math.sin(q)*m,v-Math.cos(q)*m)}g.fill()}g.restore();continue}
    let p=picture(k,k==='shoe'&&look.shoe===2?{...look,top:0,bot:0}:look,k==='top'?640:440),b=slot(k);if(k==='bag')p=strap(p,look.bag);if(jar&&k==='top'){put(g,picture('lid',look,440),[b[0],b[1]+22,b[2],b[1]+168],14,null,1,slot(k),items,'lid');b[1]+=162}
    put(g,p,b,k==='top'||k==='bot'?9:10,null,sizeOf(k),slot(k),items,k)}

  /* light falling into the case from the top left, and a little depth at the other end */
  g.save();g.beginPath();g.roundRect(88,350,1068,756,70);g.clip();for(const[m,x,y,r,c0]of[['soft-light',170,330,820,'rgba(255,246,240,.30)'],['multiply',1120,1120,640,'rgba(240,150,176,.22)']]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c0);q.addColorStop(1,c0.replace(/[\d.]+\)$/,'0)'));g.globalCompositeOperation=m;g.fillStyle=q;g.fillRect(0,0,W,H)}g.restore();
  /* the glass over the things: one thin slanted shine, at the same spot in every place */
  for(const[x,y,X,Y]of[DOLL,...places().map(slot)]){const w=X-x,h=Y-y;g.save();g.beginPath();g.roundRect(x+12,y+12,w-24,h-24,w>300?84:24);g.clip();const q=(w+h*.62),n=1+.62*.62,at=t=>[x+q*t/n,y+q*t*.62/n],l=g.createLinearGradient(...at(.24),...at(.64));for(const[t,a]of[[0,0],[.2,.07],[.62,.03],[.68,0],[.8,0],[.83,.05],[.9,.04],[.93,0],[1,0]])l.addColorStop(t,`rgba(255,246,250,${a})`);g.fillStyle=l;g.fillRect(x,y,w,h);g.restore()}
  base=c}
// Paint the sloped wall using distance from the object's alpha silhouette.
// A dark far wall and a narrow lit near edge make the object read as inset.
function velvetRecess(source,crop,width,height,radius){
  const resolution=.45;
  const padding=Math.ceil(radius*1.65)+3;
  const relief=el('canvas',{
    width:Math.ceil((width+padding*2)*resolution),
    height:Math.ceil((height+padding*2)*resolution)
  });
  const g=relief.getContext('2d',{willReadFrequently:true});
  const {width:w,height:h}=relief;
  g.drawImage(source,...crop,padding*resolution,padding*resolution,width*resolution,height*resolution);
  const pixels=g.getImageData(0,0,w,h);
  const distances=new Float32Array(w*h);
  for(let i=0;i<distances.length;i++)distances[i]=pixels.data[i*4+3]>85?0:10000;

  // Two chamfer passes spread the silhouette farther laterally than vertically.
  for(const direction of [1,-1]){
    for(let row=1;row<h-1;row++){
      const y=direction===1?row:h-1-row;
      for(let col=1;col<w-1;col++){
        const x=direction===1?col:w-1-col;
        const i=y*w+x,prev=i-direction*w;
        distances[i]=Math.min(distances[i],distances[i-direction]+.77,
          distances[prev]+1,distances[prev-1]+1.27,distances[prev+1]+1.27);
      }
    }
  }

  const smooth=v=>{
    const x=Math.max(0,Math.min(1,v));
    return x*x*(3-2*x);
  };
  const reach=radius*resolution;
  pixels.data.fill(0);
  for(let y=1;y<h-1;y++){
    for(let x=1;x<w-1;x++){
      const i=y*w+x,d=distances[i];
      const dx=distances[i+1]-distances[i-1];
      const dy=distances[i+w]-distances[i-w];
      const vertical=dy/(Math.hypot(dx,dy)||1);
      const wall=smooth(1-d/reach);
      const edge=smooth((reach-d)/(reach*.38));
      const lit=Math.max(0,vertical)*Math.exp(-Math.pow((d/reach-.7)*4,2));
      const j=i*4;
      pixels.data[j]=104+lit*112;
      pixels.data[j+1]=40+lit*106;
      pixels.data[j+2]=69+lit*112;
      pixels.data[j+3]=edge*(33+wall*116+(1-vertical)*10);
    }
  }
  g.putImageData(pixels,0,0);
  return {relief,padding};
}

// Warp the flat insert to the four corners of the photographed velvet floor.
function fitVelvetFloor(tray){
  const fitted=el('canvas',{width:960,height:916});
  const g=fitted.getContext('2d');
  const src=tray.getContext('2d').getImageData(0,0,tray.width,tray.height).data;
  const dst=g.createImageData(fitted.width,fitted.height);
  const sw=tray.width,sh=tray.height;
  // P(u,v) = origin + across*u + down*v + taper*u*v.
  const ox=81,oy=322,ax=696,ay=-49,bx=74,by=467,cx=55,cy=-7;
  const inverse=ax*by-ay*bx;
  for(let y=271;y<791;y++){
    for(let x=80;x<907;x++){
      const dx=x-ox,dy=y-oy;
      let u=(dx*by-dy*bx)/inverse,v=(ax*dy-ay*dx)/inverse;
      for(let step=0;step<2;step++){
        const cross=u*v;
        u=((dx-cx*cross)*by-(dy-cy*cross)*bx)/inverse;
        v=(ax*(dy-cy*cross)-ay*(dx-cx*cross))/inverse;
      }
      if(u<0||u>=1||v<0||v>=1)continue;
      const sx=u*(sw-1),sy=v*(sh-1),ix=Math.floor(sx),iy=Math.floor(sy);
      const fx=sx-ix,fy=sy-iy;
      const i=(iy*sw+ix)*4,j=(y*fitted.width+x)*4;
      const below=i+sw*4;
      for(let channel=0;channel<4;channel++){
        dst.data[j+channel]=(src[i+channel]*(1-fx)+src[i+4+channel]*fx)*(1-fy)
          +(src[below+channel]*(1-fx)+src[below+4+channel]*fx)*fy;
      }
    }
  }
  g.putImageData(dst,0,0);
  return fitted;
}

// Lay the same rendered pieces in the suitcase instead of showing the boxed share image.
function packSuitcase(items, label, artwork){
  const tray=el('canvas',{width:1068,height:796});
  const g=tray.getContext('2d');
  // Derive each recess from the rendered object's silhouette so alternate items fit.
  function seatPiece(source,crop,x,y,width,height,margin){
    const silhouette=el('canvas',{width:Math.ceil(width),height:Math.ceil(height)});
    const mask=silhouette.getContext('2d');
    mask.drawImage(source,...crop,0,0,silhouette.width,silhouette.height);
    const {relief,padding}=velvetRecess(source,crop,width,height,margin*1.82);
    g.drawImage(relief,x-padding,y-padding,width+padding*2,height+padding*2);
    g.save();
    g.shadowColor='#63264870';
    g.shadowOffsetY=4;
    g.shadowBlur=10;
    g.drawImage(source,...crop,x,y,width,height);
    g.restore();
    // Tint the part nearest the front wall to seat the object inside the recess.
    mask.globalCompositeOperation='source-in';
    const frontWall=mask.createLinearGradient(0,silhouette.height*.7,0,silhouette.height);
    frontWall.addColorStop(0,'#6d204300');
    frontWall.addColorStop(1,'#8e3d602f');
    mask.fillStyle=frontWall;
    mask.fillRect(0,0,silhouette.width,silhouette.height);
    g.drawImage(silhouette,x,y,width,height);
  }

  // Group the outfit from head to toe and reserve the right side for accessories.
  const positions={
    doll:[18,28,428,657],
    top:[446,37,741,260],
    bot:[465,286,721,459],
    shoe:[505,502,684,653],
    head:[790,65,983,198],
    bag:[779,239,998,417]
  };
  if(isSet()){
    positions.top=[454,40,737,492];
    positions.shoe=[505,529,684,668];
  }
  if(look.top===10){
    positions.lid=[489,32,703,168];
    positions.top=[453,183,734,483];
  }

  for(const {source,crop,kind} of items){
    const [left,top,right,bottom]=positions[kind];
    const scale=Math.min((right-left)/crop[2],(bottom-top)/crop[3]);
    const width=crop[2]*scale,height=crop[3]*scale;
    seatPiece(source,crop,(left+right-width)/2,(top+bottom-height)/2,width,height,kind==='doll'?15:11);
  }

  // Use the original pink lip mask jar artwork rather than generating a prop.
  const jar=el('canvas',{width:73,height:78}),jarContext=jar.getContext('2d');
  jarContext.translate(-220,-354);
  jarContext.clip(new Path2D('M224 361 Q225 354 254 354 Q287 354 290 360 L289 422 Q283 429 255 431 Q229 429 223 423Z'));
  jarContext.drawImage(artwork,0,0,480,H/W*480);
  seatPiece(jar,[0,0,73,78],815,520,145,145*78/73,10);

  if(label){
    g.save();
    g.translate(219,721);
    g.beginPath();
    g.roundRect(-124,-29,248,58,14);
    g.fillStyle='#fff0db';
    g.shadowColor='#69244577';
    g.shadowBlur=12;
    g.shadowOffsetY=9;
    g.fill();
    g.shadowColor='transparent';
    g.strokeStyle='#d39980';
    g.setLineDash([5,4]);
    g.beginPath();
    g.roundRect(-116,-21,232,42,9);
    g.stroke();
    g.fillStyle='#9b3857';
    g.textAlign='center';
    g.textBaseline='middle';
    g.font='700 35px Pretendard,sans-serif';
    g.fillText(label+' ♡',0,1,200);
    g.restore();
  }
  return fitVelvetFloor(tray);
}
const recipient=()=>DR.giftName(K('input').value.trim());
function drawTag(canvas,label){const g=canvas.getContext('2d');const t=(label||'딸바')+' ♡';g.fillStyle='#d0487a';g.textAlign='center';g.textBaseline='middle';let z=44;do g.font=`600 ${z}px Pretendard,sans-serif`;while(g.measureText(t).width>200&&(z-=2)>20);g.fillText(t,332,1104,200)}
function name(){
  page.getContext('2d').drawImage(base,0,0);
  drawTag(page,recipient());
}
const ready=()=>{blob=new Promise(r=>page.toBlob(r,'image/jpeg',.9));photo=null;if(LINKS.kakao)photo=Promise.race([new Promise(r=>setTimeout(r,9000,null)),talk().then(async k=>(await k.Share.uploadImage({file:[new File([await blob],'laneige-kit.jpg',{type:'image/jpeg'})]})).infos.original.url).catch(()=>null)])};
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
  try{await build();page=el('canvas',{width:W,height:H});page.setAttribute('role','img');page.setAttribute('aria-label','고른 옷이 담긴 라네즈 선물 키트');name();K('.pic').replaceChildren(page);K('.yes').disabled=false;K('small').textContent=''}catch(e){console.error(e);K('small').textContent='키트를 만들지 못했어요. 아니요를 누르고 다시 해 주세요'}}
function returnToDress(){
  K('input').blur();
  K('.pic').replaceChildren();
  base=page=null;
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
  if(LINKS.kakao){K('small').textContent='사진을 준비하고 있어요';const img=await photo;if(img)try{Kakao.Share.sendDefault({objectType:'feed',content:{title,description:text,imageUrl:img,imageWidth:W,imageHeight:H,link:{mobileWebUrl:url,webUrl:url}},buttons:[{title:'선물 열어보기',link:{mobileWebUrl:url,webUrl:url}}]});r='sent'}catch{}}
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
    const hasShell=await shellReady;
    const [artwork]=await loadArt();
    await build(items);
    well.classList.toggle('has-art',hasShell);
    openShell.hidden=!hasShell;
    const tray=hasShell?packSuitcase(items,giftName,artwork):base;
    if(!hasShell)drawTag(tray,giftName);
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
      openShell.src='kit/arrival-velvet-wide.webp';
      shellReady=openShell.decode().then(()=>true,()=>false);
      parcel.showModal();
      heading.focus({preventScroll:true});
      Promise.all([loadArt(),loadBody()]).catch(()=>{}); // build retries on tap
    }
    return;
  }
if(left>0&&!window.openingOn){if(left===7){act(S,2,3);thanks.hidden=false}left-=dt;if($('mi'))$('mi').hidden=true;if(left<=0)thanks.hidden=true}
  const on=!DR.on&&!SM.on&&kit.hidden&&S.view==='walk'&&!(left>0)&&!TK.quiet&&Math.hypot(S.x-TK.x,S.z-TK.z)<8;if(near.hidden===on)near.hidden=!on;if(on){const q=$('quest'),r=q&&!q.hidden&&q.getBoundingClientRect(),y=r&&r.height&&innerHeight>480?r.bottom+8+'px':'';if(near.style.top!==y)near.style.top=y;TK.tag.hidden=true}},
get unwrapping(){return parcel.open},get open(){return!!incoming||!kit.hidden},finish,dress,code,giftLink,LINKS};return G};
