// The LAN proxy and the preview router sign independently. No browser cookies upstream.
import {createServer} from 'node:http';
import {isIPv4} from 'node:net';
import {createPublicKey,verify} from 'node:crypto';
import {createProxyServer} from 'http-proxy-3';

const publicKey=createPublicKey({key:Buffer.from(process.env.GATEWAY_PUBLIC_KEY||'','base64'),type:'spki',format:'der'});
const edgeKey=process.env.PREVIEW_PUBLIC_KEY?createPublicKey({key:Buffer.from(process.env.PREVIEW_PUBLIC_KEY,'base64'),type:'spki',format:'der'}):null;
const seen=new Set();
function allow(req){
  const nonce=req.headers['x-village-nonce'],proof=req.headers['x-village-proof'];
  delete req.headers['x-village-nonce'];
  delete req.headers['x-village-proof'];
  delete req.headers.cookie;
  delete req.headers.authorization;
  if(typeof nonce!=='string'||typeof proof!=='string'||!/^[0-9]{13}\.[a-f0-9-]{36}$/.test(nonce)||
     Math.abs(Date.now()-Number(nonce.slice(0,13)))>30000||seen.has(nonce))return false;
  const edge=req.headers['x-village-edge']==='1';
  delete req.headers['x-village-edge'];
  if(edge&&(!edgeKey||req.headers.origin!=='https://multiplayer-dev.laneige-popup.pages.dev'))return false;
  const message=[req.method,req.url,nonce].join('\n');
  if(!verify(null,Buffer.from(message),edge?edgeKey:publicKey,Buffer.from(proof,'base64url')))return false;
  seen.add(nonce);
  setTimeout(()=>seen.delete(nonce),61000).unref();
  return true;
}
const proxy=createProxyServer({target:'http://127.0.0.1:2567',changeOrigin:true});
proxy.on('error',(_err,_req,res)=>{
  if('writeHead' in res)res.writeHead(503).end();
  else res.destroy();
});
function handleRequest(req,res){
  const valid=(req.method==='GET'&&req.url==='/health')||
    (req.method==='POST'&&(req.url==='/channels/join'||req.url==='/matchmake/join/village'||req.url==='/matchmake/joinOrCreate/village'));
  if(!valid||!allow(req))return res.writeHead(403).end();
  res.setHeader('Cache-Control','no-store');
  proxy.web(req,res);
}
function handleUpgrade(req,socket,head){
  if(!/^\/[\w-]+\/[\w-]+\?/.test(req.url||'')||!allow(req))return socket.destroy();
  proxy.ws(req,socket,head);
}
function listen(host,edgeOnly=false){
  const app=createServer((req,res)=>{
    if(edgeOnly&&req.headers['x-village-edge']!=='1')return res.writeHead(403).end();
    handleRequest(req,res);
  });
  app.on('upgrade',(req,socket,head)=>{
    if(edgeOnly&&req.headers['x-village-edge']!=='1')return socket.destroy();
    handleUpgrade(req,socket,head);
  });
  app.listen(2569,host);
}
listen('127.0.0.1');
const privateHost=process.env.GATEWAY_PRIVATE_HOST;
if(privateHost){
  if(!isIPv4(privateHost)||!/^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(privateHost))throw Error('Expected a private gateway IPv4 address');
  listen(privateHost,true);
}
