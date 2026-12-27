/* The coin is local. Only the landing callback may submit a wish to the authenticated service. */
window.setupWish=({S,DR,SM,act,still,model,put,upload,parts,arms})=>{
const {PI,sin,cos,min,max,hypot,abs}=Math,TAU=PI*2,LONG=20,COLORS=['#ffe89a','#ffc9d6','#c9ecd6','#cfe0fb','#e0d3f7','#ffd5b5'],CHEERS=['꼭 이뤄질 거예요','힘내세요','나도 응원해요'],IDEAS=['좋은 일만 가득','촉촉한 하루 보내기','푹 자게 해 주세요','보고 싶은 사람 만나기'];
const el=(t,p={},...c)=>{const e=Object.assign(document.createElement(t),p);e.append(...c);return e},$=i=>document.getElementById(i),clamp=(v,a,b)=>min(b,max(a,v)),wrap=a=>((a+PI)%TAU+TAU)%TAU-PI;
document.head.append(el('style',{textContent:`
#wnear{position:fixed;left:14px;right:14px;top:84px;margin:auto;width:min(380px,calc(100vw - 28px));display:grid;grid-template-columns:1fr 1fr;gap:8px}#wnear button{min-height:52px;padding:7px 8px;border-radius:18px;font:650 15px/1.25 Pretendard,sans-serif;letter-spacing:-.02em;word-break:keep-all;background:#fffafcf2;color:#5a2438;box-shadow:0 2px 8px #a0406026}#wnear .main{background:#b93463;color:#fff}
#wish,#wish *{box-sizing:border-box}#wish{position:fixed;inset:0;z-index:6;color:#5a2438;font:500 15px/1.4 Pretendard,sans-serif;letter-spacing:-.02em;touch-action:manipulation}#wish button{font:inherit;color:inherit;letter-spacing:inherit}#wish p,#wish h2{margin:0}
#wnear[hidden],#wish[hidden],#wish [hidden],#wsay[hidden]{display:none!important}#wish :focus-visible,#wnear :focus-visible{outline:3px solid #5a2438;outline-offset:2px}
body.wishing #wnear,body.wishing .bar,body.wishing .side,body.wishing #joy,body.wishing #quest,body.wishing #mi,body.wishing #go,body.wishing #tag,body.wishing #truck,body.wishing #pbtag,body.wishing .nick{display:none!important}
#wish .x{position:absolute;z-index:1;top:calc(14px + env(safe-area-inset-top));right:16px;width:48px;height:48px;padding:0;border-radius:50%;background:#fffaf8e6;display:grid;place-items:center}
#wish .sheet{position:absolute;left:0;right:0;bottom:0;margin:auto;max-width:480px;max-height:100%;overflow:auto;background:#fffaf8;border-radius:28px 28px 0 0;padding:24px 24px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px #8a3a5526}#wish h2{font-size:23px;font-weight:750;line-height:1.3}
#wish .paper{position:relative;margin-top:14px;height:142px;border-radius:4px 4px 26px 4px;padding:16px 18px;box-shadow:0 5px 14px #8a3a551c}#wish textarea{display:block;width:100%;height:84px;padding:0;border:0;outline:0;resize:none;background:none;color:#4b2434;font:700 29px/1.35 Gaegu,Pretendard,sans-serif;user-select:text;-webkit-user-select:text}#wish textarea::placeholder{color:#4b243470}#wish textarea:focus-visible{outline:0}#wish .paper:focus-within{box-shadow:0 0 0 2px #b93463}#wish .paper i{position:absolute;right:18px;bottom:12px;font-style:normal;font-size:13px;font-weight:600;color:#4b2434a0}
#wish .colors{display:flex;gap:6px;margin:12px 0 0 -5px}#wish .colors button{width:44px;height:44px;min-height:0;padding:5px;border-radius:50%;background:none}#wish .colors u{display:block;width:34px;height:34px;border-radius:50%}#wish .colors [aria-pressed=true]{background:none;box-shadow:inset 0 0 0 2.5px #7a2a49}
#wish .ideas{display:flex;flex-wrap:wrap;gap:0 14px;margin-top:4px}#wish .ideas button{min-height:40px;padding:0;background:none;font-size:14px;font-weight:600;color:#a63a60;text-decoration:underline;text-decoration-color:#e7b4c4;text-underline-offset:5px}
#wish .big{display:block;width:100%;min-height:56px;margin-top:12px;border-radius:18px;background:#b93463;color:#fff;font-size:18px;font-weight:700}#wish .big[disabled]{background:#ecd5dc;color:#a98491}#wish .plain{background:#fdebf0;color:#8d2a4f}#wish .why{margin-top:10px;font-size:12.5px;text-align:center;color:#8d6070}#wish .why.no{color:#b3123f;font-weight:650}
#wish .sheet>.why:nth-child(2){text-align:left;font-size:14.5px;margin:4px 0 6px}#wish .kb .ideas,#wish .kb .colors{display:none}
#wish .hold{position:absolute;left:50%;bottom:calc(58px + env(safe-area-inset-bottom));width:132px;height:132px;margin-left:-66px;padding:0;border-radius:50%;background:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}#wish .hold svg{position:absolute;inset:0;width:100%;height:100%}#wish .hold span{position:absolute;inset:16px;border-radius:50%;display:grid;place-items:center;background:#b93463;color:#fff;font-size:17px;font-weight:700;line-height:1.3;pointer-events:none}#wish .hold.go span{background:#9c2550}
#wish .tip{position:absolute;left:16px;right:16px;bottom:calc(22px + env(safe-area-inset-bottom));text-align:center;font-weight:650;text-shadow:0 0 8px #fff,0 0 8px #fff,0 0 3px #fff}#wish .yay{position:absolute;left:16px;right:16px;top:84px;text-align:center;font-size:24px;font-weight:750;text-shadow:0 0 10px #fff,0 0 10px #fff,0 0 4px #fff}
#wish .feed{position:absolute;inset:0;background:#fff3f0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}#wish .in{max-width:480px;margin:auto;padding:calc(20px + env(safe-area-inset-top)) 18px calc(96px + env(safe-area-inset-bottom))}#wish .in>p{margin:3px 60px 0 4px;font-size:14px;color:#8d6070}#wish .in h2{margin:0 60px 0 4px}
#wish .notes{display:grid;gap:14px;margin-top:18px}#wish .note{border-radius:4px 4px 22px 4px;padding:12px 16px 14px;box-shadow:0 5px 14px #8a3a551c}#wish .top_{display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:600;color:#4b2434c0}#wish .top_ button{min-height:var(--ds-touch,44px);min-width:var(--ds-touch,44px);margin:-6px -10px -6px 0;padding:0 10px;background:none;font-size:12.5px;font-weight:600}
#wish .note>p{margin:3px 0 11px;font:700 26px/1.25 Gaegu,Pretendard,sans-serif;letter-spacing:0;color:#4b2434;overflow-wrap:anywhere}#wish .cheer{display:flex;flex-wrap:wrap;gap:var(--ds-gap-min,8px)}#wish .cheer>*{display:flex;align-items:center;gap:4px;min-height:var(--ds-touch,44px);padding:0 9px;border-radius:12px;background:#ffffffc4;color:#6a3349;font-size:12.5px;font-weight:650;white-space:nowrap}#wish .cheer b{color:#b93463;font-weight:700}#wish .cheer [aria-pressed=true]{background:#b93463;color:#fff}#wish .cheer [aria-pressed=true] b{color:#ffdbe6}
#wish .none{word-break:keep-all;padding:46px 10px;text-align:center;font-size:16px;color:#8d6070}#wish .foot{position:absolute;left:0;right:0;bottom:0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(#fff3f000,#fff3f0 45%);pointer-events:none}#wish .foot button{max-width:444px;margin:auto;pointer-events:auto}
#wsay{position:fixed;z-index:7;left:16px;right:16px;top:calc(74px + env(safe-area-inset-top));margin:auto;width:max-content;max-width:calc(100vw - 32px);padding:11px 18px;border-radius:18px;background:#fffaf8f7;color:#5a2438;box-shadow:0 4px 16px #7a305033;font:650 15px/1.35 Pretendard,sans-serif;text-align:center;word-break:keep-all;pointer-events:none}#wsay.low{top:auto;bottom:calc(92px + env(safe-area-inset-bottom))}
@media(max-height:480px){#wnear{top:14px;left:14px;right:auto;margin:0}#wnear button{min-height:44px}#wish .sheet{padding-top:14px}#wish .paper{height:104px}#wish textarea{height:64px;font-size:24px}#wish .hold{left:auto;right:28px;bottom:44px}#wish .tip{left:auto;right:16px;width:156px;bottom:12px;font-size:13px}#wish .yay{top:16px}#wsay{top:12px}}`}));

/* Keep in sync with wish_private.clean in the database migration. */
const words=t=>{const o=[];let run='';for(const w of t.split(' ')){if([...w].length===1){run+=w;continue}if(run){o.push(run);run=''}o.push(w)}if(run)o.push(run);return o.join(' ')};
const contact=t=>/https?|www|카톡|카카오톡|오픈채팅|인스타|텔레그램|아이디|공일공|[a-z]{3,}[0-9.]{2,}|[.](com|net|kr|co|io|me)([^a-z0-9_]|$)|[a-z0-9-]+[.][a-z]{2,}([^a-z]|$)|(^|[^a-z])id[:.a-z0-9]|(^|[^0-9])01[016789][- .]?[0-9]{3,}/.test(t.toLowerCase().replace(/[ \u200d\ufe0f]/g,''));
const check=t=>{if(typeof t!=='string'||t.length>80)return['','no'];t=t.normalize('NFC').replace(/\s+/g,' ').trim();if(!t.replace(/[ \u200d\ufe0f]/g,''))return['','empty'];if([...t].length>LONG||new TextEncoder().encode(t).length>84)return['','long'];
  if(!/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 .,!?~()\-:;^%+♥♡\p{Extended_Pictographic}\u200d\ufe0f]+$/u.test(t))return['','sign'];const low=t.toLowerCase();
  if(t.replace(/\D/g,'').length>6||contact(t)||/[.](com|net|kr|co|io|me)\b|[a-z]{3,}[0-9.]{2,}/.test(low))return['','contact'];
  if(DR.rude(words(low.replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-z ]/g,''))))return['','rude'];return[t,'']};
