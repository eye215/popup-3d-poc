/* The two smoothie shops, left and right of the greenhouse door, from the design board: a horseshoe counter for five people standing outside, a striped awning all the way round, thick snow, the big cup with bananas on top and a shelf at the back.
   Its own axes: s to the right, w to the front, in metres; the right one stands at AT (shop axes) turned by AT.a, the left one is its mirror. Needs cosy.js and houses.js */
{const{kit,PINK,DEEP,CREAM,SNOW,DUSK,GOLD,berry,bush}=cosy,{sin,cos,abs,sqrt,floor,min,max,hypot,atan2,PI}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const AT={x:5.2,z:5.9,a:.35},R=2.75,END=1.95,RO=3.05,BK=.95,SEATS=[-1.2,-.6,0,.6,1.2],POSTS=[-1.5,-.9,-.3,.3,.9,1.5],BAN=[255,212,64],WHITE=[238,200,190],TOP=.966;
const SHOPS=[AT,{x:-AT.x,z:AT.z,a:-AT.a}],place=(A,t,r,y,k=1,turn=0)=>[A.x+sin(A.a+t)*r,y,A.z+cos(A.a+t)*r,A.a+t+turn,k],mid=(A,s,w)=>[A.x+cos(A.a)*s+sin(A.a)*w,A.z-sin(A.a)*s+cos(A.a)*w];
const ring=A=>{const l=[];for(let i=0;i<=16;i++){const p=place(A,-END+2*END*i/16,R,0);l.push([p[0],p[2]])}l.push(l[0]);return l},all=f=>SHOPS.flatMap(f),busy=A=>A===AT?[-1.2,-.6,.6,1.2]:SEATS;
/* where things stand. blend[2], the middle seat of the shop on the right, is the player's; the maker stands outside */
window.STORE={AT,one:SHOPS.map(A=>[A.x,0,A.z,A.a,1]),rings:SHOPS.map(ring),cup:mid(AT,0,.95),blend:all(A=>SEATS.map(t=>place(A,t,R-.02,TOP,1,A===AT&&t===0?PI:0))),cupAt:all(A=>busy(A).map(t=>place(A,t+.20,R+.16,TOP))),bowl:all(A=>busy(A).map(t=>place(A,t-.20,R+.12,TOP))),lamp:all(A=>POSTS.map(t=>place(A,t,R+.80,1.80,.8))),cust:all(A=>(A===AT?busy(A):[-1.2,0,.6]).map(t=>{const p=place(A,t,R+1.12,0);return[p[0],p[2],p[3]+PI]}))};
const at=(t,d,y,c)=>[sin(t)*(R+d),y,cos(t)*(R+d),c],k=kit();
/* outline swept round the counter, both ends closed */
const bar=(half,q,cols,bump)=>k.grid(cols+2,q.length,(u,v)=>{const i=Math.round(u*(cols+2)),e=i===0||i===cols+2,a=-half+2*half*min(cols,max(0,i-1))/cols,[d,y,c]=q[Math.round(v*q.length)%q.length];return e?at(i?half:-half,0,(q[0][1]+q[floor(q.length/2)][1])/2,c):at(a,d+(bump?bump(i-1,d):0),y,bump&&(i-1)%4===0?mix(c,DEEP,.8):c)});
const soft=(o,n,y0,y1,r,c)=>[[o-r,y0,c],[o,y0+r,c],[o,y1-r,c],[o-r,y1,c],[n+r,y1,c],[n,y1-r,c],[n,y0+r,c],[n+r,y0,c]];
bar(END+.02,soft(.56,-.5,0,.15,.05,CREAM),52);
bar(END-.01,[[.42,.12,DEEP],[.42,.26,[246,92,146]],[.42,.84,PINK],[-.38,.84,PINK],[-.38,.12,DEEP]],112,(i,d)=>i%4===0&&d>0?-.026:0);
bar(END+.03,soft(.60,-.50,.82,TOP,.05,CREAM),52);
/* lines between the seats on the top */for(const t of POSTS)if(abs(t)>.5)k.rod(at(t,-.46,TOP+.002).slice(0,3),at(t,.56,TOP+.002).slice(0,3),.012,[244,200,186],5);
/* posts with a flared head */
const post=(t,d)=>{const b=at(t,d,0);k.lathe([[0,.95,CREAM],[.13,.95,CREAM],[.135,1.04,CREAM],[.095,1.08,CREAM],[.082,1.18,CREAM],[.082,2.0,CREAM],[.12,2.2,CREAM],[.24,2.46,CREAM]],12,b[0],0,b[2])};for(const t of POSTS)post(t,.44);for(const m of[-1,1])post(m*(END-.06),-.05);
/* roof outline: a circle cut straight at the back, q goes round in even steps, o pushes it out */
const rho=(a,o)=>{const c=max(1e-4,-cos(a));return 1/((1/(RO+o))**9+(c/(BK+o+.25))**9)**(1/9)},LEN=[];{let l=0,p=null;for(let i=0;i<=900;i++){const a=-PI+i/900*TAU,r=rho(a,.2),n=[sin(a)*r,cos(a)*r];if(p)l+=hypot(n[0]-p[0],n[1]-p[1]);LEN.push([l,a]);p=n}for(const e of LEN)e[0]/=l}
const ang=q=>{q-=floor(q);let i=LEN.findIndex(e=>e[0]>=q);if(i<1)i=1;const[a,b]=[LEN[i-1],LEN[i]];return a[1]+(b[1]-a[1])*(q-a[0])/((b[0]-a[0])||1)};
const edge=(q,o,y,c)=>{const a=ang(q),r=rho(a,o);return[sin(a)*r,y,cos(a)*r,c]};
const N=30;for(let i=0;i<N;i++){const odd=i%2,c=odd?[255,236,222]:[248,92,146],lo=odd?[250,206,190]:[232,62,120];k.grid(10,10,(v,u)=>{const e=u*2-1,b=sqrt(max(0,1-e*e*.97)),w=v*(1-.24*abs(e)**2.8),o=-.55+1.22*sin(min(1,w*1.2)*PI/2)+.10*b;return edge((i+u)/N,o,3.22-.36*w-.62*w**3+.08*b,mix(c,lo,.5*v*v+.4*(1-b)))},1)}
/* snow: a thick cushion with a wavy, rounded rim */
k.grid(16,120,(u,v)=>{const a=v*TAU,w=.10*sin(a*7+.5)+.08*sin(a*12+2)+.05*sin(a*5),t=min(1,u/.72),e=max(0,(u-.72)/.28),bulge=sin(min(1,e*1.25)*PI*.62),q=v,p=edge(q,-.02+w,0);const x=p[0]*t,z=p[2]*t,n=hypot(p[0],p[2])||1,o=.20*bulge;return[x+p[0]/n*o,3.60-.10*t*t+.05*sin(x*2.1)*cos(z*1.7)-e*.58*(.4+.6*e),z+p[2]/n*o,mix(SNOW,DUSK,min(1,e*1.1+t*.12))]},1);
/* tray and the big cup */
const CW=.95;k.lathe([[0,3.46,PINK],[1.44,3.46,PINK],[1.54,3.54,PINK],[1.54,3.68,PINK],[1.46,3.74,PINK],[1.38,3.68,DEEP],[0,3.64,DEEP]],36,0,0,CW);
const b0=3.66;k.lathe([[1.10,b0+1.18,[255,246,240]],[1.20,b0+1.20,[255,246,240]],[1.22,b0+1.27,[255,250,246]],[1.18,b0+1.33,[255,250,246]],[1.04,b0+1.33,[255,250,246]]],36,0,0,CW);
/* cream: a fat rope winding up */
{const p=[];for(let i=0;i<=110;i++){const t=i/110,a=t*TAU*4.1,r=.74*(1-t)**.85;p.push([sin(a)*r,b0+1.42+t*.98,CW+cos(a)*r])}k.tube(p,t=>.27*(1-t)**.55+.035,t=>mix([255,240,234],[255,214,222],.5+.5*sin(t*90)),12);
const g=2.4;for(let i=0;i<34;i++){const t=.06+i/34*.8,a=i*g,r=.74*(1-t)**.85+.20*(1-t)+.04;k.ball(sin(a)*r,b0+1.52+t*.98,CW+cos(a)*r,.05,.05,.05,[240,84,138],[255,130,170],5,7)}}
berry(k,.52,b0+1.78,CW+.62,.52,-.25);
/* striped straw */{const A=[.28,b0+1.5,CW-.1],B2=[.95,b0+2.95,CW-.25],n=14;for(let i=0;i<n;i++)k.rod(mix(A,B2,i/n),mix(A,B2,(i+1)/n),.115,i%2?[255,250,246]:[244,84,138],12)}
/* bananas leaning on the cup */
for(let i=0;i<4;i++){const p=[],f=i*.12;for(let j=0;j<=12;j++){const t=j/12,a=-1.35+t*2.25;p.push([.42+sin(a)*(.80-f*.3)+f*.25,b0+1.02-cos(a)*(.86-f*.9)+f*.5,CW+1.30-f*1.3+.10*sin(t*PI)-.42*t*t])}k.tube(p,t=>.05+.145*sin(min(1,.10+t*.9)*PI)**.55,t=>t<.05?[146,104,66]:t>.93?[226,176,60]:mix(BAN,[255,226,110],sin(t*PI)),10)}k.rod([1.08,b0+.50,CW+.80],[1.24,b0+.86,CW+.66],.12,[226,176,60],9);
/* back: shelf in two steps with cups and fruit, its planked back is the wall */
const planks=(x0,x1,y0,y1,z,c)=>{const n=Math.round((x1-x0)/.32);k.grid(3,n*4,(u,v)=>{const i=Math.round(v*n*4);return[x0+(x1-x0)*v,y0+(y1-y0)*u,z+(i%4===0?-.02*Math.sign(z+.9):0),i%4===0?DEEP:c]},1)};
planks(-2.35,2.35,0,1.55,-1.22,PINK);planks(-1.75,1.75,.05,1.12,-.30,[246,96,150]);planks(-1.75,1.75,1.1,1.58,-.78,[246,96,150]);
k.soft(0,.08,-.72,2.42,.10,.55,CREAM);k.soft(0,1.16,-.60,1.86,.06,.40,CREAM);k.soft(0,1.62,-1.0,2.42,.065,.30,CREAM);for(const m of[-1,1]){k.soft(m*2.30,.8,-1.02,.12,.86,.24,CREAM);k.sheet([[m*1.75,.05,-.3],[m*1.75,.05,-1.2]],[[m*1.75,1.12,-.3],[m*1.75,1.12,-1.2]],DEEP)}
const stack=(x,y,z,n)=>{for(let i=0;i<n;i++)k.lathe([[0,0,PINK],[.085,0,PINK],[.10,.10,[255,150,186]],[.115,.11,[255,236,232]],[.115,.14,[255,236,232]],[0,.14,PINK]],10,x,y+i*.13,z)};for(const m of[-1,1])for(let i=0;i<3;i++){stack(m*(1.0+i*.27),1.22,-.52,3);stack(m*(1.5+i*.26),1.68,-1.0,3)}
const bowl=(k,x,y,z,s,c,kind)=>{k.lathe([[0,0,c],[.10,0,c],[.19,.07,c],[.23,.15,c],[.21,.155,c],[.15,.09,c],[0,.08,c]].map(q=>[q[0]*s,q[1]*s,q[2]]),14,x,y,z);if(kind!==1)for(let i=0;i<5;i++){const a=i*TAU/5+.4,r=i<4?.10:0;k.ball(x+sin(a)*r*s,y+(i<4?.17:.25)*s,z+cos(a)*r*s,.082*s,.092*s,.082*s,[226,34,60],[255,92,104],6,8);k.ball(x+sin(a)*r*s,y+(i<4?.255:.335)*s,z+cos(a)*r*s,.05*s,.018*s,.05*s,[104,158,70],[150,196,96],3,6)}
if(kind!==0)for(let i=0;i<3;i++){const p=[];for(let j=0;j<=7;j++){const a=-1.2+j/7*2.2;p.push([x+(kind===2?.12:0)*s+sin(a)*.20*s,y+(.36-cos(a)*.17+i*.03)*s,z+(.09-i*.07)*s])}k.tube(p,t=>(.012+.04*sin(min(1,.12+t*.88)*PI)**.6)*s,t=>t<.05?[146,104,66]:BAN,7)}};
bowl(k,-.45,1.22,-.50,1.35,[255,226,150],1);bowl(k,.45,1.22,-.50,1.35,[255,176,196],0);bowl(k,-.75,1.68,-.98,1.25,[255,226,150],1);bowl(k,0,1.68,-.98,1.25,[255,176,196],0);bowl(k,.75,1.68,-.98,1.25,[255,226,150],1);
/* bushes at both ends */for(const m of[-1,1]){const t=m*1.86;bush(k,sin(t)*3.72,cos(t)*3.72,.44)}
MODELS.Store=k.done();
/* always bright: the floor inside and the ceiling, warm from the lanterns */
{const l=kit();l.grid(3,48,(u,v)=>{const p=edge(v,-.35,2.52);return[p[0]*u,2.52,p[2]*u,mix([255,232,196],[255,206,190],u)]},1);l.grid(3,40,(u,v)=>{const p=edge(v,-.55,.05);return[p[0]*u,.05,p[2]*u,[250,172,198]]},1);MODELS.StoreLit=l.done()}
/* drink inside the big cup and its clear lid */
{const m=kit();m.lathe([[0,b0,WHITE],[.88,b0,WHITE],[.93,b0+.05,WHITE],[1.13,b0+1.20,WHITE],[0,b0+1.22,WHITE]],40,0,0,CW);MODELS.BigDrink=m.done();
const g=kit();g.lathe([[1.16,b0+1.33,SNOW],[1.16,b0+1.62,SNOW],[1.02,b0+1.98,SNOW],[.72,b0+2.22,SNOW]],36,0,0,CW);MODELS.BigGlass=g.done()}
/* blender, cup and fruit bowl of the other four seats */
{const m=kit();m.lathe([[0,0,CREAM],[.27,0,CREAM],[.28,.04,CREAM],[.26,.07,PINK],[.25,.16,PINK],[.19,.30,PINK],[.17,.36,PINK],[.19,.38,DEEP],[.19,.43,DEEP],[0,.43,DEEP]],18);m.lathe([[.23,.97,PINK],[.245,1.0,PINK],[.24,1.05,PINK],[.15,1.09,PINK],[.06,1.10,PINK],[.07,1.14,CREAM],[.06,1.19,CREAM],[0,1.20,CREAM]],16);m.ball(0,.17,.235,.07,.07,.04,CREAM,CREAM,6,10);m.tube([[.20,.90,0],[.33,.88,0],[.37,.76,0],[.35,.62,0],[.18,.54,0]],.032,[255,206,214],8);MODELS.Mixer=m.done();
const j=kit();j.lathe([[0,.44,WHITE],[.155,.44,WHITE],[.195,.84,WHITE],[0,.85,WHITE]],18);MODELS.MixIn=j.done();const g=kit();g.lathe([[.165,.43,SNOW],[.225,.97,SNOW]],18);MODELS.MixerGlass=g.done();
const c=kit();c.lathe([[0,.01,WHITE],[.075,.01,WHITE],[.10,.24,WHITE],[0,.25,WHITE]],14);MODELS.CupIn2=c.done();const h=kit();h.lathe([[.08,0,SNOW],[.11,.26,SNOW]],14);h.lathe([[.112,.26,SNOW],[.105,.33,SNOW],[.06,.38,SNOW],[0,.39,SNOW]],14);MODELS.CupGlass=h.done();
const t=kit();t.lathe([[.112,.25,[255,240,240]],[.12,.26,[255,240,240]],[.12,.275,[255,240,240]],[.108,.28,[255,240,240]]],14);t.ball(0,.29,0,.085,.06,.085,[255,236,232],[255,250,246],5,10);t.rod([.01,.28,0],[.06,.50,-.02],.014,PINK,6);MODELS.CupTop=t.done();const f=kit();bowl(f,0,0,0,1,[255,222,130],2);MODELS.Bowl=f.done()}
}
