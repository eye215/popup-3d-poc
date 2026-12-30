// Run with Playwright Chromium installed; optional CHROMIUM_PATH for a system browser. Static layout fixture, no device camera.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const root='public/jjim/photobooth/';
 const html=fs.readFileSync(root+'index.html','utf8').replace(/<script[\s\S]*?<\/script>/g,'').replace(/<link[^>]+rel="stylesheet"[^>]*>/g,'');
 const css=fs.readFileSync('public/village-ddalba/ds-tokens-3.css','utf8')+fs.readFileSync(root+'booth.css','utf8');
 for(const [width,height] of [[360,640],[390,844],[430,932],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
   await page.setContent(html);await page.addStyleTag({content:css});
   const result=await page.evaluate(()=>{
    const app=document.querySelector('#app'),grid=document.querySelector('#setup-frames'),display=document.querySelector('.booth-display'),footer=document.querySelector('.booth-shell-bottom');
    const boxes=(s)=>document.querySelector(s).getBoundingClientRect().toJSON();
    app.dataset.screen='frame-setup';for(const name of ['Sweet Pink','Smoothie Swirl','Winter Sweet','Hanok Paper','Norigae Ribbon','Moonlit Hanok','No Border']){const b=document.createElement('button'),c=document.createElement('canvas');c.width=c.height=160;b.append(c,name);grid.append(b);}
    grid.scrollTop=grid.scrollHeight;
    const frame={display:boxes('.booth-display'),cta:boxes('#frame-next'),last:grid.lastElementChild.getBoundingClientRect().toJSON(),grid:boxes('#setup-frames'),footer:boxes('.booth-shell-bottom')};
    app.dataset.screen='booth';document.querySelector('#loading').hidden=true;
    const booth={display:boxes('.booth-display'),stage:boxes('#stage'),shutter:boxes('#shutter'),footer:boxes('.booth-shell-bottom')};
    return {frame,booth};
   });
   const {frame,booth}=result;
   assert.ok(frame.cta.bottom<=frame.display.bottom+1,JSON.stringify(result));
   assert.ok(frame.last.bottom<=frame.grid.bottom+1,JSON.stringify(result));
   assert.ok(booth.stage.height>30,JSON.stringify(result));
   assert.ok(booth.shutter.bottom<=booth.display.bottom+1,JSON.stringify(result));
   assert.ok(booth.footer.bottom<=height+1,JSON.stringify(result));
   console.log('PASS',width,height,'preview',Math.round(booth.stage.width),Math.round(booth.stage.height));
   await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
