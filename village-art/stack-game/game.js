import {mark,HEIGHT} from '../lip-mask/product.js';
import {createSounds} from '../../public/jjim/minigames/common/audio.js';
import {chime,vibrate} from './feedback.js';
import {defaults,isMilestone} from './config.js';
import {Round} from './engine.js';
import {createScene} from './scene.js';

const button=(id,text,secondary=false)=>`<button class="ds-cta ${secondary?'is-secondary':''}" data-action="${id}">${text}</button>`;
const logo=`<svg class="ls-brand" viewBox="0 0 569 102" role="img" aria-label="LANEIGE"><path d="${mark}"/></svg>`;
function content(){
  return `<div class="ls-air" aria-hidden="true">
    <div class="ls-silk"></div><div class="ls-silk second"></div>
    ${[[7,23,18],[89,12,8],[96,57,25],[12,70,6],[83,34,4],[22,6,3],[3,46,5],[76,89,12]].map(([x,y,d],i)=>
      `<i style="left:${x}%;top:${y}%;width:${d}cqmin;animation-delay:-${i*1.7}s"></i>`).join('')}
    ${[[20,32],[81,27],[9,56],[74,61],[88,74],[65,7],[28,87],[50,39],[94,19],[15,80],[62,66],[30,49]].map(([x,y],i)=>
      `<b style="left:${x}%;top:${y}%;width:${1.1+(i%4)*.7}cqmin;animation-delay:-${i*.67}s"></b>`).join('')}
  </div>
  <div class="ls-home">
    <header>${logo}
      <h1 aria-label="LIP STACK 라네즈 립 마스크 쌓기">LIP STACK</h1>
      <div class="ls-flavour">${dsIcon('strawberry')} Strawberry Shortcake</div>
    </header>
    <footer>
      <p>타이밍에 맞춰 화면을 터치해<br>립 마스크를 높이 쌓아보세요!</p>
      ${button('start','게임 시작')}
      <div class="ls-best">최고 기록 <strong>0개</strong></div>
    </footer>
  </div>
  <div class="ls-hud" hidden>
    <button data-action="exit" class="ds-icon-btn" aria-label="나가기">${dsIcon('close')}</button>
    <div class="ls-score"><strong>0</strong>STACK</div>
    <button data-action="pause" class="ds-cta is-secondary">일시정지</button>
    <div class="ls-count" role="status"></div>
    <div class="ls-hint">화면을 터치해 떨어뜨리세요</div>
    <div class="ls-hit" role="status"><small></small><span></span><b></b></div>
    <div class="ls-milestone"></div>
  </div>
  <div class="ls-pause" hidden>
    <section class="ds-panel"><h2>일시정지</h2>
      <button class="ds-cta is-secondary ls-haptic" data-action="vibration">진동 켜짐</button>
      ${button('resume','계속하기')}${button('restart','다시하기',true)}${button('exit','나가기',true)}
    </section>
  </div>
  <section class="ls-result" hidden>
    <div class="ls-record"></div><h2 class="ls-final"></h2>
    <p></p>
    <div class="ls-stats"><div>최고 기록<strong></strong></div><div>최대 PERFECT 콤보<strong></strong></div></div>
    ${button('restart','다시 도전하기')}${button('exit','나가기',true)}
  </section>`;
}

