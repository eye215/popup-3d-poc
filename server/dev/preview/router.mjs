// No user records or sockets in storage. Only a signing key and one signed tunnel lease.
import {DurableObject} from 'cloudflare:workers';
const bytes=s=>new TextEncoder().encode(s);
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const publisher='MCowBQYDK2VwAyEABtknorA2gJQsrMO6OQc050KfaQFojTVPCPRyzlOOtXM=';
const denied=()=>new Response(null,{status:403});
export class Registry extends DurableObject {
  constructor(ctx,env){
    super(ctx,env);
    ctx.blockConcurrencyWhile(async()=>{
      this.keys=await ctx.storage.get('keys');
      if(!this.keys){
        const k=await crypto.subtle.generateKey('Ed25519',true,['sign','verify']);
        this.keys={pub:encode(await crypto.subtle.exportKey('spki',k.publicKey)),priv:await crypto.subtle.exportKey('pkcs8',k.privateKey)};
        await ctx.storage.put('keys',this.keys);
      }
      this.signer=await crypto.subtle.importKey('pkcs8',this.keys.priv,'Ed25519',false,['sign']);
    });
  }
  async fetch(req){
    const path=new URL(req.url).pathname;
    if(path==='/public')return new Response(this.keys.pub);
    const lease=await this.ctx.storage.get('lease');
    if(path==='/register'){
      const {url,time}=await req.json();
      if(time<=(lease?.time||0))return denied();
      await this.ctx.storage.put('lease',{url,time});
      return new Response('ok');
    }
    const privateGateway=path==='/sign-vpc';
    if(!privateGateway&&(!lease||Date.now()-lease.time>360000))return new Response(null,{status:503});
    const nonce=Date.now()+'.'+crypto.randomUUID();
    const proof=encode(await crypto.subtle.sign('Ed25519',this.signer,bytes(await req.text()+'\n'+nonce)));
    return Response.json({url:privateGateway?undefined:lease.url,nonce,proof},{headers:{'Cache-Control':'no-store'}});
  }
}
const origin='https://multiplayer-dev.laneige-popup.pages.dev';
const hits=new Map();
export default {async fetch(req,env){
  const u=new URL(req.url),path=u.pathname;
  const stub=()=>env.ROUTES.get(env.ROUTES.idFromName('dev'));
  if(path==='/register'&&req.method==='POST'){
    if(!(Number(req.headers.get('Content-Length'))<=512))return denied();
    try{
      const {url,time,sig}=await req.json();
      if(!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url)||!Number.isSafeInteger(time)||Math.abs(Date.now()-time)>60000)return denied();
      const key=await crypto.subtle.importKey('spki',decode(publisher),'Ed25519',false,['verify']);
      if(!await crypto.subtle.verify('Ed25519',key,decode(sig),bytes(url+'\n'+time)))return denied();
      return stub().fetch('https://internal/register',{method:'POST',body:JSON.stringify({url,time})});
    }catch{return denied()}
  }
  const ticket=req.headers.get('x-team')||'';
  if(req.headers.get('origin')!==origin||!/^[-_\w]{32}$/.test(ticket)||Date.now()>Number(env.EXPIRY)||
    encode(await crypto.subtle.digest('SHA-256',bytes(ticket)))!==env.DIGEST)return denied();
  if(path==='/public')return stub().fetch('https://internal/public');
  const ws=req.headers.get('Upgrade')?.toLowerCase()==='websocket';
  if(!(ws?req.method==='GET'&&/^\/[\w-]+\/[\w-]+$/.test(path)&&u.searchParams.has('sessionId'):
    (path==='/health'&&req.method==='GET'||(path==='/channels/join'||path==='/matchmake/join/village'||path==='/matchmake/joinOrCreate/village')&&req.method==='POST')&&!u.search))return denied();
  const id=req.headers.get('cf-connecting-ip'),now=Date.now();
  if(hits.size>2048)hits.clear();
  let rate=hits.get(id);
  if(!rate||rate.until<now)hits.set(id,rate={n:0,until:now+10000});
  if(++rate.n>90)return new Response(null,{status:429});
  const target=path+u.search;
  const privateGateway=env.TEAM_GATEWAY;
  const signingPath=privateGateway?'/sign-vpc':'/sign';
  const res=await stub().fetch('https://internal'+signingPath,{method:'POST',body:req.method+'\n'+target});
  if(!res.ok)return res;
  const {url,nonce,proof}=await res.json();
  const headers=new Headers({'Origin':origin,'X-Village-Nonce':nonce,'X-Village-Proof':proof,'X-Village-Edge':'1'});
  if(ws)headers.set('Upgrade','websocket');
  if(req.method==='POST')headers.set('Content-Type','application/json');
  const request={method:req.method,body:req.body,headers,redirect:'manual'};
  if(privateGateway)return privateGateway.fetch('http://laneige-team-gateway'+target,request);
  return fetch(url+target,request);
}};
