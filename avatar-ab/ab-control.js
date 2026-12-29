/* Test-only harness, no production storage or multiplayer backend. */
(()=>{
const q=new URLSearchParams(location.search), seed=Math.max(1,Math.min(2147483646,Number(q.get('seed'))||Math.floor(Math.random()*2147483645)+1))|0;
const cfg={variant:q.get('variant')==='A'?'A':'B',count:[0,50,100,150].includes(+q.get('npc'))?+q.get('npc'):0,mode:q.get('mode')==='matched'?'matched':'actual',seed,look:q.get('look')||'mixed',outfit:/^[0-4]$/.test(q.get('outfit')||'')?q.get('outfit'):'random',quality:['raw','mobile','adaptive','balanced'].includes(q.get('quality'))?q.get('quality'):'balanced'};
if(!q.has('seed')){q.set('seed',String(seed));history.replaceState(null,'',location.pathname+'?'+q);}
const AB=window.AB={seed,fixed:true,aActive:false,cfg,ready:false,samples:[],running:false};
let v,hook,adapter,aAdapter=null,frame={calls:0,triangles:0},run=null,acc=0,sim=0;
const $=id=>document.getElementById(id),f=(x,n=1)=>Number(x.toFixed(n)),avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
function patchDraw(gl){
 for(const [name,modeIndex,countIndex,instIndex] of [['drawArrays',0,2,-1],['drawElements',0,1,-1],['drawArraysInstanced',0,2,3],['drawElementsInstanced',0,1,4],['drawRangeElements',0,3,-1]]){
  if(typeof gl[name]!=='function')continue;const original=gl[name].bind(gl);gl[name]=(...a)=>{
   frame.calls++;const mode=a[modeIndex],n=a[countIndex],inst=instIndex<0?1:a[instIndex];
   frame.triangles+=(mode===gl.TRIANGLES?Math.floor(n/3):mode===gl.TRIANGLE_STRIP||mode===gl.TRIANGLE_FAN?Math.max(0,n-2):0)*inst;return original(...a);
  };
 }
}
function url(overrides){
 const p=new URLSearchParams({...cfg,...overrides,npc:String(overrides.count??cfg.count)});p.delete('count');p.set('intro','0');location.search=p.toString();
}
function status(s){$('ab-status').textContent=s;}
function reset(){
 hook.resetSeed(seed);Object.assign(v.S,hook.initial,{n:0,time:0,walk:0,m:0,g:0});
 Object.assign(v.O,{near:Infinity,lod:false,cull:true,shadow:true,scale:1,pr:1.5,gather:0});
 v.LOD.on=false;v.FAR.on=false;v.SKY.at=12;v.S.hi=false;
 v.crowd(0);hook.resetSeed(seed);v.crowd(cfg.count);v.size();
 acc=sim=0;
}
function select(id,entries,selected,fn){const el=$(id);for(const [val,label] of entries){const o=document.createElement('option');o.value=val;o.textContent=label;el.append(o);}el.value=selected;el.onchange=()=>fn(el.value);}
function mount(){
 const css=document.createElement('style');css.textContent='#ab-toggle{position:fixed;top:calc(70px + env(safe-area-inset-top));right:14px;z-index:15}#ab-panel{position:fixed;z-index:16;top:calc(120px + env(safe-area-inset-top));right:14px;width:min(330px,calc(100vw - 28px));max-height:65vh;overflow:auto;background:var(--card);color:var(--ink);padding:14px;border-radius:16px;touch-action:pan-y}#ab-panel[hidden]{display:none}#ab-panel label{display:block;font-weight:700;margin:8px 0 3px}#ab-panel select{font:inherit;min-height:44px;width:100%;border:1px solid var(--berry);border-radius:12px;color:var(--ink);background:var(--card);padding:6px}#ab-panel .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#ab-panel p{margin:7px 0;font-size:13px}#ab-live{position:fixed;top:calc(16px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:12;background:var(--card);border-radius:12px;padding:6px 10px;font-size:12px;font-weight:700;pointer-events:none;white-space:nowrap}';
 document.head.append(css);
 const toggle=document.createElement('button');toggle.id='ab-toggle';toggle.textContent=cfg.variant+' / '+cfg.count+' NPC';toggle.onclick=()=>$('ab-panel').hidden=!$('ab-panel').hidden;
 const panel=document.createElement('section');panel.id='ab-panel';panel.setAttribute('aria-label','A/B 테스트 설정');panel.innerHTML='<strong>캐릭터 A/B 테스트</strong><label for="ab-variant">전체 캐릭터</label><select id="ab-variant"></select><label for="ab-npc">NPC 수 (플레이어 제외)</label><select id="ab-npc"></select><label for="ab-mode">비교 방식</label><select id="ab-mode"></select><label for="ab-quality">A안 모델 품질</label><select id="ab-quality"></select><label for="ab-look">A안 프리셋</label><select id="ab-look"></select><label for="ab-outfit">A안 의상 (플레이어)</label><select id="ab-outfit"></select><p id="ab-status" role="status"></p><p id="ab-detail"></p><div class="row"><button id="ab-start">20초 경로 측정</button><button id="ab-stop">중단</button><button id="ab-copy">JSON 저장</button><button id="ab-reroll">랜덤 다시 뽑기</button><button id="ab-close">닫기</button></div><p id="ab-result"></p>';
 const live=document.createElement('output');live.id='ab-live';document.body.append(toggle,panel,live);
 select('ab-variant',[['A','A안 · GLB'],['B','B안 · 기존 캐릭터']],cfg.variant,switchVariant);
 select('ab-npc',[0,50,100,150].map(n=>[n,n+'명']),cfg.count,value=>url({count:+value}));
 select('ab-mode',[['actual','실제 모델'],['matched','동일 기하 부하 (실측 기준)']],cfg.mode,value=>url({mode:value}));
 select('ab-quality',[['balanced','B안 수준 · 디테일 복원 (권장)'],['adaptive','거리별 LOD · 근거리 고품질'],['mobile','초경량 (최저 사양)'],['raw','원본 고해상도 (PC 권장)']],cfg.quality,value=>url({quality:value}));
 select('ab-look',[['mixed','전체 랜덤'],['strawberry','딸기 웨이브 (의상 랜덤)'],['bob','브라운 단발 (의상 랜덤)'],['twintails','핑크 트윈테일 (의상 랜덤)']],cfg.look,value=>url({look:value}));
 select('ab-outfit',[['random','랜덤'],['0','흰 상의 + 보라 멜빵'],['1','크림 후드 + 핑크 치마'],['2','핑크 후드 + 라벤더 치마'],['3','라벤더 후드 + 크림 치마'],['4','핑크 상의 + 보라 멜빵']],cfg.outfit,value=>url({outfit:value}));
 $('ab-close').onclick=()=>panel.hidden=true;$('ab-reroll').onclick=async()=>{let next=Math.floor(Math.random()*2147483645)+1;if(cfg.variant==='A'){try{const {chooseLook}=await import('./ab-outfit.js?v=sleeve8');const old=chooseLook(seed,0,cfg.look,cfg.outfit).outfit;while(chooseLook(next,0,'mixed').outfit===old)next=Math.floor(Math.random()*2147483645)+1;}catch(e){console.warn(e);}}url({seed:next,look:'mixed',outfit:'random'});};$('ab-stop').onclick=()=>finish(false);
 $('ab-start').onclick=start;$('ab-copy').onclick=()=>{const data=localStorage.getItem('avatar-ab-runs-v1')||'[]';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download='avatar-ab-results.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
 $('ab-detail').textContent='Seed '+seed+' · 낮 12시 · DPR ≤ 1.5 · LOD OFF · 로컬 NPC 전용. B안 수준은 고정 품질 비교용. 거리별 LOD는 별도 시험용. 원본은 모바일 종료 위험.';
 $('ab-start').disabled=true;
}
function key(){return ['sleeve8',cfg.quality,cfg.seed,cfg.count,cfg.look,cfg.outfit, v.gl.drawingBufferWidth,v.gl.drawingBufferHeight].join(':')}
function records(){try{return JSON.parse(localStorage.getItem('avatar-ab-runs-v1')||'[]')}catch{return []}}
function targets(){
 const r=records().filter(x=>x.complete&&x.key===key()&&x.mode==='actual');
 const a=r.findLast(x=>x.variant==='A'),b=r.findLast(x=>x.variant==='B');
 return a&&b?{triangles:Math.max(a.results.triMax,b.results.triMax),calls:Math.max(a.results.callsMax,b.results.callsMax)}:null;
}
function start(){
 if(!AB.ready||run)return;
 if(v.SM.on||v.DR.on){status('스무디/꾸미기 창을 닫고 시작해 주세요.');return;}
 const target=cfg.mode==='matched'?targets():null;
 if(cfg.mode==='matched'&&!target){status('동일 설정·해상도의 A/B 실제 모델 측정을 먼저 완료해 주세요.');return;}
 reset();run={start:performance.now(),frames:[],target,hidden:false};AB.running=true;AB.samples=[];$('ab-panel').hidden=true;status('3초 준비 후 20초 자동 이동');
}
function finish(complete){
 if(!run)return;const r=run;run=null;AB.running=false;v.st.on=false;v.st.x=v.st.y=0;$('ab-panel').hidden=false;
 if(!complete||r.hidden||r.frames.length<10){status('중단됨 · 비교 기록에 저장하지 않음');return;}
 const a=r.frames,ms=a.map(x=>x.ms).sort((a,b)=>a-b),p=n=>ms[Math.min(ms.length-1,Math.floor(n*ms.length))];
 const rec={...cfg,key:key(),complete:true,date:new Date().toISOString(),viewport:[innerWidth,innerHeight],canvas:[v.gl.drawingBufferWidth,v.gl.drawingBufferHeight],target:r.target,elapsedRealSec:f((performance.now()-r.start)/1000),simulationSec:f(sim,3),results:{fps:f(1000/avg(ms)),low1:f(1000/avg(ms.slice(Math.floor(ms.length*.99)))),p95:f(p(.95)),p99:f(p(.99)),cpuMs:f(avg(a.map(x=>x.cpu)),2),callsAvg:f(avg(a.map(x=>x.calls))),callsMax:Math.max(...a.map(x=>x.calls)),triAvg:Math.round(avg(a.map(x=>x.triangles))),triMax:Math.max(...a.map(x=>x.triangles)),stutters:ms.filter(x=>x>33.4).length,paddedTriangles:Math.round(avg(a.map(x=>x.pad||0))),overBudget:a.filter(x=>x.over).length},frames:a};
 try{localStorage.setItem('avatar-ab-runs-v1',JSON.stringify([...records().slice(-15),rec]))}catch(e){console.warn(e)}
 $('ab-result').textContent=JSON.stringify(rec.results);status('측정 완료 · JSON 저장 가능');
}
async function prepare(){
 AB.ready=false;AB.loading=true;$('ab-start').disabled=true;$('ab-variant').disabled=true;
 try{
  if(cfg.variant==='A'){
    status('A 모델 로딩 중…');
    if(!aAdapter){const m=await import('./ab-renderer.js?v=sleeve8');aAdapter=await m.createAdapter(v.gl,{...cfg,variant:'A',onProgress:k=>status('A 파츠 순차 로딩 · '+k)});}
    adapter=aAdapter;AB.aActive=true;
  }else{
    AB.aActive=false;
    if(cfg.mode==='matched'&&!adapter){const m=await import('./ab-renderer.js?v=sleeve8');adapter=await m.createAdapter(v.gl,{...cfg,variant:'B'});}
  }
  AB.ready=true;$('ab-start').disabled=false;
  status(cfg.variant==='A'?'A '+({raw:'원본',mobile:'초경량',balanced:'B안 수준',adaptive:'거리별 LOD'}[cfg.quality])+' GLB · 임시 파츠 포함'+(cfg.count>=50?' · 고부하 주의':''):'B 기존 캐릭터 · 원래 스무디 미션');
 }catch(e){console.error(e);AB.aActive=false;status('A 모델 초기화 실패: '+e.message);}
 finally{AB.loading=false;$('ab-variant').disabled=false;}
}
async function switchVariant(value){
 if(run)return;cfg.variant=value;AB.aActive=false;
 const p=new URLSearchParams(location.search);p.set('variant',value);history.replaceState(null,'',location.pathname+'?'+p);
 $('ab-toggle').textContent=cfg.variant+' / '+cfg.count+' NPC';
 await prepare();
}
AB.init=async(village,h)=>{
 v=village;hook=h;patchDraw(v.gl);mount();reset();
 window.addEventListener('resize',()=>{if(run)run.hidden=true});document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)run.hidden=true});
 v.gl.canvas.addEventListener('webglcontextlost',()=>{AB.ready=false;finish(false);status('GPU 컨텍스트 손실 · 인원 감소 후 다시 시작');});
 await prepare();if(AB.ready)$('ab-panel').hidden=true;
};
AB.drawA=ctx=>adapter?.draw(ctx);
AB.beginFrame=()=>{frame={calls:0,triangles:0};};
AB.step=(step,raw,dt)=>{
 if(!run){step(dt);return;}
 // The automated route uses simulation time, not device time or Math.random.
 if(raw>5000){run.hidden=true;finish(false);return;}acc+=raw/1000;let n=0;while(acc>=1/60&&n++<300){const a=sim*1.2;v.st.on=true;v.st.x=Math.sin(a);v.st.y=-Math.cos(a);step(1/60);acc-=1/60;sim+=1/60;}
};
let lastLive=0,latest=[];
AB.endFrame=(t,ms,cpu)=>{
 if(run?.target&&adapter){const padStart=performance.now();const target=run.target,need=Math.max(0,target.triangles-frame.triangles),calls=Math.max(0,target.calls-frame.calls);frame.pad=need;frame.over=frame.triangles>target.triangles||frame.calls>target.calls;adapter.pad(need,calls);cpu+=performance.now()-padStart;}
 latest.push(ms);if(t-lastLive>500&&$('ab-live')){lastLive=t;$('ab-live').textContent=cfg.variant+' · '+cfg.count+' NPC · '+Math.round(1000/avg(latest))+' FPS · '+frame.calls+' draws · '+Math.round(frame.triangles/1000)+'k tris';latest=[];}
 if(run&&sim>=3){run.frames.push({ms,cpu,...frame,sim:f(sim,3),x:f(v.S.x,3),z:f(v.S.z,3)});if(sim>=23)finish(true);}
};
})();
