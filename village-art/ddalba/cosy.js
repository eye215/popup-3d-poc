/* Shop counters, street lamps, benches and hanging lanterns, plump and round, made from the design boards. They take the places of the models of the same names in models.js and shop.js, at the same sizes and spots */
{const {sin,cos,abs,sign,sqrt,floor,min,max,hypot,PI}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const PINK=[250,112,158],DEEP=[240,84,138],BABY=[255,196,212],CREAM=[255,230,212],SNOW=[252,247,255],DUSK=[219,205,244],GOLD=[250,180,62],GLOW=[255,214,120];
const kit=()=>{const P=[],N=[],C=[],I=[];
/* one shape: f(i/rows, j/cols) → [x,y,z,colour]. Normals come from the faces, joined where points meet. Closed shapes are turned to face outwards */
const grid=(rows,cols,f,open)=>{const o=P.length/3,p=[],t=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)p.push(f(i/rows,j/cols));const w=cols+1;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*w+j,b=a+w;t.push([a,b,a+1],[a+1,b,b+1])}
const n=new Map,key=v=>v.slice(0,3).map(x=>Math.round(x*2e3)).join(),face=t.map(([a,b,c])=>{const A=p[a],u=[0,1,2].map(k=>p[b][k]-A[k]),v=[0,1,2].map(k=>p[c][k]-A[k]);return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]});
let vol=0;const m=[0,1,2].map(k=>p.reduce((s,v)=>s+v[k],0)/p.length);t.forEach((q,i)=>{for(let k=0;k<3;k++)vol+=face[i][k]*(p[q[0]][k]-m[k])});const s=!open&&vol<0?-1:1;
t.forEach((q,i)=>{if(hypot(...face[i])<1e-9)return;for(const v of q){const h=key(p[v]),a=n.get(h)||[0,0,0];n.set(h,a.map((x,k)=>x+face[i][k]*s))}I.push(o+q[0],o+q[s>0?1:2],o+q[s>0?2:1])});
for(const v of p){const a=n.get(key(v))||[0,1,0],l=hypot(...a)||1;P.push(v[0],v[1],v[2]);N.push(...a.map(x=>Math.round(x/l*127)),0);C.push(...v[3].map(Math.round),255)}};
return{grid,
/* turned on a lathe: [radius,height,colour] from the bottom up */
lathe:(q,cols,x=0,y=0,z=0,k=1)=>grid(q.length-1,cols,(u,v)=>{const[r,h,c]=q[Math.round(u*(q.length-1))],a=v*TAU;return[x+sin(a)*r*k,y+h*k,z+cos(a)*r*k,c]}),
ball:(x,y,z,a,b,c,c0,c1=c0,rows=6,cols=10)=>grid(rows,cols,(u,v)=>{const p=u*PI,q=v*TAU,s=sin(p);return[x+s*sin(q)*a,y+cos(p)*b,z+s*cos(q)*c,mix(c0,c1,.5+.5*cos(p))]}),
/* a box with soft edges, tilted by t about x */
soft:(x,y,z,a,b,c,col,t=0,rows=8,cols=16)=>{const e=(v,k)=>sign(v)*abs(v)**k;grid(rows,cols,(u,v)=>{const p=u*PI,q=(v+.0625)*TAU,s=e(sin(p),.34),X=s*e(sin(q),.34)*a,Y=e(cos(p),.34)*b,Z=s*e(cos(q),.34)*c;return[x+X,y+Y*cos(t)-Z*sin(t),z+Y*sin(t)+Z*cos(t),col]})},
rod:(a,b,r,col,cols=8)=>{const d=[0,1,2].map(k=>b[k]-a[k]),l=hypot(...d),u=d.map(v=>v/l),s=abs(u[1])>.9?[1,0,0]:[0,1,0];let e=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]];const n=hypot(...e);e=e.map(v=>v/n);const f=[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]];const T=[[0,0],[0,1],[1,1],[1,0]];grid(3,cols,(i,j)=>{const[h,k]=T[Math.round(i*3)],q=j*TAU;return[...[0,1,2].map(m=>a[m]+d[m]*h+(e[m]*sin(q)+f[m]*cos(q))*r*k),col]})},
/* a hose through the points p; closed: the last joins the first */
tube:(p,rad,col,cols=8,closed=false)=>{const n=p.length,m=closed?n:n-1,d=i=>{const a=closed?p[(i+n-1)%n]:p[max(0,i-1)],b=closed?p[(i+1)%n]:p[min(n-1,i+1)],v=b.map((x,k)=>x-a[k]),l=hypot(...v)||1;return v.map(x=>x/l)};let e=null;const fr=[];for(let i=0;i<n;i++){const u=d(i);if(!e){const s=abs(u[1])>.9?[1,0,0]:[0,1,0];e=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]]}const q=e[0]*u[0]+e[1]*u[1]+e[2]*u[2];e=e.map((x,k)=>x-u[k]*q);const l=hypot(...e)||1;e=e.map(x=>x/l);fr.push([e,[u[1]*e[2]-u[2]*e[1],u[2]*e[0]-u[0]*e[2],u[0]*e[1]-u[1]*e[0]]])}
const R=typeof rad==='function'?rad:()=>rad,cap=closed?0:1;grid(m+2*cap,cols,(u,v)=>{const g=Math.round(u*(m+2*cap)),i=closed?g%n:min(n-1,max(0,g-1)),z=cap&&(g===0||g===m+2)?0:1,[a,b]=fr[i],q=v*TAU;return[...p[i].map((x,k)=>x+(a[k]*sin(q)+b[k]*cos(q))*R(i/(n-1))*z),typeof col==='function'?col(i/(n-1)):col]})},
/* flat sheet between two lists of points */
sheet:(a,b,col,rows=1)=>grid(rows,a.length-1,(u,v)=>{const i=Math.round(v*(a.length-1));return[...a[i].map((x,k)=>x+(b[i][k]-x)*u),typeof col==='function'?col(u):col]},1),
tris:()=>I.length/3,done:()=>({p:new Float32Array(P).buffer,n:new Int8Array(N).buffer,c:new Uint8Array(C).buffer,i:new Uint16Array(I).buffer})}};

