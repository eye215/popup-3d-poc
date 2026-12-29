// Local-only live capacity check. No browsers/DB, no writes to other users' sessions.
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const {setTimeout:delay}=require('node:timers/promises');
const native=globalThis.WebSocket;
globalThis.WebSocket=undefined;
const {Client}=require('@colyseus/sdk');
globalThis.WebSocket=native;
const port=Number(process.env.PORT||2568),hold=Number(process.env.HOLD_SECONDS||60);
assert.ok(Number.isInteger(port)&&port>0&&port<=65535,'Invalid PORT');
assert.ok(Number.isInteger(hold)&&hold>=1&&hold<=300,'HOLD_SECONDS must be 1–300');
const origin='http://127.0.0.1:'+port,endpoint='ws://127.0.0.1:'+port;
const sdk=new Client(endpoint,{fetchFn:(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(10000)})});
const rooms=[];const abort=new AbortController();let stopped=false;
function stop(){stopped=true;abort.abort()}
process.once('SIGINT',stop);process.once('SIGTERM',stop);
async function health(){const r=await fetch(origin+'/health',{signal:AbortSignal.timeout(5000)});assert.ok(r.ok,'Local server unavailable');return r.json()}
function summary(data){return data.channels.map(({channel,players,capacity})=>({채널:channel,접속:players,정원:capacity}))}
async function until(predicate){const end=Date.now()+5000;while(!stopped&&Date.now()<end){const h=await health();if(predicate(h))return h;await delay(50)}throw Error('Expected channel occupancy did not appear')}
async function join(i){
 const room=await sdk.joinOrCreate('village',{tab:randomBytes(16).toString('hex')});rooms.push(room);room.reconnection.enabled=false;room.onMessage('*',()=>{});
 // A static avatar, not a database account. The existing map can render it.
 const name='테스트'+String(i).padStart(2,'0');
 room.send('move',{p:[(i%10-4.5)*.8,13+Math.floor(i/10)*.8,0,0,0],l:[...Array(20).fill(0),name],g:[0,0],b:0,d:0});
 return room;
}
(async()=>{
 let start;
 try{
  const initial=await health();
  assert.equal(initial.capacity,50,'Set capacity to 50 in the local admin page first');
  assert.equal(initial.channels.length,1,'Run with only channel 1 active before the test');
  const first=initial.channels[0];assert.equal(first.channel,1);assert.ok(first.players<50,'Channel 1 already full');
  const bots=50-first.players;start=initial.players;
  console.log(`Existing ${first.players} + ${bots} test connections = 50`);
  const results=await Promise.allSettled(Array.from({length:bots},(_,i)=>join(i+1)));
  const rejected=results.filter(r=>r.status==='rejected');if(rejected.length)throw rejected[0].reason;
  assert.ok(rooms.every(r=>r.roomId===first.room),'Unexpected room allocation before 50');
  console.table(summary(await until(h=>h.players===50&&h.channels[0].players===50)));
  console.log('50 connections in channel 1: PASS');
  if(stopped)return;
  await delay(1500);
  const overflow=await join(bots+1);assert.notEqual(overflow.roomId,first.room);
  console.table(summary(await until(h=>h.players===51&&h.channels[0].players===50&&h.channels[1]?.players===1)));
  console.log(`51st connection in channel 2: PASS. Holding for ${hold}s; inspect the map/admin or press Ctrl+C.`);
  if(!stopped)await delay(hold*1000,undefined,{signal:abort.signal}).catch(e=>{if(e.name!=='AbortError')throw e});
 }catch(e){console.error(e.message);process.exitCode=1}
 finally{
  await Promise.allSettled(rooms.map(r=>r.leave()));
  if(start!==undefined){try{console.log('Test connections closed.');console.table(summary(await health()))}catch{}}
 }
})();
