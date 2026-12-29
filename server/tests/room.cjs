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


test('automatic channels, concurrent capacity, isolation, reuse and cross-room replacement',async t=>{
 const pair=await require('./isolated.cjs')({CHANNEL_CAPACITY:'2'});
 t.after(pair.close);
 const sdk=new Client(pair.endpoint);
 const health=async()=> (await (await fetch(pair.url+'/health')).json());
 const occupancy=async()=> (await health()).channels.map(r=>[r.channel,r.players]);
 async function waitHealth(predicate,ms=6000){
  const start=Date.now();
  while(!predicate(await health())){
   if(Date.now()-start>ms)throw Error('Timed out waiting for channel health');
   await delay(30);
  }
 }
 async function join(tab=token()){
  const room=await sdk.joinOrCreate('village',{tab});
  room.reconnection.enabled=false;
  const log={room,tab,channel:undefined,count:undefined,snapshot:undefined,deltas:[],gone:[],left:undefined};
  room.onMessage('*',(type,data)=>{
   if(type==='channel')log.channel=data;
   if(type==='count')log.count=data;
   if(type==='snapshot')log.snapshot=data;
   if(type==='delta')log.deltas.push(...data);
   if(type==='gone')log.gone.push(data);
  });
  room.onLeave(code=>log.left=code);
  await until(()=>log.channel&&log.snapshot);
  return log;
 }
 assert.deepEqual(await occupancy(),[[1,0]]);
 // The publicly proxied matcher rejects malformed tab keys before allocating a room.
 const invalid=await fetch(pair.url+'/matchmake/joinOrCreate/village',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tab:'invalid'})});
 const error=await invalid.json();
 assert.ok(error.error||!invalid.ok);
 assert.deepEqual(await occupancy(),[[1,0]]);
 assert.equal((await fetch(pair.url+'/matchmake/create/village',{method:'POST'})).status,404);
 const connections=await Promise.all(Array.from({length:7},()=>join()));
 const byChannel=n=>connections.filter(c=>c.channel.number===n);
 assert.deepEqual(await occupancy(),[[1,2],[2,2],[3,2],[4,1]]);
 assert.ok(connections.every(c=>c.channel.capacity===2));
 const [a,b]=byChannel(1),[c,d]=byChannel(2),[e,f]=byChannel(3),[g]=byChannel(4);
 assert.equal(a.room.roomId,b.room.roomId);
 assert.equal(new Set(connections.map(c=>c.room.roomId)).size,4);
 a.room.send('move',state);
 await until(()=>b.deltas.some(([id])=>id===a.room.sessionId));
 await delay(150);
 assert.ok([c,d,e,f,g].every(peer=>!peer.deltas.length));
 // Vacancies in channel 1 and 2: the next user goes to the lowest channel.
 await b.room.leave();await d.room.leave();
 await waitHealth(h=>h.channels[0].players===1&&h.channels[1].players===1);
 const next=await join();
 assert.equal(next.channel.number,1);
 assert.deepEqual(next.snapshot,[[a.room.sessionId,state]]);
 const next2=await join();assert.equal(next2.channel.number,2);
 // A refresh while that channel is full must not leave a ghost in the old channel.
 const replacement=await join(a.tab);
 await until(()=>a.left===4003&&next.gone.includes(a.room.sessionId));
 assert.equal(replacement.channel.number,4);
 assert.equal(replacement.room.roomId,g.room.roomId);
 assert.deepEqual(replacement.snapshot,[]);
 await waitHealth(h=>h.players===7);
 await e.room.leave();await f.room.leave();
 await waitHealth(h=>!h.channels.some(r=>r.channel===3));
 // Channel numbers are stable for remaining players. Lowest free number is recycled only when needed.
 const fill=await join();assert.equal(fill.channel.number,1);
 const recycled=await join();assert.equal(recycled.channel.number,3);
 assert.notEqual(recycled.room.roomId,e.room.roomId);
 await Promise.all([next,next2,c,g,replacement,fill,recycled].map(x=>x.room.leave()));
 await waitHealth(h=>h.channels.length===1&&h.channels[0].players===0);
 assert.deepEqual(await occupancy(),[[1,0]]);
 const again=await join();assert.equal(again.channel.number,1);
 await again.room.leave();
});


