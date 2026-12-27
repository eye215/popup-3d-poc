/* What there is to do in the snow: the sled run behind the village, building a snowman, the hidden outfit, and when the aurora shows. Shapes: play.js. Parts of the screen: design-system/. c: the few things of the page it needs */
window.setupPlay=c=>{
const{S,PG,DR,SM,act,load,put,upload,draw,still,solid}=c,{sin,cos,min,max,abs,hypot,PI,atan2}=Math,P=PLAY,D=P.dir,Y=atan2(D[0],D[1]),clamp=(v,a,b)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t);
const el=(t,p={})=>Object.assign(document.createElement(t),p),mem={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
/* place on the run: s along it, u across, both in metres; and back */
const at=(s,u=0)=>[D[0]*s+cos(Y)*u,D[1]*s-sin(Y)*u],back=(x,z)=>[x*D[0]+z*D[1],x*cos(Y)-z*sin(Y)],track=(x,z)=>{const[s,q]=back(x,z),u=q-P.C(s);return s>P.T0-1&&s<P.T1+2&&abs(u)<P.W+.7?[s,u]:null};
PG.height=(x,z)=>{const q=track(x,z);return q?max(0,P.top(q[0],q[1])):null};PG.at=at;

/* ---- the screen */
const HIDE='.bar,.side,#joy,#quest,#mi,#go,#tag,#near,#wnear,#snap,#wear,#thanks,#prize,#truck,#pbtag,#bqtag,#spin,#stop,#tp,.nick,.doing';
document.head.append(el('style',{textContent:HIDE.split(',').map(q=>'body.play '+q).join()+`{display:none!important}
#playgo{position:fixed;z-index:5;left:50%;transform:translateX(-50%);bottom:calc(146px + env(safe-area-inset-bottom));white-space:nowrap}#playgo:active{transform:translateX(-50%) scale(.98)}#playgo[hidden],#play [hidden],#play[hidden]{display:none!important}body.dress #playgo,body.photo #playgo{display:none!important}@media(max-height:480px){#playgo{bottom:calc(20px + env(safe-area-inset-bottom))}}
#play{position:fixed;inset:0;z-index:6;pointer-events:none;font:var(--ds-body);color:var(--ds-berry-ink)}#play>*{position:absolute;pointer-events:auto}#play .pad{inset:0;touch-action:none}
#play .x{left:calc(var(--ds-margin) + env(safe-area-inset-left));top:calc(var(--ds-margin) + env(safe-area-inset-top))}
#play .ds-toast{left:50%;transform:translateX(-50%);top:calc(var(--ds-margin) + env(safe-area-inset-top));white-space:nowrap;pointer-events:none}#play .n{display:flex;align-items:center;gap:var(--ds-gap-min);padding:9px 18px}#play .say{top:calc(76px + env(safe-area-inset-top))}
#play .big{width:72px;height:72px;bottom:calc(46px + env(safe-area-inset-bottom));touch-action:none;user-select:none;-webkit-user-select:none}#play .l{left:calc(24px + env(safe-area-inset-left))}#play .rt{right:calc(24px + env(safe-area-inset-right))}#play .rt .ds-icon{transform:scaleX(-1)}
#play .push{left:50%;transform:translateX(-50%);bottom:calc(46px + env(safe-area-inset-bottom));touch-action:none;user-select:none;-webkit-user-select:none}
#play .choose,#play .done{left:0;right:0;margin:0 auto;width:min(360px,calc(100vw - 32px))}#play .choose{bottom:calc(24px + env(safe-area-inset-bottom))}#play .choose .ds-cta{width:100%;margin-top:var(--ds-gap)}#play .choose h2+.ds-row{margin-top:calc(-1*var(--ds-gap-min))}#play .ds-swatch{background:none!important;box-shadow:none!important;border:0}
#play .done{top:50%;transform:translateY(-50%);width:min(300px,calc(100vw - 64px));background:var(--ds-snow-white)}#play .done p{margin:0}
#play .veil{inset:0;background:var(--ds-snow-white);pointer-events:none;opacity:0}
@media(max-height:480px){#play .choose{right:calc(16px + env(safe-area-inset-right));left:auto;margin:0;bottom:16px;padding:12px}#play .choose h2{margin-bottom:8px}#play .big,#play .push{bottom:20px}}
.jk [aria-label="오로라"] i:before{background:linear-gradient(170deg,#ff84ba,#bc92f0 55%,#7ad6ce) 0/100% 100%!important}.jk .shut{opacity:.55}
#hint{position:fixed;z-index:30;left:50%;transform:translateX(-50%);top:calc(84px + env(safe-area-inset-top));white-space:nowrap;background:var(--ds-snow-white);pointer-events:none}#hint[hidden]{display:none}`}));
const icon=(k,label,cls)=>{const b=el('button',{type:'button',className:'ds-icon-btn is-busy-background '+cls,innerHTML:dsIcon(k)});b.setAttribute('aria-label',label);return b},cta=(t,cls='')=>el('button',{type:'button',className:'ds-cta '+cls,textContent:t});
const go=cta('');go.id='playgo';go.hidden=true;
const box=el('div',{id:'play',hidden:true}),pad=el('div',{className:'pad'}),x=icon('close','그만하기','x'),n=el('div',{className:'ds-toast n'}),say=el('div',{className:'ds-toast say'}),L=icon('back','왼쪽','big l'),R=icon('back','오른쪽','big rt'),push=cta('눈 굴리기','push'),choose=el('div',{className:'ds-panel is-busy-background choose'}),done=el('div',{className:'ds-panel ds-modal done'}),veil=el('div',{className:'veil'}),hint=el('div',{id:'hint',className:'ds-toast',hidden:true});
say.setAttribute('role','status');hint.setAttribute('role','status');done.setAttribute('role','dialog');box.append(pad,n,say,L,R,push,choose,done,x,veil);document.body.append(go,box,hint);
const flash=()=>{if(!still)veil.animate?.([{opacity:1},{opacity:0}],{duration:450,easing:'ease-out'})},tell=t=>{say.hidden=!t;say.textContent=t||''};let hintT=0;const tip=t=>{hint.textContent=t;hint.hidden=false;clearTimeout(hintT);hintT=setTimeout(()=>hint.hidden=true,2600)};
const held=new Set,keys=new Set;for(const[b,k]of[[L,-1],[R,1],[push,0]]){b.addEventListener('pointerdown',e=>{e.preventDefault();held.add(k);b.setPointerCapture?.(e.pointerId)});for(const t of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(t,()=>held.delete(k))}
addEventListener('keydown',e=>{if(!PG.mode)return;if(e.code==='Escape')return stop();if(e.target===document.body||/Arrow/.test(e.code))keys.add(e.code)});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();held.clear()});
push.onkeydown=e=>{if(e.code==='Space'||e.code==='Enter')keys.add('Space')};
const K=(...a)=>a.some(k=>keys.has(k));

