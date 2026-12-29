import {Room,matchMaker,ErrorCode,type Client} from '@colyseus/core';
import {randomBytes} from 'node:crypto';
import {validChannel,validInviteId,type InviteOutcome} from './channel-invite.js';
import {compact,parse,type Presence} from './protocol.js';

export function validCapacity(value:unknown):value is number{
  return typeof value==='number'&&Number.isSafeInteger(value)&&value>=1&&value<=200;
}
export const validTab=(tab:unknown):tab is string=>typeof tab==='string'&&/^[a-f0-9]{32}$/.test(tab);
export function createVillageChannels(capacity:number){
  if(!validCapacity(capacity))throw Error('CHANNEL_CAPACITY must be an integer from 1 to 200');
  const channels=new Map<number,Village>();
  const owners=new Map<string,{room:Village;client:Client}>();
  // Opaque invitation references exist only for the inviting live session.
  // A public invite is not a credential and never reveals a tab key or session ID.
  const invites=new Map<string,{tab:string;room:Village;client:Client;seen:Set<string>}>();
  const pendingInvites=new Map<string,{invite:string;tab:string;roomId:string;requested:number}>();

  class Village extends Room<{metadata:{channel:number}}> {
    private players=new Map<string,Presence>();
    private sessions=new Map<string,string>();
    private issuedInvites=new Map<string,string>();
    private dirty=new Map<string,Presence|undefined>();
    private resizeLock=false;
    // After lowering a limit, the built-in auto-unlock on the first departure
    // would expose a room that is still over capacity. Hold the explicit lock
    // until both connected clients and pending seats fit the new limit.
    async applyCapacity(value:number){
      const changed=this.setMatchmaking({maxClients:value});
      const full=this.hasReachedMaxClients();
      this.resizeLock=full;
      const lock=full?this.lock():this.unlock();
      await Promise.all([changed,lock]);
    }
    private async releaseResizeLock(){
      if(!this.resizeLock||this.hasReachedMaxClients())return;
      this.resizeLock=false;
      await this.unlock();
    }
    get online(){return this.sessions.size}
    get channel(){return this.metadata.channel}
    static async onAuth(_token:string,options:{tab?:unknown}){return validTab(options?.tab)}
    onCreate(){
      // The server owns channel numbers. Keep channel 1 alive; recycle empty higher channels.
      let number=1;
      while(channels.has(number))number++;
      this.metadata={channel:number};
      channels.set(number,this);
      this.autoDispose=number!==1;
      this.maxClients=capacity; // Colyseus counts reserved seats as well as connected clients.
      this.maxMessagesPerSecond=32;
      this.onMessage('move',(client,value)=>{
        if(!this.sessions.has(client.sessionId))return;
        const last=this.players.get(client.sessionId);
        const data=parse(value,last);
        if(!data){client.leave(4002,'invalid presence');return}
        if(!this.dirty.has(client.sessionId))this.dirty.set(client.sessionId,last);
        this.players.set(client.sessionId,data);
      });
      // Coalesce bursts to one update per player every 70 ms. No idle broadcasts.
      this.clock.setInterval(()=>{
        // Reservation expiry does not invoke onLeave, so also check on ticks.
        if(this.resizeLock)void this.releaseResizeLock().catch(()=>console.error('Channel unlock failed'));
        if(!this.dirty.size)return;
        this.broadcast('delta',Array.from(this.dirty,([id,last])=>[id,compact(this.players.get(id)!,last)]));
        this.dirty.clear();
      },70);
    }
    onJoin(client:Client,options:{tab?:string}){
      const tab=options?.tab;
      if(!validTab(tab)){client.leave(4002);return}
      const prior=owners.get(tab);
      if(prior){
        // A reload can be assigned another channel when the old one is full.
        // Remove the old presence even when it lives in a different room.
        prior.room.removePlayer(prior.client);
        prior.client.leave(4003);
      }
      owners.set(tab,{room:this,client});
      this.sessions.set(client.sessionId,tab);
      client.send('channel',{number:this.channel,capacity});
      const invite=randomBytes(18).toString('hex');
      invites.set(invite,{tab,room:this,client,seen:new Set()});
      this.issuedInvites.set(client.sessionId,invite);
      client.send('invite-token',invite);
      // Only a server-recorded full-channel seat, actually consumed by this
      // socket, can notify the original inviter. Never trust arbitrary join data.
      const pending=pendingInvites.get(client.sessionId);
      pendingInvites.delete(client.sessionId);
      if(pending&&pending.tab===tab&&pending.roomId===this.roomId){
        const sender=invites.get(pending.invite);
        if(sender&&sender.tab!==tab&&sender.room.channel===pending.requested&&
          this.channel!==pending.requested&&!sender.seen.has(tab)&&sender.seen.size<256){
          sender.seen.add(tab);
          sender.client.send('invite-overflow',{requested:pending.requested,assigned:this.channel});
        }
      }
      client.send('snapshot',Array.from(this.players));
      this.broadcast('count',this.online);
    }
    private removePlayer(client:Client){
      const tab=this.sessions.get(client.sessionId);
      if(!tab)return;
      this.sessions.delete(client.sessionId);
      const invite=this.issuedInvites.get(client.sessionId);
      if(invite)invites.delete(invite);
      this.issuedInvites.delete(client.sessionId);
      if(owners.get(tab)?.client===client)owners.delete(tab);
      this.dirty.delete(client.sessionId);
      if(this.players.delete(client.sessionId))this.broadcast('gone',client.sessionId);
      this.broadcast('count',this.online);
    }
    async onLeave(client:Client){this.removePlayer(client);await this.releaseResizeLock()}
    onDispose(){
      for(const [id,tab] of this.sessions){
        const owner=owners.get(tab);
        if(owner?.room===this&&owner.client.sessionId===id)owners.delete(tab);
      }
      for(const invite of this.issuedInvites.values())invites.delete(invite);
      this.issuedInvites.clear();
      this.players.clear();this.sessions.clear();this.dirty.clear();
      if(channels.get(this.channel)===this)channels.delete(this.channel);
    }
  }
  function list(){
    return Array.from(channels.values()).sort((a,b)=>a.channel-b.channel)
      .map(room=>({channel:room.channel,room:room.roomId,players:room.online,capacity:room.maxClients,accepting:!room.locked&&!room.hasReachedMaxClients()}));
  }
  let pending=Promise.resolve();
  async function setCapacity(value:unknown){
    if(!validCapacity(value))throw Error('CHANNEL_CAPACITY must be an integer from 1 to 200');
    const result=pending.then(async()=>{
      if(value===capacity)return;
      capacity=value;
      // Apply to every current room. Rooms created during the update inherit capacity.
      await Promise.all(Array.from(channels.values(),room=>room.applyCapacity(value)));
    });
    pending=result.catch(()=>{});
    await result;
  }
  async function joinPreferred(tab:string,requested:number,invite?:unknown){
    if(!validTab(tab)||!validChannel(requested))throw Error('Invalid channel request');
    const target=channels.get(requested);
    let outcome:InviteOutcome=target?'full':'missing';
    if(target&&!target.locked&&!target.hasReachedMaxClients()){
      try{
        // Reserve on the server, never trust a client-provided Room ID. Colyseus
        // enforces reserved seats as well as connected clients under concurrency.
        const seat=await matchMaker.joinById(target.roomId,{tab});
        return {seat,outcome:'joined' as const};
      }catch(error){
        if(channels.get(requested)!==target)outcome='missing';
        else if(target.locked||target.hasReachedMaxClients()||
          (error as {code?:number})?.code===ErrorCode.MATCHMAKE_INVALID_ROOM_ID)outcome='full';
        else throw error; // Infrastructure errors must not masquerade as full channels.
      }
    }
    const seat=await matchMaker.joinOrCreate('village',{tab});
    // The target could become available again while the fallback is allocating.
    const result=target&&target.roomId===seat.roomId?'joined' as const:outcome;
    const sender=validInviteId(invite)?invites.get(invite):undefined;
    if(result==='full'&&typeof invite==='string'&&sender&&sender.room===target&&sender.tab!==tab){
      const entry={invite,tab,roomId:seat.roomId,requested};
      pendingInvites.set(seat.sessionId,entry);
      setTimeout(()=>{
        if(pendingInvites.get(seat.sessionId)===entry)pendingInvites.delete(seat.sessionId);
      },30000).unref();
    }
    return {seat,outcome:result};
  }
  return {Village,list,setCapacity,joinPreferred,get capacity(){return capacity}};
}
