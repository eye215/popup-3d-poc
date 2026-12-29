// Separate runtime samples avoid including forced GC from bench.mjs in frame timing.
import {createRequire} from 'node:module';
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--enable-precise-memory-info']});
try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/scene.js',async route=>{
    const response=await route.fetch();
    // Read the normal renderer's counters without enabling the developer UI.
    const body=(await response.text()).replace('scene.add(masks.view);',
      'scene.add(masks.view); window.normalInfo=renderer.info;');
    await route.fulfill({response,body});
  });
  await p.goto('http://127.0.0.1:8147/stack-game/');
  await p.waitForSelector('.ls-home');
  await p.evaluate(async()=>{
    const {Round}=await import('./engine.js');
    const tick=Round.prototype.tick;
    Round.prototype.tick=function(dt){window.r=this;return tick.call(this,dt)};
  });
  await p.tap('[data-action=start]');
  await p.waitForFunction(()=>window.r?.phase==='move');
  const results=await p.evaluate(async()=>{
    const {game}=await import('./main.js');
    const {createStackGame}=await import('./game.js');
    const frame=()=>new Promise(requestAnimationFrame);
    const out=[];
    async function sample(label,action){
      const deltas=[];
      let first=await frame(),prev=first,calls=0,triangles=0,geometries=0,textures=0;
      const step=async app=>{
        const now=await frame();
        if(now>prev)deltas.push(now-prev);
        prev=now;
        if(app){
          const {render,memory}=app.test.info;
          calls=Math.max(calls,render.calls);triangles=Math.max(triangles,render.triangles);
          geometries=Math.max(geometries,memory.geometries);textures=Math.max(textures,memory.textures);
        }
        return now-first;
      };
      await action(step);
      out.push({label,frames:deltas.length,fps:+(1000*deltas.length/(prev-first)).toFixed(1),
        p95:+deltas.sort((a,b)=>a-b)[Math.ceil(deltas.length*.95)-1].toFixed(2),
        calls:calls||null,triangles:triangles||null,geometries:geometries||null,textures:textures||null,
        heap:+(performance.memory.usedJSHeapSize/1048576).toFixed(2)});
    }
    await sample('일반 모드',async step=>{
      const normal={test:{info:window.normalInfo}};
      while(await step(normal)<6500){
        if(r.phase==='move'&&Math.abs(r.x-r.top)<.02)
          document.querySelector('.ls canvas').dispatchEvent(new PointerEvent('pointerdown',{button:0,isPrimary:true}));
      }
    });
    if(r.score<2)throw Error('Normal mode stack missing');
    game.destroy();
    const host=document.querySelector('main');
    const reuse=createStackGame({debug:true}).mount(host);
    reuse.start(200);await frame();reuse.exit();
    await sample('재시작·종료 30회',async step=>{
      for(let i=0;i<30;i++){
        reuse.start(200);await step(reuse);reuse.restart();await step(reuse);
        reuse.exit();await step(reuse);
      }
    });
    reuse.destroy();
    await sample('생성·제거 30회',async step=>{
      for(let i=0;i<30;i++){
        const a=createStackGame({debug:true}).mount(host);
        a.start(200);await step(a);
        a.destroy();await step();
      }
    });
    if(host.children.length)throw Error('Host not released');
    return out;
  });
  assert.deepEqual(errors,[]);
  console.table(results);
  writeFileSync('results/stack-game-step3/runtime.json',JSON.stringify(results,null,2));
}finally{await browser.close()}
