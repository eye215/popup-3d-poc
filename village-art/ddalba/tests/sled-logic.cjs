// Headless regression of the actual winter section, with rendering/DOM stubs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../smoothie.js'),'utf8');
const section=source.slice(source.indexOf('/* Winter activities.'),source.indexOf('function villageLife(dt)'));
function element(){
 const e={hidden:false,textContent:'',dataset:{},children:[],listeners:{},attrs:{},
 setAttribute(k,v){this.attrs[k]=String(v)},addEventListener(k,f){this.listeners[k]=f},
 dispatch(k,id=1){this.listeners[k]?.({pointerId:id,preventDefault(){}})},
 replaceChildren(){this.children=[];this.firstChild=null},
 querySelector(k){return this.selectors?.[k]},
 querySelectorAll(k){return k==='.steer'?[this.selectors?.['.left'],this.selectors?.['.right']].filter(Boolean):[]}};
 Object.defineProperty(e,'innerHTML',{set(html){
  if(html.includes('class="ds-icon-btn')&&html.includes('data-dir')){
   const l=element(),r=element();l.dataset.dir='-1';r.dataset.dir='1';l.hidden=r.hidden=true;
   this.selectors={'.exit':element(),output:element(),'.feedback':element(),'.left':l,'.right':r,article:element()};
  }else if(html.includes('primary'))this.firstChild=element();
 }});return e;
}
const kit=()=>{const o={};for(const k of ['grid','tube','ball','box'])o[k]=()=>o;o.done=()=>({});return o};
const {sin,cos,min,max,abs,PI,hypot,atan2}=Math,TAU=PI*2,clamp=(x,a,b)=>min(b,max(a,x)),ease=t=>t*t*(3-2*t);
const state={},saved={},G={},S={x:0,z:0},B={},listeners={},context={kit,berryKit:kit(),SUN:[255,248,149],SUN2:[255,187,39],YEL:[255,214,86],CUT:[222,170,84],PINK:[255,158,190],lerp3:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),sin,cos,min,max,abs,PI,hypot,atan2,TAU,clamp,ease,G,S,B,still:false,innerWidth:390,innerHeight:844,localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},el:()=>element(),document:{body:{classList:{toggle(){}}},addEventListener(){}},addEventListener:(k,f)=>listeners[k]=f,dsIcon:()=>'<svg></svg>',harvestBurst:()=>{},setText:(e,t)=>e.textContent=t,mixv:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),put(){},pm(){},M4(){},state};
vm.runInNewContext(section+'\nObject.assign(state,{winter,winterUI,tick:()=>({lane,boost,boosts,slip,slips,speed,courseDistance,travel,seen:seenItems.size,ghostPose,rollSled}),items:courseItems});',context);
const {winter,winterUI:ui,tick:status}=state;
const start=()=>{winter.openSled();ui.querySelector('article').firstChild.onclick()};
const step=(n,dir=0)=>{for(let i=0;i<n;i++)winter.tick(1/30,dir)};
start();
const l=ui.querySelector('.left'),r=ui.querySelector('.right');
assert(!l.hidden&&!r.hidden);
l.dispatch('pointerdown');step(15);assert(status().lane<-.7);l.dispatch('pointerup');const stop=status().lane;step(15);assert(Math.abs(status().lane-stop)<.001);
r.dispatch('pointerdown');step(30);r.dispatch('pointercancel');assert(status().lane>stop+.7);
listeners.blur();assert.equal(r.attrs['aria-pressed'],'false');
start();step(5,-1);while(status().lane>-1.35)step(1,-1);
while(status().courseDistance<12.1)step(1);
assert.equal(status().boosts,1);assert(status().boost>0);assert.equal(ui.querySelector('.feedback').textContent,'딸기! 가속 중');
const before=status().speed;step(15);assert(status().speed>before);step(40);assert.equal(status().boost,0);
start();while(status().courseDistance<30.1)step(1);
assert.equal(status().slips,1);assert(status().slip>0);assert.equal(ui.querySelector('.left').attrs['aria-disabled'],'true');
const slipLane=status().lane;step(10,-1);assert(status().lane>slipLane);step(35);assert.equal(status().slip,0);assert.equal(ui.querySelector('.left').attrs['aria-disabled'],'false');
let steps=0;while(winter.mode==='ride'&&steps++<2000)step(1);
assert.equal(winter.mode,'finish');assert(ui.querySelector('.left').hidden);const record=JSON.parse(saved['ddalba-snow-v2']);assert.equal(record.replay.version,2);assert.equal(record.replay.frames.at(-1)[1],134);
assert.equal(saved['ddalba-snow-v1'],undefined);
start();assert.equal(status().slips,0);assert.equal(status().boosts,0);assert.equal(status().seen,0);
step(10);assert(status().ghostPose);listeners.keydown({key:'Escape'});assert.equal(winter.mode,'');assert(ui.hidden);
console.log('PASS: both directions, release/cancel/blur, strawberry boost, banana slip and recovery, replay and retry/exit');
