const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERROR',e.message)});p.on('console',m=>{if(m.text().includes('Garment fit skipped'))console.log('FIT',m.text())});
  await p.route(/googleapis|gstatic|hivemq|emqx|mosquitto|kakaocdn/,r=>r.abort());
  await p.goto('http://127.0.0.1:8125/village-ddalba/index.html?intro=0',{waitUntil:'domcontentloaded',timeout:120000});
  await p.waitForFunction(()=>window.village&&window.GARMENT_FIT,{timeout:120000});
  await p.evaluate(()=>village.HB.load());await p.waitForFunction(()=>village.HB.ok,{timeout:120000});
  const result=await p.evaluate(()=>{
    const d=window.GARMENT_FIT_DATA,fit=window.GARMENT_FIT;
    const out=Object.keys(d).map(k=>[k,fit.loaded[k]===true]);
    const D=village.DR;D.open(true);Object.assign(D.L,{skin:0,eye:0,hair:0,hue:0,top:11,bot:12,shoe:3,head:0,bag:0,hand:0,topc:-1,botc:-1,topd:0,botd:0});D.show(2);
    return {out,aliases:fit.lodAliases,top:D.L.top};
  });console.log(JSON.stringify(result));
  if(result.out.some(x=>!x[1]))throw Error('one or more garments skipped');
  for(const top of [0,5,6,11,12,13,14,15,16,17,18,19]){
    await p.evaluate(top=>{const D=village.DR;D.set('top',top);for(let i=0;i<5;i++)village.step(1/30);village.render();},top);
    console.log('top',top,'ok');
  }
  if(errs.length)throw Error('page errors: '+errs.join('; '));
  console.log('PASS garment fit');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