/* ---- street lamp: 4.1 m, the glass (its own mesh, always lit) between 3.0 and 3.6 */
{const k=kit(),R=(r,y,c=PINK)=>[r,y,c];
k.lathe([R(0,0,DEEP),R(.34,0,DEEP),R(.37,.06),R(.36,.16),R(.27,.21),R(.29,.30),R(.27,.42),R(.17,.50),R(.12,.60),R(.085,.75),R(.075,2.45),R(.11,2.50),R(.145,2.58),R(.11,2.66),R(.075,2.71),R(.10,2.84),R(.21,2.92),R(.24,2.98),R(.20,3.03),R(0,3.03)],12);
for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;k.rod([sin(a)*.195,2.99,cos(a)*.195],[sin(a)*.275,3.62,cos(a)*.275],.022,PINK,5)}
k.lathe([R(0,3.58,DEEP),R(.33,3.58,DEEP),R(.385,3.62),R(.37,3.68),R(.24,3.80),R(.10,3.90),R(0,3.92)],12);
const SN=[];k.grid(5,18,(u,v)=>{const a=v*TAU,e=.29+.035*sin(a*5+.6)+.02*sin(a*3),p=u*2.05,r=sin(min(p,PI/2))*e*(p>PI/2?1-.25*(p-PI/2):1);return[sin(a)*r,3.70+.25*cos(p)+(p>PI/2?.02:0),cos(a)*r,mix(DUSK,SNOW,max(0,cos(p)*.7+.4))]},1);
k.ball(0,3.98,0,.075,.075,.075,DEEP,PINK,5,8);MODELS.Lamp=k.done();
const g=kit();g.lathe([[0,3.0,[255,176,84]],[.165,3.01,[255,186,92]],[.20,3.2,[255,226,150]],[.235,3.42,[255,240,186]],[.25,3.6,[255,214,130]],[0,3.6,[255,214,130]]],10);MODELS.LampLight=g.done()}

