/* The Olive Young truck: three buttons when you walk up to it, dressing a character for a friend, the picture of the finished kit,
   sending it, and putting the kit on when a friend opens the link. A kit is only a short code of numbers in the link; nothing is stored. */
window.setupGift=({S,DR,TK,SM,act,picture,still})=>{
/* ---- settings ---- */
const LINKS={coupon:'https://www.oliveyoung.co.kr/',kakao:'5ce09d09145161a78a6de6bd6c503200'}; // coupon: where 쿠폰 받기 goes. kakao: the JavaScript key (a public one) of a Kakao app that allows this address
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},$=i=>document.getElementById(i);
const css=el('style');css.textContent=`
#near{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:min(360px,calc(100vw - 28px));display:grid;gap:7px}#near[hidden],#kit[hidden],#kit [hidden],#thanks[hidden]{display:none!important}
#near>*{display:flex;align-items:center;justify-content:center;text-align:center;min-height:48px;padding:7px 14px;border-radius:18px;font:400 16px/1.25 Jua,sans-serif;word-break:keep-all;text-decoration:none;color:var(--ink);background:#fffafcf2;box-shadow:0 2px 8px #a0406026}#near .main{background:var(--berry);color:#fff}
#near a:focus-visible,#kit :focus-visible{outline:3px solid var(--ink);outline-offset:2px}
#kit{position:fixed;inset:0;z-index:6;display:grid;grid-template-rows:auto minmax(0,1fr) auto;justify-items:center;gap:10px;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:linear-gradient(#fbdfe9,#f8cbd9);touch-action:manipulation}
#kit h2{font:400 24px/1.25 Jua,sans-serif;margin:4px 0 0;text-align:center;word-break:keep-all}#kit .pic{width:100%;height:100%;min-height:0;display:grid;place-items:center}#kit .pic canvas{max-width:100%;max-height:100%;border-radius:22px;box-shadow:0 8px 28px #a0406033}
#kit .low{width:min(420px,100%);display:grid;gap:8px}#kit .ways{display:grid;gap:8px}#kit .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#kit button{min-height:52px;font:400 19px/1.2 Jua,sans-serif;background:#fffafc}#kit .yes{background:var(--berry);color:#fff}#kit .talk{background:#fee500;color:#3c1e1e}#kit small{text-align:center;font-size:13px;min-height:18px}
#kit label{display:flex;align-items:center;gap:10px;background:#fffafc99;border-radius:14px;padding:0 6px 0 14px;font:400 16px/1 Jua,sans-serif;white-space:nowrap}#kit input:focus{outline:0}#kit label:focus-within{outline:3px solid var(--berry)}#kit input{flex:1;height:44px;border:0;background:none;font:400 18px/1 Jua,sans-serif;color:var(--berry);user-select:text;-webkit-user-select:text}
#thanks{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:max-content;max-width:calc(100vw - 28px);background:#fffafcf2;border-radius:20px;padding:12px 20px;text-align:center;font:400 19px/1.35 Jua,sans-serif;word-break:keep-all;pointer-events:none;box-shadow:0 2px 8px #a0406026}
@media(max-height:480px){#near{top:14px;left:14px;right:auto;margin:0}#near>*{min-height:44px}#kit{grid-template:auto 1fr/minmax(0,1fr) minmax(0,1fr);column-gap:16px}#kit h2{grid-column:2;font-size:20px}#kit .pic{grid-column:1;grid-row:1/3}#kit .low{grid-column:2;align-self:end}#kit button{min-height:44px;font-size:17px}#thanks{top:14px}}`;document.head.append(css);

