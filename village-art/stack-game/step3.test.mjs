import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir='results/stack-game-step3/';
mkdirSync(dir,{recursive:true});
const url='http://127.0.0.1:8147/stack-game/';
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu']});
const checks=[],errors=[];
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())});
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>{
    window.vibes=[];
    Object.defineProperty(navigator,'vibrate',{value:p=>{vibes.push(p);return true}});
  });
  const snap=async(name)=>page.screenshot({path:dir+name+'.png'});
  const wait=ms=>page.waitForTimeout(ms);
  const act=key=>page.evaluate(key=>t.perform(key),key);
  const read=()=>page.evaluate(()=>({score:r.score,stage:t.frame.stage,phase:r.phase,kind:r.last?.kind,
    combo:r.combo,record:r.record,active:t.frame.active,risk:r.risk,visible:t.frame.visible}));
  const phase=name=>page.waitForFunction(n=>r.phase===n,name);
  async function visit(query){
    await page.goto(url+'?debug=1&'+query);
    await page.waitForSelector('.ls-debug');
    await page.evaluate(async()=>{
      window.t=(await import('./main.js')).game.test;
      window.r=t.round;
      await document.fonts.ready;
    });
    checks.push(query);
  }
  await page.goto(url+'?stage=6&stack=100&combo=20&demo=result');
  await page.waitForSelector('.ls-home');
  assert.equal(await page.locator('.ls-debug').count(),0);
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  await page.evaluate(()=>document.fonts.ready);
  await snap('home');
  for(const n of [9,19,29,49,99,100,200]){
    await visit('stack='+n);
    let state=await read();
    assert.equal(state.score,n);assert.equal(state.phase,'move');
    await wait(250);
    if(n>=100)await snap('stack'+n);
    if(n===200){
      await page.evaluate(()=>{r.c.whole=true;t.configure()});
      await wait(170);await snap('whole');
      assert.equal((await read()).visible,202);
      await page.evaluate(()=>{r.c.whole=false;t.configure()});
    }
    await page.evaluate(()=>r.c.aim='center');
    await page.touchscreen.tap(93,341);
    await phase('settle');await wait(170);
    assert.equal((await read()).score,n+1);
    if(n<100){
      assert.ok((await read()).stage>state.stage);
      assert.equal(await page.locator('.ls-milestone').textContent(),(n+1)+'개 달성!');
      if([9,29,49].includes(n))await snap('stack'+(n+1));
    }
    await phase('move');
    assert.equal(await page.evaluate(()=>t.frame.pin),1);
  }
  for(let i=1;i<=6;i++){
    await visit('stage='+i);
    await wait(400);
    assert.equal((await read()).stage,i);
    await snap('stage'+i);
  }
  await act('play');await wait(800);
  assert.ok((await read()).stage<6);
  await act('free');
  for(const n of [1,3,5,10,20]){
    await visit('combo='+n);
    await phase('settle');await wait(110);
    const state=await read();
    assert.equal(state.combo,n);assert.ok(state.active>0);
    assert.deepEqual(await page.evaluate(()=>vibes),[14]);
    await snap('combo'+n);
  }
  for(const demo of ['collapse','result','record']){
    await visit('demo='+demo);
    if(demo==='collapse'){
      await phase('fail');assert.ok(await page.evaluate(()=>r.last.balance));
      await wait(620);await snap(demo);
    }
    await phase('over');await wait(700);
    assert.equal(await page.locator('.ls-final').textContent(),(demo==='collapse'?8:12)+'개 성공!');
    if(demo!=='collapse'){
      assert.equal((await read()).record,demo==='record');await snap(demo);
    }
  }
  for(const key of ['good','danger','perfect']){
    await act('5');await act(key);await phase('settle');await wait(85);
    assert.equal((await read()).kind,key.toUpperCase());
    assert.equal(await page.evaluate(()=>Math.abs(t.frame.sway)>0),key!=='perfect');
    await snap(key);
  }
  await act('miss');await phase('fail');assert.equal(await page.evaluate(()=>r.last.balance),false);
  await wait(360);await snap('miss');
  await act('150');await wait(170);
  await page.locator('[data-test=toggle]').click();
  await wait(550);await snap('panel');
  await page.locator('summary',{hasText:'배경과'}).click();
  await page.locator('input[name=parallax]').fill('1.6');
  assert.equal(await page.evaluate(()=>r.c.parallax),1.6);
  assert.equal((await read()).phase,'move');
  const saved=page.waitForEvent('download');
  await page.click('[data-test=save]');
  assert.equal((await saved).suggestedFilename(),'lip-stack.json');
  await page.click('[data-test=reset]');
  await page.click('[data-test=toggle]');
  await act('150');
  await page.evaluate(()=>{r.xs.pop();r.spawn();r.c.aim='center';t.drop()});
  await phase('settle');
  assert.equal(await page.locator('.ls-milestone').textContent(),'150개 달성!');
  await act('risk');assert.ok((await read()).risk>.94);
  await act('0');
  await page.evaluate(()=>{r.c.haptic=false;vibes.length=0;t.drop()});
  await phase('settle');assert.equal(await page.evaluate(()=>vibes.length),0);
  await page.emulateMedia({reducedMotion:'reduce'});
  await act('danger');await phase('settle');await wait(100);
  assert.equal(await page.evaluate(()=>t.frame.sway),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const sizes=[];
  for(const [width,height] of [[360,800],[375,667],[390,844],[393,852],[430,932],[844,390],[768,1024],[1440,900],[1920,1080]]){
    await page.setViewportSize({width,height});await act('200');await wait(110);
    const ok=await page.evaluate(()=>{
      const f=t.frame;
      return f.topY<innerHeight&&f.movingY>0&&f.visible<=7&&r.score===200;
    });
    assert.ok(ok,'camera at '+width);
    await act('high');await wait(120);
    const layout=await page.evaluate(()=>{
      const card=document.querySelector('.ls-result').getBoundingClientRect();
      const bottom=t.frame.topY+r.surface*t.frame.jarWidth*.989;
      return card.bottom<=innerHeight&&card.top>=0&&card.right<=innerWidth&&
        (innerWidth/innerHeight>=1.08?card.left>innerWidth*.35:bottom<card.top);
    });
    assert.ok(layout,'result at '+width);
    sizes.push([width,height]);
  }
  await act('zero');await wait(620);assert.equal(await page.locator('.ls-final').innerText(),'0개 성공!');
  await act('record');await page.click('.ls-result [data-action=restart]');await phase('count');
  assert.equal(await page.evaluate(()=>localStorage.getItem('laneige.lip-stack.v1')),null);
  assert.deepEqual(errors,[]);
  console.log('STEP 3 OK',checks,sizes);
  writeFileSync(dir+'checks.json',JSON.stringify({checks,sizes,errors},null,2));
}finally{await browser.close()}
