import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';

// Keep the rest of the working tree off the LAN.
const files=new Map();
function allow(path){
  const url=new URL(path, import.meta.url);
  const route=new URL(path,'http://local/village-art/stack-game/').pathname;
  files.set(route.replace('/village-art/stack-game/','/stack-game/'),url);
}
for(const name of ['index.html','game.css','main.js','game.js','scene.js','engine.js','config.js','debug.js','sky.js','effects.js','feedback.js'])allow(name);
for(const name of ['tokens.css','components.css','icons.js'])allow('../../design-system/'+name);
for(const font of ['newsreader','newsreader-italic','pretendard'])
  allow('../../public/jjim/minigames/smoothie-experience/fonts/'+font+'.woff2');
allow('../../public/jjim/vendor/three.module.min.js');
allow('../../public/jjim/minigames/common/audio.js');
allow('../lip-mask/product.js');
files.set('/lip-mask/product.js',files.get('/village-art/lip-mask/product.js'));
files.set('/stack-game/',files.get('/stack-game/index.html'));
const mime={js:'text/javascript',html:'text/html',css:'text/css',woff2:'font/woff2'};
const port=Number(process.env.PORT||8147);
const hosts=new Set(['127.0.0.1']);
for(const [name,addresses] of Object.entries(networkInterfaces()))
  if(/^en\d+$/.test(name)) for(const {family,address} of addresses)
    if(family==='IPv4' && /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))hosts.add(address);
for(const host of hosts){
  createServer(async(req,res)=>{
    const path=req.url.split('?')[0];
    if(path==='/'||path==='/stack-game'){
      res.writeHead(302,{Location:'/stack-game/'+req.url.slice(path.length)});return res.end();
    }
    const file=files.get(path);
    if(!file||!['GET','HEAD'].includes(req.method)){res.writeHead(404);return res.end()}
    try {
      const body=await readFile(file);
      res.writeHead(200,{'Content-Type':mime[file.pathname.split('.').pop()],'Cache-Control':'no-store',
        'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'none'; object-src 'none'; frame-ancestors 'none'"});
      res.end(req.method==='HEAD'?undefined:body);
    } catch {res.writeHead(500);res.end()}
  }).listen(port,host,()=>console.log('http://'+host+':'+port+'/stack-game/'));
}