const WHY={empty:'소원을 적어 주세요.',long:'20자까지 쓸 수 있어요.',sign:'쓸 수 없는 기호가 있어요.',contact:'전화번호, 링크, 아이디는 쓸 수 없어요.',rude:'이 말은 쓸 수 없어요. 다른 말로 바꿔 주세요.'},NOTE='닉네임과 소원이 공개돼요. 연락처는 적지 마세요.';

let api,board=null,view=0,loading=false,writing=false,draft=null,feedFailed=false;
const service=()=>{
  if(!api)throw Error('소원 서버에 연결할 수 없어요. 잠시 후 다시 시도해 주세요.');
  return api;
};

/* ---- panels ---- */
const X='<svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg>';
const near=el('div',{id:'wnear',hidden:true},el('button',{className:'main',textContent:'소원 빌고 동전 던지기'}),el('button',{textContent:'소원 보기'})),box=el('div',{id:'wish',hidden:true}),toast=el('div',{id:'wsay',hidden:true});toast.setAttribute('role','status');
const shut=el('button',{className:'x',innerHTML:X});shut.setAttribute('aria-label','닫기');
const text=el('textarea',{maxLength:40,placeholder:'소원을 적어 주세요',enterKeyHint:'done'}),count=el('i'),paper=el('div',{className:'paper'},text,count),colors=el('div',{className:'colors'}),ideas=el('div',{className:'ideas'}),why=el('p',{className:'why',textContent:NOTE}),toThrow=el('button',{className:'big',textContent:'동전 던지러 가기'}),write=el('div',{className:'sheet',hidden:true},el('h2',{textContent:'어떤 소원을 빌까요?'}),paper,colors,ideas,toThrow,why);
text.setAttribute('aria-label','소원 20자');why.setAttribute('aria-live','polite');write.setAttribute('role','dialog');write.setAttribute('aria-label','소원 쓰기');
COLORS.forEach((c,i)=>{const b=el('button',{innerHTML:`<u style="background:${c}"></u>`,onclick:()=>paint(i)});b.setAttribute('aria-label','메모지 색 '+['노랑','분홍','연두','하늘','보라','살구'][i]);colors.append(b)});for(const t of IDEAS)ideas.append(el('button',{textContent:t,onclick:()=>{text.value=t;typed()}}));
let selected=0;
const paint=i=>{selected=i;paper.style.background=COLORS[i];[...colors.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i))};
const typed=()=>{const a=[...text.value.replace(/\n/g,' ')];if(!composing&&(a.length>LONG||text.value.includes('\n')))text.value=a.slice(0,LONG).join('');const[t,no]=check(text.value);count.textContent=min(LONG,a.length)+'/'+LONG;toThrow.disabled=!t||loading||writing||!board;why.classList.toggle('no',!!text.value&&!!WHY[no]);why.textContent=text.value&&WHY[no]||(board?.mine?'등록하면 이전 소원이 새 소원으로 바뀌어요.':NOTE);return t};let composing=false;
text.oninput=typed;text.addEventListener('compositionstart',()=>composing=true);text.addEventListener('compositionend',()=>{composing=false;typed()});for(const k of['keydown','keyup'])text.addEventListener(k,e=>{if(e.key==='Escape')return;e.stopPropagation();if(k==='keydown'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();text.blur()}});
/* a phone keyboard covers the bottom of the page: the sheet moves on top of it */
const lift=()=>{const v=window.visualViewport;if(!v)return;const gap=write.hidden?0:max(0,innerHeight-v.height*v.scale-v.offsetTop),up=document.activeElement===text&&(gap>120||v.height<430);write.style.bottom=gap>60?gap+'px':'';write.classList.toggle('kb',up);write.style.maxHeight=gap>60?v.height+'px':''};for(const k of['resize','scroll'])window.visualViewport?.addEventListener(k,lift);text.addEventListener('blur',()=>setTimeout(lift,60));text.addEventListener('focus',()=>setTimeout(lift,60));
const R=57,LEN=TAU*R,arc=(a,b,c,w)=>`<circle cx="66" cy="66" r="${R}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${(b-a)*LEN} ${LEN}" transform="rotate(${a*360-90} 66 66)"/>`,GOOD=[.7,.86];
const hold=el('button',{className:'hold',innerHTML:`<svg viewBox="0 0 132 132" aria-hidden="true">${arc(0,1,'#fffaf8e6',9)}${arc(...GOOD,'#f3a5bf',9)}<circle class="pw" cx="66" cy="66" r="${R}" fill="none" stroke="#ffc02e" stroke-width="9" stroke-dasharray="0 999" transform="rotate(-90 66 66)"/></svg><span>꾹<br>누르기</span>`}),pw=hold.querySelector('.pw'),tip=el('p',{className:'tip'}),yay=el('p',{className:'yay',hidden:true}),aim=el('div',{hidden:true},hold,tip,yay);yay.setAttribute('role','status');
const toFeed=el('button',{className:'big',textContent:'소원 보기'}),toMap=el('button',{className:'big plain',textContent:'맵으로 돌아가기'}),done=el('div',{className:'sheet',hidden:true},el('h2'),el('p',{className:'why'}),toFeed,toMap);
const notes=el('div',{className:'notes'}),none=el('p',{className:'none',textContent:'첫 소원을 남겨 보세요.'}),again=el('button',{className:'big',textContent:'나도 소원 빌기'}),feed=el('div',{hidden:true},el('div',{className:'feed',tabIndex:-1},el('div',{className:'in'},el('h2',{textContent:'소원 모아보기'}),el('p',{textContent:'내 소원이 맨 위에 보여요. 같은 응원을 한 번 더 누르면 취소돼요.'}),notes,none)),el('div',{className:'foot'},again));feed.setAttribute('role','dialog');feed.setAttribute('aria-label','소원 모아보기');
box.append(write,aim,done,feed,shut);document.body.append(near,box,toast);
const retry=el('button',{className:'big plain',textContent:'다시 불러오기',hidden:true});
const more=el('button',{className:'big plain',textContent:'더 보기',hidden:true});
write.append(retry);notes.after(more);none.setAttribute('role','status');
const card=(o,mine)=>{
  const name=el('span',{textContent:mine?(o.hidden?'내 소원':o.nickname+' · 내 소원'):o.nickname});
  const side=el('button',{textContent:mine?'지우기':'신고',disabled:writing||loading});
  if(mine)side.onclick=()=>erase(o.id);
  else{
    let confirmUntil=0;
    side.onclick=()=>{
      if(Date.now()<confirmUntil)return interact(o);
      side.textContent='한 번 더 눌러 신고';
      confirmUntil=Date.now()+4000;
      setTimeout(()=>{side.textContent='신고';confirmUntil=0},4000);
    };
  }
  const row=el('div',{className:'cheer'});
  if(!o.hidden)CHEERS.forEach((label,i)=>{
    const button=el('button',{disabled:mine||writing||loading},label,el('b',{textContent:String(o.counts[i])}));
    if(!mine){
      button.setAttribute('aria-pressed',String(o.choice===i+1));
      button.onclick=()=>interact(o,i+1);
    }
    row.append(button);
  });
  const note=el('div',{className:'note'},el('div',{className:'top_'},name,side),
    el('p',{textContent:o.hidden?'공개되지 않은 소원이에요.':o.body}),row);
  note.style.background=COLORS[o.color??0];
  return note;
};
function fill(){
  feedFailed=false;
  notes.replaceChildren(...(board.mine?[card(board.mine,true)]:[]),...board.items.map(o=>card(o,false)));
  none.hidden=notes.childElementCount>0;
  none.textContent='첫 소원을 남겨 보세요.';
  more.hidden=!board.more;
  more.disabled=again.disabled=loading||writing;
  again.textContent=board.mine?'소원 바꾸기':'나도 소원 빌기';
}
let sayT=0;const tell=t=>{toast.textContent=t;toast.classList.toggle('low',!feed.hidden);toast.hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>toast.hidden=true,2800)};
let mode='';const show=m=>{view++;mode=m;for(const[k,e]of[['write',write],['aim',aim],['done',done],['feed',feed]])e.hidden=k!==m;box.hidden=!m;shut.hidden=m==='done';document.body.classList.toggle('wishing',!!m);if(m!=='aim'){S.aim=null;power=0;down=false}};
async function interact(o,kind){
  if(writing||loading)return;
  const refocus=!!document.activeElement?.closest('.cheer');
  writing=true;
  notes.querySelectorAll('button').forEach(button=>button.disabled=true);
  again.disabled=more.disabled=true;
  shut.hidden=true;
  let failed=false;
  try{
    if(kind){
      const result=await service().cheer(o.id,kind,o.choice);
      o.counts=result.counts;o.choice=result.choice;
      tell(o.choice?'응원을 보냈어요.':'응원을 취소했어요.');
    }else{
      await service().report(o.id);
      board.items=board.items.filter(item=>item.id!==o.id);
      tell('신고를 접수했어요. 내 목록에서 숨겼어요.');
    }
  }catch(e){failed=true;tell(e.message)}
  finally{
    writing=false;shut.hidden=false;
    if(failed||(!board.items.length&&board.more))void loadBoard();
    else{
      const index=board.items.indexOf(o)+(board.mine?1:0);
      fill();
      if(kind&&refocus)notes.children[index]?.querySelectorAll('.cheer button')[kind-1]?.focus({preventScroll:true});
    }
  }
}

