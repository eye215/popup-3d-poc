// Real Chromium with an emulated mobile viewport; OS gallery/apps are not available.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
    // Use real page styles and modules without booting unrelated camera/room.
    await page.route('**/booth.js?*',r=>r.fulfill({contentType:'text/javascript',body:''}));
    await page.goto('http://127.0.0.1:8765/jjim/photobooth/');
    // PHOTO OUT rotates the displayed paper only; the result preview/download remains original.
    for (const viewport of [{width:390,height:844},{width:844,height:390}]) {
      await page.setViewportSize(viewport);
      for (const [layout,w,h] of [['single',720,720],['strip',720,2160],['grid',1440,1440]]) {
        await page.evaluate(async ({layout,w,h})=>{
          const c=document.createElement('canvas');c.width=w;c.height=h;
          c.getContext('2d').fillRect(0,0,w,h);
          const src=c.toDataURL(),app=document.querySelector('#app');
          app.dataset.screen='result';app.dataset.printLayout=layout;
          for(const id of ['photo','print-paper']){const im=document.querySelector('#'+id);im.src=src;await im.decode()}
        },{layout,w,h});
        const output=await page.locator('#print-paper').evaluate(el=>{
          const r=el.getBoundingClientRect(),t=el.parentElement.getBoundingClientRect();
          const m=new DOMMatrix(getComputedStyle(el).transform);
          const original=document.querySelector('#photo');
          return {a:m.a,b:m.b,width:r.width,height:r.height,inside:r.left>=t.left-1&&r.right<=t.right+1&&r.top>=t.top-1&&r.bottom<=t.bottom+1,original:[original.naturalWidth,original.naturalHeight],sameSource:el.src===original.src,originalTransform:getComputedStyle(original).transform};
        });
        assert.ok(output.width>0&&output.height>0&&output.inside,layout+' paper fits the output tray '+JSON.stringify(output));
        assert.deepEqual(output.original,[w,h]);assert.equal(output.sameSource,true);
        assert.equal(output.originalTransform,'none','result photo must not rotate');
        if(layout==='single')assert.ok(Math.abs(output.a-1)<.01&&Math.abs(output.b)<.01);
        else {
          assert.ok(Math.abs(output.a)<.01&&Math.abs(Math.abs(output.b)-1)<.01,layout+' rotates only the output paper');
          if(layout==='strip')assert.ok(output.width>output.height*2,'strip exits with long side horizontal');
          await page.evaluate(()=>document.querySelector('#app').dataset.screen='printing');
          await page.waitForTimeout(2100);
          const m=await page.locator('#print-paper').evaluate(el=>{const m=new DOMMatrix(getComputedStyle(el).transform);return [m.a,m.b]});
          assert.ok(Math.abs(m[0])<.01&&Math.abs(Math.abs(m[1])-1)<.01,'feed retains sideways orientation');
        }
      }
    }
    await page.setViewportSize({width:390,height:844});
    await page.evaluate(async()=>{
      const m=await import('./photo-delivery.js');
      const c=document.createElement('canvas');c.width=720;c.height=2160;
      const x=c.getContext('2d');x.fillStyle='#f6ccd9';x.fillRect(0,0,720,2160);x.fillStyle='#fff';x.fillRect(30,30,660,520);
      const blob=await new Promise(r=>c.toBlob(r,'image/png'));
      const file=new File([blob],'sweet-seoul-test.png',{type:'image/png'});
      window.expectedBytes=Array.from(new Uint8Array(await file.arrayBuffer()));
      const url=URL.createObjectURL(file);
      const save=document.querySelector('#save');
      save.onclick=()=>m.deliverPhoto(file,url,{nav:{userAgent:'iPhone'}});
      document.querySelector('#app').dataset.screen='result';
      document.querySelector('#insta').onclick=()=>m.deliverPhoto(file,url,{share:true,nav:{userAgent:'iPhone',share(){throw new Error('unexpected share sheet')}},launch:destination=>window.instagramLaunch=destination});
    });
    await page.locator('#insta').click();
    assert.equal(await page.evaluate(()=>window.instagramLaunch),undefined,'no early Instagram launch');
    const dialog=page.locator('#photo-delivery-dialog');
    await dialog.waitFor({state:'visible'});
    const image=dialog.locator('img');await image.evaluate(im=>im.decode());
    assert.deepEqual(await image.evaluate(im=>[im.naturalWidth,im.naturalHeight]),[720,2160]);
    assert.match(await dialog.getByRole('status').innerText(),/이미지 저장/);
    assert.equal(await page.locator('#instagram-fallback').getAttribute('href'),'https://www.instagram.com/');
    assert.ok(await dialog.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
    const downloaded=page.waitForEvent('download');await dialog.getByRole('button',{name:'원본 다운로드'}).click();
    const d=await downloaded;assert.equal(d.suggestedFilename(),'sweet-seoul-test.png');
    assert.deepEqual(Array.from(fs.readFileSync(await d.path())),await page.evaluate(()=>window.expectedBytes));
    assert.match(await dialog.getByRole('status').innerText(),/다운로드를 요청/);
    assert.equal(await page.evaluate(()=>window.instagramLaunch),undefined);
    await dialog.getByRole('button',{name:'사진 저장했어요 · Instagram 열기'}).click();
    assert.match(await page.evaluate(()=>window.instagramLaunch),/^instagram:\/\/library\?/);
    assert.equal(await dialog.getByRole('link',{name:'Instagram 웹에서 열기'}).isVisible(),true);
    fs.mkdirSync('kiosk-screenshots',{recursive:true});await page.screenshot({path:'kiosk-screenshots/390x844-delivery.png'});
    await dialog.getByRole('button',{name:'닫기'}).click();await dialog.waitFor({state:'detached'});
    await page.locator('#save').click();
    await dialog.waitFor({state:'visible'});
    assert.equal(await dialog.getByRole('button',{name:'사진 저장했어요 · Instagram 열기'}).isVisible(),true);
    await dialog.getByRole('button',{name:'닫기'}).click();
    await page.evaluate(async()=>{const m=await import('./invite-opening.js');m.showInviteOpening();});
    const opening=page.locator('#friend-opening');await opening.waitFor({state:'visible',timeout:1500});
    await page.waitForTimeout(700);
    assert.ok(await opening.locator('canvas').evaluate(c=>c.width>0&&c.height>0&&!!c.getContext('webgl2')));
    await page.screenshot({path:'kiosk-screenshots/390x844-friend-opening.png'});
    await opening.waitFor({state:'detached',timeout:4000});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(async()=>{const m=await import('./invite-opening.js');m.showInviteOpening();});
    assert.equal(await opening.count(),0);
    assert.deepEqual(errors.filter(e=>/shader|webgl|THREE|Cannot read|Uncaught/i.test(e)),[]);
    console.log('PASS: actual Chromium mobile viewport, gallery save preview and exact download bytes/size before Instagram launch, WebGL opening and cleanup/reduced motion');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
