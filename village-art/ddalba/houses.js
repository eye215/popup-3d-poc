/* The buildings, from the design boards: the glass greenhouse and the boutique. Metres, +z is the front. Needs cosy.js. The smoothie shop is in shop.js */
{const{kit,PINK,DEEP,BABY,CREAM,SNOW,DUSK,GOLD,GLOW}=cosy,{sin,cos,abs,sign,sqrt,floor,min,max,hypot,PI}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),range=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const SHADE=[250,206,190],LEAF=[104,158,70],LEAF2=[150,196,96],RED=[240,52,72];
/* an upright arch: up one side, round, down the other */
const arch=(x,y,z,w,h,n=12)=>[[x-w,y,z],...range(n,t=>[x-w*cos(t*PI),y+h-w+w*sin(t*PI),z]),[x+w,y,z]];
const berry=(k,x,y,z,s,rz=0)=>{const t=(a,b,c,col)=>[x+(a*cos(rz)-b*sin(rz))*s,y+(a*sin(rz)+b*cos(rz))*s,z+c*s,col];k.grid(10,14,(u,v)=>{const p=u*PI,q=v*TAU,r=sin(p)**.8*(.62+.30*cos(p)*.9);return t(sin(q)*r,cos(p)*.62-.05,cos(q)*r*.55,mix(RED,[255,96,110],.5+.5*cos(p)))});
for(const[a,b]of[[-.25,.22],[.24,.24],[0,.02],[-.30,-.05],[.30,-.04],[-.14,-.26],[.15,-.25],[0,.40]])k.ball(...t(a,b,.32*sqrt(max(.05,1-(a/.75)**2))).slice(0,3),.030*s,.045*s,.02*s,[255,220,120],[255,220,120],4,6);
for(let i=0;i<6;i++){const a=i/6*TAU;k.ball(...t(sin(a)*.30,.52+.06*cos(a),cos(a)*.17+.05).slice(0,3),.20*s,.07*s,.13*s,LEAF,LEAF2,5,8)}k.rod(t(0,.5,0).slice(0,3),t(.04,.80,0).slice(0,3),.05*s,LEAF,6)};
/* snow-capped bush with berries and flowers in a cream box */
const bush=(k,x,z,w=.42,y=0)=>{k.soft(x,y+.24,z,w,.24,w*.8,CREAM);k.soft(x,y+.47,z,w*1.1,.05,w*.9,[255,240,226]);for(let i=0;i<9;i++){const a=i*2.4,r=i?w*.62:0;k.ball(x+sin(a)*r,y+.62+(i%3)*.06,z+cos(a)*r*.8,w*.42,.15,w*.40,LEAF,LEAF2,5,8)}k.ball(x,y+.88,z-.02,w*.62,.13,w*.5,DUSK,SNOW,6,10);
for(let i=0;i<7;i++){const a=i*.95-1.4,r=w*.86;k.ball(x+sin(a)*r,y+.63+.07*(i%2),z+cos(a)*r*.86,.062,.062,.062,i%3===1?[255,250,244]:RED,i%3===1?[255,250,244]:[255,110,120],5,7)}};
const lump=(k,x,z,a,b,c)=>k.ball(x,0,z,a,b,c,DUSK,SNOW,7,12);

