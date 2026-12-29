import {createRequire} from 'node:module';
import {mkdirSync,writeFileSync,mkdtempSync,unlinkSync,rmdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--autoplay-policy=no-user-gesture-required']});
const dir='results/stack-game-step3/';
mkdirSync(dir,{recursive:true});
async function record(name,debug,play){
  if(process.argv[2]&&!process.argv.slice(2).includes(name))return;
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const cdp=await page.context().newCDPSession(page);
  const temp=mkdtempSync(tmpdir()+'/stack-video-')+'/';
  const frames=[];
  // Tap only this test page's Web Audio output. No device audio or microphone.
  await page.addInitScript(()=>{
    const connect=AudioNode.prototype.connect;
    AudioNode.prototype.connect=function(destination,...args){
      if(destination===this.context.destination){
        if(!window.bus){
          window.bus=this.context.createMediaStreamDestination();
          window.audioStart=(performance.timeOrigin+performance.now())/1000;
          window.track=new MediaRecorder(bus.stream,{mimeType:'audio/webm;codecs=opus'});
          window.blob=new Promise(resolve=>track.ondataavailable=e=>resolve(e.data));
          track.start();
        }
        connect.call(this,bus);
      }
      return connect.call(this,destination,...args);
    };
  });
  await page.goto('http://127.0.0.1:8147/stack-game/'+(debug?'?debug=1':''));
  await page.waitForSelector(debug?'.ls-debug':'.ls-home');
  await page.evaluate(async()=>{
    const {game}=await import('./main.js');
    const {Round}=await import('./engine.js');
    const tick=Round.prototype.tick;
    Round.prototype.tick=function(dt){window.r=this;return tick.call(this,dt)};
    window.t=game.test;
    if(t)window.r=t.round;
    await document.fonts.ready;
  });
  const action=key=>page.evaluate(key=>t.perform(key),key);
  const wait=ms=>page.waitForTimeout(ms);
  const phase=name=>page.waitForFunction(name=>window.r?.phase===name,name,{timeout:6000});
  const snap=f=>page.screenshot({path:dir+f+'.png'});
  const aim=async offset=>{
    await phase('move');
    await page.evaluate(offset=>new Promise(resolve=>{
      function aim(){
        if(r.phase==='move' && r.dir*(r.x-r.top-offset)>=-.014){
          document.querySelector('canvas').dispatchEvent(new PointerEvent('pointerdown',
            {bubbles:true,button:0,pointerType:'touch',isPrimary:true}));
          resolve();
        }else requestAnimationFrame(aim);
      }
      aim();
    }),offset);
    await page.waitForFunction(()=>r.phase==='settle'||r.phase==='fail');
    console.log(name,await page.evaluate(()=>[r.score,r.last.kind,r.combo]));
  };
  cdp.on('Page.screencastFrame',e=>{
    cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});
    const time=e.metadata.timestamp;
    if(frames.length&&time-frames.at(-1).time<.025)return;
    const file=temp+frames.length+'.jpg';
    writeFileSync(file,Buffer.from(e.data,'base64'));
    frames.push({file,time});
  });
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:780,maxHeight:1688,everyNthFrame:1});
  await play({page,action,wait,phase,snap,aim});
  await wait(500);
  await cdp.send('Page.stopScreencast');
  const audio=await page.evaluate(async()=>{
    if(!window.track)return null;
    track.stop();
    const reader=new FileReader();
    return new Promise(async resolve=>{
      reader.onload=()=>resolve({start:audioStart,raw:reader.result.split(',')[1]});
      reader.readAsDataURL(await blob);
    });
  });
  await page.close();assert.deepEqual(errors,[]);
  const manifest=temp+'frames.txt';
  const duration=frames.at(-1).time-frames[0].time;
  writeFileSync(manifest,frames.map(({file,time},i)=>"file '"+file+"'\noption framerate 1000\nduration "+((frames[i+1]?.time??time+.033)-time).toFixed(6)).join('\n'));
  const inputs=['-f','concat','-safe','0','-i',manifest];
  if(audio){
    writeFileSync(temp+'sound.webm',Buffer.from(audio.raw,'base64'));
    inputs.push('-itsoffset',String(audio.start-frames[0].time),'-i',temp+'sound.webm','-c:a','aac','-b:a','128k');
  }
  execFileSync('ffmpeg',['-y','-loglevel','error',...inputs,'-vf','fps=30,scale=780:1688','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','18','-movflags','faststart','-t',String(duration),dir+name+'.mp4']);
  console.log(name,duration,frames.length,'audio',!!audio);
  for(const {file} of frames)unlinkSync(file);
  if(audio)unlinkSync(temp+'sound.webm');
  unlinkSync(manifest);rmdirSync(temp);
}
try{
  await record('play',false,async({page,phase,wait,snap,aim})=>{
    await wait(950);await page.tap('[data-action=start]');await phase('move');
    await wait(330);await snap('play');
    for(const x of [.145,0,0,0,-.31,.11,0,.57])await aim(x);
    await phase('over');await wait(1850);
    await page.tap('.ls-result [data-action=restart]');await phase('move');
  });
  await record('stages',true,async({action,wait,phase,aim})=>{
    for(const n of [9,19,29,49,99]){
      await action(String(n));await wait(270);await aim(0);await phase('move');await wait(410);
      await aim(0);await phase('move');await wait(310);
    }
  });
  await record('effects',true,async({action,wait,phase})=>{
    await action('1');
    for(const key of ['good','danger','combo1','combo3','combo5','combo10','combo20']){
      await action(key);await phase('settle');await wait(875);
    }
    await action('miss');await phase('over');await wait(480);
    await action('collapse');await phase('over');await wait(550);
    await action('record');await wait(1380);
  });
  await record('high',true,async({action,wait,phase,aim})=>{
    for(const n of [50,100,200]){
      await action(String(n));await wait(270);await aim(0);await phase('move');await wait(450);
      await action('miss');await phase('over');await wait(900);
    }
  });
}finally{await browser.close()}
