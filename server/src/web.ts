// Serve only the village and browser bundles. Keep the project, .env and the
// Colyseus management endpoints off the LAN.
import express from 'express';
import {createPrivateKey,randomUUID,sign} from 'node:crypto';
import {createServer} from 'node:http';
import {networkInterfaces} from 'node:os';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {loadEnv} from 'vite';
import {createProxyServer} from 'http-proxy-3';
import {publicKey,validProject,roomEndpoint} from '../../src/public-config.js';
import {registerProcess} from './process.js';
import {CHANNEL_JOIN_PATH} from './channel-invite.js';

const port=Number(process.env.WEB_PORT||8130);
const privateIP=/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/;
const lan=process.env.LAN_IP==='off'?undefined:process.env.LAN_IP||
  Object.values(networkInterfaces()).flat().find(i=>i?.family==='IPv4'&&!i.internal&&privateIP.test(i.address))?.address;
const hosts=new Set(['127.0.0.1',...(lan?[lan]:[])]);
if(lan&&!privateIP.test(lan))throw Error('Expected a private LAN address');
const allowed=new Set([...hosts,'localhost'].map(host=>host+':'+port));
// Optional STEP 4 proxy. The credential must never enter the esbuild definitions.
const tunnel=process.env.DEV_TUNNEL;
const signer=tunnel?createPrivateKey(readFileSync('.run/tunnel-sign.pem')):null;
function upstream(){
  if(!tunnel)return 'http://127.0.0.1:'+Number(process.env.PORT||2567);
  const url=tunnel==='discovered'?readFileSync('.run/endpoint','utf8').trim():tunnel;
  if(!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url))throw Error('Invalid development tunnel');
  return url;
}
function prepare(req:import('node:http').IncomingMessage){
  delete req.headers.cookie;
  delete req.headers.authorization;
  if(signer){
    const nonce=Date.now()+'.'+randomUUID();
    const message=[req.method,req.url,nonce].join('\n');
    req.headers['x-village-nonce']=nonce;
    req.headers['x-village-proof']=sign(null,Buffer.from(message),signer).toString('base64url');
  }
}
const proxy=createProxyServer({target:upstream(),changeOrigin:true});
proxy.on('error',(_e,_req,res)=>{
  if('writeHead' in res)res.writeHead(503,{'Content-Type':'application/json'}).end('{"ok":false}');
  else res.destroy();
});

const root=fileURLToPath(new URL('../../',import.meta.url));
const pub=root+'public/';
const dev=process.env.NODE_ENV!=='production';
const env=loadEnv(dev?'development':'production',root,'VITE_');
const url=env.VITE_SUPABASE_URL||'', key=env.VITE_SUPABASE_PUBLISHABLE_KEY||'';
if((url&&!validProject(url))||(key&&!publicKey(key)))throw Error('Invalid Supabase public configuration');
const room=tunnel?'':process.env.ROOM_URL||env.VITE_ROOM_URL||'';
const endpoint=roomEndpoint(room);
const connect=endpoint?[endpoint.origin,endpoint.origin.replace(/^ws/,'http')]:[];
const bundle=await build({
  entryPoints:[root+'server/src/client.ts',root+'src/infra.ts'],outdir:'assets',bundle:true,
  write:false,platform:'browser',target:'es2022',minify:!dev,
  define:{
    ROOM_URL:JSON.stringify(room),'import.meta.env.DEV':String(dev),
    'import.meta.env.VITE_SUPABASE_URL':JSON.stringify(url),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify(key),
    __BUILD_TIME__:JSON.stringify(new Date().toISOString()),
    'process.env.NODE_ENV':JSON.stringify(dev?'development':'production')
  }
});
const app=express();
function trusted(req:import('node:http').IncomingMessage){
  const addr=req.socket.remoteAddress||'';
  return (addr==='127.0.0.1'||privateIP.test(addr))&&allowed.has(req.headers.host||'')&&
    (!req.headers.origin||req.headers.origin==='http://'+req.headers.host);
}
app.use((req,res,next)=>{
  if(!trusted(req)){res.sendStatus(403);return}
  res.setHeader('Content-Security-Policy',["connect-src 'self'",'ws://'+req.headers.host,url,...connect].join(' '));
  if(req.path==='/health'||(req.method==='POST'&&req.path===CHANNEL_JOIN_PATH)||(req.path==='/matchmake/join/village'||req.path==='/matchmake/joinOrCreate/village')){prepare(req);proxy.web(req,res,{target:upstream()});return}
  next();
});
app.get('/favicon.ico',(_,res)=>{res.sendStatus(204)});
const page=readFileSync(pub+'village-ddalba/index.html','utf8');
if(!page.includes('window.withFireworks(window.connectVillageRoom)'))throw Error('Rebuild the village first');
// The map invokes connectRoom inline. Auth must run after the map has created WI and lipBooth.
const html=page.replace('<head>','<head><base href="/village-ddalba/"><script src="/client.js"></script><script defer src="/infra.js"></script>');
app.get(['/','/index.html','/village-ddalba','/village-ddalba/index.html'],(_,res)=>res.type('html').send(html));
for(const file of bundle.outputFiles){
  const path=file.path.slice(file.path.lastIndexOf('/'));
  app.get(path,(_,res)=>res.set('Cache-Control','no-store').type('application/javascript').send(file.text));
}
app.use('/gift',express.static(pub+'village-ddalba/gift'));
app.use(express.static(pub));
const servers=Array.from(hosts,host=>{
  const server=createServer(app);
  server.on('upgrade',(req,socket,head)=>{
    if(!trusted(req)||!req.headers.origin||!/^\/[\w-]+\/[\w-]+\?/.test(req.url||''))return socket.destroy();
    prepare(req);proxy.ws(req,socket,head,{target:upstream()});
  });
  return server.listen(port,host,()=>{
    if(host==='127.0.0.1')registerProcess('web',port);
    console.log('Local village http://'+host+':'+port+'/');
  });
});
function stop(){
  for(const s of servers){s.close();s.closeAllConnections()}
  process.exit(0);
}
process.once('SIGINT',stop);
process.once('SIGTERM',stop);