test('local admin changes capacity without disconnecting live clients',async t=>{
 const pair=await require('./isolated.cjs')({NODE_ENV:'development',CHANNEL_ADMIN:'1',CHANNEL_CAPACITY:'2'});
 t.after(pair.close);
 const base=pair.endpoint.replace(/^ws/,'http'),url=base+'/admin/channels',api=url+'/api';
 const auth={Authorization:'Bearer '+pair.adminToken};
 const status=async()=> (await (await fetch(api,{headers:auth})).json());
 async function change(capacity,headers={}){
  return fetch(api,{method:'POST',headers:{...auth,Origin:base,'Content-Type':'application/json',...headers},body:JSON.stringify({capacity})});
 }
 const html=await (await fetch(url)).text();
 assert.match(html,/채널 관리/);assert.ok(!html.includes(pair.adminToken));
 assert.equal((await fetch(pair.url+'/admin/channels/api',{headers:auth})).status,404);
 assert.equal((await fetch(api)).status,401);
 assert.equal((await change(4,{Authorization:'Bearer wrong'})).status,401);
 assert.equal((await change(4,{Origin:'https://other.example'})).status,403);
 assert.equal((await change('3')).status,400);
 assert.equal((await status()).capacity,2);
 const sdk=new Client(pair.endpoint);
 async function join(){
  const room=await sdk.joinOrCreate('village',{tab:token()});room.reconnection.enabled=false;
  const info={room,channel:undefined,left:undefined};room.onMessage('channel',v=>info.channel=v);room.onLeave(code=>info.left=code);
  await until(()=>info.channel);return info;
 }
 const a=await join(),b=await join();
 assert.equal(a.room.roomId,b.room.roomId);
 const smaller=await change(1);assert.equal(smaller.status,200);assert.equal((await smaller.json()).capacity,1);
 assert.deepEqual((await status()).channels.map(r=>[r.channel,r.players,r.capacity,r.accepting]),[[1,2,1,false]]);
 const c=await join();assert.equal(c.channel.number,2);
 assert.equal(a.left,undefined);assert.equal(b.left,undefined);
 await b.room.leave();
 const d=await join();assert.equal(d.channel.number,3); // channel 1 still equals the lowered capacity
 const larger=await change(4);assert.equal(larger.status,200);assert.equal((await larger.json()).capacity,4);
 const e=await join();assert.equal(e.channel.number,1);assert.equal(e.room.roomId,a.room.roomId);
 assert.equal(a.left,undefined);assert.equal(c.left,undefined);assert.equal(d.left,undefined);
 assert.ok((await status()).channels.every(room=>room.capacity===4));
 await Promise.all([a,c,d,e].map(x=>x.room.leave()));
});