/* ---- greenhouse: pink planks below, cream frame, round glass roof, open arched doors, strawberry badge, snow along the ridge */
{const X=4.25,Z=3.5,E=3.0,UP=2.75,k=kit(),t=kit(),h=kit(),v=(a,z,o=0)=>[(X+o)*cos(a),E+(UP+o)*sin(a),z];
window.cosy.berry=berry;window.cosy.bush=bush;window.cosy.arch=arch;window.GH_WALLS=[[1.2,Z],[X,Z],[X,-Z],[-X,-Z],[-X,Z],[-1.2,Z]];
/* low wall: plank by plank */
const wall=(ax,az,bx,bz)=>{const l=hypot(bx-ax,bz-az),n=Math.round(l/.42),dx=(bx-ax)/l,dz=(bz-az)/l,q=(d,y,e,c)=>[ax+dx*d+dz*e,y,az+dz*d-dx*e,c];
for(const s of[-1,1])k.grid(4,n*4,(u,w)=>{const i=Math.round(w*n*4),e=.10-(i%4===0?.022:0);return q(w*l,.05+u*.75,e*s,i%4===0?DEEP:mix(PINK,[255,140,178],u*.5))},1);
const cx=(ax+bx)/2,cz=(az+bz)/2,a=abs(dx)*l/2+.14,b=abs(dz)*l/2+.14;k.soft(cx,.09,cz,a,.10,b,CREAM);k.soft(cx,.84,cz,a,.075,b,CREAM)};
wall(1.42,Z,X,Z);wall(-X,Z,-1.42,Z);wall(X,Z,X,-Z);wall(-X,-Z,-X,Z);wall(X,-Z,-X,-Z);
const up=(x,z,r)=>k.rod([x,.85,z],[x,E,z],r,CREAM,9);for(const x of[-X,X])for(const z of[-Z,Z]){k.rod([x,0,z],[x,E+.02,z],.20,CREAM,12);k.ball(x,E+.05,z,.26,.15,.26,CREAM)}
for(const m of[-1,1]){for(const z of[-1.75,0,1.75])up(m*X,z,.115);up(m*2.15,-Z,.115);up(m*2.85,Z,.115)}up(0,-Z,.115);
for(const m of[-1,1]){k.soft(m*X,E,0,.13,.11,Z+.05,CREAM);k.soft(m*2.86,E,Z,1.42,.11,.13,CREAM);k.soft(m*X,2.35,0,.05,.045,Z,CREAM,0,6,12);k.soft(m*2.86,2.35,Z,1.38,.045,.05,CREAM,0,6,12)}k.soft(0,E,-Z,X,.11,.13,CREAM);k.soft(0,2.35,-Z,X,.045,.05,CREAM,0,6,12);
/* door frame and the two leaves, swung open */
t.tube(arch(0,0,Z+.03,1.36,3.42,20),.24,CREAM,12);t.tube(arch(0,0,Z+.15,1.17,3.20,20),.06,PINK,8);
for(const m of[-1,1]){const L=1.12,A=1.95,P=(d,y,o=0)=>[m*(1.17+cos(A)*d*-1+o*sin(A)),y,Z+.12+sin(A)*d+o*cos(A)],top=d=>1.98+sqrt(max(0,L*L-(L-d)**2)),pts=[P(.05,.08),...range(9,q=>P(.05+q*(L-.1),top(.05+q*(L-.1))-.06)),P(L-.05,.08)];k.tube(pts,.075,PINK,8,true);k.rod(P(.05,.85),P(L-.05,.85),.06,PINK,7);k.rod(P(.05,1.95),P(L-.05,1.95),.045,PINK,7);k.sheet([P(.05,.1),P(L-.05,.1)],[P(.05,.83),P(L-.05,.83)],DEEP);for(const s of[-1,1])k.ball(...P(L-.12,1.35,s*.11),.07,.07,.07,GOLD,[255,226,140],6,8);
h.sheet(range(9,q=>P(.05+q*(L-.1),.85)),range(9,q=>P(.05+q*(L-.1),top(.05+q*(L-.1))-.06)),[255,214,226])}
/* step */k.lathe([[0,.045,CREAM],[1.72,.045,CREAM],[1.80,.02,SHADE],[1.80,-.1,SHADE]],32,0,0,Z+.1);
/* roof ribs */
const N=28,rib=(z,r,o=0)=>t.tube(range(N,q=>v(q*PI,z,o)),r,CREAM,9);rib(Z,.22);rib(-Z,.22);for(const z of[-1.75,0,1.75])rib(z,.13);for(const a of[.42,.86,PI-.86,PI-.42])t.rod(v(a,-Z),v(a,Z),.085,CREAM,8);t.rod(v(PI/2,-Z,.03),v(PI/2,Z+.05,.03),.12,CREAM,10);
/* fan bars in both gables */
for(const s of[-1,1]){const z=s*Z;for(const a of[.40,.80,PI-.80,PI-.40]){const e=v(a,z);t.rod([1.05*cos(a)*(s>0?1.45:1),E+(s>0?.55*sin(a):.05),z],e,.095,CREAM,8)}t.tube(range(14,q=>[(s>0?2.6:2.1)*cos(q*PI),E+(s>0?1.72:1.45)*sin(q*PI),z]),.08,CREAM,8)}
/* badge */{const y=E+1.42,z=Z+.24;const f=(r,o)=>range(40,q=>{const a=q*TAU,s=r*(1+.055*cos(a*8));return[sin(a)*s*.92,y+cos(a)*s*1.08,z+o]}).slice(0,-1);
t.grid(4,40,(u,w)=>{const a=w*TAU,s=.86*(1+.055*cos(a*8)),q=[0,1,1,.96,0][Math.round(u*4)],d=[-.12,-.12,.05,.12,.12][Math.round(u*4)];return[sin(a)*s*.92*q,y+cos(a)*s*1.08*q,z+d,CREAM]});t.tube(f(.82,.13),.05,PINK,7,true);berry(t,0,y-.06,z+.20,.86)}
/* snow on the crown, wavy at its edge, hanging a little over both gables */
t.grid(10,46,(u,w)=>{const z=(w*2-1)*(Z+.30),q=(u*2-1),e=.80+.13*sin(z*2.6+(q>0?0:2))+.06*sin(z*5.3+(q>0?1:0)),a=PI/2+q*e,o=.10+.36*sqrt(max(0,1-q**4))*sqrt(max(0,1-(w*2-1)**14));return[...v(a,z,o),mix(SNOW,DUSK,abs(q)**3*.9)]},1);
t.lathe([[0,0,CREAM],[.20,0,CREAM],[.16,.12,CREAM],[.10,.18,CREAM],[0,.18,CREAM]],14,0,E+UP+.32,Z-.55);t.ball(0,E+UP+.72,Z-.55,.30,.30,.30,SHADE,[255,244,234],9,14);
/* glass */
const G=[255,222,206],side=(a,b)=>h.sheet([[a[0],.9,a[1]],[b[0],.9,b[1]]],[[a[0],E,a[1]],[b[0],E,b[1]]],G);side([X,Z],[X,-Z]);side([-X,-Z],[-X,Z]);side([X,-Z],[-X,-Z]);side([1.45,Z],[X,Z]);side([-X,Z],[-1.45,Z]);
const top=kit();top.grid(24,1,(u,w)=>[...v(u*PI,(w*2-1)*Z),G],1);for(const s of[-1,1])top.sheet(range(24,q=>{const a=q*PI;return s>0?[1.40*cos(a),E+.45*sin(a),Z]:[X*cos(a),E,-Z]}),range(24,q=>v(q*PI,s*Z)),G);
/* floor */const fl=kit();fl.sheet([[-X,.055,Z],[X,.055,Z]],[[-X,.055,-Z],[X,.055,-Z]],[255,238,214]);
for(const[x,z,a,b,c]of[[X+.1,1.2,.5,.22,.8],[-X-.1,-1.4,.5,.25,.9],[X-.4,-Z-.2,.9,.25,.5],[-2,-Z-.2,1.1,.22,.45]])lump(k,x,z,a,b,c);
MODELS.GhWall=k.done();MODELS.GhRoof=t.done();MODELS.GhGlass=h.done();MODELS.GhTop=top.done();MODELS.GhFloor=fl.done()}