/* ---- shapes */
const m={};for(const[k,q]of[['SledHill',1],['SledGate',1],['SledLit',1],['Sled',12],['RunBerry',8],['RunBanana',8],['SnowBody',1],['SnowMid',1],['SnowHead',1],['RollBall',3],...[0,1,2,3].flatMap(i=>[['Hat'+i,1],['Scarf'+i,1]])])m[k]=load(k,q);
const FIX=['SledHill','SledGate','SledLit'];for(const k of FIX){put(m[k],0,0,0,Y,1);upload(m[k])}const LOOSE=Object.keys(m).filter(k=>!FIX.includes(k));let list=[];
/* the hands on the rope and the legs forward; arms out to the ball */
const bones=o=>{const A={};for(const k in o){const i=RIG.names.indexOf(k);A[i]={to:o[k],w:1}}return A},both=f=>Object.assign({},...[['.L',1],['.R',-1]].map(([e,q])=>f(e,q)));
const SIT=bones(both((e,q)=>({['Thigh'+e]:[q*.22,.02,1],['Shin'+e]:[q*.05,-.35,1],['UpperArm'+e]:[q*.55,-.55,.75],['Forearm'+e]:[-q*.05,-.05,1]}))),PUSH=bones(both((e,q)=>({['UpperArm'+e]:[q*.3,-.15,1],['Forearm'+e]:[0,.1,1]})));

