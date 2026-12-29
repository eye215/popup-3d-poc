const origin='https://multiplayer-dev.laneige-popup.pages.dev',router='https://laneige-dev-router.cosre7.workers.dev';
const expiry=EXPIRES_VALUE;
const deny=(status=403)=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
async function valid(code){
 if(!/^[\w-]{32}$/.test(code)||Date.now()>=expiry)return false;
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));
 return btoa(String.fromCharCode(...new Uint8Array(hash)))==='DIGEST_VALUE';
}
const attempts=new Map();
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname,h=req.headers,ws=h.get('Upgrade')?.toLowerCase()==='websocket';
 if(url.origin!==origin)return deny();
 if((ws||req.method==='POST'||h.has('Origin'))&&h.get('Origin')!==origin)return deny();
 if(path==='/'&&req.method==='POST'&&!ws){
   const ip=h.get('CF-Connecting-IP'),now=Date.now();
   if(attempts.size>2048)attempts.clear();
   let rate=attempts.get(ip);
   if(!rate||rate.until<now)attempts.set(ip,rate={until:now+60000,count:0});
   if(++rate.count>12)return deny(429);
   if(!Number(h.get('Content-Length'))||Number(h.get('Content-Length'))>256)return deny();
   const code=new URLSearchParams(await req.text()).get('code')?.trim();
   if(!await valid(code))return new Response('코드가 틀렸거나 만료되었습니다. 뒤로 돌아가 다시 입력해 주세요.',{status:403,headers:{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store'}});
   return new Response(null,{status:303,headers:{Location:url.href,'Cache-Control':'no-store','Set-Cookie':'__Host-team='+code+'; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age='+Math.floor((expiry-now)/1000)}});
 }
 const code=h.get('Cookie')?.match(/(?:^|; *)__Host-team=([\w-]{32})(?:;|$)/)?.[1];
 if(!await valid(code)){
   if(path!=='/'||ws||req.method!=='GET')return deny();
   return new Response(`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>라네즈 개발 테스트</title><main style="margin:16vh auto;max-width:320px;font:16px system-ui"><h2>라네즈 공동 테스트</h2><form method="post"><label>팀 접속 코드<br><input style="font-size:16px;padding:12px;margin:12px 0" name="code" required type="password" autocomplete="off"></label> <button style="font-size:16px;padding:12px">입장</button></form></main></html>`,{status:401,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'"}});
 }
 if(ws||path==='/health'||(path==='/channels/join'||path==='/matchmake/join/village'||path==='/matchmake/joinOrCreate/village')){
   if(ws&&!/^\/[\w-]+\/[\w-]+$/.test(path)||url.search.length>1024)return deny();
   const headers=new Headers({'Origin':origin,'X-Team':code});
   if(ws)headers.set('Upgrade','websocket');
   if(req.method==='POST'&&(!Number(h.get('Content-Length'))||Number(h.get('Content-Length'))>1024))return deny();
   try{
     const r=await fetch(router+path+url.search,{headers,method:req.method,body:req.body,redirect:'manual'});
     if(r.status===101)return r;
     if(!r.ok)return deny(r.status===429?429:503);
     return new Response(r.body,{headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
   }catch{return deny(503)}
 }
 if(!['GET','HEAD'].includes(req.method))return deny();
 const r=await env.ASSETS.fetch(req);
 const res=new Response(r.body,r);
 res.headers.set('Cache-Control','private, no-store');
 res.headers.set('Content-Security-Policy',"frame-ancestors 'self'; connect-src 'self' wss://multiplayer-dev.laneige-popup.pages.dev https://bqciotctfuduyiekbkdm.supabase.co blob: data:");
 res.headers.set('Referrer-Policy','no-referrer');
 return res;
}};