export function createStackGame({debug=false,events={},config={}}={}){
  const settings={...defaults,...config};
  const key='laneige.lip-stack.v1'+(debug?'.debug':'');
  let best=0,root,scene,observer,abort,audio,ctx,raf,prev,ui,round,disposer;
  let soundEnabled=true,previewBest,activeCue=0;
  function play(name,args){
    if(settings.volume!==1||name==='impact')chime(ctx,settings,name,args[0]);
    else audio[name](...args);
  }
  function sound(name,...args){
    if(!soundEnabled||!settings.volume)return;
    const cue=++activeCue;
    try{
      ctx??=audio.unlock();
      // The shared sound helper resumes suspended contexts implicitly. Wait
      // here so an immediate destroy can cancel that resume without rejection.
      if(ctx?.state==='suspended'){
        const owner=ctx;
        owner.resume().then(()=>{
          if(ctx===owner && cue===activeCue && !round.paused && owner.state==='running') play(name,args);
        }).catch(()=>{});
      }else play(name,args);
    }catch{soundEnabled=false}
  }
  function readBest(){
    try{
      const n=Number(localStorage.getItem(key));
      if(Number.isSafeInteger(n))best=Math.max(best,n);
    }catch{}
    ui.best.textContent=best+'개';
  }
  function emit(name,data){
    if(name==='onGameStart')sound('count',3);
    if(name==='onStackSuccess'){
      vibrate(data.kind,settings);
      if(data.combo||isMilestone(data.score))sound('impact',{...data,special:round.last.special});
      else sound('plop');
    }
    if(name==='onGameOver'){
      readBest();
      const prior=previewBest??best;
      const record=round.record=data.score>prior;
      if(record){
        if(previewBest==null){
          best=data.score;
          try{localStorage.setItem(key,String(best))}catch{}
        }
        sound('success');
      }
      const n=data.score;
      ui.record.textContent=record?'NEW RECORD!':round.last.balance?'탑의 균형이 무너졌어요':'';
      ui.result.classList.toggle('is-record',record);
      ui.message.dataset.summary=ui.message.textContent=record?'립 슬리핑 마스크를 '+n+'개나 쌓았어요!':
        !n?'첫 번째 용기부터 다시 도전해 보세요!':prior===n?'최고 기록과 같아요!':'최고 기록까지 '+(prior-n)+'개 남았어요!';
      ui.high.textContent=Math.max(prior,n)+'개';
      ui.combo.textContent='× '+data.maxCombo;
      previewBest=undefined;
    }
    events[name]?.({...data,debug});
  }
  const set=(el,value)=>{if(el.textContent!==String(value))el.textContent=value};
  const hide=(el,value)=>{if(el.hidden!==value)el.hidden=value};
  function paint(){
    const {phase,age,paused,score,last,combo}=round;
    const home=phase==='home',over=phase==='over';
    root.classList.toggle('ls-frozen',paused);
    root.classList.toggle('ls-legacy',settings.legacy);
    hide(ui.home,!home);hide(ui.hud,home||over||paused);
    hide(ui.pause,!paused);hide(ui.result,!over);
    const frame=scene.draw();
    if(over){
      const f=frame.reduced?1:1-(1-Math.min(1,round.resultTime/.55))**3;
      set(ui.final,settings.legacy?'GAME OVER':Math.round(score*f)+'개 성공!');
      set(ui.message,settings.legacy?'립 마스크를 '+score+'개 쌓았어요!':ui.message.dataset.summary);
    }
    if(ui.hud.hidden)return;
    set(ui.score,score);
    const word=phase==='count'?['3','2','1','START!'][Math.floor(age/.42)]:'';
    if(ui.count.textContent!==word){
      if(word==='START!') sound('start');
      else if(word&&word!=='3')sound('count',Number(word));
      set(ui.count,word);
    }
    ui.hint.classList.toggle('show',phase==='move'&&!score);
    const effect=last&&last.kind!=='FAIL'&&frame.elapsed<.77;
    hide(ui.hit,!effect);
    if(effect){
      const t=frame.elapsed;
      const special=last.special&&!settings.legacy;
      set(ui.label,combo?'PERFECT':last.kind);
      set(ui.number,combo>1?' × '+combo:'!');
      set(ui.praise,special?(combo===20?'DREAM COMBO':combo===10?'BRILLIANT':'SWEET'):'');
      ui.hit.classList.toggle('ls-special',special);
      ui.hit.style.left=frame.x+'px';
      ui.hit.style.top=(frame.y-10*t)+'px';
      ui.hit.style.opacity=Math.min(1,(.77-t)*5);
      const pop=frame.reduced||settings.legacy?0:Math.sin(t*19)*Math.exp(-7*t);
      ui.hit.style.scale=String(1+.21*pop);
      ui.number.style.transform='scale('+(1+(combo>=5?.65:.32)*pop)+')';
    }
    if(effect&&frame.milestone)ui.milestone.classList.toggle('is-left',round.top>.22);
    set(ui.milestone,effect&&frame.milestone?score+'개 달성!':'');
  }
  // Stable poses before the failed drop. The renderer adds only transient
  // impact sway and collapse rotation to these local XYZ / Euler XYZ values.
  function finish(){
    if(debug||!events.onStackFinish)return;
    const xs=round.failure?.snapshot??round.xs;
    emit('onStackFinish',{...round.result(),layers:xs.map((x,i)=>[x,i*HEIGHT,0,0,0,0])});
  }
  function loop(now){
    const dt=prev==null?0:Math.min(.25,Math.max(0,(now-prev)/1000));
    prev=now;
    const before=round.phase;
    round.tick(dt);
    if(before==='over'&&round&&!round.paused)round.resultTime+=dt;
    if(!root)return;
    if(before!=='fail'&&round.phase==='fail'){finish();sound('fail');vibrate('FAIL',settings)}
    if(before==='move'&&round.phase==='fall')sound('stretch');
    paint();
    if(!round.paused&&round.phase!=='home'&&(round.phase!=='over'||round.resultTime<1.1))raf=requestAnimationFrame(loop);
  }
  function redraw(){
    cancelAnimationFrame(raf);
    prev=null;
    loop(performance.now());
  }
  function start(preset){
    if(!root)return;
    scene.sky.stop();
    previewBest=undefined;
    round.start(debug&&typeof preset==='number'?preset:undefined);
    if(!root)return;
    root.focus({preventScroll:true});
    redraw();
  }
  function pause(){
    if(!root||round.paused||['home','over'].includes(round.phase))return;
    ui.vibration.textContent=settings.haptic?'진동 켜짐':'진동 꺼짐';
    round.paused=true;
    ctx?.suspend().catch(()=>{});
    redraw();
  }
  function resume(){
    if(!root||!round.paused||document.hidden)return;
    round.paused=false;
    ctx?.resume().catch(()=>{});
    root.focus({preventScroll:true});
    redraw();
  }
  function exit(){
    if(!root||round.phase==='home')return;
    const data=round.result();
    if(!round.failure&&round.score)finish();
    round.reset();
    readBest();
    redraw();
    emit('onGameExit',data);
    return data;
  }
  function drop(force=false){
    if(root&&round.drop(force))sound('stretch');
  }
  function mount(host){
    if(root)throw new Error('Already mounted');
    abort=new AbortController();
    root=document.createElement('div');
    root.className='ls';root.tabIndex=-1;
    root.innerHTML=content();
    host.append(root);
    const el=s=>root.querySelector('.ls-'+s);
    ui={home:el('home'),best:el('best strong'),hud:el('hud'),score:el('score strong'),
      pause:el('pause'),count:el('count'),hint:el('hint'),hit:el('hit'),milestone:el('milestone'),
      result:el('result'),record:el('record'),final:el('final'),message:el('result p'),
      high:el('stats strong'),combo:el('stats div:last-child strong')};
    ui.label=el('hit span');ui.number=el('hit b');ui.praise=el('hit small');
    ui.vibration=el('haptic');
    ui.vibration.hidden=typeof navigator.vibrate!=='function';
    const vibration=()=>{
      settings.haptic=!settings.haptic;
      vibrate('GOOD',settings);
      ui.vibration.textContent=settings.haptic?'진동 켜짐':'진동 꺼짐';
    };
    audio=createSounds();
    soundEnabled=true;
    readBest();
    round=new Round(settings,emit);
    scene=createScene(root,round);
    const opts={signal:abort.signal};
    const actions={exit,start,pause,resume,restart:start,vibration};
    root.addEventListener('click',e=>{
      const action=e.target.closest('[data-action]')?.dataset.action;
      if(action)actions[action]();
    },opts);
    scene.canvas.addEventListener('pointerdown',e=>{
      if(e.button===0&&e.isPrimary){e.preventDefault();root.focus({preventScroll:true});drop()}
    },opts);
    root.addEventListener('keydown',e=>{
      if(e.target!==root)return;
      if(e.code==='Space'){e.preventDefault();if(!e.repeat)drop()}
      if(e.code==='Escape'&&!e.repeat)round.paused?resume():pause();
    },opts);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},opts);
    window.addEventListener('pagehide',pause,opts);
    // A host may mount and start in the same task. Size once, then skip the
    // unused home render in that case. ResizeObserver also fires on attach.
    let width,height,ratio;
    const resize=()=>{
      if(!root || width===root.clientWidth && height===root.clientHeight && ratio===devicePixelRatio)return;
      width=root.clientWidth;height=root.clientHeight;ratio=devicePixelRatio;
      scene.resize();
      if(round.phase==='home'){
        cancelAnimationFrame(raf);
        raf=requestAnimationFrame(()=>{if(root)paint()});
      }else paint();
    };
    observer=new ResizeObserver(resize);
    observer.observe(root);
    window.addEventListener('resize',resize,opts);
    resize();
    return api;
  }
  function destroy(){
    if(!root)return;
    abort.abort();
    observer?.disconnect();
    cancelAnimationFrame(raf);
    disposer?.();
    scene?.dispose();
    ctx?.close().catch(()=>{});
    root.remove();
    ctx=audio=root=scene=ui=observer=round=disposer=abort=null;
  }
  const api={mount,start,restart:start,pause,resume,exit,destroy};
  if(debug) api.test={get round(){return round},get info(){return scene.info},get frame(){return scene.frame},get root(){return root},
    settings,redraw,drop,get sky(){return scene.sky},
    configure(resize=false){if(resize)scene.resize();scene.sky.invalidate();redraw()},
    result(n,high){
      start(n);previewBest=high;
      round.maxCombo=Math.min(n,5);
      round.last={kind:'FAIL',balance:false,error:.5};
      round.failure={index:n+1,sign:1};
      round.phase='over';
      emit('onGameOver',round.result());
      redraw();
    },disposeWith(fn){disposer=fn}};
  return api;
}