/* ---- the sled: about eight seconds down, seven pieces of fruit to steer through */
const TOP=P.T1-7,END=20.6,FRUIT=[[69,1.2],[62.5,-1.1],[56,.9],[49.5,-1.3],[43,1.2],[37,-.9],[31.5,.8]];let run=null,was=null;
const heading=s=>{const k=(P.C(s+.5)-P.C(s-.5));return atan2(-D[0]-cos(Y)*k,-D[1]+sin(Y)*k)};
function sled(){run={t:0,s:TOP,u:0,du:0,v:0,got:0,fr:FRUIT.map(([s,u],i)=>({s,u,k:i%2,t:0,on:true})),over:false};S.aim=null;done.hidden=true;L.hidden=R.hidden=n.hidden=false;count();tell('좌우로 움직여 과일을 모아요');flash();place()}
const count=()=>{n.innerHTML=dsIcon('strawberry')+`<span>${run.got} / ${FRUIT.length}</span>`};
function place(){const r=run,u=r.u,[X,Z]=at(r.s,P.C(r.s)+u),f=heading(r.s)-r.du*.05,y=r.s<P.T0-1?0:P.top(r.s,u);S.x=X;S.z=Z;S.face=f;S.yaw=f;S.m=0;S.aim=SIT;r.y=max(0,y);r.f=f;r.lean=atan2(P.H(r.s+1)-P.H(r.s-1),2);
  const e=[sin(f),cos(f)],b=5.2,q=[X-e[0]*b,Z-e[1]*b],[qs,qu]=back(...q),w=min(1,r.s/P.T1);PG.cam=[q[0],max(r.y+2.5,P.H(min(qs,P.T1))+2.2),q[1],X+e[0]*6,P.H(max(P.T0,r.s-6))+1.05,Z+e[1]*6]}
function slide(dt){const r=run;r.t+=dt;if(r.over)return;const x=clamp((K('ArrowRight','KeyD')||held.has(1)?1:0)-(K('ArrowLeft','KeyA')||held.has(-1)?1:0),-1,1);
  if(r.t>.9){r.v+=((r.s<P.T0+3?3.2:8.2)-r.v)*min(1,dt*(r.s<P.T0+3?2.2:1.1));if(r.t>3)tell('')}
  /* right on the screen is towards +u */
  r.du+=(x*4.6-r.du)*min(1,dt*9);r.u=clamp(r.u+r.du*dt*min(1,r.v/4),-P.W+.35,P.W-.35);r.s-=r.v*dt;
  for(const q of r.fr){if(q.on&&abs(q.s-r.s)<.75&&abs(q.u-r.u)<.95){q.on=false;q.t=.35;r.got++;count()}else if(q.t>0)q.t-=dt}
  if(r.s<=END){r.s=END;r.over=true;L.hidden=R.hidden=n.hidden=true;held.clear();tell('');finish()}place()}
function finish(){const g=run.got,all=g===FRUIT.length;done.innerHTML='<h2></h2><p></p>';done.firstChild.textContent=all?'과일을 다 모았어요!':`과일 ${g}개를 모았어요`;done.children[1].textContent=all?'썰매 솜씨가 대단해요':'한 번 더 타면 더 모을 수 있어요';const a=cta('한 번 더 타기'),b=cta('마을로 가기','is-secondary');a.onclick=sled;b.onclick=stop;done.append(a,b);done.setAttribute('aria-label',done.firstChild.textContent);done.hidden=false;a.focus({preventScroll:true})}

