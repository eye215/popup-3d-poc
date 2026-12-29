import test from 'node:test';
import assert from 'node:assert/strict';
import {Round,grade,balanceAt} from './engine.js';
import {D,FOOT,LID,defaults,difficulty} from './config.js';
import * as THREE from '../../public/jjim/vendor/three.module.min.js';
import {surfaces,HEIGHT,collider} from '../lip-mask/product.js';

test('flat contact discs and stack pitch match both product LODs',()=>{
  for(const n of [24,64]){
    const {solid,glass}=surfaces(THREE,n);
    for(const [mesh,y,radius] of [[glass,0,FOOT],[solid,HEIGHT,LID]]){
      mesh.computeBoundingBox();
      const p=mesh.attributes.position;
      let max=0;
      for(let i=0;i<p.count;i++)if(Math.abs(p.getY(i)-y)<1e-6)
        max=Math.max(max,Math.hypot(p.getX(i),p.getZ(i)));
      assert.ok(Math.abs(max-radius)<1e-6);
    }
    assert.ok(Math.abs(solid.boundingBox.max.y-glass.boundingBox.min.y-collider.height)<1e-6);
  }
});
test('inclusive contact boundaries',()=>{
  for(const [fraction,expected] of [[0,'PERFECT'],[.05,'PERFECT'],[.0501,'GOOD'],
    [.25,'GOOD'],[.2501,'DANGER'],[.45,'DANGER'],[.4501,'FAIL']])
    assert.equal(grade(D*fraction,defaults),expected);
});
function stack(r,dx){
  if(r.phase==='settle')r.tick(.4);
  r.x=r.top+dx;
  assert.ok(r.drop());
  while(r.phase==='fall')r.tick(.01);
}
test('failed layer is excluded, combo reset, results emitted once',()=>{
  const events=[];
  const r=new Round(defaults,(event,data)=>events.push({event,data}));
  r.start(0);
  stack(r,.01);stack(r,-.03);
  assert.equal(r.top,0);
  assert.equal(r.combo,2);
  stack(r,.1);
  assert.equal(r.combo,0);
  stack(r,-.3);
  assert.equal(r.last.kind,'DANGER');
  stack(r,.6);
  r.tick(2);r.tick(2);
  assert.deepEqual(r.result(),{score:4,stackedCount:4,maxCombo:2,perfectCount:2,playTimeMs:3910});
  assert.deepEqual(events.map(e=>e.event),['onGameStart','onStackSuccess','onPerfect',
    'onStackSuccess','onPerfect','onStackSuccess','onStackSuccess','onGameOver']);
});
test('a joint can break below an otherwise safe landing',()=>{
  const r=new Round(defaults);
  r.start(0);stack(r,.32);stack(r,.32);stack(r,.32);
  assert.equal(r.score,2);
  assert.equal(r.last.balance,true);
  assert.equal(r.failure.index,1);
  assert.deepEqual(balanceAt([0,-.32,-.64,-.96],defaults),{index:1,sign:-1});
  assert.equal(balanceAt([0,.32,.64,.96],{...defaults,tolerance:.3}),null);
  assert.equal(balanceAt([0,.32,.64,.96],{...defaults,sensitivity:.75}),null);
});
test('pause, vertical free fall, repeat input lock',()=>{
  const r=new Round(defaults);
  r.start();assert.equal(r.drop(),false);
  r.tick(1.7);r.tick(1.2);
  const x=r.x;r.drop();r.tick(.1);
  const state=JSON.stringify(r);
  assert.equal(r.drop(),false);
  r.paused=true;r.tick(2);r.paused=false;
  assert.equal(JSON.stringify(r),state);
  assert.equal(r.x,x);
  assert.ok(Math.abs(r.y-(3.2-.12))<1e-9);
  r.tick(.5);
  assert.equal(r.drop(),false);
});
test('speed at all tiers, across frame rates and after 100',()=>{
  for(const [n,f] of [[0,1],[4,1],[5,1.15],[10,1.3],[15,1.45],[20,1.6],[30,1.8],[40,2],[101,2]]){
    assert.equal(difficulty(n,defaults),f);
    for(const fps of [30,60,120]){
      const r=new Round(defaults);
      r.start(n);
      for(let i=0;i<fps*2.4;i++)r.tick(1/(fps*f));
      assert.ok(Math.abs(Math.abs(r.x)-defaults.range)<1e-8);
    }
  }
  const r=new Round({...defaults,auto:true});
  r.start(0);
  for(let i=0;i<12000;i++)r.tick(1/60);
  assert.ok(r.score>100);
  assert.equal(r.maxCombo,r.score);
});
test('independent rounds and debug switches',()=>{
  const a=new Round({...defaults,failure:false}), b=new Round(defaults);
  a.start(0);b.start(0);stack(a,1.1);
  assert.equal(a.score,1);assert.equal(b.score,0);
  a.tick(.4);a.drop(true);a.tick(.6);
  assert.equal(a.phase,'fail');
  b.x=1;b.drop();b.tick(.6);
  assert.equal(b.failure.miss,true);
});

import {isMilestone,skyAt,thresholds} from './config.js';
import {response,tier} from './effects.js';

test('sky blends continuously around every boundary and continues above 200',()=>{
  thresholds.slice(1).forEach((n,i)=>{
    assert.equal(skyAt(n-2),i+1);
    assert.ok(skyAt(n-1)>i+1 && skyAt(n-1)<i+1.5);
    assert.ok(skyAt(n)>i+1.5 && skyAt(n)<i+2);
    assert.equal(skyAt(n+1),i+2);
  });
  assert.equal(skyAt(301),6);
  assert.deepEqual(Array.from({length:251},(_,i)=>i).filter(isMilestone),[5,10,20,30,50,100,150,200,250]);
});
test('combo tiers and one-shot celebrations are independent of count resets',()=>{
  const r=new Round(defaults);
  r.start(0);
  for(let i=1;i<=21;i++){
    stack(r,0);
    assert.equal(r.last.special,[5,10,20].includes(i));
  }
  stack(r,.12);
  for(let i=0;i<5;i++)stack(r,0);
  assert.equal(r.last.special,false);
  assert.deepEqual([0,1,3,5,10,20,100].map(tier),[0,1,2,3,4,5,5]);
  r.start(0);assert.equal(r.celebrated,0);
});
test('visual sway is capped, pins the target by spawn and cannot change scoring',()=>{
  const r=new Round({...defaults,shake:2});
  r.start(200);stack(r,.31);
  const state=JSON.stringify(r);
  const f={};
  for(let i=0;i<=100;i++){
    response(r,i/100,false,f);
    assert.ok(Math.abs(f.sway)<=.22);
    if(i>=38)assert.equal(f.pin,1);
    if(i>=62)assert.ok(Math.abs(f.sway)===0);
  }
  assert.equal(JSON.stringify(r),state);
  response(r,.07,true,f);
  assert.ok(Math.abs(f.sway)===0);
  stack(r,.8);
  assert.deepEqual(r.failure.snapshot,r.xs);
  assert.notEqual(r.failure.snapshot,r.xs);
});
