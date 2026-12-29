import {randomBytes,timingSafeEqual} from 'node:crypto';
import {readFileSync} from 'node:fs';
import express,{type Application,type Request,type Response,type NextFunction} from 'express';
import {validCapacity,type createVillageChannels} from './village.js';

type Channels=ReturnType<typeof createVillageChannels>;
export const ADMIN_PATH='/admin/channels';
export function localAdminRequest(req:Pick<Request,'headers'|'socket'|'method'>,port:number){
  const hosts=new Set(['127.0.0.1:'+port,'localhost:'+port]);
  const addr=req.socket.remoteAddress;
  const host=req.headers.host;
  if((addr!=='127.0.0.1'&&addr!=='::1'&&addr!=='::ffff:127.0.0.1')||!host||!hosts.has(host))return false;
  const origin=req.headers.origin;
  if(origin!==undefined&&origin!=='http://'+host)return false;
  if(req.headers.forwarded||req.headers['x-forwarded-for']||req.headers['x-forwarded-host'])return false;
  return req.method!=='POST'||origin==='http://'+host;
}
export function validAdminToken(header:unknown,token:string){
  if(typeof header!=='string')return false;
  const supplied=Buffer.from(header),expected=Buffer.from('Bearer '+token);
  return supplied.length===expected.length&&timingSafeEqual(supplied,expected);
}
export function channelAdmin(app:Application,channels:Channels,port:number,ready:()=>boolean){
  const token=randomBytes(24).toString('hex');
  const files=[
    ['',new URL('../admin/channels.html',import.meta.url),'html'],
    ['/app.js',new URL('../admin/channels.js',import.meta.url),'application/javascript'],
    ['/app.css',new URL('../admin/channels.css',import.meta.url),'text/css'],
    ['/tokens.css',new URL('../../design-system/tokens.css',import.meta.url),'text/css'],
    ['/components.css',new URL('../../design-system/components.css',import.meta.url),'text/css'],
  ] as const;
  app.use(ADMIN_PATH,(req,res,next)=>{
    res.set({'Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'"});
    if(!localAdminRequest(req,port)){res.sendStatus(403);return}
    next();
  });
  for(const [path,file,mime] of files){
    const body=readFileSync(file,'utf8');
    app.get(ADMIN_PATH+path,(_,res)=>res.type(mime).send(body));
  }
  function authorize(req:Request,res:Response,next:NextFunction){
    if(!validAdminToken(req.headers.authorization,token)){res.status(401).json({error:'관리자 접속 코드가 올바르지 않습니다.'});return}
    if(!ready()){res.status(503).json({error:'서버가 준비되지 않았습니다.'});return}
    next();
  }
  function snapshot(){
    const rooms=channels.list();
    return {capacity:channels.capacity,players:rooms.reduce((sum,room)=>sum+room.players,0),channels:rooms};
  }
  app.get(ADMIN_PATH+'/api',authorize,(_,res)=>res.json(snapshot()));
  app.post(ADMIN_PATH+'/api',authorize,express.json({limit:'1kb'}),async(req,res)=>{
    const value=req.body?.capacity;
    if(!validCapacity(value)){res.status(400).json({error:'정원은 1~200 사이의 정수로 입력하세요.'});return}
    await channels.setCapacity(value);
    res.json(snapshot());
  });
  // A random code lives only in server memory. Never put it into URLs or HTML.
  return token;
}
