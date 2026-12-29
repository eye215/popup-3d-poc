import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomBytes} from 'node:crypto';
import {matchMaker} from '@colyseus/core';
import {createVillageChannels} from './village.js';

test('50 simultaneous reservations fill channel 1 and the 51st uses channel 2',async()=>{
  const {Village,list,setCapacity}=createVillageChannels(2);
  await matchMaker.setup();
  matchMaker.setHealthChecksEnabled(false);
  await matchMaker.accept(true);
  matchMaker.defineRoomType('village',Village).sortBy({channel:1});
  const join=()=>matchMaker.joinOrCreate('village',{tab:randomBytes(16).toString('hex')});
  try{
    const first=await matchMaker.createRoom('village',{});
    await setCapacity(50);
    const start=performance.now();
    const seats=await Promise.all(Array.from({length:50},join));
    assert.ok(seats.every(s=>s.roomId===first.roomId));
    assert.equal(new Set(seats.map(s=>s.sessionId)).size,50);
    assert.deepEqual(list().map(r=>[r.channel,r.capacity,r.accepting]),[[1,50,false]]);
    const extra=await join();
    assert.equal(extra.roomId,list()[1].room);
    assert.deepEqual(list().map(r=>[r.channel,r.capacity,r.accepting]),[[1,50,false],[2,50,true]]);
    console.log('50 concurrent reservations + overflow in '+Math.round(performance.now()-start)+' ms (in-process, no sockets)');
  }finally{await matchMaker.gracefullyShutdown()}
});
