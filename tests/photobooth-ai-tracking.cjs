// Exercise production retarget math and tracker scheduling with synthetic camera frames.
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const path = 'public/jjim/photobooth/';
const load = file => fs.readFileSync(path + file, 'utf8');
(async () => {
  const { OneEuro, createRetargeter, createCameraPlacement, followCameraSlot, softScaleLimit } = await import('data:text/javascript;base64,' + Buffer.from(load('retarget.js')).toString('base64'));
  const f = new OneEuro(1.25, 1.5, 1, .03);
  assert.equal(f.filter(0, 0), 0);
  for (let i = 1; i <= 60; i++) assert.equal(f.filter(i % 2 ? .02 : -.02, i / 30), 0);
  assert.equal(f.filter(NaN, 2.1), 0);
  assert.equal(f.filter(1, 2), 0, 'duplicate timestamp cannot reset filter');
  let v;
  for (let i = 1; i <= 12; i++) v = f.filter(.8, 2 + i / 30);
  assert.ok(v > .65 && v < .81, 'intentional movement tracks promptly');
  const limits = { yaw: 1, pitch: 1, roll: 1, spineRoll: .5, spineYaw: .7, minArmZ: -.3, maxBend: 2.5, maxArmUp: .8 };
  const r = createRetargeter({ bones: { limits } });
  const point = (x,y,z=0,v=1) => ({x,y,z,v});
  const world = Array.from({length:33}, () => point(0,0));
  Object.assign(world, {11:point(.18,-.3),12:point(-.18,-.3),13:point(.23,-.05),14:point(-.23,-.05),15:point(.23,.18),16:point(-.23,.18)});
  const image = world.map(p => ({x:p.x+.5,y:p.y+.5,v:p.v}));
  const pose = {world,image};
  const face = {yaw:.2,pitch:.1,roll:.1,blinkL:0,blinkR:0,pucker:0,pout:0,jaw:0,smile:0,lookX:0,lookY:0};
  const first = r.solve({pose,face},{now:1});
  assert.ok(first.arms.every(Boolean) && first.head && first.spine);
  const missing = r.solve({}, {now:1.3});
  assert.deepEqual(missing.arms,first.arms); assert.deepEqual(missing.head,first.head);
  world[14] = point(100,100,100, .1);
  const occluded = r.solve({pose,face},{now:1.5});
  assert.deepEqual(occluded.arms[0],first.arms[0], 'low confidence arm holds');
  assert.equal(r.solve({}, {now:2.6}).arms[0],null, 'long loss releases to rest');
  world[14] = point(-.23,-.05); face.yaw = -.4;
  const reacquired = r.solve({pose,face},{now:2.7});
  assert.ok(reacquired.head.yaw > -.2 && reacquired.head.yaw < .4, 'recovery blends, not snap');
  // Absolute face occupancy (including a close first detection), not a relative startup anchor.
  const follow=createCameraPlacement();
  const faceAt=(x,y,w,h=w*1.3)=>({face:{box:{cx:x,cy:y,w,h}}});
  let t=0;
  function drive(person,fresh='face',mirror=true,n=24,aspect=1,stageAspect=1){
    let m;for(let i=0;i<n;i++){t+=.05;follow.observe(person,{fresh,mirror,now:t,aspect,stageAspect});m=follow.advance(.05);}return m;
  }
  let m=drive(faceAt(.5,.42,.2));assert.ok(m.scale>1.45&&m.scale<1.6);assert.ok(Math.abs(m.headY-.42)<.01);
  const stationary=m;for(let i=0;i<40;i++)drive(faceAt(.5+(i%2?.003:-.003),.42,.2+(i%2?.001:-.001)),'face',true,1);
  m=follow.advance(.1);assert.ok(Math.abs(m.x)<.015&&Math.abs(m.scale-stationary.scale)<.04);
  m=drive(faceAt(.3,.57,.34));assert.ok(m.x>.35&&m.headY>.55&&m.scale>2.4,'near face must fill frame');
  const near=m; m=drive(faceAt(.7,.3,.13));assert.ok(m.x<-.35&&m.headY<.32&&m.scale<1.1,'recede, move left and up');
  const far=m; for(let i=0;i<20;i++){t+=.05;follow.observe(null,{fresh:'face',now:t});m=follow.advance(.05);}
  assert.ok(Math.abs(m.scale-far.scale)<.04,'missing detection holds size');
  const poseAt=(x,y,w)=>({pose:{image:Array.from({length:33},(_,i)=>({x:i===11?x-w/2:i===12?x+w/2:x,y,v:1}))}});
  const before=m; m=drive(poseAt(.5,.5,.25),'pose',true,1);assert.ok(Math.abs(m.scale-before.scale)<.25,'source change is eased');
  m=drive(poseAt(.4,.5,.45),'pose');assert.ok(m.scale>before.scale*1.5,'pose fallback tracks distance');
  follow.reset();m=drive(faceAt(.5,.5,.40,.65),'face',false,1);assert.ok(m.scale>=3.5,'close on first detection, without calibration');
  follow.reset();m=drive(faceAt(.7,.5,.3),'face',false);assert.ok(m.x>.35,'nonmirror right');
  follow.reset();m=drive(faceAt(.5,.5,.2,.25),'face',true,1,.75,1);assert.ok(m.scale>1.8,'match camera cover crop');
  const manual={x:.25,y:.13,scale:.8},slot={x:.1,y:0,scale:.65},combined=followCameraSlot(slot,near,2);
  assert.equal(combined.x,slot.x+near.x/2);assert.equal(combined.scale,slot.scale*softScaleLimit(near.scale,1.65));
  assert.equal(followCameraSlot(slot,near).headY,near.headY);
  assert.deepEqual(manual,{x:.25,y:.13,scale:.8},'manual placement unchanged by AI');
  console.log('PASS: absolute face occupancy, first-frame closeup, cover crop, XY, occlusion, group bounds and manual offsets');
  // Renderer safety is independent of the raw tracking target. The actual
  // automatic head envelope stays within the aperture at extreme distances.
  const stageSrc=load('village-stage.js');
  const fitSrc=stageSrc.slice(stageSrc.indexOf('export function safeActorFraming'),stageSrc.indexOf('// The map owns')).replace('export ','');
  const fit=new Function('softScaleLimit',fitSrc+';return safeActorFraming;')(softScaleLimit);
  for(const aspect of [.72,1,1.34,1.65])for(const headY of [.12,.5,.88])for(const x of [-.92,0,.92])for(const scale of [.48,1,3.6]){
    const half=Math.max(1.46,1.05/aspect),width=half*aspect,eye=.99;
    const f=fit({x,y:0,scale,headY},{x:0,y:0,scale:1},aspect,half,eye);
    const y=f.y+1.35*f.scale-eye;
    assert.ok(Math.abs(f.x)+.62*f.scale<width,'head horizontal fit');
    assert.ok(Math.abs(y)+.62*f.scale<half,'head vertical fit');
    assert.ok(f.scale<=scale,'automatic fit cannot increase tracking scale');
  }
  for(const aspect of [.72,1,1.34,1.65]){
    const half=Math.max(1.46,1.05/aspect);
    const rendered=[.6,1.2,2.0,2.7,3.6].map(scale=>fit({x:0,y:0,scale,headY:.45},{x:0,y:0,scale:1},aspect,half,.99).scale);
    assert.ok(rendered.every((scale,i)=>!i||scale>rendered[i-1]),'distance remains visible through close safe framing');
    assert.ok(rendered[4]>rendered[0]*1.8,'visible near/far scale separation');
  }
  const base=fit({x:0,y:0,scale:1},{x:0,y:0,scale:1},1,1.46,.99);
  const moved=fit({x:0,y:0,scale:1},{x:.2,y:.1,scale:1.2},1,1.46,.99);
  assert.ok(moved.x>base.x&&moved.scale>base.scale);
  assert.ok(moved.y+1.35*moved.scale>base.y+1.35*base.scale,'manual head offset preserved');
  console.log('PASS: automatic head safe bounds for 108 combinations, manual placement independent');
  // Execute the actual scheduler with fake MediaPipe tasks and deterministic time.
  let now=0, pending, calls=[], output=[], taskOptions=[];
  const video={currentTime:0,readyState:2,videoWidth:640,videoHeight:480};
  const task = kind => ({createFromOptions:async (_,opts) => {
    taskOptions.push(opts);
    return {detectForVideo(){calls.push(kind); now+=5; return {};},recognizeForVideo(){calls.push(kind); now+=5;return {};},close(){}};
  }});
  const vision={FilesetResolver:{forVisionTasks:async()=>({})}, FaceLandmarker:task('face'), PoseLandmarker:task('pose'), GestureRecognizer:task('hands')};
  const src=load('tracker.js').replace("new URL('../vendor/mediapipe/', import.meta.url).href","'local/'").replace("await import('../vendor/mediapipe/vision_bundle.mjs')","fakeVision").replace(/export /g,'');
  const ctx={fakeVision:vision,window:{fetch:()=>{}},navigator:{},performance:{now:()=>now},setTimeout:fn=>{pending=fn;return 1;},clearTimeout:()=>{pending=null;},console};
  vm.createContext(ctx); vm.runInContext(src+'\nthis.createTracker=createTracker;',ctx);
  const tracker=await ctx.createTracker({people:1,face:true,pose:true,hands:true});
  tracker.start(video,x=>output.push(x.fresh));
  assert.deepEqual(calls,['pose']);
  now+=33; pending(); assert.equal(calls.length,1,'same decoded frame skipped');
  for(let i=1;i<=5;i++){ video.currentTime=i/30; now+=33; pending(); }
  assert.deepEqual(calls,['pose','face','hands','pose','face','hands']);
  assert.deepEqual(output,calls); assert.equal(taskOptions[0].numFaces,1); assert.equal(taskOptions[1].numPoses,1);
  tracker.stop(); assert.equal(pending,null); assert.equal(tracker.latest.people.length,0);
  const booth=load('booth.js');
  assert.match(booth,/hands: true, people: state\.friends \? 1 : MAX_ACTORS/);
  assert.match(booth,/state\.pose === 'auto' \? \{ \.\.\.manual, free: true \}/);
  assert.match(booth,/fpsAcc \+= elapsed/);
  assert.match(booth,/video\.currentTime !== cutVideoTime/);
  assert.match(booth,/gestureCandidateSince/);
  const model4=await ctx.createTracker({people:4,face:true,pose:true,hands:true});
  assert.equal(taskOptions.at(-3).numFaces,4);assert.equal(taskOptions.at(-2).numPoses,4);assert.equal(taskOptions.at(-1).numHands,8);model4.close();
  console.log('PASS: stationary dead zone, recovery, staggered inference, one/four-person model configuration, FPS and cutout guard');
  const {groupPeople,createPersonTracks}=await import('../public/jjim/photobooth/tracker.js');
  const person=(x,y=.35,size=.12)=>({x,y,size,face:{box:{cx:x,cy:y,w:size,h:size*1.3}}});
  const p=(x,wristX)=>({image:Array.from({length:33},(_,i)=>({x:i===15?wristX:x,y:i===15?.65:.35,v:1}))});
  const faceA=person(.2).face,faceB=person(.8).face,poseA=p(.2,.72),poseB=p(.8,.28);
  const hand={points:[{x:.72,y:.65}]};
  const grouped=groupPeople([faceB,faceA],[poseA,poseB],[hand]);
  assert.equal(grouped.length,2);assert.equal(grouped[0].face,faceA);assert.equal(grouped[0].hands[0],hand);assert.equal(grouped[1].face,faceB);
  const ids=createPersonTracks(4);let a=ids.update([person(.2),person(.8)],0);const left=a[0].id;
  a=ids.update([person(.75),person(.25)],.1);const right=a[1].id;assert.equal(a.length,2);
  for(let n=2;n<=9;n++){a=ids.update([person(.8-n*.065),person(.2+n*.065)],n*.1);}
  assert.equal(a[0].id,left);assert.equal(a[1].id,right);assert.ok(a[0].person.x>a[1].person.x,'IDs follow crossing spatial trajectories');
  a=ids.update([person(.79)],1);assert.equal(a.length,2,'short missed detections held');
  a=ids.update([person(.79)],2);assert.equal(a.length,1,'expired track removed');
  const four=createPersonTracks(4);four.update([.1,.35,.65,.9].map(x=>person(x)),0);assert.equal(four.update([.1,.35,.65,.9].map(x=>person(x)),.1).length,4);
  // Knee and ankle motion survives shoulder occlusion and is released on loss.
  const lower=Array.from({length:33},()=>point(0,0,0,0));
  Object.assign(lower,{23:point(.15,0),25:point(.16,.25,-.12),27:point(.2,.49,-.03),24:point(-.15,0),26:point(-.15,.26),28:point(-.15,.52)});
  const lr=createRetargeter({bones:{limits}});const body={world:lower,image:lower.map(p=>({...p,x:p.x+.5,y:p.y+.4}))};
  assert.ok(lr.solve({pose:body},{now:1}).legs.every(Boolean));
  assert.ok(lr.solve({},{now:1.2}).legs.every(Boolean));
  assert.deepEqual(lr.solve({},{now:3}).legs,[null,null]);
  console.log('PASS: multi-person face/pose/wrist matching, spatial IDs crossing/occlusion, four people, lower-body confidence/hold');
})().catch(e=>{console.error(e);process.exitCode=1;});

