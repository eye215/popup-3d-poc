import assert from 'node:assert/strict';
import test from 'node:test';
import {compact,parse} from './protocol.js';

const base={p:[0,28,3.14,1,.6],l:[...Array(20).fill(-1),'딸기'],g:[1,1],d:0,b:3,c:[1,50]};
test('village presence preserves look, gestures, movement and activity only',()=>{
  assert.deepEqual(parse({...base,sessionId:'forged',camera:[0,1]}),base);
});
test('reject malformed or extreme state before broadcast',()=>{
  for(const change of [{p:[]},{p:[91,0,0,0,1]},{p:[0,0,Infinity,0,0]},
    {p:[0,0,0,NaN,0]},{p:[0,0,0,0,1.1]},{l:[...base.l,'extra']},{l:Array(21).fill('!')},
    {g:[7,1]},{b:9},{d:2},{c:[1,101]}])assert.equal(parse({...base,...change}),null);
});
test('look delta needs an initial snapshot and supports changing clothes',()=>{
  const move={...base,p:[1,2,1,0,.4]};
  const delta=compact(move,base);
  assert.equal(delta.l,undefined);
  assert.equal(parse(delta),null);
  assert.deepEqual(parse(delta,base),move);
  const changed={...move,l:[...base.l.slice(0,20),'바나나']};
  assert.deepEqual(compact(changed,base),changed);
  assert.deepEqual(compact(move),move);
});

test('accept only valid packed firework launches',()=>{
  const move={...base,f:[11**5-1,1]};
  assert.deepEqual(parse(compact(move,base),base),move);
  for(const f of [[11**5,1],[0,0],[0,1e6+1],[0,.5]])
    assert.equal(parse({...base,f}),null);
});
