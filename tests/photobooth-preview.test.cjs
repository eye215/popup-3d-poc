const assert=require('node:assert/strict'),fs=require('node:fs');
const s=fs.readFileSync(new URL('../public/jjim/photobooth/booth.js','file://'+__filename),'utf8');
const m=s.match(/function applyLayers\(\) \{([\s\S]*?)\n\}/)[1];
const test=new Function('state','together','soloCutout','pip','effectiveMirror','video','bgCanvas','matesCanvas','threeCanvas','stageEl','room','$','renderPanel','useCameraBackground',m);
for(const [mode,stream,cam,facing,friend,hidden] of [['as',true,false,'user',false,false],['as',true,false,'user',true,false],['with',true,false,'user',false,false],['with',true,true,'user',false,true],['as',false,false,'user',false,true],['as',true,false,'environment',false,true]]){
 const threeCanvas={style:{}};
 const pip={dataset:{},paused:true,play:()=>Promise.resolve()};
 test({mode,stream,facing,tab:'bg'},()=>friend,()=>mode==='with'&&!cam,pip,()=>facing==='user',{},{},{},threeCanvas,{classList:{toggle(){}}},{host:true},()=>({}),()=>{},()=>cam);
 assert.equal(pip.hidden,hidden);
 assert.equal(threeCanvas.style.visibility,friend?'hidden':'');
}
assert(!/drawImage\(pip\b/.test(s));
console.log('PASS: 6 preview states; selfie preview excluded from capture composition');
