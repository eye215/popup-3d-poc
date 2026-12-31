// Headless regression of the actual winter section, with rendering/DOM stubs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../smoothie.js'),'utf8');
const section=source.slice(source.indexOf('/* Winter activities.'),source.indexOf('function villageLife(dt)'));
const play=fs.readFileSync(path.join(__dirname,'../play.js'),'utf8');
const hill={cosy:{},window:{}};vm.runInNewContext(play.slice(play.indexOf('{const'),play.indexOf('{const k=kit()'))+'}',Object.assign(hill,{get PLAY(){return hill.window.PLAY}}));
function element(){
 const e={hidden:false,textContent:'',attrs:{},classList:{toggle(){}},addEventListener(k,f){listeners['ui:'+k]=f},setPointerCapture(){},setAttribute(k,v){this.attrs[k]=String(v)},
 replaceChildren(){this.firstChild=null},querySelector(k){return this.selectors?.[k]}};
 Object.defineProperty(e,'innerHTML',{set(html){
  if(html.includes('<article>'))this.selectors={'.exit':element(),output:element(),'.feedback':element(),article:element(),'.hud':element(),'.count':element(),'.guide':element(),progress:element(),'.speedfx':element(),'.sled-steer':element()};
  else if(html.includes('finish-title'))this.selectors={'.finish-result':element(),'.primary':element(),'.quit':element()};
  else if(html.includes('primary')){this.firstChild=element();this.selectors={'.quit':element()}}
 }});return e;
}
const kit=()=>{const o={};for(const k of ['grid','tube','ball','box'])o[k]=()=>o;o.done=()=>({});return o};
const {sin,cos,min,max,abs,PI,hypot,atan2}=Math,TAU=PI*2,clamp=(x,a,b)=>min(b,max(a,x)),ease=t=>t*t*(3-2*t);
const bodyClass=new Set,classList={toggle(k,on){on?bodyClass.add(k):bodyClass.delete(k)},add(k){bodyClass.add(k)},remove(k){bodyClass.delete(k)}};
const state={},saved={},G={},S={x:0,z:0},B={},listeners={},context={kit,berryKit:kit(),SUN:[255,248,149],SUN2:[255,187,39],YEL:[255,214,86],CUT:[222,170,84],PINK:[255,158,190],lerp3:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),sin,cos,min,max,abs,PI,hypot,atan2,TAU,clamp,ease,G,S,B,still:false,innerWidth:390,innerHeight:844,localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},el:()=>element(),document:{body:{classList}},PLAY:hill.window.PLAY,CREAM:[255,232,226],addEventListener:(k,f)=>listeners[k]=f,dsIcon:()=>'<svg></svg>',harvestBurst:()=>{},setText:(e,t)=>e.textContent=t,mixv:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),put(){},pm(){},M4(){},state};
vm.runInNewContext(section+'\nObject.assign(state,{winter,winterUI,sledDone,courseY,wayAt,laneLimit,LENGTH:COURSE_LENGTH,tick:()=>({lane,drift,boost,boosts,slip,slips,speed,courseDistance,travel,seen:seenItems.size,ghostPose,countdown,paused}),items:courseItems});',context);
const {winter,winterUI:ui,tick:status,items,sledDone}=state,DT=1/30;
const start=()=>{winter.openSled();ui.querySelector('article').firstChild.onclick();for(let i=0;i<110;i++)winter.tick(DT,0)};
const step=(n,dir=0)=>{for(let i=0;i<n;i++)winter.tick(DT,dir)};
/* the way: no jumps, never under the ground, ends on the square in front of the hill */
for(let d=1;d<=state.LENGTH;d++){const [a,b]=state.wayAt(d-1),[x,z]=state.wayAt(d);assert(Math.abs(hypot(x-a,z-b)-1)<.12,'way '+d);assert(state.courseY(d)>=0);if(d<state.LENGTH-70)assert(hypot(x,z)>60,'close to the village at '+d)}
{const [x,z]=state.wayAt(state.LENGTH);assert(hypot(x,z)<19&&state.courseY(state.LENGTH)<.01)}
/* the stick: to both sides, half way is slower, and straight on at once when let go */
start();assert(bodyClass.has('sledding'));step(8,-1);assert(status().lane< -1);
step(6);const at=status().lane;step(10);assert(Math.abs(status().lane-at)<.03);assert(Math.abs(status().drift)<.05);
start();step(8,.4);const half=status().lane;start();step(8,1);assert(half>0&&status().lane>half*2);
/* relative drag, pointer release, pause and resume */
start();const event=(x)=>({pointerId:1,button:0,clientX:x,target:{closest:()=>null}});
listeners['ui:pointerdown'](event(120));listeners['ui:pointermove'](event(210));step(12);
assert(status().lane>1);listeners['ui:pointerup'](event(210));const released=status().lane;step(10);assert.equal(status().lane,released);
ui.querySelector('.exit').onclick();const pausedAt=status().courseDistance;step(30);assert.equal(status().courseDistance,pausedAt);assert(status().paused);
ui.querySelector('article').firstChild.onclick();step(15);assert(status().courseDistance>pausedAt);
assert(ui.querySelector('progress').value>0);
/* Hold either touch direction, switch fingers and release/cancel without drift. */
start();assert.equal(ui.querySelector('.sled-steer').hidden,false);
const arrow=(dir,id)=>{const button=element();button.dataset={sledDir:String(dir)};return {button,ev:{pointerId:id,button:0,target:{closest:q=>q==='[data-sled-dir]'?button:null}}}};
const left=arrow(-1,2),right=arrow(1,3);
listeners['ui:pointerdown'](left.ev);step(9);assert(status().lane< -1);assert.equal(left.button.attrs['aria-pressed'],'true');
listeners['ui:pointerdown'](right.ev);const beforeRight=status().lane;listeners['ui:pointerup'](left.ev);step(12);assert(status().lane>beforeRight+1);assert.equal(left.button.attrs['aria-pressed'],'false');
listeners['ui:pointercancel'](right.ev);const atRelease=status().lane;step(9);assert.equal(status().lane,atRelease);assert.equal(right.button.attrs['aria-pressed'],'false');
listeners['ui:pointerdown'](left.ev);ui.querySelector('.exit').onclick();assert(ui.querySelector('.sled-steer').hidden);assert.equal(left.button.attrs['aria-pressed'],'false');ui.querySelector('article').firstChild.onclick();assert.equal(ui.querySelector('.sled-steer').hidden,false);
/* steers to where the wanted things are */
const ride=(want,until=()=>false)=>{start();let n=0;while(winter.mode==='ride'&&n++<4000&&!until()){
 const d=status().courseDistance,next=items.find(i=>i.d>d&&(want==='all'||i.kind===want)),near=items.find(i=>i.d>d);let u=next?next.u:0;
 if(want==='berry'&&near?.kind==='peel'&&near.d-d<7)u=near.u>0?near.u-1.6:near.u+1.6;
 step(1,Math.max(-1,Math.min(1,(u-status().lane)*3)))}return n*DT};