// Keep receipts private to the service. Only acknowledge a visible notification.
let checking=false,nextCheck=0;
const canNotify=()=>{
  const map=window.village;
  if(document.hidden||window.openingOn||$('opening')||map?.ARR?.on||writing||loading||!toast.hidden)return false;
  return mode==='feed'||(!mode&&!DR.on&&!SM.on&&!SM.doing()&&!map?.photo?.on&&!map?.GF?.open&&
    !map?.PG?.mode&&S.view==='walk'&&!S.land);
};
async function checkCheers(){
  if(!api?.notices||checking||Date.now()<nextCheck||!canNotify())return;
  checking=true;
  try{
    const active=await api.notices((id,kinds)=>{
      if(!canNotify()||(mode==='feed'&&board?.mine?.id!==id))return false;
      tell(kinds.length===1?'내 소원에 응원이 왔어요! '+CHEERS[kinds[0]-1]:'내 소원에 응원 '+kinds.length+'개가 왔어요!');
      if(mode==='feed')void loadBoard();
      return true;
    });
    nextCheck=active?Date.now()+15000:Infinity;
  }catch{nextCheck=Date.now()+60000}
  finally{checking=false}
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)return;
  nextCheck=0;
  if(mode==='feed'&&!loading&&!writing)void loadBoard();
});
async function loadBoard(append=false){
  const current=view;
  loading=true;
  retry.hidden=true;
  if(mode==='write'){
    toThrow.disabled=true;
    why.textContent='내 소원을 확인하고 있어요.';
  }else{
    if(!append){notes.replaceChildren();more.hidden=true}
    none.hidden=false;
    none.textContent='소원을 불러오고 있어요.';
    more.disabled=again.disabled=true;
  }
  try{
    const result=await service().refresh(append);
    if(current!==view)return;
    board=result;
    loading=false;
    if(mode==='feed'){
      fill();
      if(!append){nextCheck=0;void checkCheers()}
    }
    else{
      if(!draft&&!text.value&&board.mine&&!board.mine.hidden){
        text.value=board.mine.body;
        paint(board.mine.color);
      }
      typed();
    }
  }catch(e){
    if(current!==view)return;
    loading=false;
    if(!append)board=null;
    if(mode==='write'){
      why.textContent=e.message;
      retry.hidden=false;
      toThrow.disabled=true;
    }else{
      feedFailed=true;none.textContent=e.message;
      again.disabled=false;
      again.textContent='다시 불러오기';
      more.disabled=false;
    }
  }
}
function openWrite(){
  if(writing)return;
  board=null;
  text.value=draft?.body??'';
  paint(draft?.color??(Math.random()*COLORS.length|0));
  show('write');typed();void loadBoard();
}
function openFeed(fresh=false){
  if(writing)return;
  show('feed');feed.firstChild.scrollTop=0;feed.firstChild.focus({preventScroll:true});
  if(fresh&&board)fill();else void loadBoard();
}
async function erase(id){
  if(writing||loading)return;
  writing=true;fill();shut.hidden=true;again.textContent='지우고 있어요.';
  try{
    board=await service().remove(id);
    draft=null;
    tell('소원을 지웠어요.');
  }catch(e){tell(e.message);board=null}
  finally{
    writing=false;shut.hidden=false;
    if(board)fill();else void loadBoard();
  }
}
near.children[0].onclick=openWrite;near.children[1].onclick=()=>openFeed();
again.onclick=()=>feedFailed?loadBoard():openWrite();
retry.onclick=()=>loadBoard();more.onclick=()=>loadBoard(true);
toFeed.onclick=()=>openFeed(true);toMap.onclick=()=>show('');
shut.onclick=()=>{if(!writing&&!fly)show('')};
addEventListener('keydown',e=>{if(e.key==='Escape'&&mode&&!writing&&!fly)show('')});
toThrow.onclick=()=>{
  const body=typed(),nickname=DR.nameOk(DR.nick());
  if(!body||loading||writing||!board||mode!=='write')return;
  if(!nickname||contact(nickname)){why.textContent='꾸미기에서 닉네임을 바꿔 주세요.';return}
  text.blur();draft={body,nickname,color:selected};
  fly=0;after=0;outcome=null;yay.hidden=true;hold.hidden=false;
  tip.textContent='꾹 눌렀다가 떼면 날아가요';level();show('aim')
};

