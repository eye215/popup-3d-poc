const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const dir = 'public/jjim/photobooth/';
const js = fs.readFileSync(dir+'booth.js','utf8');
const html = fs.readFileSync(dir+'index.html','utf8');
const css = fs.readFileSync(dir+'booth.css','utf8');
const scope = {};
vm.createContext(scope);
vm.runInContext(js.slice(js.indexOf('function pageChoices('),js.indexOf('async function renderSetupFrames()'))+'\nthis.pageChoices=pageChoices;',scope);
const pageChoices=scope.pageChoices;
function gallery(count,selected=-1){
  const cards=Array.from({length:count},(_,i)=>({hidden:false,getAttribute:key=>key==='aria-pressed'?String(i===selected):null}));
  const prev={},next={},label={};
  const nav={querySelector:s=>s==='[data-page="-1"]'?prev:s==='[data-page="1"]'?next:label};
  pageChoices({children:cards},nav);
  const visible=()=>cards.flatMap((b,i)=>b.hidden?[]:[i]);
  return {prev,next,label,nav,visible};
}
for(const count of [6,7]){
  const g=gallery(count);
  assert.deepEqual(g.visible(),[0,1,2]);assert.equal(g.prev.disabled,true);assert.equal(g.nav.hidden,false);
  g.next.onclick();assert.deepEqual(g.visible(),[3,4,5]);assert.equal(g.prev.disabled,false);
  if(count===7){g.next.onclick();assert.deepEqual(g.visible(),[6]);assert.equal(g.label.textContent,'3 / 3');}
  assert.equal(g.next.disabled,true);g.next.onclick();assert.equal(g.next.disabled,true);
  g.prev.onclick();assert.equal(g.next.disabled,false);
}
let g=gallery(7,6);assert.deepEqual(g.visible(),[6]);assert.equal(g.label.textContent,'3 / 3');
g=gallery(2,1);assert.equal(g.nav.hidden,true);assert.deepEqual(g.visible(),[0,1]);
for(const id of ['frame-pages','bg-pages','pick-next','shutter','save','insta','camera-retry','photo'])assert.match(html,new RegExp('id="'+id+'"'));
assert.match(css,/#app \.booth-display \{ overflow:hidden; container-type:size; \}/);
assert.match(css,/#app \.pick-grid \{ flex:1 1 0; min-height:0;/);
assert.match(css,/#app \.result-preview \{ flex:1 1 0; min-height:0;/);
assert.match(js,/pageChoices\(list,\$\('#frame-pages'\)\)/);
assert.match(js,/pageChoices\(list,\$\('#bg-pages'\)\)/);
console.log('PASS: 6/7 choices, page bounds, last partial page, restore selected page, single-page nav, fixed control structure.');
