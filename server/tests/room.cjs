// The production-mode pair is private and disposable. No Supabase requests.
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {setTimeout:delay}=require('node:timers/promises');
const {randomBytes}=require('node:crypto');
// Use the SDK's node ws transport so the test can suspend its own TCP stream.
const native=globalThis.WebSocket;
globalThis.WebSocket=undefined;
const {Client}=require('@colyseus/sdk');
globalThis.WebSocket=native;
const state={p:[1,2,0,0,0],g:[0,0],l:[...Array(20).fill(0),'딸기'],b:0,d:0};
const token=()=>randomBytes(16).toString('hex');
async function until(condition,ms=3000){
 const start=Date.now();
 while(!condition()){
  if(Date.now()-start>ms)throw Error('Timed out waiting for room event');
  await delay(25);
 }
}
test('snapshot, tab replacement, deltas, validation, traffic limit and stale peers',async t=>{
 process.env.NODE_ENV='production';
 const pair=await require('./isolated.cjs')();
 t.after(pair.close);
 const script=await (await fetch(pair.url+'/client.js')).text();
 assert.ok(script.length>1000&&!script.includes('village-net'));
 assert.equal((await fetch(pair.url+'/.env.local')).status,404);
 assert.equal((await fetch(pair.url+'/health',{headers:{origin:'https://example.com'}})).status,403);
 const sdk=new Client(pair.endpoint);
 async function join(tab=token()){
  const room=await sdk.join('village',{tab});
  room.reconnection.enabled=false;
  const log={room,gone:[],deltas:[],left:undefined,snapshot:undefined};
  room.onMessage('*',(type,data)=>{
   if(type==='gone')log.gone.push(data);
   if(type==='delta')log.deltas.push(...data);
   if(type==='snapshot')log.snapshot=data;
  });
  room.onLeave(code=>log.left=code);
  return log;
 }
 const tab=token(),a=await join(tab);
 a.room.send('move',state);
 await until(()=>a.deltas.length===1);
 const b=await join();
 await until(()=>b.snapshot);
 assert.deepEqual(b.snapshot,[[a.room.sessionId,state]]);
 a.room.send('move',{...state,p:[2,3,1,2,1]});
 await until(()=>b.deltas.length===1);
 assert.equal(b.deltas[0][1].l,undefined);
 const replacement=await join(tab);
 await until(()=>replacement.snapshot&&a.left&&b.gone.includes(a.room.sessionId));
 assert.equal(a.left,4003);
 assert.deepEqual(replacement.snapshot,[]);
 replacement.room.send('move',{...state,p:[1000,0,0,0,0]});
 await until(()=>replacement.left);
 assert.equal(replacement.left,4002);
 const flood=await join();
 for(let i=0;i<45;i++)flood.room.send('move',state);
 await until(()=>flood.left);
 const count=async()=> (await (await fetch(pair.url+'/health')).json()).players;
 assert.equal(await count(),1);
 // Suspend this test's own socket, so it cannot reply to transport heartbeats.
 const silent=await join();
 silent.room.send('move',state);
 await until(()=>b.deltas.some(([id])=>id===silent.room.sessionId));
 const ws=silent.room.connection.transport.ws;
 const controller=ws._socket;
 controller.pause();
 try{await until(()=>b.gone.includes(silent.room.sessionId),16000)}
 finally{controller.resume()}
 assert.equal(await count(),1);
 await b.room.leave();
});
