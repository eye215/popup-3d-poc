import assert from 'node:assert/strict';
import {test} from 'node:test';
import {noticeCopy,overflowNotice} from './channel-notice.js';

test('both sides describe the actual alternate channel, not a guessed next number',()=>{
  const guest=overflowNotice('guest',{requested:2,assigned:1});
  const sender=overflowNotice('sender',{requested:2,assigned:1});
  assert.ok(guest&&sender);
  assert.deepEqual(noticeCopy(guest),{title:'친구의 채널이 가득 찼어요',description:'초대받은 2채널의 정원이 가득 차서\n1채널에 입장했어요.'});
  assert.deepEqual(noticeCopy(sender),{title:'친구가 다른 채널에 입장했어요',description:'2채널의 정원이 가득 차서\n친구가 1채널에 입장했어요.'});
  for(const bad of [null,{}, {requested:1,assigned:1}, {requested:'1',assigned:2}, {requested:1,assigned:0}])assert.equal(overflowNotice('guest',bad),undefined);
});