/* ---- the snowman: three balls are rolled, then a hat and a scarf are chosen. It stays, on this phone, until another one is made */
const W=P.SNOW,FACE=atan2(-W.x,-W.z),SIZE=[.93,.67,.58],HIGH=[.60,1.46,2.16],NAMES=['몸통','가슴','머리'],COLOR=[['딸기','--ds-strawberry-pink'],['라벤더','--ds-lavender-sky'],['바나나','--ds-banana-yellow'],['크림','--ds-milk-cream']];
let man=null,mine=(v=>/^[0-3][0-3]$/.test(v||'')?[+v[0],+v[1]]:null)(mem.get('ddalba-snowman-v1'));
/* along: the way the ball is rolled, across the picture; the camera stands on the village side */
const inw=[sin(FACE),cos(FACE)],along=[-inw[1],inw[0]];
function snow(){man={n:0,k:0,hop:0,pick:mine?[...mine]:[0,2],roll:0,t:0};PG.cam=null;done.hidden=true;push.hidden=pad.hidden=false;n.hidden=false;flash();stage();roll(0)}
const stage=()=>{n.textContent=`${man.n+1} / 3`;tell(`눈을 굴려 ${NAMES[man.n]}을 만들어요`.replace('머리을','머리를'))};
let last=null;pad.addEventListener('pointerdown',e=>{last=[e.clientX,e.clientY]});addEventListener('pointerup',()=>last=null);addEventListener('pointercancel',()=>last=null);
pad.addEventListener('pointermove',e=>{if(!last||!man||man.hop||man.n>2)return;const d=hypot(e.clientX-last[0],e.clientY-last[1]);last=[e.clientX,e.clientY];roll(d/(min(innerWidth,500)*1.9));man.busy=.25});
function roll(d){man.k=min(1,man.k+d);if(man.k>=1&&!man.hop)man.hop=.001}
function shape(dt){const q=man;q.t+=dt;q.busy=max(0,(q.busy||0)-dt);const on=held.has(0)||K('Space','ArrowLeft','ArrowRight','KeyA','KeyD');if(on&&q.n<3&&!q.hop){roll(dt/1.9);q.busy=.2}
  if(q.hop&&(q.hop=min(1,q.hop+dt/(still?.05:.6)))===1){q.hop=q.k=0;q.n++;if(q.n<3)stage();else dressUp()}
  const o=q.n>2?1.45:1.25,r=q.n<3?SIZE[q.n]*.75*(.42+.58*q.k):0,go=1.5*(1-q.k);if(q.n<3){q.r=r;q.x=W.x+inw[0]*o+along[0]*(go-.2);q.z=W.z+inw[1]*o+along[1]*(go-.2);q.turn=-(go)/max(.3,r);const d=r+.42;S.x=q.x+along[0]*d;S.z=q.z+along[1]*d;S.face=atan2(-along[0],-along[1]);S.aim=q.hop?null:PUSH;S.m=q.busy>0&&!q.hop?.7:0;if(q.busy>0)S.walk+=dt*6}
  else{S.x=W.x+inw[0]*.5+along[0]*1.75;S.z=W.z+inw[1]*.5+along[1]*1.75;if(!q.end)S.face=atan2(inw[0]-along[0]*.55,inw[1]-along[1]*.55);S.aim=null;S.m=0}
  S.yaw=FACE+PI;const wide=innerWidth>innerHeight,low=q.n>2&&!q.end&&!wide,g=q.n>2?[wide&&!q.end?5.4:6.6,2.0,low?.62:1.15,.75]:[5.9,2.2,.62,.45+.85*go],side=wide&&q.n>2&&!q.end?-1.5:0,to=[W.x+inw[0]*g[0]+along[0]*g[3]*.4,g[1],W.z+inw[1]*g[0]+along[1]*g[3]*.4,W.x+along[0]*(g[3]+side),g[2],W.z+along[1]*(g[3]+side)];PG.cam=PG.cam&&!still?PG.cam.map((v,i)=>v+(to[i]-v)*min(1,dt*5)):to}