/* ---- at the truck ---- */
const near=el('div',{id:'near',hidden:true},el('a',{href:LINKS.coupon,target:'_blank',rel:'noopener',textContent:'올리브영 쿠폰 받기'}),el('button',{className:'main',textContent:'친구에게 라네즈 딸바 립마스크 의상세트 선물하기'}),el('button',{textContent:'친구에게 공유하기'}));
near.children[1].onclick=()=>dress();near.children[2].onclick=async e=>{const r=await send('LANEIGE 딸바 빌리지','라네즈 딸바 빌리지에서 같이 놀아요!',home());if(r==='copied')flash(e.target,'링크를 복사했어요')};
const flash=(b,t)=>{const o=b.dataset.t||(b.dataset.t=b.textContent);b.textContent=t;clearTimeout(b.wait);b.wait=setTimeout(()=>b.textContent=o,2200)};
const home=()=>new URL('./',location.href.split(/[?#]/)[0]).href;
/* the phone's own share window, or a copied link where there is none */
async function copy(t){try{await navigator.clipboard.writeText(t);return'copied'}catch{const i=el('textarea',{value:t});document.body.append(i);i.select();const ok=document.execCommand('copy');i.remove();return ok?'copied':'failed'}}
async function send(title,text,url){if(navigator.share)try{await navigator.share({title,text,url});return'sent'}catch(e){if(e.name==='AbortError')return'closed'}return copy(url)}

/* ---- the kit ---- */
const kit=el('div',{id:'kit',hidden:true});kit.setAttribute('role','dialog');kit.setAttribute('aria-modal','true');kit.setAttribute('aria-label','선물 키트');
kit.innerHTML='<h2></h2><div class="pic"></div><div class="low"><label>이름표<input maxlength="8" placeholder="받는 친구 이름" autocomplete="off"></label><div class="two ask"><button class="no">아니요</button><button class="yes">네</button></div><div class="ways" hidden><button class="talk">카카오톡으로 선물하기</button><div class="two"><button class="link">링크 복사</button><button class="save">사진 저장</button></div><button class="back">돌아가기</button></div><small aria-live="polite"></small></div>';
const thanks=el('div',{id:'thanks',hidden:true,innerHTML:'친구가 보낸<br>라네즈 딸바 의상세트가 도착했어요!'});document.body.append(near,kit,thanks);const K=q=>kit.querySelector(q);
const W=1216,H=1293,DOLL=[98,366,484,986],AT={top:[0,0],bot:[0,1],head:[1,0],bag:[2,0],shoe:[1,1],hand:[2,1]}; // the skirt lies under the top; a set takes both places as one big one
const isSet=()=>look.top>=6,slot=k=>{const[c,r]=AT[k],y=364+r*256;return!isSet()?[510+c*216,y,714+c*216,y+242]:c?[594+c*188,y,770+c*188,y+242]:[510,364,770,862]},places=()=>Object.keys(AT).filter(k=>k!=='bot'||!isSet());
let art=null,look=null,page=null,base=null,blob=null,photo=null;
const loadArt=()=>art||(art=Promise.all(['case-2','set-2'].map(n=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(Error('art'));i.src='kit/'+n+'.webp'}))).catch(e=>{art=null;throw e}));
/* where the drawing really is inside its see-through picture */
const trim=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const w=c.width,h=c.height,X=new Uint16Array(w),Y=new Uint16Array(h);for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(d[(j*w+i)*4+3]>40){X[i]++;Y[j]++}const on=v=>v>w*.012,a=X.findIndex(on),b=Y.findIndex(on),last=v=>{let i=v.length-1;while(i>0&&!on(v[i]))i--;return i},x=last(X),y=last(Y);return x>a?[a,b,x-a+1,y-b+1]:null};
/* how much of its place a thing takes: clothes are the biggest, the small things stay small */
const SIZE={top:1,bot:.95,shoe:.80,bag:1,head:.66,hand:.74},sizeOf=k=>k==='head'&&look.head===4?.86:SIZE[k];
const put=(g,c,box,pad,from,z=1,[a0,b0,a1,b1]=box)=>{const t=from||trim(c);if(!t)return;const[x0,y0,x1,y1]=box,k=Math.min((x1-x0-pad*2)/t[2],(y1-y0-pad*2)/t[3])*z,w=t[2]*k,h=t[3]*k,X=(x0+x1-w)/2,Y=(y0+y1-h)/2,r=Math.max(w,h)*.85,q=g.createRadialGradient(X+w*.3,Y+h*.25,0,X+w*.3,Y+h*.25,r);g.save();g.beginPath();g.roundRect(a0+4,b0+4,a1-a0-8,b1-b0-8,a1-a0>300?90:30);g.clip();q.addColorStop(0,'rgba(255,236,242,.50)');q.addColorStop(1,'rgba(255,236,242,0)');g.fillStyle=q;g.fillRect(a0,b0,a1-a0,b1-b0); // light on the floor behind it, a long soft shadow, then a close one where it lies
  for(const[a,b,sx,sy]of[[.34,30,16,26],[.50,7,4,6]]){g.shadowColor=`rgba(176,52,96,${a})`;g.shadowBlur=b;g.shadowOffsetX=sx;g.shadowOffsetY=sy;g.drawImage(c,...t,X,Y,w,h)}g.restore()};
