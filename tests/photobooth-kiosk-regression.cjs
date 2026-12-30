// Node-only regression of the real camera/AI lifecycle and file-share control paths.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('public/jjim/photobooth/booth.js','utf8');
const cut=(from,to)=>src.slice(src.indexOf(from),src.indexOf(to));
(async()=>{
  const elements={'#camera-retry':{},'#shutter':{},'#capture-help':{}};
  const ctx={stage:null,cameraEpoch:0,connecting:false,document:{hidden:false},app:{dataset:{screen:'booth'}},
    state:{stream:null,mode:'with',cameraError:null,tracking:false,tracker:null},ownLook:'',defaultLook:'look',
    room:{host:true},validLook:()=>false,$:k=>elements[k],loading(){},applyLayers(){},shapeStage(){},startLoop(){},
    updateShutter(){},toast(){},resumeTracking(){},console:{warn(){}},
    startCamera:async()=>{ctx.state.stream={};ctx.events.push('camera');},events:[],
    getStage:async()=>{ctx.events.push('studio');throw Error('no renderer');},
    ensureCutter:async()=>true,setTracking:async()=>{ctx.events.push('tracking');ctx.state.tracking=true;ctx.state.tracker={stop(){}};}
  };
  vm.createContext(ctx);vm.runInContext(cut('async function connectAI()','async function startCamera('),ctx);
  await ctx.connectAI();assert.deepEqual(ctx.events,['camera','studio']);assert.equal(elements['#camera-retry'].hidden,false);assert.equal(ctx.connecting,false);assert.equal(ctx.state.tracking,false);
  ctx.getStage=async()=>{ctx.events.push('studio retry');ctx.stage={getLook:()=>'',setLook(){},placement:{}};};
  await ctx.connectAI();assert.equal(ctx.state.cameraError,null);assert.equal(ctx.state.tracking,true);assert.equal(elements['#camera-retry'].hidden,true);assert.equal(ctx.connecting,false);
  assert.deepEqual(ctx.events,['camera','studio','studio retry','tracking']);
  const share={navigator:{},console:{warn(){}}};vm.createContext(share);
  vm.runInContext(cut('async function shareFile(file)','function downloadFile('),share);
  const file={name:'test.jpg'};assert.equal(await share.shareFile(file),false);
  share.navigator={canShare:()=>true,share:async({files})=>assert.equal(files[0],file)};
  assert.equal(await share.shareFile(file),true);
  share.navigator.share=async()=>{throw Object.assign(Error(),{name:'AbortError'});};assert.equal(await share.shareFile(file),true);
  share.navigator.share=async()=>{throw Error('unsupported');};assert.equal(await share.shareFile(file),false);
  console.log('PASS camera before renderer, recoverable renderer failure, AI auto-start, file share success/cancel/fallback');
})().catch(error=>{console.error(error);process.exitCode=1;});
