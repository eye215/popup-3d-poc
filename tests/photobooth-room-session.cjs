const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{EventEmitter}=require('node:events'),{webcrypto}=require('node:crypto');
// Exercise the actual PeerJS room state machine with deterministic local connections.
// This verifies admission/ready/disconnection, not a public WebRTC relay or camera.
const peers=new Map();
class Connection extends EventEmitter {
  constructor(peer){super();this.peer=peer;this.open=false;this.dataChannel={bufferedAmount:0};}
  send(m){if(this.open)queueMicrotask(()=>{if(this.other.open)this.other.emit('data',m);});}
  close(){if(!this.open)return;this.open=false;this.other.open=false;this.emit('close');this.other.emit('close');}
}
class Peer extends EventEmitter{
  constructor(id){super();this.id=id;this.connections=[];peers.set(id,this);queueMicrotask(()=>this.emit('open',id));}
  connect(id){const target=peers.get(id);if(!target)throw Error('no peer');const a=new Connection(id),b=new Connection(this.id);a.other=b;b.other=a;this.connections.push(a);target.connections.push(b);queueMicrotask(()=>{target.emit('connection',b);a.open=b.open=true;b.emit('open');a.emit('open');});return a;}
  destroy(){this.destroyed=true;peers.delete(this.id);for(const c of this.connections)c.close();}
}
let src=fs.readFileSync('public/jjim/photobooth/room.js','utf8');
const a=src.indexOf('function loadPeer()'),b=src.indexOf('const within',a);
src=src.slice(0,a)+'function loadPeer(){return Promise.resolve(Peer);}\n'+src.slice(b);
src=src.replace(/export /g,'')+'\nthis.createRoom=createRoom;';
const timers=new Set();
const ctx={Peer,window:{},crypto:webcrypto,Uint8Array,Map,Set,Date,console:{warn(){}},setTimeout(fn,ms){const t=setTimeout(fn,ms);timers.add(t);return t;}};
vm.createContext(ctx);vm.runInContext(src,ctx);
const events=[],make=()=>ctx.createRoom({onChange(){},onMessage(from,m){events.push([from,m.t]);},onClosed(){}});
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const host=make();await host.open();assert.ok(host.code);host.setReady(true);
 host.busy=true;
 const a=make();await a.join(host.code);await tick();assert.equal(host.members.length,2);assert.equal(a.code,host.code);assert.equal(host.members[1].ready,false);
 a.setReady(true);await tick();assert.equal(host.members[1].ready,true);
 const b=make(),c=make(),d=make();await b.join(host.code);await c.join(host.code);await d.join(host.code);await tick();
 assert.equal(host.members.length,4);assert.equal(d.code,'');
 a.leave();await tick();assert.equal(host.members.length,3);assert.ok(events.some(([id,t])=>t==='gone'));
 // The busy host stays open, keeps the completed session and can admit a replacement.
 await d.join(host.code);await tick();assert.equal(host.members.length,4);assert.equal(d.code,host.code);
 host.leave();await tick();assert.equal(b.code,'');assert.equal(c.code,'');assert.equal(d.code,'');
 console.log('PASS: actual room protocol admits guests while host is busy, max 4, ready changes, departure and replacement, host close.');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{for(const t of timers)clearTimeout(t);});
