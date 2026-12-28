/* Everyone who has this village open sees each other: where they walk, their hair, their greetings,
   and the fruit footprints of whoever finished a smoothie. Nothing is stored and no names are used. Alone, the village works as before. */
window.setupTogether=({S,FP,act,pose,hair,look,clean,away,map,busy,coin})=>{ // look/clean: a list of small whole numbers for the outfit. away: true while the player is not in the village. busy: 0, 1 picking fruit, 2 making a smoothie. coin: how many coins I threw and how hard, and what to do when somebody else throws one

let EVERY=.07,DELAY=.16;const people=new Map,MAX=150,TAU=Math.PI*2,num=(v,a,b)=>typeof v==='number'&&Number.isFinite(v)?Math.max(a,Math.min(b,v)):0,wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,R=v=>Math.round(v*100)/100;
const crowd=()=>Math.max(1,people.size/40); // the more there are, the less often each one tells where it is: 150 people send no more in all than 40 do
let late=0;let room=null,sent='',wait=0,gn=0,lastG=0,lastT=0,was=S.walk,pace=0,clock=0;const list=[];
/* what others send is only ever read as numbers inside known limits */
function hear(q){const d=q.presence,p=d&&d.p;if(!Array.isArray(p)||p.length<5)return;let o=people.get(q.peer);if(o&&o.said===q.presence)return;/* nothing new from this one */const s={t:clock,x:num(p[0],-90,90),z:num(p[1],-90,90),f:num(p[2],-1e3,1e3),w:num(p[3],0,1e7),go:Math.round(num(p[4],0,2))};
  if(!o){if(people.size>=MAX)return;o={x:s.x,z:s.z,face:s.f,walk:s.w,m:0,g:0,gk:0,gt:0,go:0,q:[],on:false,busy:0,hair:0,gn:null,cn:null};people.set(q.peer,o)}o.said=q.presence;
  const l=o.q.at(-1);if(!l||l.x!==s.x||l.z!==s.z||l.f!==s.f||l.w!==s.w||l.go!==s.go){if(l&&s.t-l.t>Math.max(.3,EVERY*crowd()*2.2))o.q.push({...l,t:s.t-.08});o.q.push(s);if(o.q.length>24)o.q.shift()}
  o.hair=Math.round(num(d.h,0,3));if(clean)o.look=clean(d.l);o.on=d.d===1;o.busy=Math.round(num(d.b,0,2));const g=Array.isArray(d.g)?[Math.round(num(d.g[0],0,6)),num(d.g[1],0,1e9)]:[0,0];if(o.gn!==null&&g[1]!==o.gn&&g[0])o.say=[g[0],clock+late+.12];o.gn=g[1];const c=Array.isArray(d.c)?[Math.round(num(d.c[0],0,1e6)),num(d.c[1],0,100)/100]:[0,0];if(o.cn!==null&&c[0]>o.cn)o.coin=[c[1],c[0],clock+late+.12];o.cn=c[0]}
const now=(force)=>{if(!room||away?.())return;const go=force||document.hidden?0:pace,data={p:[R(S.x),R(S.z),R(wrap(S.face)),R(S.walk),go],...(look?{l:look()}:{h:hair()}),d:FP.on?1:0,b:busy?busy():0,g:[lastG,gn],...(coin&&coin.mine()[0]?{c:coin.mine()}:{})},k=JSON.stringify(data);if(k===sent)return;sent=k;room.presence(data).catch(()=>{})};
document.addEventListener('visibilitychange',()=>now(document.hidden));
const connect=async()=>{try{const r=window.claude?.use?await window.claude.use('room'):window.setupRelay?.(map);if(!r)return;room=r;if(r.every){EVERY=r.every;DELAY=r.delay} // Claude's room there, the relay on a plain web address
  r.onPeers(c=>{const here=new Set;for(const q of c.peers)if(!q.sameTab&&q.kind==='viewer'){here.add(q.peer);hear(q)}for(const k of people.keys())if(!here.has(k))people.delete(k)},()=>{room=null;people.clear()})}catch{room=null}};connect();
return{list,get count(){return people.size},get live(){return!!room},
step(dt){clock+=dt;const goal=DELAY*crowd();late=late?late+(goal-late)*Math.min(1,dt*.6):goal;const v=(S.walk-was)/(dt||1);was=S.walk;pace=v>13?2:v>.5?1:0;if(S.g&&(S.g!==lastG||S.gt<lastT)){lastG=S.g;gn++}lastT=S.g?S.gt:0;wait-=dt;if(wait<=0){wait=EVERY*crowd();now()}
  list.length=0;for(const o of people.values()){const t=clock-late,q=o.q;while(q.length>1&&q[1].t<=t)q.shift();const a=q[0],b=q[1]||a,k=b===a?0:Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t||1)));
    const jump=Math.hypot(b.x-a.x,b.z-a.z)>4,u=jump?(k<1?0:1):k;o.x=a.x+(b.x-a.x)*u;o.z=a.z+(b.z-a.z)*u;o.face=a.f+wrap(b.f-a.f)*u;o.walk=a.w+(b.w-a.w)*u;const idle=b===a&&t-a.t>.8;if(o.say&&clock>=o.say[1]){act(o,o.say[0]);o.say=null}if(o.coin&&clock>=o.coin[2]){coin?.theirs(o,o.coin[0],o.coin[1]);o.coin=null}pose(o,idle?0:b.go,dt);list.push(o)}}}};
