import {readFileSync,writeFileSync,mkdirSync,cpSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
export function generateAB(out='dist') {
  const src=readFileSync('public/village-ddalba/index.html','utf8');
  let s=src;
  function change(a,b){if(s.split(a).length!==2)throw Error('AB hook not unique: '+a.slice(0,100));s=s.replace(a,b);}
  // Keep the authoritative map and every smoothie UI, shader and mission intact.
  change('<title>딸바 스무디 만들기 맵 테스트</title>','<title>딸바 빌리지 · A/B 테스트</title><script src="ab-control.js?v=hairfix6"></script>');
  change('if(/[?&]intro=0\\b/.test(location.search)||window.claude)return;', 'if(window.AB||/[?&]intro=0\\b/.test(location.search)||window.claude)return;');
  change('let seed=11;', 'let seed=window.AB.seed;');
  change('const entry=BQ.at((Math.random()-.5)*.8,','const entry=BQ.at((rnd()-.5)*.8,');
  change('let showGuests=true;', 'let showGuests=false;');
  change("WE=window.setupTogether({S,FP,act,pose,look:DR.pack,clean:DR.clean,away:()=>DR.on,busy:()=>SM.doing(),coin:{mine:()=>WI?WI.coin():[0,0],theirs:(o,p,n)=>WI?.toss(o,p,n)},map:'ddalba3'});", 'WE={list:[],count:0,step(){}};');
  change("room:()=>window.setupRelay?.('ddalba3-wish')", 'room:()=>null');
  change('if(!d&&!studio){DR.startLook();GF.arrive()}','if(!d&&!studio){Object.assign(DR.L,{hair:0,top:0,bot:0,shoe:0,head:0,bag:0,hand:0});}');
  change('window.setupTest?.(window.village)', 'window.AB.init(window.village,{resetSeed:n=>seed=n,level,drawScene:()=>render(),initial:{...S}})');
  // Do not update adaptive LOD based on the device frame rate: fixed benchmark conditions.
  change('if(d<250){LOD.slow+=','if(!window.AB.fixed&&d<250){LOD.slow+=');
  change('if(LOD.last>LOD.most){','if(!window.AB.fixed&&LOD.last>LOD.most){');
  change('else if(LOD.last<LOD.most*.85){','else if(!window.AB.fixed&&LOD.last<LOD.most*.85){');
  // Keep the original actor transforms and mission handshake. Route only the character draw pass.
  change('for(const m of folk)if(m!==chMe)draw(m);fabrics();','if(!window.AB.aActive){for(const m of folk)if(m!==chMe)draw(m);fabrics();');
  change('drawPals();drawArms();gl.uniform1f(mesh.u.mapAvatar,0);','drawPals();drawArms();}else{const actors=[];if(!DR.on)for(const b of bots)if(!(PH.on&&PH.hides(b))&&seen(b.x,b.z,2))actors.push({o:b,y:level(b.x,b.z),yaw:b.a,index:bots.indexOf(b)+1});if(!SM.hideMe())actors.push({o:S,y:level(S.x,S.z),yaw:S.face,index:0});window.AB.drawA({actors,P,V,e,light:SPOT.now,time:S.time,room,top});use(mesh,vp,e,fog);}gl.uniform1f(mesh.u.mapAvatar,0);');
  // Fixed-step run: render clocks are distinct from sim clocks, so slower GPUs do not travel a shorter path.
  change('last=t;step(dt);if(fine', 'last=t;window.AB.step(step,raw,dt);if(fine');
  change('function loop(t){if(GF.unwrapping)', 'function loop(t){if(window.AB.loading){last=t;requestAnimationFrame(loop);return}if(GF.unwrapping)');
  change('const raw=t-last,dt=', 'const raw=last?t-last:16.67,dt=');
  change('render();miniMap(t);const away=', 'window.AB.beginFrame();render();miniMap(t);window.AB.endFrame(t,raw,performance.now()-c0);const away=');
  const dir=resolve(out,'village-ddalba');rmSync(join(dir,'ab-assets'),{recursive:true,force:true});mkdirSync(join(dir,'ab-assets'),{recursive:true});
  writeFileSync(join(dir,'avatar-ab.html'),s);
  for(const f of ['ab-control.js','ab-renderer.js','ab-outfit.js'])cpSync('avatar-ab/'+f,join(dir,f));
  const assetFiles={
    'body.glb':'chibi-avatar-rig/Chibi_CommonRig_v1.glb',
    'original-body.glb':'Meshy_AI_ChibiBaseBodyModel_20261229_image-to-3d-texture.glb',
    'strawberry.glb':'Meshy_AI_StrawberryWavyHairModel_20261229_generate.glb',
    'strawberry-pin.glb':'avatar-ab/strawberry-pin.glb',
    'bob.glb':'BrownBobHairModel.glb','twintails.glb':'PinkTwinTailsHairMode.glb',
    'hoodie.glb':'Meshy_AI_CreamHoodieModel_20261229_image-to-3d-texture.glb','dress.glb':'PurpleOverallDressMod.glb'
  };
  for(const profile of ['mobile','balanced'])for(const k of ['body','bob','strawberry','twintails','hoodie','dress'])assetFiles[profile+'-'+k+'.glb']='avatar-ab/'+profile+'/'+k+'.glb';
  const manifest={};
  for(const [dest,file] of Object.entries(assetFiles)){
    const bytes=readFileSync(file),parts=[];
    for(let i=0;i<bytes.length;i+=16*1024*1024){
      const name=bytes.length<=16*1024*1024?dest:dest+'.part'+parts.length;
      writeFileSync(join(dir,'ab-assets',name),bytes.subarray(i,i+16*1024*1024));parts.push(name);
    }
    manifest[dest.replace(/\.glb$/,'')]={bytes:bytes.length,parts};
  }
  writeFileSync(join(dir,'ab-assets','manifest.json'),JSON.stringify(manifest));
}
if(process.argv[1]?.endsWith('generate.mjs'))generateAB(process.argv[2]||'dist');