function dressUp(){push.hidden=pad.hidden=n.hidden=true;held.clear();tell('');choose.innerHTML='';[['모자',0],['목도리',1]].forEach(([t,i])=>{const r=el('div',{className:'ds-row'});r.setAttribute('role','group');r.setAttribute('aria-label',t+' 색');COLOR.forEach(([a,b],j)=>{const w=el('button',{type:'button',className:'ds-swatch',innerHTML:`<i style="--c:var(${b})"></i>`});w.setAttribute('aria-label',a);w.setAttribute('aria-pressed',man.pick[i]===j);w.onclick=()=>{man.pick[i]=j;[...r.children].forEach((e,k)=>e.setAttribute('aria-pressed',k===j))};r.append(w)});choose.append(el('h2',{textContent:t}),r)});
  const ok=cta('완성하기');ok.onclick=()=>{mine=[...man.pick];mem.set('ddalba-snowman-v1',mine.join(''));choose.hidden=true;man.end=1;S.face=FACE;act(S,2);tell('눈사람 완성!');n.hidden=true;setTimeout(()=>PG.mode==='snow'&&man?.end&&stop(),still?1500:2800)};choose.append(ok);choose.hidden=false}

/* ---- into it and out again */
const GAME={sled:['눈썰매 타기',sled],snow:['눈사람 만들기',snow]};
function start(k){if(PG.mode||!free())return;was={x:S.x,z:S.z,yaw:S.yaw,face:S.face,aim:S.aim};PG.mode=k;S.g=0;S.gk=0;document.body.classList.add('play');box.hidden=false;go.hidden=true;for(const e of[pad,n,L,R,push,choose,done])e.hidden=true;tell('');GAME[k][1]();document.activeElement?.blur?.()}
function stop(){if(!PG.mode)return;const k=PG.mode;PG.mode=null;PG.cam=null;S.aim=null;S.m=0;held.clear();keys.clear();if(k==='sled'){const[X,Z]=at(17.6);S.x=X;S.z=Z;S.yaw=S.face=atan2(-X,-Z)}else{S.x=W.x+inw[0]*3.1+along[0]*.6;S.z=W.z+inw[1]*3.1+along[1]*.6;S.face=S.yaw=FACE+PI}solid(S,.4);run=man=null;box.hidden=true;document.body.classList.remove('play');flash()}
x.onclick=stop;go.onclick=()=>start(go.dataset.k);PG.start=start;PG.stop=stop;PG.state=()=>({run,man,mine});
const free=()=>S.view==='walk'&&!DR.on&&!SM.on&&!(SM.fp>.2)&&!SM.portrait&&!c.busy();
const [sx,sz]=at(20);

/* ---- the hidden outfit: open once all five hidden pairs of fruit are found */
const AU={top:16,topd:6,bot:13,botd:8,shoe:5,shoec:5},open=()=>SM.pairs===31;PG.open=open;
DR.shut=(k,v)=>!open()&&(k==='top'?v===1606:k==='bot'?v===1308:k==='shoe'&&v===506);DR.locked=()=>tip(`숨은 딸바를 모두 찾으면 열려요 (${[0,1,2,3,4].filter(i=>SM.pairs>>i&1).length}/5)`);
let told=mem.get('ddalba-aurora-v1')==='1',wait=0;
function reward(){told=true;mem.set('ddalba-aurora-v1','1');PG.mode='gift';document.body.classList.add('play');box.hidden=false;for(const e of[pad,n,L,R,push,choose,x])e.hidden=true;tell('');done.innerHTML='<h2>시크릿 의상이 열렸어요!</h2><p>숨은 딸바를 모두 찾았어요.<br>오로라 망토와 치마, 털부츠를 입어 보세요</p>';const a=cta('바로 입기'),b=cta('나중에','is-secondary'),out=()=>{PG.mode=null;box.hidden=true;x.hidden=false;document.body.classList.remove('play')};a.onclick=()=>{out();DR.wear(AU);act(S,2)};b.onclick=out;done.append(a,b);done.setAttribute('aria-label','시크릿 의상이 열렸어요');done.hidden=false;a.focus({preventScroll:true})}