/* ---- boutique: two floors, a wavy gable under thick snow, bay windows with dresses, a bow over the door, a hanger sign */
{const k=kit(),l=kit(),W=2.75,B=-2.9,F=1.85,PK=[255,122,166],LIT=[255,226,150],LIT2=[255,196,96];
const gable=x=>{const a=abs(x);return 4.55+.95*(1-min(1,max(0,(a-1.35)/1.45))**2)+1.0*sqrt(max(0,1-(a/1.5)**2.4))};
const line=(n,w=W)=>range(n,t=>{const s=-1+2*t;return s*w});
/* walls */const xs=line(44);for(const z of[F,B])k.sheet(xs.map(x=>[x,0,z]),xs.map(x=>[x,gable(x),z]),u=>mix(PK,[255,128,170],u),6);for(const m of[-1,1])k.sheet([[m*W,0,B],[m*W,0,F]],[[m*W,gable(W),B],[m*W,gable(W),F]],u=>mix(PK,[255,128,170],u),4);
/* roof snow: a loop round front and back, carried along the gable line */
k.grid(48,22,(u,v)=>{const s=(u*2-1),e=min(1,(1-abs(s))/.045),x=s*(W+.30),q=v*TAU,c=sign(cos(q))*abs(cos(q))**.45,d=sign(sin(q))*abs(sin(q))**.7,zc=(B+F)/2,hz=(F-B)/2+.34,wob=.035*sin(x*4.1)+.03*sin(x*7+1),R=sqrt(max(0,1-(1-e)**2)),y=gable(min(W,abs(x))*sign(x))+.20-.10*max(0,abs(x)-W);return[x,y+(d*(.24+(d<0?wob:0)))*max(.15,R),zc+c*hz*(.94+.06*R),mix(DUSK,SNOW,min(1,max(0,d+.75)))]});
/* cream lines */for(const z of[F+.07,B-.07])k.tube(xs.map(x=>[x,gable(x)-.10,z]),.095,CREAM,8);
const band=(y,h,o)=>{k.soft(0,y,F+.02,W+o,h,o,CREAM);k.soft(0,y,B-.02,W+o,h,o,CREAM);for(const m of[-1,1])k.soft(m*W,y,(F+B)/2,o,h,(F-B)/2+o,CREAM)};band(.78,.07,.12);band(3.10,.10,.14);for(const z of[F,B])k.soft(0,.35,z,W+.05,.36,.07,DEEP);for(const m of[-1,1]){k.soft(m*W,.35,(F+B)/2,.07,.36,(F-B)/2+.05,DEEP);for(const z of[F,B])k.rod([m*W,0,z],[m*W,gable(W),z],.10,PK,10)}
/* window: P turns wall coordinates (across, up, out) into the house's */
const win=(P,x,y,w,h)=>{const A=arch(x,y,0,w,h,12);l.sheet(A.map(p=>P(p[0],y,.05)),A.map(p=>P(p[0],p[1],.05)),u=>mix(LIT2,LIT,u),3);k.tube(A.map(p=>P(p[0],p[1],.07)),.095,CREAM,8);k.tube(arch(x,y+.03,0,w-.10,h-.10,12).map(p=>P(p[0],p[1],.08)),.030,PINK,6);k.rod(P(x,y,.08),P(x,y+h-.08,.08),.026,PINK,6);k.rod(P(x-w,y+h*.45,.08),P(x+w,y+h*.45,.08),.026,PINK,6);const a=P(x-w-.16,y-.04,.12),b=P(x+w+.16,y-.04,.12);k.rod(a,b,.095,CREAM,8)};
const front=(x,y,o)=>[x,y,F+o],back=(x,y,o)=>[x,y,B-o],right=(x,y,o)=>[W+o,y,(F+B)/2-x],left=(x,y,o)=>[-W-o,y,(F+B)/2+x];
win(front,0,3.72,.62,1.95);win(front,-1.78,3.62,.36,1.05);win(front,1.78,3.62,.36,1.05);for(const x of[-1.35,1.35])for(const y of[1.25,3.62]){win(back,x,y,.40,1.2);if(abs(x)>1)for(const P of[left,right])win(P,x*.85,y,.38,y<3?1.2:1.0)}
/* balcony */k.soft(0,3.52,F+.36,.98,.07,.36,CREAM);k.soft(0,4.06,F+.66,.98,.05,.06,CREAM);for(let i=0;i<7;i++)k.lathe([[0,0,CREAM],[.045,0,CREAM],[.065,.14,CREAM],[.035,.30,CREAM],[.05,.46,CREAM],[0,.46,CREAM]],8,-.9+i*.3,3.58,F+.66);for(const m of[-1,1])k.soft(m*.92,4.06,F+.36,.05,.05,.32,CREAM,0,6,12);for(let i=0;i<7;i++){const x=-.66+i*.22;k.ball(x,4.05,F+.78,.17,.14,.15,LEAF,LEAF2,5,8);if(i%2)k.ball(x,4.08,F+.92,.06,.06,.06,RED,[255,110,120],5,7)}k.ball(0,4.18,F+.76,.55,.10,.15,DUSK,SNOW,5,12);
/* door */k.tube(arch(0,0,F+.12,.80,2.55,18),.17,CREAM,11);l.sheet(arch(0,.75,F+.06,.60,1.68,14).map(p=>[p[0],.75,p[2]]),arch(0,.75,F+.06,.60,1.68,14),u=>mix(LIT2,LIT,u),3);k.soft(0,.52,F+.09,.64,.40,.05,DEEP);k.tube(arch(0,.12,F+.13,.60,2.30,14),.06,PINK,8);k.rod([0,.12,F+.13],[0,2.38,F+.13],.055,PINK,8);for(const m of[-1,1]){k.soft(m*.31,.50,F+.13,.20,.24,.03,PINK,0,6,12);k.rod([m*.08,.80,F+.13],[m*.58,.80,F+.13],.045,PINK,7);k.ball(m*.12,1.10,F+.22,.055,.055,.055,GOLD,[255,226,140],6,8)}
/* steps */for(let i=0;i<3;i++)k.lathe([[0,.10,CREAM],[.96,.10,CREAM],[1,.06,CREAM],[1,0,SHADE]],26,0,.10*(2-i)-.01,F+.02,1.02+i*.24);
/* bow */{const y=2.80,z=F+.42;for(const m of[-1,1]){k.grid(9,14,(u,v)=>{const p=u*PI,q=v*TAU,s=cos(p),a=.34*(1-s)/2,r=sin(p)*(.12+.20*(1-s)/2);return[m*(.04+a*1.9),y+r*sin(q)+.10*(1-s)/2,z+r*.55*cos(q),mix(DEEP,[255,110,160],.5+.5*sin(q))]});k.tube([[m*.06,y-.05,z],[m*.20,y-.30,z+.02],[m*.32,y-.55,z-.02]],t=>.05+.07*t,PINK,8)}k.ball(0,y,z+.05,.13,.14,.12,DEEP,PINK,7,10)}
/* bays with a dress each */for(const m of[-1,1]){const x=m*1.82,z=F,R=.80,a=(t,r,y)=>[x+sin(t)*r,y,z+cos(t)*r*.86],H=PI/2;
const half=(q,n=18)=>k.grid(q.length-1,n,(u,v)=>{const[r,y,c]=q[Math.round(u*(q.length-1))];return[...a(-H+v*PI,r,y),c]},1);
half([[0,0,DEEP],[.80,0,DEEP],[.80,.70,PINK]]);half([[.80,.70,CREAM],[.90,.72,CREAM],[.92,.80,CREAM],[.90,.88,CREAM],[0,.89,CREAM]]);half([[0,2.44,CREAM],[.86,2.44,CREAM],[.92,2.50,CREAM],[.92,2.58,CREAM],[.86,2.62,CREAM]]);half([[.96,2.60,DEEP],[.95,2.72,PINK],[.80,2.92,PINK],[.45,3.05,PINK],[0,3.08,PINK]]);
k.grid(5,18,(u,v)=>{const t=-H+v*PI,r=.86*u+.05*sin(v*17)*u;return[...a(t,r,2.86+.26*sqrt(max(0,1-u**3))-.02*u),mix(SNOW,DUSK,u*u)]},1);
for(const t of[-H,-.52,.52,H])k.rod(a(t,.84,.85),a(t,.84,2.48),.05,CREAM,8);l.sheet([[x-.78,.9,z+.03],[x+.78,.9,z+.03]],[[x-.78,2.44,z+.03],[x+.78,2.44,z+.03]],u=>mix([255,206,120],[255,238,186],u),3);
const c=m<0?[255,246,232]:[244,56,96],d=m<0?[255,222,206]:[214,36,84];k.lathe([[0,.90,GOLD],[.16,.90,GOLD],[.16,.93,GOLD],[.02,.95,GOLD],[.02,1.3,GOLD]],10,x,0,z+.36);k.grid(9,28,(u,v)=>{const[r,y]=[[.36,1.24],[.34,1.32],[.27,1.50],[.18,1.68],[.105,1.80],[.13,1.92],[.15,2.02],[.10,2.08],[.045,2.12],[0,2.22]][Math.round(u*9)],q=v*TAU,f=u<.4?1+.09*cos(q*10):1;return[x+sin(q)*r*f,y,z+.36+cos(q)*r*f*.8,mix(d,c,.35+.65*min(1,u*1.5+.15*cos(q*10)))]});k.ball(x,1.80,z+.45,.09,.05,.05,PINK)}
/* sign */k.tube(range(12,t=>[W+.02+.95*t,3.98+.16*sin(t*PI),F+.05]),.045,CREAM,8);k.tube(range(14,t=>{const a=t*5;return[W+.42+cos(a)*.17*(1-t*.6),3.72+sin(a)*.17*(1-t*.6),F+.05]}),.03,CREAM,6);for(const x of[.55,.95])k.rod([W+x,3.95,F+.05],[W+x,3.62,F+.05],.018,GOLD,5);
k.grid(4,32,(u,v)=>{const a=v*TAU,s=.44*(1+.05*cos(a*6)),q=[0,1,1,.94,0][Math.round(u*4)],d=[-.06,-.06,.04,.08,.08][Math.round(u*4)];return[W+.75+sin(a)*s*q,3.22+cos(a)*s*.9*q,F+.05+d,PINK]});for(const s of[-1,1]){k.tube(range(32,t=>{const a=t*TAU,r=.42*(1+.05*cos(a*6));return[W+.75+sin(a)*r,3.22+cos(a)*r*.9,F+.05+s*.07]}).slice(0,-1),.032,CREAM,6,true);const z=F+.05+s*.12,c=(x,y)=>[W+.75+x,3.20+y,z];k.tube([c(-.23,-.12),c(0,.05),c(.23,-.12)],.024,[255,250,244],6,true);k.tube([c(0,.05),c(0,.11),c(.05,.16),c(0,.21),c(-.05,.17)],.02,[255,250,244],6)}
bush(k,-1.14,F+1.12,.34);bush(k,1.14,F+1.12,.34);for(const[x,z,a,b,c]of[[-W-.05,F+.1,.45,.28,.5],[W+.05,F+.05,.45,.28,.5],[-W,B,.6,.3,.5],[W,B,.6,.3,.5],[0,B-.1,1.1,.22,.35]])lump(k,x,z,a,b,c);
MODELS.Boutique=k.done();MODELS.BoutiqueLit=l.done()}
}