/* ---- lantern hanging under a roof: its hook is .7 up, the glass sits round 0 */
{const k=kit();k.rod([0,.24,0],[0,.70,0],.018,GOLD,5);k.lathe([[0,.13,GOLD],[.17,.13,GOLD],[.19,.16,GOLD],[.12,.23,GOLD],[.045,.29,GOLD],[0,.30,GOLD]],10);k.lathe([[0,-.24,GOLD],[.05,-.22,GOLD],[.11,-.19,GOLD],[.125,-.15,GOLD],[0,-.15,GOLD]],10);for(let i=0;i<5;i++){const a=i/5*TAU;k.rod([sin(a)*.115,-.17,cos(a)*.115],[sin(a)*.155,.14,cos(a)*.155],.014,GOLD,4)}MODELS.PLamp=k.done();
const g=kit();g.lathe([[0,-.16,GLOW],[.09,-.15,GLOW],[.135,-.02,[255,240,180]],[.13,.10,[255,236,170]],[0,.14,GLOW]],10);MODELS.PLampLit=g.done()}

/* ---- bench: round posts with ball ends, plump slats, snow on the corners */
{const k=kit();for(const m of[-1,1]){const x=m*.98;
k.rod([x,.02,.32],[x,.70,.32],.062,PINK);k.rod([x,.02,-.40],[x,.50,-.40],.062,PINK);k.rod([x,.46,-.40],[x,1.14,-.56],.062,PINK);k.rod([x,.70,.32],[x,.74,-.46],.055,PINK);k.rod([x,.40,.32],[x,.40,-.40],.05,PINK);
for(const[y,z,r]of[[.03,.32,.085],[.03,-.40,.085],[.74,.34,.095],[1.16,-.565,.10],[.40,.33,.08],[.42,-.41,.08]])k.ball(x,y,z,r,r,r,DEEP,PINK,5,8);
k.ball(x,.83,.27,.12,.06,.17,DUSK,SNOW,5,9);k.ball(m*.90,1.255,-.565,.20,.075,.12,DUSK,SNOW,5,9);k.ball(m*.76,1.215,-.56,.13,.055,.10,DUSK,SNOW,4,8)}
for(let i=0;i<4;i++)k.soft(0,.455,.25-i*.175,.93,.034,.078,i%2?BABY:[255,212,222],0,6,12);
for(let i=0;i<3;i++)k.soft(0,.66+i*.19,-.415-i*.045,.93,.080,.032,i%2?BABY:[255,212,222],-.23,6,12);
MODELS.Bench=k.done()}