test('invitation URL allocation through web proxy and actual sockets',async t=>{
 const pair=await require('./isolated.cjs')({CHANNEL_CAPACITY:'2'});
 t.after(pair.close);
 const sdk=new Client(pair.url.replace(/^http/,'ws'),{headers:{Origin:pair.url}});
 async function join(channel){
  let room,outcome;
  if(channel===undefined)room=await sdk.joinOrCreate('village',{tab:token()});
  else{
   const res=await fetch(pair.url+'/channels/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tab:token(),channel})});
   assert.equal(res.status,200);
   const data=await res.json();outcome=data.outcome;
   room=await sdk.consumeSeatReservation(data.seat);
  }
  room.reconnection.enabled=false;
  const log={room,outcome,channel:undefined};room.onMessage('channel',v=>log.channel=v.number);room.onMessage('snapshot',()=>{});room.onMessage('count',()=>{});
  await until(()=>log.channel);return log;
 }
 const invalid=await fetch(pair.url+'/channels/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tab:token(),channel:'2'})});
 assert.equal(invalid.status,400);
 const a=await join(),b=await join(),c=await join();assert.equal(c.channel,2);
 await b.room.leave();
 const d=await join(2);assert.equal(d.outcome,'joined');assert.equal(d.channel,2);assert.equal(d.room.roomId,c.room.roomId);
 const e=await join(2);assert.equal(e.outcome,'full');assert.equal(e.channel,1);
 const f=await join(999);assert.equal(f.outcome,'missing');assert.equal(f.channel,3);
 await Promise.all([a,c,d,e,f].map(x=>x.room.leave()));
});

test('only the original live inviter receives one overflow event per actual guest',async t=>{
 const pair=await require('./isolated.cjs')({CHANNEL_CAPACITY:'2'});
 t.after(pair.close);
 const sdk=new Client(pair.url.replace(/^http/,'ws'),{headers:{Origin:pair.url}});
 async function reserve(channel,invite,tab=token()){
  const res=await fetch(pair.url+'/channels/join',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tab,channel,invite})});
  assert.equal(res.status,200);return res.json();
 }
 async function connect(room,tab,outcome){
  room.reconnection.enabled=false;
  const info={room,tab,outcome,channel:undefined,invite:undefined,notices:[]};
  room.onMessage('*',(type,data)=>{
   if(type==='channel')info.channel=data.number;
   if(type==='invite-token')info.invite=data;
   if(type==='invite-overflow')info.notices.push(data);
  });
  await until(()=>info.channel&&info.invite);return info;
 }
 async function normal(tab=token(),extra={}){return connect(await sdk.joinOrCreate('village',{tab,...extra}),tab)}
 async function guest(channel,invite,tab=token()){
  const {seat,outcome}=await reserve(channel,invite,tab);
  return connect(await sdk.consumeSeatReservation(seat),tab,outcome);
 }
 const a=await normal(),b=await guest(1,a.invite);
 assert.equal(b.outcome,'joined');assert.equal(b.channel,1);assert.equal(a.notices.length,0);
 const guestTab=token();
 const waiting=await reserve(1,a.invite,guestTab);
 assert.equal(waiting.outcome,'full');
 await delay(100);assert.equal(a.notices.length,0,'unconsumed reservation must not notify');
 const c=await connect(await sdk.consumeSeatReservation(waiting.seat),guestTab,waiting.outcome);
 await until(()=>a.notices.length===1);
 assert.deepEqual(a.notices,[{requested:1,assigned:2}]);assert.deepEqual(b.notices,[]);
 // Reloading the same tab must not send a duplicate notification.
 const replacement=await guest(1,a.invite,guestTab);
 await delay(100);assert.equal(a.notices.length,1);
 // A second distinct guest generates its own event, even for the same share link.
 const d=await guest(1,a.invite);
 await until(()=>a.notices.length===2);
 assert.deepEqual(a.notices[1],{requested:1,assigned:d.channel});assert.deepEqual(b.notices,[]);
 // A different channel, unknown reference, or raw join request cannot spoof an alert.
 const e=await guest(1,'f'.repeat(36));
 const f=await normal(token(),{invite:a.invite,requested:1,outcome:'full'});
 const g=await guest(2,a.invite);
 await delay(120);assert.equal(a.notices.length,2);assert.equal(b.notices.length,0);
 const old=a.invite;await a.room.leave();
 // An expired invitation is still a normal channel preference, not a sender credential.
 const h=await guest(1,old);assert.equal(h.channel,1);
 const i=await guest(1,old);assert.equal(i.outcome,'full');
 assert.deepEqual(b.notices,[]);assert.deepEqual(h.notices,[]);
 await Promise.all([b,replacement,d,e,f,g,h,i].map(x=>x.room.leave()));
});
