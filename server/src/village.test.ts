import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomBytes} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {matchMaker,type Client} from '@colyseus/core';
import {createVillageChannels} from './village.js';

test('channel capacity rejects invalid limits',()=>{
  for(const value of [0,201,2.5,NaN,Infinity])assert.throws(()=>createVillageChannels(value),/CHANNEL_CAPACITY/);
  for(const value of [1,2,60,200])assert.deepEqual(createVillageChannels(value).list(),[]);
});

test('real Colyseus seat reservations split concurrent entrants and dispose unused rooms',async()=>{
  const {Village,list,setCapacity}=createVillageChannels(2);
  await matchMaker.setup();
  matchMaker.setHealthChecksEnabled(false);
  await matchMaker.accept(true);
  matchMaker.defineRoomType('village',Village).sortBy({channel:1}).on('create',room=>{ room.seatReservationTimeout=5; });
  try{
    const first=await matchMaker.createRoom('village',{});
    assert.equal(list()[0].channel,1);
    const tab=()=>randomBytes(16).toString('hex');
    assert.equal(await Village.onAuth('',{tab:'bad'}),false);
    assert.equal(await Village.onAuth('',{tab:tab()}),true);
    const reservations=await Promise.all(Array.from({length:7},()=>matchMaker.joinOrCreate('village',{tab:tab()})));
    const counts=new Map<string,number>();
    for(const seat of reservations)counts.set(seat.roomId,(counts.get(seat.roomId)??0)+1);
    assert.deepEqual(list().map(room=>[room.channel,counts.get(room.room)]),[[1,2],[2,2],[3,2],[4,1]]);
    assert.equal(counts.size,4);
    assert.equal(list()[0].room,first.roomId);
    const next=await matchMaker.joinOrCreate('village',{tab:tab()});
    assert.equal(next.roomId,list()[3].room);
    // Exercise the same join/leave callbacks with test clients, but no sockets.
    const oldRoom=matchMaker.getLocalRoomById(first.roomId) as InstanceType<typeof Village>;
    const newRoom=matchMaker.getLocalRoomById(next.roomId) as InstanceType<typeof Village>;
    const key=tab();
    function fake(id:string){
      const messages:unknown[][]=[];const closes:number[]=[];
      const client={sessionId:id,send:(...args:unknown[])=>messages.push(args),leave:(code:number)=>closes.push(code)} as unknown as Client;
      return {client,messages,closes};
    }
    const old=fake('old'),fresh=fake('fresh');
    oldRoom.onJoin(old.client,{tab:key});
    assert.deepEqual(old.messages[0],['channel',{number:1,capacity:2}]);
    newRoom.onJoin(fresh.client,{tab:key});
    assert.deepEqual(old.closes,[4003]);
    assert.deepEqual(fresh.messages[0],['channel',{number:4,capacity:2}]);
    assert.deepEqual(list().map(r=>r.players),[0,0,0,1]);
    await oldRoom.onLeave(old.client); // late close must not evict the replacement
    assert.equal(newRoom.online,1);
    await newRoom.onLeave(fresh.client);
    assert.equal(newRoom.online,0);
    const deadline=Date.now()+8000;
    while(list().length!==1&&Date.now()<deadline)await delay(50);
    assert.deepEqual(list().map(({channel,players})=>[channel,players]),[[1,0]]);
    // Raise the limit on the SAME room, then reduce while seats are still outstanding.
    await assert.rejects(setCapacity('3'),/CHANNEL_CAPACITY/);
    await setCapacity(3);
    assert.equal(list()[0].capacity,3);
    oldRoom.seatReservationTimeout=.35;
    const again=await matchMaker.joinOrCreate('village',{tab:tab()});
    assert.equal(again.roomId,first.roomId);
    oldRoom.seatReservationTimeout=3;
    const long1=await matchMaker.joinOrCreate('village',{tab:tab()});
    const long2=await matchMaker.joinOrCreate('village',{tab:tab()});
    assert.equal(long1.roomId,first.roomId);assert.equal(long2.roomId,first.roomId);
    await setCapacity(1);
    assert.equal(list()[0].accepting,false);
    assert.equal(list()[0].capacity,1);
    const overflow=await matchMaker.joinOrCreate('village',{tab:tab()});
    assert.equal(overflow.roomId,list()[1].room);
    assert.equal(list()[1].capacity,1);
    await delay(500);
    // One reservation expired, but two still exceed one; don't reopen this room.
    assert.equal(oldRoom.hasReachedMaxClients(),true);
    assert.equal(oldRoom.locked,true);
    const overflow2=await matchMaker.joinOrCreate('village',{tab:tab()});
    assert.equal(overflow2.roomId,list()[2].room);
    await setCapacity(3);
    assert.equal(list()[0].accepting,true);
    const back=await matchMaker.joinOrCreate('village',{tab:tab()});
    assert.equal(back.roomId,first.roomId);
    assert.ok(list().every(room=>room.capacity===3));
    // Multiple operators' requests are serialized and the last value wins.
    await Promise.all([setCapacity(4),setCapacity(5)]);
    assert.ok(list().every(room=>room.capacity===5));
  }finally{
    await matchMaker.gracefullyShutdown();
  }
});
