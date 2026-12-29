import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomBytes} from 'node:crypto';
import {matchMaker} from '@colyseus/core';
import {createVillageChannels} from './village.js';

test('channel invitations prefer an existing room, fall back and never overbook concurrent seats',async()=>{
  const {Village,list,joinPreferred,setCapacity}=createVillageChannels(2);
  await matchMaker.setup();
  matchMaker.setHealthChecksEnabled(false);
  await matchMaker.accept(true);
  matchMaker.defineRoomType('village',Village).sortBy({channel:1});
  const tab=()=>randomBytes(16).toString('hex');
  const ordinary=()=>matchMaker.joinOrCreate('village',{tab:tab()});
  try{
    const first=await matchMaker.createRoom('village',{});
    await assert.rejects(joinPreferred('bad',1));
    await assert.rejects(joinPreferred(tab(),0));
    const missing=await joinPreferred(tab(),99);
    assert.equal(missing.outcome,'missing');assert.equal(missing.seat.roomId,first.roomId);
    await ordinary();
    const full=await joinPreferred(tab(),1);
    assert.equal(full.outcome,'full');assert.notEqual(full.seat.roomId,first.roomId);
    // Both rooms have space after increasing capacity; target room 2 instead of 1.
    await setCapacity(3);
    const second=full.seat.roomId;
    const invites=await Promise.all(Array.from({length:5},()=>joinPreferred(tab(),2)));
    assert.equal(invites.filter(r=>r.outcome==='joined').length,2);
    assert.ok(invites.filter(r=>r.outcome==='joined').every(r=>r.seat.roomId===second));
    assert.ok(invites.filter(r=>r.outcome==='full').every(r=>r.seat.roomId!==second));
    assert.deepEqual(list().map(r=>[r.channel,r.accepting]),[[1,false],[2,false],[3,true]]);
    // Absent channel 4 may be created normally when all lower rooms are full,
    // but must not be considered a successful invitation to an existing room.
    await ordinary();
    const absent=await joinPreferred(tab(),4);
    assert.equal(absent.outcome,'missing');assert.equal(absent.seat.roomId,list()[3].room);
  }finally{await matchMaker.gracefullyShutdown()}
});
