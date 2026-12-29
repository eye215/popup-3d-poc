import {createRequire} from 'node:module';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const dir='results/stack-game-step3';
mkdirSync(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--enable-precise-memory-info']});
const data={chrome:browser.version(),results:[]};
try {
  for(const [width,height,dsf] of [[1440,900,1],[390,844,3],[844,390,3]]){
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:dsf,isMobile:dsf>1,hasTouch:dsf>1});
    page.on('pageerror',console.error);
    await page.goto('http://127.0.0.1:8147/stack-game/?debug=1');
    await page.waitForSelector('.ls-debug');
    const cdp=await page.context().newCDPSession(page);
    const run=async n=>page.evaluate(async n=>{
      const {game}=await import('./main.js');
      game.start(n);
      const raf=()=>new Promise(requestAnimationFrame);
      await raf();
      const start=await raf();
      let now=start;
      while(now-start<550)now=await raf();
      const samples=[];
      const from=now;
      while(now-from<2200){
        const prev=now;
        now=await raf();
        if(now>prev)samples.push(now-prev);
      }
      const {render,memory}=game.test.info;
      const gl=document.querySelector('.ls canvas').getContext('webgl2');
      const ext=gl.getExtension('WEBGL_debug_renderer_info');
      const {jarWidth,movingY,topY,visible}=game.test.frame;
      if(movingY<0 || topY>innerHeight || movingY>=topY || visible>7)throw Error('Camera framing');
      return {n,jarWidth,movingY,topY,visible,fps:+(1000*samples.length/(now-from)).toFixed(1),
        p95:+samples.sort((a,b)=>a-b)[Math.ceil(samples.length*.95)-1].toFixed(2),
        calls:render.calls,triangles:render.triangles,heap:+(performance.memory.usedJSHeapSize/1048576).toFixed(2),
        ...memory,frames:samples.length,renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null};
    },n);
    for(const n of [1,5,10,20,30,50,100,150,200]){
      const result=await run(n);
      const previous=data.results.at(-1);
      if(previous?.width===width)assert.equal(previous.jarWidth,result.jarWidth);
      data.results.push({width,height,dsf,...result});
      console.log(width,n,result.fps,result.p95,result.calls,result.triangles);
    }
    if(width===390){
      data.effects=await page.evaluate(async()=>{
        const {game,game:{test:t}}=await import('./main.js');
        const raf=()=>new Promise(requestAnimationFrame);
        const stats=[];
        async function measure(label,action,length,ready=()=>true){
          action();
          await raf();
          let first=await raf();
          while(!ready()){
            if((await raf())-first>4000)throw Error(label);
          }
          let now=await raf();
          const from=now,deltas=[];
          let calls=0,triangles=0,active=0;
          while(now-from<length){
            const prev=now;
            now=await raf();
            if(now>prev)deltas.push(now-prev);
            const info=t.info.render;
            calls=Math.max(calls,info.calls);
            active=Math.max(active,t.frame.active);
            triangles=Math.max(triangles,info.triangles);
          }
          stats.push({label,frames:deltas.length,fps:+(1000*deltas.length/(now-from)).toFixed(1),
            p95:+deltas.sort((a,b)=>a-b)[Math.ceil(deltas.length*.95)-1].toFixed(2),
            calls,triangles,...t.info.memory,active,heap:+(performance.memory.usedJSHeapSize/1048576).toFixed(2)});
        }
        for(let i=1;i<=6;i++)await measure('STAGE '+i,()=>t.perform('stage'+i),1300);
        for(let i=1;i<=5;i++){
          t.perform('stage'+i);
          await measure(i+' → '+(i+1),()=>t.perform('play'),1800);
        }
        t.perform('50');
        await measure('DANGER',()=>t.perform('danger'),620,()=>t.round.phase==='settle');
        await measure('PERFECT ×20',()=>t.perform('combo20'),780,()=>t.round.phase==='settle');
        t.settings.count=2;t.settings.scale=2;t.settings.quality=2;t.configure(true);
        await measure('최대 입자',()=>t.perform('combo20'),780,()=>t.round.phase==='settle');
        t.perform('reset');t.perform('200');
        await measure('200개 붕괴',()=>t.perform('all'),980,()=>t.round.phase==='fail');
        await measure('200개 줌아웃',()=>{},790);
        t.perform('reset');
        await measure('자동 연속 적층',()=>{game.start(98);t.perform('streak')},5500);
        t.settings.auto=false;
        return stats;
      });
      console.log(data.effects);
      const sample=async()=>{
        await cdp.send('HeapProfiler.collectGarbage');
        const {usedSize}=await cdp.send('Runtime.getHeapUsage');
        const dom=await cdp.send('Memory.getDOMCounters');
        return {heapMiB:+(usedSize/1048576).toFixed(2),...dom,...await page.evaluate(async()=>{
          const {game}=await import('./main.js');
          return {...game.test.info.memory,canvases:document.querySelectorAll('canvas').length};
        })};
      };
      data.restarts=[];
      const cycle=()=>page.evaluate(async()=>{
        const {game}=await import('./main.js');
        const raf=()=>new Promise(requestAnimationFrame);
        game.start(100);await raf();
        game.pause();game.restart();await raf();
        game.exit();await raf();
      });
      await cycle();
      for(let i=0;i<=30;i++){
        if(i)await cycle();
        if(i%5===0)data.restarts.push({i,...await sample()});
      }
      console.log(data.restarts);
      data.mounts=[];
      for(let i=0;i<=30;i++){
        if(i)await page.evaluate(async()=>{
          const {createStackGame}=await import('./game.js');
          const host=document.querySelector('main');
          const temp=createStackGame({debug:true});
          temp.mount(host);temp.start(200);await new Promise(requestAnimationFrame);
          temp.destroy();await new Promise(requestAnimationFrame);
        });
        if(i%5===0)data.mounts.push({i,...await sample()});
      }
      console.log(data.mounts);
      for(const s of data.restarts){
        assert.equal(s.canvases,3);assert.equal(s.textures,data.restarts[0].textures);
        assert.equal(s.geometries,data.restarts[0].geometries);
      }
    }
    await page.close();
    writeFileSync(dir+'/benchmark.json',JSON.stringify(data,null,2)+'\n');
  }
}finally{await browser.close()}