let outcome=null;
async function landed(top){
  yay.textContent=top?'크림 그릇에 쏙!':'퐁당!';
  yay.hidden=false;
  tip.textContent='소원을 저장하고 있어요.';
  act(S,2,2.4);after=2.2;
  writing=true;
  const previous=board.mine?.id??null;
  try{
    board=await service().save(previous,draft);
    nextCheck=0;
    outcome={title:previous?'소원을 바꿨어요!':'소원이 올라갔어요!'};
    draft=null;
  }catch(e){outcome={error:e.message}}
  finally{writing=false}
}
function finish(){
  fly=0;
  if(outcome.error){
    show('write');
    text.value=draft.body;paint(draft.color);typed();
    why.textContent=outcome.error;
    retry.hidden=false;toThrow.disabled=true;board=null;
    return;
  }
  done.children[0].textContent=outcome.title;
  done.children[1].textContent=board?'소원 보기에서 내 소원을 확인할 수 있어요.':'소원 목록을 다시 불러와 주세요.';
  show('done');
}

/* ---- the throw ---- */
let holding=0,power=0,down=false,held=0,fly=0,after=0,sent=0,lastP=0;
const level=()=>pw.setAttribute('stroke-dasharray',`${power*LEN} 999`);
const press=()=>{if(mode!=='aim'||fly||down)return;down=true;held=0;hold.classList.add('go');tip.textContent='손을 떼면 던져요'},let_=()=>{if(!down)return;down=false;hold.classList.remove('go');lastP=max(.06,power);sent++;fly=1;hold.hidden=true;tip.textContent='';shut.hidden=true;toss(S,lastP,sent,landed)};
hold.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();hold.setPointerCapture?.(e.pointerId);press()});for(const k of['pointerup','pointercancel','lostpointercapture'])hold.addEventListener(k,let_);hold.addEventListener('contextmenu',e=>e.preventDefault());hold.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!e.repeat)press()}});hold.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();e.stopPropagation();let_()}});addEventListener('blur',let_);
/* where a coin lands: too little power, near the front of the lower pool; just right, the upper bowl; too much, past the side. Always in the cream */
const goal=(o,p,n)=>{const a=Math.atan2(o.x,o.z),s=n%2?1:-1;if(p>=GOOD[0]&&p<=GOOD[1])return{x:sin(a)*2.65,y:4.86,z:cos(a)*2.65,top:true};const r=p<GOOD[0]?5.05-p*1.2:4.5,b=a+(p<GOOD[0]?.12:.5+(p-GOOD[1])*2)*s;return{x:sin(b)*r,y:1.42,z:cos(b)*r,top:false}};
/* shapes: a coin standing up with a heart on both sides, a flat ring for ripples, a ball for drops */
const shape=f=>{const p=[],n=[],c=[],ix=[];f((x,y,z,a,b,d,q)=>{const l=hypot(a,b,d)||1;p.push(x,y,z);n.push(Math.round(a/l*127),Math.round(b/l*127),Math.round(d/l*127),0);c.push(...q,255);return p.length/3-1},ix);return[new Float32Array(p).buffer,new Int8Array(n).buffer,new Uint8Array(c).buffer,new Uint16Array(ix).buffer]};
const strip=(ix,o,m)=>{for(let j=0;j<m;j++){const a=o+j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}},CAP=24,make=(f,cap,g)=>{const m=model(...shape(f),cap);parts.push({m,mode:9,g,two:true});return m};
const coin=make((V,ix)=>{const G=[255,205,104],L=[255,226,150],H=[240,96,130],pr=[[.001,.05,L],[.33,.05,L],[.345,.085,G],[.42,.085,G],[.455,.05,G],[.455,-.05,G],[.42,-.085,G],[.345,-.085,G],[.33,-.05,L],[.001,-.05,L]],m=32;let at=0;
  for(let k=0;k<pr.length-1;k++){const[r0,z0,q0]=pr[k],[r1,z1,q1]=pr[k+1],a=z0-z1,b=r1-r0,o=at;for(let j=0;j<=m;j++){const t=j/m*TAU,x=cos(t),y=sin(t);V(x*r0,y*r0,z0,a*x,a*y,b,q0);at=V(x*r1,y*r1,z1,a*x,a*y,b,q1)+1}strip(ix,o,m)}
  for(const sd of[1,-1])for(const[[s0,z0],[s1,z1],w]of[[[1,.05],[.93,.085],2.5],[[.93,.085],[.7,.105],.6],[[.7,.105],[.001,.115],.6]]){const o=at;for(let j=0;j<=m;j++){const t=j/m*TAU,s=sin(t),x=.2*s*s*s,y=.0125*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))+.02;V(x*s0*sd,y*s0,z0*sd,x*w*sd,y*w,sd*(w>1?.35:1),H);at=V(x*s1*sd,y*s1,z1*sd,x*w*sd,y*w,sd*(w>1?.35:1),H)+1}strip(ix,o,m)}},CAP,.35);