/* the strawberry was cut out of the hair: the dark scraps left on its edge go, from the outside in, so its seeds stay */
const clean=c=>{const g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h),p=d.data,go=[],hit=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return;const i=(y*w+x)*4;if(p[i+3]&&(p[i+3]<200||p[i]<182&&p[i+1]<125)){p[i+3]=0;go.push(x,y)}};for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!p[(y*w+x)*4+3]){hit(x+1,y);hit(x-1,y);hit(x,y+1);hit(x,y-1)}while(go.length){const y=go.pop(),x=go.pop();hit(x+1,y);hit(x-1,y);hit(x,y+1);hit(x,y-1)}g.putImageData(d,0,0)};
/* the bag with its gold chain hanging slack under it: where the chain is fixed on each bag, in parts of its width and height */
const ENDS=[0,[[.12,.34],[.88,.32]],[[.18,.07],[.685,.06]],[[.38,.05],[.70,.74]]];
const strap=(p,n)=>{const t=trim(p);if(!t||!ENDS[n])return p;const[,,w,h]=t,u=Math.max(w,h),c=el('canvas',{width:w+u*.6|0,height:h+u*.75|0}),g=c.getContext('2d'),ox=(c.width-w)/2,oy=u*.12,[A,B]=ENDS[n].map(([x,y])=>[ox+x*w,oy+y*h]),M=[ox+w*.47,oy+h+u*.40],
  cv=[[A,[A[0]-u*.42,A[1]-u*.16],[M[0]-u*.62,M[1]],M],[M,[M[0]+u*.55,M[1]],[B[0]+u*.40,B[1]-u*.12],B]],pts=[];
  for(const q of cv)for(let i=0;i<=200;i++){const k=i/200,m=1-k;pts.push([0,1].map(d=>m*m*m*q[0][d]+3*m*m*k*q[1][d]+3*m*k*k*q[2][d]+k*k*k*q[3][d]))}
  const L=u*.062,links=[];let run=0,last=pts[0];for(const q of pts){run+=Math.hypot(q[0]-last[0],q[1]-last[1]);if(run>=L*.66){links.push([...q,Math.atan2(q[1]-last[1],q[0]-last[0])]);run=0}last=q}
  g.lineCap='round';const one=([x,y,a],flat)=>{for(const[col,lw,dx]of[['#a8641f',.36,0],['#f0bd55',.24,0],['#fff4c9',.09,-.05]]){g.save();g.translate(x+dx*L,y+dx*L);g.rotate(a);g.strokeStyle=col;g.lineWidth=L*lw;g.beginPath();if(flat){g.moveTo(-L*.36,0);g.lineTo(L*.36,0)}else g.ellipse(0,0,L*.5,L*.32,0,0,7);g.stroke();g.restore()}};
  links.forEach((q,i)=>i%2||one(q));links.forEach((q,i)=>i%2&&one(q,1));g.drawImage(p,...t,ox,oy,w,h);return c};
