// Serve only the preview and the precise assets it uses, even on shared Wi-Fi.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {networkInterfaces} from 'node:os';
const files=new Map();
function add(name,path=name) {
  files.set('/'+name,new URL(path,import.meta.url));
}
for(const file of ['index.html','product.js','studio.js','studio.css'])add(file);
for(const file of ['tokens.css','components.css','icons.js'])add(file,'../../design-system/'+file);
for(const file of ['pretendard.woff2','newsreader.woff2','newsreader-italic.woff2'])
  add(file,'../../public/jjim/minigames/smoothie-experience/fonts/'+file);
add('three.module.min.js','../../public/jjim/vendor/three.module.min.js');
files.set('/',files.get('/index.html'));
const types={js:'text/javascript',html:'text/html',css:'text/css',woff2:'font/woff2'};
const lan=Object.entries(networkInterfaces()).filter(([name])=>/^en\d+$/.test(name))
  .flatMap(([,list])=>list).filter(n=>n.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address));
const port=Number(process.env.PORT||8146);
for(const host of ['127.0.0.1',...new Set(lan.map(n=>n.address))]){
  const server=createServer((req,res)=>{
    const pathname=req.url.split('?')[0],file=files.get(pathname);
    if(!file||!['HEAD','GET'].includes(req.method)){res.writeHead(404);res.end();return}
    const body=readFileSync(file);
    const type=types[pathname.split('.').pop()]||types.html;
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Content-Length':body.length,
      'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; frame-ancestors 'none'"});
    res.end(req.method==='HEAD'?undefined:body);
  });
  server.listen(port,host,()=>console.log('http://'+host+':'+port+'/'));
}
