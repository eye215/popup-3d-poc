import {defaults,D,levels} from './config.js';

const controls=[
  ['speed','기본 배속',.25,3,.05],['range','좌우 반경',.5,1.8,.01],
  ['initialSpeed','낙하 초속',0,8,.1],['gravity','중력',4,60,1],
  ['height','시작 높이',1.6,4.5,.05],['delay','다음 용기 (초)',.15,1,.01],
  ['growth','난이도 증가율',0,2,.05],['maxSpeed','최대 배속',1,4,.1],
  ['perfect','PERFECT / D',0,.25,.005],['good','GOOD / D',.05,.4,.005],
  ['danger','DANGER / D',.2,.65,.005],['balance','전체 균형 검사'],
  ['sensitivity','무게중심 민감도',.25,2,.05],['tolerance','허용 오차 / D',0,.6,.01],
  ['shake','흔들림',0,2,.1],['bounce','바운스',0,2,.1],['failure','실패 판정'],
  ['auto','자동 플레이'],['whole','전체 탑 보기'],['cylinders','충돌체 보기'],['centers','무게중심 보기']
];

import {thresholds,stages} from './config.js';
import {balanceAt} from './engine.js';
import {vibrate} from './feedback.js';

const presets=[0,1,5,9,10,19,20,29,30,49,50,99,100,150,200];
const combos=[1,3,5,10,20];
const more=[
  ['parallax','시차 강도',0,2,.1],['density','배경 물체 수',0,1.7,.1],['drift','배경 속도',0,3,.1],
  ['duration','흔들림 시간 (초)',.4,.8,.02],['lean','기울기',0,1.5,.05],['wobble','흔들림'],
  ['count','입자 수',0,2,.1],['scale','입자 크기',.25,2,.05],['life','입자 시간 (초)',.3,1.5,.05],
  ['volume','효과음 볼륨',0,1,.05],['haptic','진동'],
  ['particles','파티클'],['background','배경 효과'],['shadow','그림자',0,1.5,.05],
  ['light','하늘 조명',0,1.5,.05],['dpr','DPR 상한',.75,2.5,.25],['legacy','STEP 2 연출 비교']
];
const button=(key,label)=>'<button class="ds-cta is-secondary" type="button" data-test="'+key+'">'+label+'</button>';
const buttons=items=>'<div class="ls-presets">'+items.map(([k,l])=>button(k,l)).join('')+'</div>';
const group=(title,html,open=false)=>'<details '+(open?'open':'')+'><summary>'+title+'</summary>'+html+'</details>';
const fields=list=>list.map(([key,label,min,max,step])=>'<label>'+label+
  (step?'<input type="range" name="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'"><span></span>':
    '<input type="checkbox" name="'+key+'">')+'</label>').join('');
const select=(name,label,entries)=>'<label>'+label+'<select name="'+name+'">'+entries.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></label>';

