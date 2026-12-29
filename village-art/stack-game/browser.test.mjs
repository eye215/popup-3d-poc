import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
const dir='results/stack-game-step3/', url='http://127.0.0.1:8147/stack-game/';
mkdirSync(dir,{recursive:true});
const errors=[];
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const prepare=async(opts={})=>{
  const p=await browser.newPage(opts);
  p.setDefaultTimeout(7500);
  p.on('pageerror',e=>errors.push(e.message));
  p.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  await p.goto(url);
  await p.waitForSelector('.ls-home');
  await p.evaluate(async()=>{
    await document.fonts.ready;
    // Observe the normal game, without changing the rules or timing.
    const {Round}=await import('./engine.js');
    const tick=Round.prototype.tick;
    Round.prototype.tick=function(dt){window.r=this;return tick.call(this,dt)};
  });
  return p;
};
const snap=async(p,name)=>p.screenshot({path:dir+name+'.png'});
const wait=async(p,phase)=>p.waitForFunction(s=>window.r?.phase===s,phase);
const click=async(p,a)=>p.locator('[data-action='+a+']:visible').click();
try {
  const p=await prepare({viewport:{width:1440,height:900},hasTouch:true});
  assert.equal(await p.locator('.ls-debug').count(),0);
  await snap(p,'start');
  for(const [width,height] of [[1920,1080],[360,740],[375,667],[393,852],[430,932],[844,390],[390,844]]){
    await p.setViewportSize({width,height});await sleep(130);
    const fits=await p.evaluate(()=>[...document.querySelectorAll('.ls-brand,h1,footer button,.ls-best')].every(el=>{
      const b=el.getBoundingClientRect();
      return b.top>=0&&b.left>=0&&b.bottom<=innerHeight&&b.right<=innerWidth;
    }));
    assert.ok(fits,'home '+width);
    if(width===390)await snap(p,'mobile');
  }
  await click(p,'start');
  await wait(p,'count');
  for(const word of ['3','2','1','START!'])
    await p.waitForFunction(s=>document.querySelector('.ls-count').textContent===s,word);
  await wait(p,'move');
  await sleep(210);await click(p,'pause');
  const x=await p.evaluate(()=>r.x);
  await sleep(270);assert.equal(await p.evaluate(()=>r.x),x);
  await click(p,'resume');
  await p.waitForFunction(()=>r.x>-.04);
  await p.keyboard.press('Space');
  await wait(p,'fall');
  const dropX=await p.evaluate(()=>r.x);
  await p.mouse.click(120,330);await p.touchscreen.tap(111,333);
  await click(p,'pause');
  const fallen=await p.evaluate(()=>[r.phase,r.x,r.y,r.time]);
  assert.equal(fallen[0],'fall');assert.equal(fallen[1],dropX);
  await sleep(170);
  assert.deepEqual(await p.evaluate(()=>[r.phase,r.x,r.y,r.time]),fallen);
  await click(p,'resume');await wait(p,'settle');
  assert.equal(await p.evaluate(()=>r.score),1);
  await wait(p,'move');
  await p.setViewportSize({width:844,height:390});
  await sleep(220);await snap(p,'landscape');
  assert.equal(await p.evaluate(()=>r.score),1);
  await p.setViewportSize({width:390,height:844});
  // Emulate visibilitychange; backgrounding on physical devices is a separate check.
  await p.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true});
    document.dispatchEvent(new Event('visibilitychange'));
    delete document.hidden;
    document.dispatchEvent(new Event('visibilitychange'));
  });
  assert.ok(await p.evaluate(()=>r.paused));
  await click(p,'restart');await wait(p,'count');
  await click(p,'exit');await wait(p,'home');
  await click(p,'start');await wait(p,'move');
  await p.waitForFunction(()=>r.x>-.165);
  await p.mouse.click(140,299);await wait(p,'settle');
  assert.equal(await p.evaluate(()=>r.last.kind),'GOOD');
  await wait(p,'move');
  await p.waitForFunction(()=>r.x-r.top<.33);
  await p.touchscreen.tap(142,333);await wait(p,'settle');
  assert.equal(await p.evaluate(()=>r.last.kind),'DANGER');
  await wait(p,'move');
  await p.keyboard.press('Space');await wait(p,'over');
  assert.equal(await p.evaluate(()=>r.score),2);
  assert.equal(await p.locator('.ls-record').innerText(),'NEW RECORD!');
  await click(p,'exit');await p.reload();await p.waitForSelector('.ls-home');
  assert.equal(await p.locator('.ls-best strong').textContent(),'2개');
  console.log('Normal controls, size changes, input lock, pause, restart, exit, storage OK');
  await p.goto(url+'?debug=1');await p.waitForSelector('.ls-debug');
  await p.click('[data-test=toggle]');await p.click('[data-test="100"]');
  await sleep(250);
  await snap(p,'debug100');
  await p.evaluate(async()=>{
    window.game=(await import('./main.js')).game;
    window.r=game.test.round;
    r.c.auto=true;
  });
  await p.waitForFunction(()=>r.score>=101);
  await p.evaluate(()=>{r.c.auto=false;r.c.whole=true;r.c.cylinders=true;r.c.centers=true});
  await sleep(160);
  assert.ok(await p.evaluate(()=>game.test.info.render.triangles>100000));
  await p.click('[data-test=toggle]');await p.click('[data-test=reset]');
  await p.click('[data-test=fail]');await p.click('[data-test=toggle]');await wait(p,'over');
  assert.equal(await p.evaluate(()=>localStorage.getItem('laneige.lip-stack.v1')),'2');
  assert.equal(await p.evaluate(()=>localStorage.getItem('laneige.lip-stack.v1.debug')),'101');
  await p.evaluate(()=>{
    game.start(0);
    r.c.gravity=60;
    r.c.delay=.15;
  });
  for(let i=0;i<3;i++){
    await wait(p,'move');
    await p.evaluate(()=>{r.x=r.top+.32;game.test.drop()});
    await wait(p,i===2?'fail':'settle');
  }
  assert.ok(await p.evaluate(()=>r.last.balance && r.failure.index===1 && r.score===2));
  await wait(p,'over');
  assert.equal(await p.locator('.ls-record').innerText(),'탑의 균형이 무너졌어요');
  const check=await p.evaluate(async()=>{
    const {createStackGame}=await import('./game.js');
    const root=document.querySelector('main');
    game.destroy();game.destroy();
    const isolated=createStackGame({debug:true});
    const other=createStackGame({debug:true});
    isolated.mount(root);other.mount(root);
    isolated.start(1);other.start(5);
    isolated.pause();isolated.destroy();
    if(other.test.round.score!==5 || other.test.round.paused)throw Error('Shared state');
    other.destroy();
    for(let i=0;i<30;i++){
      isolated.mount(root);isolated.start(5);isolated.pause();isolated.resume();
      isolated.restart();isolated.exit();isolated.destroy();
      await new Promise(requestAnimationFrame);
    }
    return [root.childElementCount,document.querySelectorAll('canvas').length];
  });
  assert.deepEqual(check,[0,0]);
  await p.close();
  console.log('101 layers, debug isolation, destroy/remount x30 OK');
  const blocked=await browser.newPage();
  await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('storage blocked')}}));
  await blocked.goto(url);
  await click(blocked,'start');
  await blocked.waitForTimeout(1900);
  await blocked.mouse.click(100,130);
  await blocked.waitForSelector('.ls-result');
  await click(blocked,'exit');await blocked.waitForSelector('.ls-home');
  await blocked.close();
  console.log('Storage unavailable OK');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