const ring=make((V,ix)=>{const m=40;for(let j=0;j<=m;j++){const t=j/m*TAU;V(sin(t)*.84,0,cos(t)*.84,0,1,0,[255,206,96]);V(sin(t),0,cos(t),0,1,0,[255,250,236])}strip(ix,0,m)},CAP*3,0);
const drop=make((V,ix)=>{const a=6,b=8;for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const t=i/a*PI,u=j/b*TAU,x=sin(t)*cos(u),y=cos(t),z=sin(t)*sin(u);V(x,y,z,x,y,z,i%2?[255,214,120]:[255,244,214])}for(let i=0;i<a;i++)for(let j=0;j<b;j++){const k=i*(b+1)+j;ix.push(k,k+1,k+b+1,k+1,k+b+2,k+b+1)}},CAP*14,.3);
const live=[],pools=[];let busy=false;const SWING=.16,AIR=1.05;
const toss=(o,p,n,cb)=>{if(live.length>=CAP)live.shift();live.push({o,t:-SWING,g:goal(o,p,n),f:null,cb})};
/* the arm: up while the power builds, then forward. w: how much of it shows. palm: where the coin is held. From behind the hair hides the arm, so the body turns sideways first */
const arm=(o,k,w)=>{o.aim=arms({up:k<0?[.7,.8,.35]:[.55,.75-.35*k,.4+.6*k],fore:k<0?[.35,1,.35]:[.2,.9-.5*k,.3+.7*k],w})},palm=o=>[o.x+cos(o.face)*.42+sin(o.face)*.34,1.42,o.z-sin(o.face)*.42+cos(o.face)*.34];let turned=0;
const step=dt=>{
  const r=hypot(S.x,S.z),free=!mode&&!DR.on&&!SM.on&&!SM.doing()&&S.view==='walk'&&!S.land&&!window.openingOn;
  const on=free&&r<11&&$('near')?.hidden!==false&&$('snap')?.hidden!==false&&$('parcel')?.open!==true&&$('thanks')?.hidden!==false;if(near.hidden===on)near.hidden=!on;if(on){const q=$('quest'),b=q&&!q.hidden&&q.getBoundingClientRect(),y=b&&b.height&&innerHeight>480?b.bottom+8+'px':'';if(near.style.top!==y)near.style.top=y}
  if(mode==='aim'){const a=Math.atan2(-S.x,-S.z);turned+=((down?1.25:0)-turned)*min(1,dt*(down?7:16));if(!S.g){S.face+=wrap(a+turned-S.face)*min(1,dt*14);S.yaw=wrap(S.yaw+wrap(a-S.yaw)*min(1,dt*5));S.pitch+=(.13-S.pitch)*min(1,dt*4)}
    if(down){held+=dt;const q=held/1.25%2;power=q<1?q:2-q;level()}if(!fly)arm(S,-1,down?min(1,held*5):0);holding=down?min(1,held*5):0;
    if(after>0)after-=dt;
    if(fly&&after<=0&&outcome)finish()}
  else holding=0;
  if(!live.length&&!pools.length&&!holding){if(busy){busy=false;for(const m of[coin,ring,drop]){m.k=0;upload(m)}}return}
  busy=true;for(const m of[coin,ring,drop])m.k=0;if(holding){const[x,y,z]=palm(S);put(coin,x,y+.3*holding,z,S.yaw+PI,.62*holding)}
  for(let i=live.length;i--;){const c=live[i],o=c.o;c.t+=dt;const s=c.t+SWING;arm(o,min(1,s/SWING),clamp((.75-s)/.3,0,1));if(c.t<0){const[x,y,z]=palm(o);put(coin,x,y+.3,z,S.yaw+PI,.62);continue}if(!c.f){c.f=palm(o);c.f[1]+=.3}const k=min(1,c.t/AIR),g=c.g,h=g.top?3.1:3.3;
    if(k>=1){live.splice(i,1);o.aim=null;pools.push({...g,t:0});c.cb?.(g.top);continue}
    put(coin,c.f[0]+(g.x-c.f[0])*k,c.f[1]+(g.y-c.f[1])*k+4*h*k*(1-k),c.f[2]+(g.z-c.f[2])*k,S.yaw+PI+(still?0:sin(c.t*9)*.9),.62+.3*min(1,k*3),still?0:c.t*5)}
  for(let i=pools.length;i--;){const p=pools[i];p.t+=dt;if(p.t>1.5){pools.splice(i,1);continue}const big=p.top?1:1.35;for(let j=0;j<3;j++){const k=(p.t-j*.16)/1.05;if(k>0&&k<1){const s=(.15+k*.85)*big*(p.top?.55:1);put(ring,p.x,p.y+.03+j*.01,p.z,0,s,0,[1,1,1],1)}}
    const n=p.top?14:9;for(let j=0;j<n;j++){const a=j*2.4,v=(.5+j%3*.28)*(p.top?1.25:1),y=(3.4+j%4*.9)*p.t*(p.top?1.25:1)-5.5*p.t*p.t;if(y>0||p.t<.1)put(drop,p.x+sin(a)*v*p.t,p.y+max(0,y),p.z+cos(a)*v*p.t,0,(.085+j%3*.035)*min(1,(1.5-p.t)*2))}}
  for(const m of[coin,ring,drop])upload(m)};
return{step,toss:(o,p,n)=>toss(o,p,n),coin:()=>[sent,Math.round(lastP*100)],get on(){return!!mode},connect:client=>{if(!api)setInterval(checkCheers,2000);api=client},check,openWrite,openFeed,goal,get mode(){return mode},get power(){return power},press,release:let_}};