ride('berry',()=>status().boosts>0);const before=status().speed;step(12);assert(status().speed>before);assert.equal(ui.querySelector('.feedback').textContent,'딸기! 가속 중');step(45);
/* a peel: exactly once round, then straight on */
ride('peel',()=>status().slips>0);assert.equal(ui.querySelector('.feedback').textContent,'바나나! 빙글');
let turned=0,last=S.face,most=0;const heading=S.face;for(let i=0;i<25;i++){step(1);let q=S.face-last;q-=TAU*Math.round(q/TAU);turned+=q;last=S.face;most=max(most,abs(q))}
assert(Math.abs(Math.abs(turned)-TAU)<.5,'turned '+turned);assert(most<.8);assert.equal(status().slip,0);
/* arriving: in the village, off the sled, looking inwards */
const best=ride('berry');assert.equal(winter.mode,'finish');assert(!ui.hidden&&bodyClass.has('winter')&&!bodyClass.has('sledding'));assert(hypot(S.x,S.z)<19);assert(sin(S.yaw)*S.x+Math.cos(S.yaw)*S.z<0);
assert(!sledDone.hidden&&/신기록/.test(sledDone.textContent));assert(winter.landed>0);for(let i=0;i<150;i++)winter.glide(DT);assert(sledDone.hidden&&winter.landed===0);
assert(best>25&&best<50,'seconds '+best);
const record=JSON.parse(saved['ddalba-snow-v4']);assert.equal(record.replay.version,4);assert.equal(record.replay.frames.at(-1)[1],state.LENGTH);assert.equal(saved['ddalba-snow-v2'],undefined);
ui.querySelector('.quit').onclick();const slow=ride('peel');assert(slow>best);assert(/도착/.test(sledDone.textContent));assert.equal(JSON.parse(saved['ddalba-snow-v4']).bestTime,record.bestTime);
/* again, and giving up on the way goes back to where one stood */
ui.querySelector('.quit').onclick();Object.assign(S,{x:3,z:4});start();assert.equal(status().slips,0);assert.equal(status().boosts,0);assert.equal(status().seen,0);step(10);assert(status().ghostPose);listeners.keydown({key:'Escape'});assert.equal(winter.mode,'');assert(ui.hidden&&S.x===3&&S.z===4);
console.log(`PASS: way, stick, boost, one turn on a peel, arrival in the village, replay, giving up. ${best.toFixed(1)} s with strawberries, ${slow.toFixed(1)} s over every peel`);
