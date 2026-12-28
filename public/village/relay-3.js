/* Seeing each other when the village is opened from a plain web address: a tiny MQTT client over WebSocket.
   Offers the same two calls as the room together-3.js already uses: presence(state) and onPeers(fn).
   The relays are free public test servers, so only a random id, a position, hair, greeting and the footprint switch are sent.
   For a real event, point RELAYS at your own server. Both relays are used at once, so one being down does not split people up. */
window.setupRelay=(map)=>{
const RELAYS=window.VILLAGE_RELAYS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'],BASE='ssv-k4w9x2tq7m/'+(map||'v1')+'/',GONE=9000,ALIVE=3000,MAX=150;
const me=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join(''),enc=new TextEncoder,dec=new TextDecoder,peers=new Map,subs=[],links=[];let mine=null,n=0,sentAt=0;
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]},pack=(h,body)=>{const l=[];let x=body.length;do{let d=x%128;x=x>>7;if(x)d|=128;l.push(d)}while(x);return new Uint8Array([h,...l,...body])};
const pub=(t,s)=>pack(0x30,[...str(BASE+t),...enc.encode(s)]),all=p=>{for(const l of links)if(l.up&&l.ws.bufferedAmount<2e4)l.ws.send(p)};
const say=()=>{if(!mine)return;sentAt=Date.now();all(pub('p/'+me,JSON.stringify({n:++n,s:mine})))};
let due=false;const tell=()=>{if(due)return;due=true;setTimeout(()=>{due=false;const c={peers:[...peers].map(([peer,p])=>({peer,sameTab:false,kind:'viewer',presence:p.s}))};for(const f of subs)f(c)},0)};
function hear(topic,data){if(!topic.startsWith(BASE))return;const t=topic.slice(BASE.length);if(t==='hi'){if(dec.decode(data)!==me)setTimeout(say,Math.random()*300);return}
  const id=/^p\/([0-9a-f]{16})$/.exec(t)?.[1];if(!id||id===me)return;if(!data.length){if(peers.delete(id))tell();return}if(data.length>400)return;
  let m;try{m=JSON.parse(dec.decode(data))}catch{return}if(!m||typeof m.s!=='object'||!m.s||!Number.isFinite(m.n))return;const p=peers.get(id);if(p&&m.n<=p.n){p.at=Date.now();return}if(!p&&peers.size>=MAX)return;peers.set(id,{n:m.n,s:m.s,at:Date.now()});tell()}
function open(url){const l={up:false,wait:1500,ws:null};links.push(l);const go=()=>{let ws,buf=new Uint8Array(0);try{ws=l.ws=new WebSocket(url,'mqtt')}catch{return}ws.binaryType='arraybuffer';
  const slow=setTimeout(()=>ws.close(),12000);
  ws.onopen=()=>ws.send(pack(0x10,[...str('MQTT'),4,0x06,0,40,...str('ssv'+me),...str(BASE+'p/'+me),0,0])); // clean session; an empty last message tells the others we left
  ws.onmessage=e=>{const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
    for(;;){let i=1,len=0,k=1,more=true;while(more){if(i>=buf.length)return;const d=buf[i++];len+=(d&127)*k;k*=128;more=d>127;if(i>5){ws.close();return}}if(len>65536){ws.close();return}if(buf.length<i+len)return;const h=buf[0],body=buf.subarray(i,i+len);buf=buf.slice(i+len);
      if(h>>4===2){if(body[1]){ws.close();return}ws.send(pack(0x82,[0,1,...str(BASE+'p/+'),0,...str(BASE+'hi'),0]))}
      else if(h>>4===9){clearTimeout(slow);l.up=true;l.wait=1500;ws.send(pub('hi',me));say()}
      else if(h>>4===3){const tl=body[0]<<8|body[1];hear(dec.decode(body.subarray(2,2+tl)),body.subarray(2+tl+(h&6?2:0)))}}};
  ws.onerror=()=>ws.close();ws.onclose=()=>{clearTimeout(slow);l.up=false;setTimeout(go,l.wait*(.8+Math.random()*.4));l.wait=Math.min(60000,l.wait*2)}};go();
  setInterval(()=>{if(l.up)l.ws.send(new Uint8Array([0xc0,0]))},25000)}
RELAYS.forEach(open);
setInterval(()=>{const t=Date.now();if(!document.hidden&&t-sentAt>ALIVE)say();let ch=false;for(const[k,p]of peers)if(t-p.at>GONE){peers.delete(k);ch=true}if(ch)tell()},1000);
addEventListener('pagehide',()=>all(pub('p/'+me,'')));addEventListener('pageshow',e=>{if(e.persisted)say()});
return{every:.13,delay:.32,presence:async s=>{mine=s;say()},onPeers:f=>{subs.push(f);tell()},get up(){return links.filter(l=>l.up).length}}};
