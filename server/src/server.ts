import {Server,matchMaker} from '@colyseus/core';
import {WebSocketTransport} from '@colyseus/ws-transport';
import {registerProcess} from './process.js';
import {createVillageChannels,validTab} from './village.js';
import {CHANNEL_JOIN_PATH,validChannel} from './channel-invite.js';
import express from 'express';
import {channelAdmin,ADMIN_PATH} from './channel-admin.js';

const host=process.env.HOST||'127.0.0.1';
const port=Number(process.env.PORT||2567);
const capacity=Number(process.env.CHANNEL_CAPACITY??60);
const channels=createVillageChannels(capacity);
const {Village,list}=channels;
const adminEnabled=process.env.CHANNEL_ADMIN==='1'&&process.env.NODE_ENV!=='production'&&host==='127.0.0.1';
let adminCode:string|undefined;
let ready=false;

const server=new Server({
  transport:new WebSocketTransport({maxPayload:4096,pingInterval:3000,pingMaxRetries:3}),
  express(app){
    app.get('/health',(_,res)=>{
      const rooms=list();
      res.status(ready?200:503).json({ok:ready,channel:rooms[0]?.channel,room:rooms[0]?.room,
        players:rooms.reduce((sum,room)=>sum+room.players,0),capacity:channels.capacity,channels:rooms});
    });
    app.post(CHANNEL_JOIN_PATH,express.json({limit:'1kb'}),async(req,res)=>{
      res.set('Cache-Control','no-store');
      if(!ready){res.status(503).json({error:'server not ready'});return}
      const {tab,channel,invite}=req.body||{};
      if(!validTab(tab)||!validChannel(channel)){res.status(400).json({error:'invalid channel request'});return}
      try{res.json(await channels.joinPreferred(tab,channel,invite))}
      catch{res.status(503).json({error:'channel allocation temporarily unavailable'})}
    });
    if(adminEnabled)adminCode=channelAdmin(app,channels,port,()=>ready);
  },
  greet:false,gracefullyShutdown:false
});
server.define('village',Village).sortBy({channel:1});
await server.listen(port,host);
await matchMaker.createRoom('village',{});
ready=true;
registerProcess('server',port);
console.log('Village ready',host,port);
if(adminCode){
  console.log('Local channel admin: http://127.0.0.1:'+port+ADMIN_PATH);
  console.log('Admin access code: '+adminCode);
}
let closing=false;
async function stop(){
  if(closing)return;
  closing=true;ready=false;
  await server.gracefullyShutdown(false);
}
process.once('SIGINT',stop);
process.once('SIGTERM',stop);