/* ---- counter: a bent bar (6 m round) with planks, cream top and posts, a puffy striped awning all the way round and a snow cushion on it */
{const k=kit(),at=(a,d,y,c)=>[sin(a/6)*(6+d),y,cos(a/6)*(6+d)-6,c];
/* closed outline swept along the bar, ends closed */
const bar=(half,q,cols,bump)=>k.grid(cols+2,q.length,(u,v)=>{const i=Math.round(u*(cols+2)),e=i===0||i===cols+2,a=-half+2*half*min(cols,max(0,i-1))/cols,[d,y,c]=q[Math.round(v*q.length)%q.length];return e?at(i?half:-half,0,(q[0][1]+q[floor(q.length/2)][1])/2,c):at(a,d+(bump?bump(i-1,d):0),y,bump&&(i-1)%4===0?mix(c,DEEP,.75):c)});
const soft=(d,y0,y1,r,c)=>[[d-r,y0,c],[d,y0+r,c],[d,y1-r,c],[d-r,y1,c],[-d+r,y1,c],[-d,y1-r,c],[-d,y0+r,c],[-d+r,y0,c]];
bar(3.02,soft(.62,0,.14,.045,CREAM),24);
bar(2.92,[[.47,.12,DEEP],[.47,.30,PINK],[.47,.86,PINK],[-.47,.86,PINK],[-.47,.30,PINK],[-.47,.12,DEEP]],64,(i,d)=>i%4===0?-sign(d)*.022:0);
bar(3.05,soft(.65,.845,.966,.045,CREAM),24);
const post=(a,d)=>{const b=at(a,d,0,CREAM);k.lathe([[0,.95,CREAM],[.12,.95,CREAM],[.125,1.03,CREAM],[.085,1.07,CREAM],[.072,1.15,CREAM],[.072,2.05,CREAM],[.11,2.20,CREAM],[.19,2.34,CREAM]],10,b[0],0,b[2])};
for(const a of[-2.8,2.8]){post(a,.46);post(a,-.46)}for(const a of[-1.2,1.2])post(a,.50);for(const a of[-1.75,1.75])post(a,-.46);
/* rounded outline of the roof: q goes once round, s pushes it out. Even steps along the edge */
const EDGE=[];{const raw=q=>{const a=q*TAU,e=v=>sign(v)*abs(v)**.42;return[e(sin(a)),e(cos(a))]};let l=0,o=null;for(let i=0;i<=720;i++){const[x,z]=raw(i/720),p=[x*2.95,z*.62];if(o)l+=hypot(p[0]-o[0],p[1]-o[1]);EDGE.push([l,x,z]);o=p}for(const e of EDGE)e[0]/=l}
const ring=q=>{q-=floor(q);let i=EDGE.findIndex(e=>e[0]>=q);if(i<1)i=1;const[a,b]=[EDGE[i-1],EDGE[i]],t=(q-a[0])/((b[0]-a[0])||1);return[a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const roof=(q,s,y,c)=>{const[x,z]=ring(q),n=hypot(x/2.95,z/.62)||1;return at(x*2.95+x*s*.95,z*.62+z*s*.95,y,c)};
const LOBES=26;for(let i=0;i<LOBES;i++){const c=i%2?CREAM:PINK,lo=i%2?[250,208,192]:DEEP;k.grid(8,6,(v,u)=>{const e=u*2-1,b=sqrt(max(0,1-e*e*.96)),r=1-.22*abs(e)**2.6,w=v*r,s=-.12+.72*sin(min(1,w*1.25)*PI/2)+.06*b,y=2.86-.34*w-.40*w**3+.05*b;return roof((i+u)/LOBES,s,y,mix(c,lo,.45*v*v+.35*(1-b)))},1)}
/* ceiling */k.grid(2,40,(u,v)=>{const p=roof(v,.45*u,2.45,CREAM),m=at(0,0,2.45,CREAM);const[x,z]=ring(v);return u?at(x*2.95*u+x*.3*u,z*.62*u+z*.4*u,2.42,mix(CREAM,[255,206,196],.3)):at(0,0,2.42,CREAM)},1);
/* snow */k.grid(9,78,(u,v)=>{const a=v*TAU,w=.05*sin(a*7+.4)+.045*sin(a*11+2)+.03*sin(a*4),[x,z]=ring(v),t=min(1,u/.8),f=t,s=(.18+w)*t+(u>.8?-.05*(u-.8)/.2:0),h=2.80+.34*sqrt(max(0,1-t**4))+.05*sin(x*t*9)*t*(1-t)*3-(u>.8?.09*(u-.8)/.2:0);return at(x*2.95*f+x*s,z*.62*f+z*s,h,mix(SNOW,DUSK,u<.5?.05:min(1,(u-.5)*1.7)))},1);
{const m=at(0,0,0);k.lathe([[0,3.02,PINK],[.92,3.02,PINK],[1.0,3.08,PINK],[1.0,3.20,PINK],[.94,3.25,PINK],[.88,3.20,DEEP],[0,3.18,DEEP]],24,0,0,m[2]);
for(let i=0;i<3;i++){const p=[];for(let j=0;j<=8;j++){const t=j/8,a=-1.15+t*2.1;p.push([.30+sin(a)*.44+i*.03,3.76-cos(a)*(.40-i*.05)+i*.07,.86-i*.13+m[2]])}k.tube(p,t=>.025+.095*sin(min(1,.12+t*.95)*PI)**.6,t=>t<.03?[150,100,60]:t>.93?[214,170,60]:[255,212,64],8)}
k.rod([.70,3.58,.74+m[2]],[.76,3.78,.72+m[2]],.07,[214,170,60],7)}
MODELS.Counter=k.done()}
window.cosy={kit,PINK,DEEP,BABY,CREAM,SNOW,DUSK,GOLD,GLOW}
}
