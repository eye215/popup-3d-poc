import assert from 'node:assert/strict';
import {test} from 'node:test';
import {channelLink,requestedChannel,validChannel,villageShareLink} from './channel-invite.js';

test('channel links carry only a valid positive channel preference',()=>{
  for(const query of ['', 'channel=0','channel=-1','channel=2.5','channel=abc','channel=000','channel=1e2','channel=1&channel=2','channel=9007199254740992']){
    assert.equal(requestedChannel(new URLSearchParams(query)),undefined,query);
  }
  assert.equal(requestedChannel(new URLSearchParams('channel=2&net=1')),2);
  for(const value of ['2',0,NaN,Infinity,1.2,null,Number.MAX_SAFE_INTEGER+1])assert.equal(validChannel(value),false);
  assert.equal(channelLink('http://127.0.0.1:8132/?debug=1&gift=personal&channel=1#x',2),'http://127.0.0.1:8132/?net=1&channel=2');
});

test('share button uses the live assigned channel, not the requested or stale channel',()=>{
  const home='https://example.com/popup/';
  assert.equal(villageShareLink(home,true,2),home+'?net=1&channel=2');
  assert.equal(villageShareLink(home,true,undefined),home);
  assert.equal(villageShareLink(home,false,2),home);
  assert.equal(villageShareLink(home,true,0),home);
});
