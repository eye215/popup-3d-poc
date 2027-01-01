const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const dir = 'public/jjim/photobooth/';
const js = fs.readFileSync(dir+'booth.js','utf8');
const html = fs.readFileSync(dir+'index.html','utf8');
const css = fs.readFileSync(dir+'booth.css','utf8');
const scope = {AbortController};
vm.createContext(scope);
vm.runInContext(js.slice(js.indexOf('function pageChoices('),js.indexOf('async function renderSetupFrames()'))+'\nthis.pageChoices=pageChoices;this.syncFramePage=syncFramePage;this.defaultFrameChoice=defaultFrameChoice;this.defaultBackgroundChoice=defaultBackgroundChoice;',scope);
const pageChoices=scope.pageChoices;
const frames={singleFrames:[{id:'single-0',name:'Sweet Pink'},{id:'single-hanok-paper',name:'Hanok Paper'}],frames:[{kind:'strip',name:'Sweet Pink'},{kind:'grid',name:'Sweet Pink'},{kind:'strip',name:'Hanok Paper'},{kind:'grid',name:'Hanok Paper'}],layoutOf:f=>f.kind};
for(const [layout,expected,other] of [['single','single-hanok-paper','single-0'],['strip',2,0],['grid',3,1]]){
  assert.equal(scope.defaultFrameChoice(frames,layout,null),expected);
  assert.equal(scope.defaultFrameChoice(frames,layout,other),other);
  assert.equal(scope.defaultFrameChoice(frames,layout,'invalid'),expected);
}
const backgrounds=[{id:'milk-pink'},{id:'lavender'}];
assert.equal(scope.defaultBackgroundChoice(backgrounds,false,null),'milk-pink');
assert.equal(scope.defaultBackgroundChoice(backgrounds,true,null),'camera');
assert.equal(scope.defaultBackgroundChoice(backgrounds,true,'lavender'),'lavender');
assert.equal(scope.defaultBackgroundChoice(backgrounds,false,'camera'),'milk-pink');
assert.equal(scope.defaultBackgroundChoice(backgrounds,false,'lavender'),'lavender');
function gallery(count,selected=0){
  const cards=Array.from({length:count},(_,i)=>({hidden:false,dataset:{},getAttribute:key=>key==='aria-pressed'?String(i===selected):null,click(){selected=i;scope.syncFramePage(list);}}));
  const prev={},next={},label={};
  const nav={querySelector:s=>s==='[data-page="-1"]'?prev:s==='[data-page="1"]'?next:label};
  const list={children:cards,dataset:{},addEventListener(){}};
  pageChoices(list,nav);
  const visible=()=>cards.flatMap((b,i)=>b.hidden?[]:[i]);
  const swipe=(dx,dy=0)=>{list.onpointerdown({pointerId:1,button:0,clientX:100,clientY:100});list.onpointerup({pointerId:1,clientX:100+dx,clientY:100+dy});};
  return {prev,next,label,nav,visible,cards,swipe,get selected(){return selected;}};
}
for(const count of [6,7]){
  const g=gallery(count);
  assert.deepEqual(g.visible(),[0,1,count-1]);assert.equal(g.prev.disabled,false);
  g.next.onclick();assert.deepEqual(g.visible(),[0,1,2]);assert.equal(g.selected,1);
  g.swipe(-80);assert.equal(g.selected,2);assert.equal(g.label.textContent,'3 / '+count);
  g.swipe(80);assert.equal(g.selected,1);
  g.swipe(8,80);assert.equal(g.selected,1,'vertical gesture ignored');
  g.cards[2].click();assert.equal(g.cards[2].dataset.framePosition,'center');
  for(let i=0;i<count;i++)g.next.onclick();
  assert.equal(g.selected,2,'wrap once around all choices');
  g.prev.onclick();assert.equal(g.selected,1);
}
let g=gallery(7,6);assert.deepEqual(g.visible(),[0,5,6]);assert.equal(g.label.textContent,'7 / 7');g.next.onclick();assert.equal(g.selected,0);
g=gallery(1,0);assert.equal(g.nav.hidden,true);assert.deepEqual(g.visible(),[0]);
for(const id of ['frame-pages','bg-pages','pick-next','shutter','save','insta','camera-retry','photo'])assert.match(html,new RegExp('id="'+id+'"'));
assert.match(css,/#app \.booth-display \{ overflow:hidden; container-type:size; \}/);
assert.match(css,/#app \.pick-grid \{ flex:1 1 0; min-height:0;/);
assert.match(css,/#app \.result-preview \{ flex:1 1 0; min-height:0;/);
assert.match(js,/pageChoices\(list,\$\('#frame-pages'\)\)/);
assert.match(js,/\$\('#bg-pages'\)\.hidden=true/);
console.log('PASS: 6/7 choices, circular arrows and horizontal swipe, selected center, restore index, fixed control structure.');
