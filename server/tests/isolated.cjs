// Own the child processes we restart. Never signal an existing development server.
const {spawn}=require('node:child_process');
const {createServer}=require('node:net');
const {once}=require('node:events');
const {setTimeout:delay}=require('node:timers/promises');
async function reserve(){
 const server=createServer().listen(0,'127.0.0.1');
 await once(server,'listening');
 return server;
}
module.exports=async function isolated(overrides={}){
 const a=await reserve(),b=await reserve();
 const env={...process.env,...overrides,HOST:'127.0.0.1',PORT:String(a.address().port),WEB_PORT:String(b.address().port),LAN_IP:process.env.TEST_LAN||'off'};
 const url='http://127.0.0.1:'+env.WEB_PORT;
 a.close();b.close();
 let adminToken;
 function run(name){
  const capture=name==='server'&&env.CHANNEL_ADMIN==='1';
  const child=spawn(process.execPath,['--import','tsx','src/'+name+'.ts'],{stdio:capture?['ignore','pipe','inherit']:'inherit',env});
  if(capture){
   adminToken=undefined;
   let stdout='';
   child.stdout.on('data',chunk=>{
    // Do not print the test's ephemeral admin credential.
    stdout+=chunk.toString();
    const match=stdout.match(/Admin access code: ([a-f0-9]{48})/);
    if(match)adminToken=match[1];
    if(stdout.length>8192)stdout=stdout.slice(-8192);
   });
  }
  return child;
 }
 let server,web;
 async function stop(child){
  if(child&&child.exitCode===null&&!child.signalCode){
   const done=once(child,'exit');
   child.kill('SIGTERM');
   const timer=setTimeout(()=>child.kill('SIGKILL'),4000);
   await done;
   clearTimeout(timer);
  }
 }
 async function ready(){
  for(let i=0;i<100;i++){
   if((await fetch(url+'/health').catch(()=>null))?.ok)return;
   await delay(100);
  }
  throw Error('Test pair unavailable');
 }
 const close=()=>Promise.all([stop(web),stop(server)]);
 try{
  server=run('server');web=run('web');await ready();
  if(env.CHANNEL_ADMIN==='1'&&env.NODE_ENV!=='production'){
   for(let i=0;i<20&&!adminToken;i++)await delay(50);
   if(!adminToken)throw Error('Test admin unavailable');
  }
  return {url,adminToken,endpoint:'ws://127.0.0.1:'+env.PORT,close,stop:()=>stop(server),start:async()=>{server=run('server');await ready()}};
 }catch(e){await close();throw e}
};
