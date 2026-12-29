import assert from 'node:assert/strict';
import {test} from 'node:test';
import {channelLink,requestedChannel,validChannel,villageShareLink,requestedInvite} from './channel-invite.js';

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

test('opaque invitation IDs are optional, exact and never copied from the incoming link',()=>{
  const id='a'.repeat(36);
  assert.equal(channelLink('https://example.com/?invite=old&channel=9',2,id),'https://example.com/?net=1&channel=2&invite='+id);
  assert.equal(villageShareLink('https://example.com/',true,2,id),'https://example.com/?net=1&channel=2&invite='+id);
  assert.equal(villageShareLink('https://example.com/',false,2,id),'https://example.com/');
  assert.equal(requestedInvite(new URLSearchParams('invite='+id)),id);
  assert.equal(requestedInvite(new URLSearchParams('invite='+id+'&invite='+id)),undefined);
  assert.equal(requestedInvite(new URLSearchParams('invite=bad')),undefined);
  assert.equal(channelLink('https://example.com/',2,'bad'),'https://example.com/?net=1&channel=2');
});