/* ---- every frame */
PG.step=dt=>{PG.aur=clamp((c.sky().dark-.4)/.35,0,1)*(1-c.fire());
  for(const o of c.others()){const q=track(o.x,o.z);if(q&&PG.height(o.x,o.z)>.02)o.aim=SIT;else if(o.aim===SIT)o.aim=null}
  if(PG.mode==='gift')return;
  if(PG.mode&&(S.view!=='walk'||DR.on))stop();
  if(PG.mode==='sled')slide(dt);else if(PG.mode==='snow')shape(dt);
  const ok=!PG.mode&&free()&&!S.land,a=hypot(S.x-sx,S.z-sz),b=hypot(S.x-W.x,S.z-W.z),k=!ok?'':a<4.4?'sled':b<3.9?'snow':'';PG.near=k==='snow';if(go.hidden!==!k)go.hidden=!k;if(k&&go.dataset.k!==k){go.dataset.k=k;go.textContent=GAME[k][0]}
  if(ok&&!told&&open()&&(wait+=dt)>2.4)reward()};
PG.gather=seen=>{list=[];
  const T=S.time,r=run,ride=(X,Z,y,f,a)=>list.push(['Sled',X,y,Z,f,1.05,a]);
  if(PG.mode==='sled'&&r){ride(S.x,S.z,r.y,r.f,r.lean)}
  else{const[X,Z]=at(22.4,1.7);ride(X,Z,0,Y+2.6,0)}
  for(const o of c.others()){const y=PG.height(o.x,o.z);if(y>.02&&list.length<11){const[s]=back(o.x,o.z);ride(o.x,o.z,y,o.a??o.face??0,atan2(P.H(s+1)-P.H(s-1),2))}}
  const fr=r&&PG.mode==='sled'?r.fr:FRUIT.map(([s,u],i)=>({s,u,k:i%2,on:true,t:0}));for(const q of fr)if(q.on||q.t>0){const[X,Z]=at(q.s,P.C(q.s)+q.u),up=q.on?0:1-q.t/.35;list.push([q.k?'RunBanana':'RunBerry',X,P.top(q.s,q.u)+.8+(still?0:.08*sin(T*2.4+q.s))+up*.9,Z,still?0:T*1.1+q.s,1.15*(1-up*.8)])}
  if(seen(W.x,W.z,5)){const q=PG.mode==='snow'?man:null,n=q?q.n:mine?3:0,pick=q?q.pick:mine,add=(k)=>list.push([k,W.x,0,W.z,FACE,1]);if(n>0)add('SnowBody');if(n>1)add('SnowMid');if(n>2){add('SnowHead');if(pick){add('Hat'+pick[0]);add('Scarf'+pick[1])}}
    if(q&&q.n<3){const e=ease(q.hop),X=q.x+(W.x-q.x)*e,Z=q.z+(W.z-q.z)*e,y=q.r+(HIGH[q.n]-q.r)*e+1.1*sin(e*PI);list.push(['RollBall',X,y,Z,atan2(-along[0],-along[1]),q.r/.75,q.turn])}
    if(!q&&!mine){list.push(['RollBall',W.x,.62,W.z,.4,.85],['RollBall',W.x+along[0]*1.25+inw[0]*.4,.40,W.z+along[1]*1.25+inw[1]*.4,1.9,.55])}}};
PG.items=seen=>{if(seen(...at(54),40)){draw(m.SledHill);c.gloss(.38);draw(m.SledGate)}c.gloss(.3);
  for(const k of LOOSE)m[k].k=0;for(const[k,...a]of list)put(m[k],...a);for(const k of LOOSE)if(m[k].k){upload(m[k]);draw(m[k])}};
PG.lights=()=>draw(m.SledLit);PG.shades=(f,seen)=>{PG.gather(seen);for(const q of list)if(/Sled|SnowBody|RollBall/.test(q[0])&&q[2]<1.2)f(q[1],q[3],q[0]==='Sled'?.9:.95*(q[5]||1))};
return PG};
