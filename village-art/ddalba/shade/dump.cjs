// takes the buildings out of the running map as triangles in village metres: node shade/dump.cjs <folder> (needs python3 -m http.server 8125 -d public)
const fs=require('fs'),{chromium}=require('playwright'),out=process.argv[2],U=process.env.MAP||'http://127.0.0.1:8125/village-ddalba/';
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:200,height:300}});await p.routeWebSocket(/.*/,()=>{});
await p.route(/village-ddalba\/(index\.html)?(\?.*)?$/,async q=>{const a=await q.fetch();let s=await a.text();const r=(x,y)=>{if(s.split(x).length!==2)throw Error('not found once: '+x);s=s.replace(x,()=>y)};
r('return{v,n:i.byteLength/2,d,b,k:0}}','return{v,n:i.byteLength/2,d,b,k:0,geo:[p,i]}}');r('window.village={','window.shadeParts={parts,shopParts,BQ,PB,shop};window.village={');await q.fulfill({response:a,body:s})});
await p.goto(U+'?intro=0',{timeout:60000});await p.waitForFunction(()=>window.village?.boutique.m,null,{timeout:60000});
const sets=await p.evaluate(()=>{const{parts,shopParts,BQ,PB,shop}=shadeParts,b64=a=>{let s='';const u=new Uint8Array(a.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const tri=list=>{const o=[];for(const m of list){const P=new Float32Array(m.geo[0].buffer||m.geo[0]),I=new Uint16Array(m.geo[1].buffer||m.geo[1]);for(let k=0;k<m.k;k++){const M=m.d.subarray(k*20,k*20+16);for(const i of I){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];o.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14])}}}return b64(new Float32Array(o))};
const at=(o,yaw)=>[o.x,o.z,Math.cos(yaw),Math.sin(yaw)];
return{boutique:{at:at(BQ,BQ.yaw),t:tri([BQ.m])},booth:{at:at(PB,PB.yaw),t:tri(parts.filter(p=>p.shade==='booth').map(p=>p.m))},fountain:{at:[0,0,1,0],t:tri(parts.filter(p=>p.shade==='fountain').map(p=>p.m))},shop:{at:at(shop,shop.yaw),t:tri(shopParts.filter(p=>p.mode!==4&&p.dye!==-1).map(p=>p.m))}}});
const info={};for(const[k,v]of Object.entries(sets)){info[k]={at:v.at};fs.writeFileSync(`${out}/${k}.f32`,Buffer.from(v.t,'base64'))}fs.writeFileSync(out+'/at.json',JSON.stringify(info));await b.close()})()