export function addPanel(game){
  const test=game.test,{root,settings:c,round:r,sky}=test;
  const panel=document.createElement('aside');
  panel.className='ls-debug';
  panel.innerHTML=button('toggle','DEV')+'<div class="ds-panel" hidden><output></output>'+
    buttons([['reset','초기화'],['fail','강제 실패'],['copy','복사'],['save','JSON 저장']])+
    '<div role="status"></div><textarea readonly hidden></textarea>'+
    group('적층 바로가기',buttons(presets.map(n=>[n,n+'개']))+
      select('aim','착지 모드',[['manual','직접 조작'],['center','항상 중앙'],['random','무작위']])+fields(controls.slice(17,19)),true)+
    group('배경과 패럴랙스',buttons(stages.map((s,i)=>['stage'+(i+1),'STAGE '+(i+1)]))+
      buttons([['pin','현재 고정'],['free','자동 전환'],['play','전환 재생']])+fields(more.slice(0,3))+
      '<p class="ls-stage-mode"></p>')+
    group('착지와 흔들림',buttons([['perfect','PERFECT'],['good','GOOD'],['danger','DANGER'],['left','왼쪽 탑'],['right','오른쪽 탑'],['risk','위험한 탑']])+
      fields(controls.slice(14,16))+fields(more.slice(3,6)))+
    group('콤보와 효과음',buttons(combos.map(n=>['combo'+n,n+'콤보']))+
      buttons([['streak','연속 PERFECT'],['clear','콤보 초기화'],['buzz','진동 테스트']])+fields(more.slice(6,11)))+
    group('실패와 결과',buttons([['miss','착지 실패'],['fallL','왼쪽 낙하'],['fallR','오른쪽 낙하'],['collapse','무게중심 붕괴'],
      ['all','전체 붕괴'],['record','신기록'],['result','일반 기록'],['zero','0개 결과'],['high','100개 이상']]))+
    group('그래픽 품질과 버전 비교',select('quality','품질',[[0,'저사양'],[1,'일반'],[2,'고품질']])+fields(more.slice(11)))+
    group('속도와 난이도',fields(controls.slice(0,8)))+
    group('판정과 충돌체',fields(controls.slice(8,14))+fields([controls[16],...controls.slice(19)]))+
    '<p>테스트 기록은 따로 저장됩니다.</p></div>';
  root.append(panel);
  const toggle=panel.querySelector('button'), body=panel.querySelector('.ds-panel');
  const out=panel.querySelector('output'), status=panel.querySelector('[role=status]');
  const text=panel.querySelector('textarea');
  const inputs=panel.querySelectorAll('input,select');
  function show(open){
    body.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if(!open)root.focus({preventScroll:true});
  }
  function sync(){
    for(const input of inputs){
      const v=c[input.name];
      if(input.type==='checkbox')input.checked=v;
      else input.value=v;
      if(input.type==='range')input.nextElementSibling.textContent=v;
    }
    panel.querySelector('.ls-stage-mode').textContent=c.stage?'고정 · '+stages[Math.round(c.stage)-1]:'높이에 따라 자동 전환';
  }
  panel.addEventListener('input',e=>{
    const input=e.target,k=input.name;
    if(!Object.hasOwn(defaults,k))return;
    c[k]=input.type==='checkbox'?input.checked:k==='aim'?input.value:Number(input.value);
    c.good=Math.min(.4,Math.max(c.perfect,Math.min(c.good,c.danger)));
    c.perfect=Math.min(c.good,c.perfect);
    c.danger=Math.max(c.good,c.danger);
    if(k==='quality')c.dpr=[1,1.75,2.5][c.quality];
    sync();test.configure(k==='quality'||k==='dpr');
  });
  function fresh(n){
    c.auto=false;c.whole=false;
    game.start(n);
  }
  function ready(){
    if(['home','over','fail'].includes(r.phase))fresh(r.score);
    if(r.paused)game.resume();
    if(r.phase!=='move')r.spawn();
  }
  function launch(dx,force=false){
    const mode=c.aim;
    c.aim='manual';
    r.x=r.top+dx;
    test.drop();
    r.forced=force;
    c.aim=mode;
  }
  function perform(key){
    if(key.startsWith('stage'))sky.stop();
    const n=Number(key);
    if(presets.includes(n)){
      sky.stop();c.stage=0;
      c.whole=false;game.start(n);
    }else if(key.startsWith('stage')){
      const st=Number(key.slice(5));
      c.legacy=false;c.background=true;c.stage=st;
      fresh(thresholds[st-1]);
    }else if(key==='reset'){
      sky.stop();Object.assign(c,defaults);
    }else if(key==='pin'||key==='free'||key==='play'){
      ready();sky.stop();
      if(key==='play')sky.replay(r.time,Math.floor(test.frame.stage)%6+1);
      else c.stage=key==='pin'?test.frame.stage:0;
    }else if(key==='streak'){
      ready();c.auto=true;c.aim='center';
    }else if(key==='clear'){
      r.combo=0;r.celebrated=0;r.last=null;c.auto=false;
    }else if(key==='left'||key==='right'||key==='risk'){
      fresh(7);
      for(let i=1;i<=7;i++)r.xs[i]=(key==='left'?-1:1)*i*(key==='risk'?.14:.092);
      balanceAt(r.xs,c,null,r);
    }else if(key==='collapse'||key==='all'){
      const count=key==='all'?Math.max(12,r.score):8;
      // A collapse preview requires balance checks. Restore just these
      // thresholds so it also works after testing disabled failures.
      for(const k of ['sensitivity','tolerance','balance','failure','perfect','danger'])c[k]=defaults[k];
      c.good=Math.min(c.danger,Math.max(c.perfect,c.good));
      fresh(count);c.whole=true;c.stage=0;
      // Break the bottom joint by exceeding its support on the next layer.
      const slope=(.47+D*c.tolerance)*2/((count+1.45)*c.sensitivity);
      for(let i=1;i<=count;i++)r.xs[i]=slope*i;
      launch(slope);
    }else if(['result','record','zero','high'].includes(key)){
      c.auto=false;c.stage=0;
      test.result(key==='high'?150:key==='zero'?0:12,key==='record'?8:key==='zero'?0:15);
    }else if(key.startsWith('combo')){
      const target=Number(key.slice(5));
      c.stage=0;fresh(target-1);r.maxCombo=r.perfectCount=r.combo=target-1;
      launch(0);
    }else if(key==='buzz'){
      status.textContent=vibrate('PERFECT',c)?'진동 요청 완료':'진동 비활성 또는 미지원';
    }else{
      ready();c.auto=false;
      const direction=r.top>0?-1:1;
      const offset={perfect:0,good:direction*D*(c.perfect+c.good)/2,danger:direction*D*(c.good+c.danger)/2,
        fail:.65,miss:.55,fallL:-1.04,fallR:1.04}[key];
      if(offset==null)return;
      launch(offset,['miss','fail','fallL','fallR'].includes(key));
    }
    sync();test.configure(key==='reset');
  }
  panel.addEventListener('click',async e=>{
    const key=e.target.dataset.test;
    if(!key)return;
    status.textContent='';text.hidden=true;
    if(key==='toggle'){sync();show(body.hidden);return}
    if(key==='save'||key==='copy'){
      const json=JSON.stringify(c,null,2);
      if(key==='save'){
        const link=document.createElement('a');
        link.href='data:application/json;charset=utf-8,'+encodeURIComponent(json);
        link.download='lip-stack.json';link.click();
      }else{
        try{await navigator.clipboard.writeText(json);status.textContent='복사 완료'}
        catch{text.hidden=false;text.value=json;text.select();status.textContent='선택한 JSON을 복사하세요.'}
      }
      return;
    }
    perform(key);
    if(!['pin','free','reset','buzz','clear','fail'].includes(key))show(false);
  });
  sync();
  let frames=0,then=performance.now(),id;
  function stats(now){
    frames++;
    if(now-then>=450||!out.textContent){
      const {frame,info:{render,memory}}=test;
      const ms=(now-then)/frames;
      const heap=performance.memory?.usedJSHeapSize;
      out.textContent=[
        (1000/ms).toFixed(1)+' FPS · '+ms.toFixed(2)+' ms/frame',
        render.calls+' calls · '+render.triangles+' triangles',
        memory.geometries+' geo · '+memory.textures+' tex'+(heap?' · heap '+(heap/1048576).toFixed(1)+' MB':''),
        'STAGE '+Math.round(frame.stage)+' · '+stages[Math.round(frame.stage)-1],
        r.score+'개 · Lv.'+levels.filter(([n])=>n<=r.score).length+' · ×'+r.factor.toFixed(2)+' · '+r.speed.toFixed(2)+' u/s',
        '콤보 '+r.combo+' · 입자 '+frame.active+' · 하중 '+Math.round(100*r.risk)+'%',
        r.last?(r.last.balance?'BALANCE FAIL':r.last.kind)+' · 오차 '+(r.last.error/D).toFixed(3)+' D':'착지 대기'
      ].join('\n');
      frames=0;then=now;
    }
    id=requestAnimationFrame(stats);
  }
  id=requestAnimationFrame(stats);
  test.perform=perform;
  test.disposeWith(()=>{cancelAnimationFrame(id);panel.remove()});
  const q=new URLSearchParams(location.search);
  if(['result','record','collapse'].includes(q.get('demo')))perform(q.get('demo'));
  else if(combos.includes(+q.get('combo')))perform('combo'+Number(q.get('combo')));
  else if(/^[1-6]$/.test(q.get('stage')))perform('stage'+q.get('stage'));
  else if(q.has('stack')&&presets.includes(+q.get('stack')))perform(String(+q.get('stack')));
}
