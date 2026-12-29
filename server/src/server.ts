import {Server,matchMaker} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {registerProcess} from './process.js';
import {createVillageChannels} from './village.js';

const host=process.env.HOST||'127.0.0.1';
const port=Number(process.env.PORT||2567);
const capacity=Number(process.env.CHANNEL_CAPACITY??60);
const {Village,list}=createVillageChannels(capacity);
let ready=false;

const server=new Server({
  transport:new WebSocketTransport({maxPayload:4096,pingInterval:3000,pingMaxRetries:3}),
  express(app){
    app.get('/health',(_,res)=>{
      const rooms=list();
      res.status(ready?200:503).json({ok:ready,channel:rooms[0]?.channel,room:rooms[0]?.room,
        players:rooms.reduce((sum,room)=>sum+room.players,0),capacity,channels:rooms});
    });
  },
  greet:false,gracefullyShutdown:false
});
server.define('village',Village).sortBy({channel:1});
await server.listen(port,host);
await matchMaker.createRoom('village',{});
ready=true;
registerProcess('server',port);
console.log('Village ready',host,port);
let closing=false;
async function stop(){
  if(closing)return;
  closing=true;ready=false;
  await server.gracefullyShutdown(false);
}
process.once('SIGINT',stop);
process.once('SIGTERM',stop);