let body=null;const loadBody=()=>body||(body=Promise.all([new Promise((ok,no)=>{const s=el('script',{src:'kit/base-2.js'});s.onload=ok;s.onerror=()=>no(Error('body'));document.head.append(s)}),new Promise((ok,no)=>{const i=new Image;i.onload=()=>{window.MODELS.BasePaint=i;ok()};i.onerror=()=>no(Error('paint'));i.src='kit/base-2.webp'})]).catch(e=>{body=null;throw e}));
async function build(){const[[back,setPart]]=await Promise.all([loadArt(),loadBody()]);for(let i=0;i<60&&DR.prints(look).some(DR.wait);i++)await new Promise(r=>setTimeout(r,100)); // pictures of printed cloth
  await document.fonts?.load('40px Jua','딸바').catch(()=>{});const c=el('canvas',{width:W,height:H}),g=c.getContext('2d');g.drawImage(back,0,0,W,H);if(isSet())g.drawImage(setPart,490,340);
  put(g,picture('doll',look,900),DOLL,14,[205,90,490,770]); // always the same part of the picture, so every doll is as tall as the next
  const jar=look.top===10; // the lip mask jar: its lid lies above it, and it goes without a bag
  for(const k of places()){if((!look[k]||jar&&k==='bag')&&['head','bag','hand'].includes(k)){const[a,b,x,y]=slot(k);g.save();g.translate((a+x)/2,(b+y)/2);g.fillStyle='#fff6';for(const[u,v,r]of[[-22,8,24],[24,-20,15],[26,30,11]]){g.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,m=i%2?r*.28:r;g.lineTo(u+Math.sin(q)*m,v-Math.cos(q)*m)}g.fill()}g.restore();continue}
    let p=picture(k,k==='shoe'&&look.shoe===2?{...look,top:0,bot:0}:look,k==='top'?640:440),b=slot(k);if(k==='bag')p=strap(p,look.bag);if(k==='head'&&look.head===1)clean(p);if(jar&&k==='top'){put(g,picture('lid',look,440),[b[0],b[1]+22,b[2],b[1]+168],14,null,1,slot(k));b[1]+=162}
    put(g,p,b,k==='top'||k==='bot'?9:10,null,sizeOf(k),slot(k))}
  /* light falling into the case from the top left, and a little depth at the other end */
  g.save();g.beginPath();g.roundRect(88,350,1068,756,70);g.clip();for(const[m,x,y,r,c0]of[['soft-light',170,330,820,'rgba(255,246,240,.30)'],['multiply',1120,1120,640,'rgba(240,150,176,.22)']]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c0);q.addColorStop(1,c0.replace(/[\d.]+\)$/,'0)'));g.globalCompositeOperation=m;g.fillStyle=q;g.fillRect(0,0,W,H)}g.restore();
  /* the glass over the things: one thin slanted shine, at the same spot in every place */
  for(const[x,y,X,Y]of[DOLL,...places().map(slot)]){const w=X-x,h=Y-y;g.save();g.beginPath();g.roundRect(x+12,y+12,w-24,h-24,w>300?84:24);g.clip();const q=(w+h*.62),n=1+.62*.62,at=t=>[x+q*t/n,y+q*t*.62/n],l=g.createLinearGradient(...at(.24),...at(.64));for(const[t,a]of[[0,0],[.2,.07],[.62,.03],[.68,0],[.8,0],[.83,.05],[.9,.04],[.93,0],[1,0]])l.addColorStop(t,`rgba(255,246,250,${a})`);g.fillStyle=l;g.fillRect(x,y,w,h);g.restore()}
  base=c}
