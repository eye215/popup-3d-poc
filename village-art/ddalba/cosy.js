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
/* a finished shape {P,N,C,I} at x,y,z, k times as big, turned by yaw, then rolled by rz */
raw:(m,x,y,z,k=1,yaw=0,rz=0)=>{const o=P.length/3,c=cos(yaw),s=sin(yaw),d=cos(rz),e=sin(rz),t=(a,b,q)=>{const X=a*c+q*s,Z=-a*s+q*c;return[X*d-b*e,X*e+b*d,Z]};for(let i=0;i<m.P.length;i+=3){const p=t(m.P[i],m.P[i+1],m.P[i+2]);P.push(x+p[0]*k,y+p[1]*k,z+p[2]*k)}for(let i=0;i<m.N.length;i+=4)N.push(...t(m.N[i],m.N[i+1],m.N[i+2]),0);C.push(...m.C);for(const i of m.I)I.push(o+i)},
tris:()=>I.length/3,done:()=>({p:new Float32Array(P).buffer,n:new Int8Array(N).buffer,c:new Uint8Array(C).buffer,i:new Uint16Array(I).buffer})}};

/* ---- street lamp: 4.1 m, the glass (its own mesh, always lit) between 3.0 and 3.6 */
{const k=kit(),R=(r,y,c=PINK)=>[r,y,c];
k.lathe([R(0,0,DEEP),R(.40,0,DEEP),R(.45,.05),R(.45,.14),R(.38,.21),R(.33,.24),R(.37,.32),R(.36,.42),R(.27,.52),R(.18,.62),R(.135,.78),R(.115,1.5),R(.115,2.36),R(.15,2.42),R(.20,2.52),R(.20,2.60),R(.14,2.69),R(.13,2.78),R(.22,2.87),R(.31,2.92),R(.33,2.98),R(.28,3.03),R(0,3.03)],14);
for(let i=0;i<6;i++){const a=(i+.5)/6*TAU;k.rod([sin(a)*.27,2.99,cos(a)*.27],[sin(a)*.36,3.60,cos(a)*.36],.036,PINK,6)}
k.lathe([R(0,3.58,DEEP),R(.43,3.57,DEEP),R(.50,3.61),R(.50,3.67),R(.44,3.74),R(.30,3.84),R(.12,3.92),R(0,3.93)],16);
const SN=[];k.grid(5,18,(u,v)=>{const a=v*TAU,e=.41+.04*sin(a*5+.6)+.02*sin(a*3),p=u*2.05,r=sin(min(p,PI/2))*e*(p>PI/2?1-.25*(p-PI/2):1);return[sin(a)*r,3.69+.32*cos(p)+(p>PI/2?.02:0),cos(a)*r,mix(DUSK,SNOW,max(0,cos(p)*.7+.4))]},1);
k.ball(0,4.06,0,.11,.11,.11,DEEP,PINK,6,10);MODELS.Lamp=k.done();
const g=kit();g.lathe([[0,3.0,[255,176,84]],[.235,3.01,[255,186,92]],[.29,3.2,[255,226,150]],[.32,3.42,[255,240,186]],[.325,3.6,[255,214,130]],[0,3.6,[255,214,130]]],14);MODELS.LampLight=g.done()}

/* ---- lantern hanging under a roof: its hook is .7 up, the glass sits round 0 */
{const k=kit();k.rod([0,.24,0],[0,.70,0],.018,GOLD,5);k.lathe([[0,.13,GOLD],[.17,.13,GOLD],[.19,.16,GOLD],[.12,.23,GOLD],[.045,.29,GOLD],[0,.30,GOLD]],10);k.lathe([[0,-.24,GOLD],[.05,-.22,GOLD],[.11,-.19,GOLD],[.125,-.15,GOLD],[0,-.15,GOLD]],10);for(let i=0;i<5;i++){const a=i/5*TAU;k.rod([sin(a)*.115,-.17,cos(a)*.115],[sin(a)*.155,.14,cos(a)*.155],.014,GOLD,4)}MODELS.PLamp=k.done();
const g=kit();g.lathe([[0,-.16,GLOW],[.09,-.15,GLOW],[.135,-.02,[255,240,180]],[.13,.10,[255,236,170]],[0,.14,GLOW]],10);MODELS.PLampLit=g.done()}

/* ---- bench: round posts with ball ends, plump slats, snow on the corners */
{const k=kit();for(const m of[-1,1]){const x=m*.98;
k.rod([x,.02,.32],[x,.70,.32],.092,PINK);k.rod([x,.02,-.40],[x,.50,-.40],.092,PINK);k.rod([x,.46,-.40],[x,1.14,-.56],.092,PINK);k.rod([x,.70,.32],[x,.74,-.46],.082,PINK);k.rod([x,.40,.32],[x,.40,-.40],.07,PINK);
for(const[y,z,r]of[[.03,.32,.13],[.03,-.40,.13],[.74,.34,.135],[1.16,-.565,.14],[.40,.33,.11],[.42,-.41,.11]])k.ball(x,y,z,r,r,r,DEEP,PINK,5,8);
k.ball(x,.86,.26,.16,.09,.22,DUSK,SNOW,5,9);k.ball(m*.90,1.29,-.565,.25,.11,.17,DUSK,SNOW,5,9);k.ball(m*.76,1.235,-.56,.18,.08,.14,DUSK,SNOW,4,8)}
for(let i=0;i<4;i++)k.soft(0,.455,.25-i*.175,.93,.052,.084,i%2?BABY:[255,212,222],0,6,12);
for(let i=0;i<3;i++)k.soft(0,.66+i*.19,-.415-i*.045,.93,.090,.052,i%2?BABY:[255,212,222],-.23,6,12);
MODELS.Bench=k.done()}

window.cosy={kit,PINK,DEEP,BABY,CREAM,SNOW,DUSK,GOLD,GLOW}
}
