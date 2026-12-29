import {Room,Server,matchMaker,type Client} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {registerProcess} from './process.js';
import {compact,parse,type Presence} from './protocol.js';

const host=process.env.HOST||'127.0.0.1';
const port=Number(process.env.PORT||2567);
const channel='ddalba3';
let active:Village|undefined;

class Village extends Room {
  private players=new Map<string,Presence>();
  private tabs=new Map<string,Client>();
  private dirty=new Map<string,Presence|undefined>();
  get online(){return this.tabs.size}
  onCreate(){
    if(active)throw Error('Single channel only');
    active=this;
    this.autoDispose=false;
    this.maxClients=60; // Current village renderer limit, not a capacity measurement.
    this.maxMessagesPerSecond=32;
    this.onMessage('move',(client,value)=>{
      const last=this.players.get(client.sessionId);
      const data=parse(value,last);
      if(!data){client.leave(4002,'invalid presence');return}
      if(!this.dirty.has(client.sessionId))this.dirty.set(client.sessionId,last);
      this.players.set(client.sessionId,data);
    });
    // Coalesce bursts to one update per player every 70 ms. No idle broadcasts.
    this.clock.setInterval(()=>{
      if(!this.dirty.size)return;
      this.broadcast('delta',Array.from(this.dirty,([id,last])=>[id,compact(this.players.get(id)!,last)]));
      this.dirty.clear();
    },70);
  }
  onJoin(client:Client,options:{tab?:string}){
    const tab=options?.tab;
    if(typeof tab!=='string'||!/^[a-f0-9]{32}$/.test(tab)){client.leave(4002);return}
    const prior=this.tabs.get(tab);
    this.tabs.set(tab,client);
    if(prior){
      this.removePlayer(prior);
      prior.leave(4003);
    }
    client.send('snapshot',Array.from(this.players));
    this.broadcast('count',this.tabs.size);
  }
  private removePlayer(client:Client){
    this.dirty.delete(client.sessionId);
    if(this.players.delete(client.sessionId))this.broadcast('gone',client.sessionId);
  }
  onLeave(client:Client){
    for(const [key,c] of this.tabs)if(c===client)this.tabs.delete(key);
    this.removePlayer(client);
    this.broadcast('count',this.tabs.size);
  }
  onDispose(){
    this.players.clear();this.tabs.clear();this.dirty.clear();
    if(active===this)active=undefined;
  }
}
const server=new Server({
  transport:new WebSocketTransport({maxPayload:4096,pingInterval:3000,pingMaxRetries:3}),
  express(app){
    app.get('/health',(_,res)=>res.status(active?200:503).json({
      ok:!!active,channel,room:active?.roomId,players:active?.online??0
    }));
  },
  greet:false,gracefullyShutdown:false
});
server.define('village',Village);
await server.listen(port,host);
await matchMaker.createRoom('village',{});
registerProcess('server',port);
console.log('Village ready',host,port);
let closing=false;
async function stop(){
  if(closing)return;
  closing=true;
  await server.gracefullyShutdown(false);
}
process.once('SIGINT',stop);
process.once('SIGTERM',stop);