function name(){const g=page.getContext('2d');g.drawImage(base,0,0);const t=(K('input').value.trim()||'딸바')+' ♡';g.fillStyle='#d0487a';g.textAlign='center';g.textBaseline='middle';let z=50;do g.font=`400 ${z}px Jua,sans-serif`;while(g.measureText(t).width>200&&(z-=2)>20);g.fillText(t,332,1104)}
const ready=()=>{blob=new Promise(r=>page.toBlob(r,'image/jpeg',.9));photo=null;if(LINKS.kakao)photo=Promise.race([new Promise(r=>setTimeout(r,9000,null)),talk().then(async k=>(await k.Share.uploadImage({file:[new File([await blob],'laneige-kit.jpg',{type:'image/jpeg'})]})).infos.original.url).catch(()=>null)])};
const code=()=>DR.codeOf(look),giftLink=()=>home()+'gift/?k='+code();
let sdk=null;const talk=()=>sdk||(sdk=new Promise((ok,no)=>{const s=el('script',{src:'https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js',crossOrigin:'anonymous'});s.onload=()=>{Kakao.isInitialized()||Kakao.init(LINKS.kakao);ok(Kakao)};s.onerror=()=>{sdk=null;no(Error('kakao'))};document.head.append(s)}));
const stage=ask=>{K('h2').textContent=ask?'이대로 선물하시겠습니까?':'친구에게 선물을 보내요';K('.ask').hidden=!ask;K('label').hidden=!ask;K('.ways').hidden=ask;K('small').textContent=''};
function dress(){DR.open(false,{title:'친구에게 줄 의상세트를 골라요',ok:'완성하기',done:finish})}
async function finish(l){look=l;kit.hidden=false;stage(true);K('.yes').disabled=true;K('small').textContent='키트를 포장하고 있어요';K('.pic').replaceChildren();await new Promise(r=>setTimeout(r,30));
  try{await build();page=el('canvas',{width:W,height:H});page.setAttribute('role','img');page.setAttribute('aria-label','고른 옷이 담긴 라네즈 선물 키트');name();K('.pic').replaceChildren(page);K('.yes').disabled=false;K('small').textContent=''}catch(e){console.error(e);K('small').textContent='키트를 만들지 못했어요. 아니요를 누르고 다시 해 주세요'}}
K('input').oninput=()=>base&&page&&name();for(const t of['keydown','keyup'])kit.addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Escape')kit.hidden=true});
K('.no').onclick=()=>{kit.hidden=true};K('.yes').onclick=()=>{stage(false);ready()};
const leave=()=>{kit.hidden=true;DR.close();base=page=null};K('.back').onclick=leave;
K('.talk').onclick=async()=>{const url=giftLink(),title='라네즈 딸바 립마스크 의상세트가 도착했어요!',text='선물을 열면 내 캐릭터가 이 옷을 입고 나타나요';let r='';
  if(LINKS.kakao){K('small').textContent='사진을 준비하고 있어요';const img=await photo;if(img)try{Kakao.Share.sendDefault({objectType:'feed',content:{title,description:text,imageUrl:img,imageWidth:W,imageHeight:H,link:{mobileWebUrl:url,webUrl:url}},buttons:[{title:'선물 열어보기',link:{mobileWebUrl:url,webUrl:url}}]});r='sent'}catch{}}
  if(!r)r=await send(title,title+'\n'+text,url);K('small').textContent={sent:'선물을 보냈어요',copied:'링크를 복사했어요. 카카오톡에 붙여 넣어 주세요',failed:'링크를 복사하지 못했어요',closed:''}[r]};
K('.link').onclick=async()=>{K('small').textContent=await copy(giftLink())==='copied'?'선물 링크를 복사했어요':'링크를 복사하지 못했어요'};
/* phones keep pictures through the share window; elsewhere it is a download */
K('.save').onclick=async()=>{const f=new File([await blob],'laneige-kit.jpg',{type:'image/jpeg'});if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}const a=el('a',{href:URL.createObjectURL(f),download:f.name});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000);K('small').textContent='사진을 저장했어요'};

/* ---- a friend opens the link ---- */
let left=0;const G={
arrive(){const k=new URLSearchParams(location.search).get('gift'),l=k&&DR.lookOf(k);if(!l)return false;Object.assign(DR.L,l);DR.cup=l.hand===1;S.face=S.yaw+Math.PI;left=7;return true},
step(dt){if(left>0&&!window.openingOn){if(left===7){act(S,2,3);thanks.hidden=false}left-=dt;if($('mi'))$('mi').hidden=true;if(left<=0)thanks.hidden=true}
  const on=!DR.on&&!SM.on&&kit.hidden&&S.view==='walk'&&!(left>0)&&Math.hypot(S.x-TK.x,S.z-TK.z)<8;if(near.hidden===on)near.hidden=!on;if(on){const q=$('quest'),r=q&&!q.hidden&&q.getBoundingClientRect(),y=r&&r.height&&innerHeight>480?r.bottom+8+'px':'';if(near.style.top!==y)near.style.top=y;TK.tag.hidden=true}},
get open(){return!kit.hidden},finish,dress,code,giftLink,LINKS};return G};
