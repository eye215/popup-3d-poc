import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {Request} from 'express';
import {localAdminRequest,validAdminToken} from './channel-admin.js';
const req=(method:string,host:string,origin?:string,ip='127.0.0.1',extra:Record<string,string>={})=>({method,headers:{host,origin,...extra},socket:{remoteAddress:ip}} as Pick<Request,'headers'|'socket'|'method'>);
test('administrator HTTP endpoint is restricted to direct same-origin loopback requests',()=>{
  assert.equal(localAdminRequest(req('GET','127.0.0.1:2568'),2568),true);
  assert.equal(localAdminRequest(req('POST','localhost:2568','http://localhost:2568'),2568),true);
  assert.equal(localAdminRequest(req('POST','127.0.0.1:2568'),2568),false);
  assert.equal(localAdminRequest(req('POST','127.0.0.1:2568','https://other.example'),2568),false);
  assert.equal(localAdminRequest(req('GET','evil.example:2568'),2568),false);
  assert.equal(localAdminRequest(req('GET','127.0.0.1:2568',undefined,'192.168.1.2'),2568),false);
  assert.equal(localAdminRequest(req('GET','127.0.0.1:2568',undefined,'127.0.0.1',{'x-forwarded-for':'192.168.1.2'}),2568),false);
});
test('administrator authorization rejects missing, malformed and incorrect tokens',()=>{
  const token='abcdef123456';
  assert.equal(validAdminToken('Bearer '+token,token),true);
  for(const value of [undefined,'Bearer wrong','Bearer abcdef123457',token,['Bearer '+token]])assert.equal(validAdminToken(value,token),false);
});
