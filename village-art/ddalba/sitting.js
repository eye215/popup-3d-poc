/* Sitting down: on the benches, the chairs of the two tea tables and the rim of the fountain. A button comes up beside a free seat; walking or the button gets one up again.
   Walking into a bench or a chair sits one down by itself.
   Nothing new is sent to the others: nobody can walk to where a seat is, so whoever is there sits. c: the few things of the page it needs */
window.setupSitting=c=>{
const{S,PG,SM,DR,solid,still}=c,{sin,cos,hypot,atan2,PI,min,max}=Math,wrap=a=>((a+PI)%(2*PI)+2*PI)%(2*PI)-PI;
/* seats: where, which way one looks, how high the seat is (metres). RIM: the fountain, anywhere round it */
const SEATS=[],RIM={r:6.86,y:.74},HIP=.45,OUT=1.0;
const add=(o,u,v,f,y)=>{const a=cos(o.yaw),b=sin(o.yaw);SEATS.push({x:o.x+a*u+b*v,z:o.z-b*u+a*v,f:o.yaw+f,y})};
for(const b of c.benches)for(const u of[-.5,.5])add(b,u,.06,0,.60);
for(const t of c.teas)for(const q of[-1,1])add(t,q*1.24,0,-q*PI/2,.50);
const rim=(x,z)=>{const a=atan2(x,z);return{x:sin(a)*RIM.r,z:cos(a)*RIM.r,f:a,y:RIM.y}};
/* the seat somebody is on, if any */
const under=(x,z)=>hypot(x,z)<RIM.r+.06&&hypot(x,z)>RIM.r-.06?rim(x,z):SEATS.find(s=>hypot(s.x-x,s.z-z)<.05);
/* thighs forward, shins down, hands in the lap; when greeting or holding a drink only the legs */
const bones=(o,w)=>{const A={};for(const k in o)A[c.names.indexOf(k)]={to:o[k],w};return A},both=f=>Object.assign({},...[['.L',1],['.R',-1]].map(([e,q])=>f(e,q)));
const LEGS=both((e,q)=>({['Thigh'+e]:[q*.13,-.06,1],['Shin'+e]:[q*.03,-1,.22]})),ARMS=both((e,q)=>({['UpperArm'+e]:[q*.34,-.88,.30],['Forearm'+e]:[-q*.22,-.42,.86]}));
const pose=(o,k,free)=>bones(free?{...LEGS,...ARMS}:LEGS,k);
let on=null,k=0,from=null,push=0,rest=false,led=false; // push: how long one has walked against a seat; rest: the stick has to be let go first
const go=document.createElement('button');go.type='button';go.className='ds-cta';go.id='sitgo';go.hidden=true;document.body.append(go);
document.head.append(Object.assign(document.createElement('style'),{textContent:`#sitgo{position:fixed;z-index:5;left:50%;transform:translateX(-50%);bottom:calc(146px + env(safe-area-inset-bottom));white-space:nowrap}#sitgo:active{transform:translateX(-50%) scale(.98)}#sitgo[hidden],body.play #sitgo,body.dress #sitgo,body.photo #sitgo{display:none!important}@media(max-height:480px){#sitgo{bottom:calc(20px + env(safe-area-inset-bottom))}}`}));
const taken=s=>c.others().some(o=>hypot(o.x-s.x,o.z-s.z)<.45);
const near=()=>{let b=null,d=2.4;for(const s of SEATS){const q=hypot(s.x-S.x,s.z-S.z);if(q<d&&!taken(s)){d=q;b=s}}if(!b&&hypot(S.x,S.z)<8.9){const s=rim(S.x,S.z);if(!taken(s))b=s}return b};
const sit=s=>{on=s;push=0;k=0;from=[S.x,S.z,S.face];S.m=0;S.g=S.gk=0;c.turn?.()};
const drop=()=>{on=null;S.aim=null};
const up=()=>{if(!on)return;const s=on;drop();S.x=s.x+sin(s.f)*OUT;S.z=s.z+cos(s.f)*OUT;S.face=s.f;rest=true;solid(S,.4)};
go.onclick=()=>{if(on)up();else{const s=near();if(s)sit(s)}go.blur()};
PG.sit={get on(){return on},get led(){return led},set led(v){led=v},near,sit,up,SEATS,
/* a push on the stick or a mission that starts walking gets one up */
hold(x,y){const go=hypot(x,y)>.2;if(!go)rest=false;
  if(on){if(go&&!rest){up();return false}return true}
  if(!go||rest||led||DR.on||PG.mode||SM.on||c.busy()){push=0;return false}
  let b=null,d=1.05;for(const s of SEATS){const q=hypot(s.x-S.x,s.z-S.z);if(q<d&&((s.x-S.x)*sin(S.face)+(s.z-S.z)*cos(S.face))/q>.7&&!taken(s)){d=q;b=s}}
  push=b?push+c.dt():0;if(push>.16){sit(b);rest=true;return true}return false},
height(x,z){if(on&&x===S.x&&z===S.z)return(on.y-HIP)*k+.18*sin(PI*k)*(still?0:1);const s=under(x,z);return s?s.y-HIP:null},
step(dt){
  for(const o of c.others()){const s=!o.m&&under(o.x,o.z);if(s){o.aim=pose(o,1,!o.g);o.seated=true}else if(o.seated){o.seated=false;o.aim=null}}
  if(on){if(DR.on||PG.mode||SM.on||c.busy()||k===1&&hypot(S.x-on.x,S.z-on.z)>.05)return drop();
    k=still?1:min(1,k+dt/.45);const e=k*k*(3-2*k);S.x=k===1?on.x:from[0]+(on.x-from[0])*e;S.z=k===1?on.z:from[1]+(on.z-from[1])*e;S.face=from[2]+wrap(on.f-from[2])*min(1,e*1.4);S.m=0;S.aim=pose(S,e,!S.g&&!SM.held);
    if(k<1)S.yaw+=wrap(on.f+PI-.45-S.yaw)*min(1,dt*5)}
  const other=document.getElementById('playgo'),show=S.view==='walk'&&!DR.on&&!PG.mode&&!SM.on&&!S.land&&!c.busy()&&!(other&&!other.hidden)&&(on||S.m<.3&&near());
  if(go.hidden===!!show)go.hidden=!show;if(show){const t=on?'일어나기':'앉기';if(go.textContent!==t)go.textContent=t}}}};
