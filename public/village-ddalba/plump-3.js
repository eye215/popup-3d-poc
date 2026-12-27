/* The soft things round the map, made from the world map board: the round plane, fluffy snow banks, the fruit ring of the fountain, snow on the photo booth and the truck, a tea table. Uses the kit of cosy.js; comes after it and after plane-2.js, whose picture carries the lettering */
{const {sin,cos,abs,min,max,sqrt,hypot,PI}=Math,TAU=PI*2,{kit,berry,PINK,DEEP,BABY,CREAM,SNOW,DUSK,GOLD}=cosy,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),cl=(v,a,b)=>min(b,max(a,v)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const LEAF=[72,136,66],LEAF2=[136,192,88],WHITE=[255,252,250];

/* ---- snow bank, 2.5 long and .5 high: soft puffs run into one another, no edges */
{const k=kit(),puff=[[-.70,.02,.56,.27],[.0,-.04,.62,.33],[.70,.05,.54,.24]];
k.grid(8,28,(u,v)=>{const a=v*TAU,p=u*2.0,r=p<PI/2?sin(p):1-.10*(p-PI/2),R=1+.05*cos(a*6+.8)+.03*cos(a*4),x=sin(a)*r*R*1.26,z=cos(a)*r*R*.56;let h=0;for(const[X,Z,q,H]of puff)h+=H*Math.exp(-((x-X)**2+((z-Z)*1.3)**2)/(q*q*.8));const f=p<PI/2?cos(p)**.8:0;return[x,p<PI/2?.07+h*f:.07-(p-PI/2)*.32,z,mix(DUSK,SNOW,p<PI/2?.45+.55*ss(.02,.30,h*f):.40)]},1);MODELS.Bank=k.done()}

/* ---- the ring round the fountain: the leaves and flowers it has always had (Flowers in village/models.js), a little fresher in colour; its plain red balls become the harvest's strawberries (fruit-2.js); the bananas lie between them */
{const F=MODELS.Flowers,un=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),P=un(F.p,Float32Array),N=un(F.n,Int8Array),C=un(F.c,Uint8Array),I=un(F.i,Uint16Array),n=P.length/3,red=v=>C[v*4]>C[v*4+1]*1.9&&C[v*4]>110;
const up=[...Array(n).keys()],top=x=>up[x]===x?x:up[x]=top(up[x]),at=new Map;for(let v=0;v<n;v++){const h=[0,1,2].map(k=>Math.round(P[v*3+k]*500)).join();if(at.has(h))up[top(v)]=top(at.get(h));else at.set(h,v)}for(let t=0;t<I.length;t+=3){up[top(I[t])]=top(I[t+1]);up[top(I[t+1])]=top(I[t+2])}
const balls=new Map;for(let v=0;v<n;v++)if(red(v)){const g=balls.get(top(v))||[0,0,0,0];for(let k=0;k<3;k++)g[k]+=P[v*3+k];g[3]++;balls.set(top(v),g)}
const keep=[],col=Array.from(C);for(let t=0;t<I.length;t+=3)if(!red(I[t]))keep.push(I[t],I[t+1],I[t+2]);
for(let v=0;v<n;v++){const g=C[v*4+1];if(g>C[v*4]&&g>C[v*4+2]){const l=cl((g-90)/80,0,1);col[v*4]=100+l*70;col[v*4+1]=165+l*48;col[v*4+2]=74+l*34}}
const k=kit();k.raw({P:Array.from(P),N:Array.from(N),C:col,I:keep},0,0,0,1,0);
for(const[x,y,z,m]of balls.values()){const a=Math.atan2(x,z);k.raw(FRUITS.mid.berry,x/m+sin(a)*.06,y/m,z/m+cos(a)*.06,2,a)}
MODELS.Flowers=k.done();
/* three of the harvest's bananas, one behind the other; patch3.py puts eight of these between the bushes, at .62 */
const b=kit();for(const[x,y,z,yaw,t]of[[-.02,-.50,.16,PI-.1,.10],[.05,-.35,-.02,PI+.12,.02],[.0,-.23,-.18,PI-.05,-.06]])b.raw(FRUITS.banana,x,y,z,3.2,yaw,t);MODELS.JellyBanana=b.done()}

/* ---- snow that has settled on a flat top, hanging over its edge in soft drops */
const cap=(k,x,y,z,a,b,h,lobes)=>k.grid(8,48,(u,v)=>{const q=v*TAU,e=t=>Math.sign(t)*abs(t)**.5,X=e(sin(q)),Z=e(cos(q)),drop=.5+.5*sin(q*lobes+1.3*sin(q*2)),p=u*(1.9+.5*drop),r=p<PI/2?sin(p):1,y1=p<PI/2?cos(p)*h:-(p-PI/2)*.42;return[x+X*a*r,y+y1+.02*sin(q*3)*r,z+Z*b*r,mix(DUSK,SNOW,p<PI/2?.70+.30*cos(p*.8):.5)]},1);
{const k=kit();cap(k,0,3.42,-.10,1.16,1.05,.32,7);MODELS.BoothSnow=k.done()}
{const k=kit();cap(k,1.12,3.76,0,2.16,1.33,.24,11);MODELS.TruckSnow=k.done()}

/* ---- tea table with two chairs */
{const k=kit(),R=(r,y,c=PINK)=>[r,y,c];
k.lathe([R(0,0,CREAM),R(.40,0,CREAM),R(.42,.05,CREAM),R(.36,.10,CREAM),R(.20,.14),R(.12,.24),R(.10,.42),R(.16,.58),R(.30,.66),R(0,.66)],18);
k.grid(2,48,(u,v)=>{const a=v*TAU,r=.70+.03*u;return[sin(a)*r,.74-u*(.10+.05*abs(sin(a*7))),cos(a)*r,u>.9?DEEP:PINK]},1);
k.lathe([R(0,.70,CREAM),R(.72,.70,CREAM),R(.76,.735,CREAM),R(.72,.775,CREAM),R(.64,.78,BABY),R(0,.78,BABY)],28);
for(const s of[-1,1]){const x=s*1.18;for(const[a,b]of[[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]]){k.rod([x+a*1.15,.04,b*1.15],[x+a*.9,.42,b*.9],.045,CREAM,8);k.ball(x+a*1.15,.05,b*1.15,.062,.055,.062,DEEP,PINK,5,8)}
k.lathe([R(0,.40,CREAM),R(.28,.40,CREAM),R(.31,.44,CREAM),R(.28,.48,CREAM),R(0,.48,CREAM)],18,x,0,0);k.ball(x,.51,0,.27,.09,.27,DEEP,PINK,7,16);
const p=[];for(let i=0;i<=12;i++){const t=i/12*PI;p.push([x+s*(.24+.05*sin(t)),.46+.62*sin(t)**.75,-cos(t)*.25])}k.tube(p,.04,CREAM,8);
for(const m of[-1,1])k.ball(x+s*.29,.94,m*.075,.035,.055,.075,DEEP,PINK,5,8);k.ball(x+s*.285,.94,0,.045,.035,.035,DEEP,DEEP,5,8)}
for(const[x,z]of[[-.24,.08],[.26,-.06]]){k.lathe([R(0,.78,BABY),R(.085,.78,[255,150,176]),R(.10,.92,[255,176,150]),R(.115,1.00,[255,214,140]),R(.125,1.005,SNOW),R(.125,1.03,SNOW),R(.10,1.07,SNOW),R(.05,1.13,SNOW),R(0,1.16,SNOW)],14,x,0,z);k.rod([x+.02,1.06,z],[x+.07,1.27,z],.016,PINK,6);k.ball(x-.04,1.12,z+.05,.035,.042,.035,[206,26,58],[255,82,98],5,7)}
MODELS.TeaSet=k.done()}

/* ---- the plane, round as a toy. Same door, stairs and carpet as before (ARR walks down them): the sill is 2.448 up, the stairs begin 1.43 out. +x is the nose, the door is at x 0 and looks to -z */
{const k=kit(),H=3.42,CZ=.52,X0=-14.2,X1=4.6;
const rad=x=>{const n=cl((X1-x)/4.2,0,1),t=cl((x-X0)/8.6,0,1);return 2.06*sqrt(max(0,1-(1-n)**2.3))*(.16+.84*sin(t*PI/2)**1.15)*(t<.02?sqrt(t/.02):1)},mid=x=>H+1.12*(1-cl((x-X0)/8.6,0,1))**1.7-.16*cl((x-1.5)/3,0,1)**2;
/* a point of the hull: a runs from the top (0) down the door side */
const at=(x,a,o=0)=>{const r=rad(x)+o;return[x,mid(x)+cos(a)*r,CZ-sin(a)*r]},xs=u=>{const t=u*2-1;return(X0+X1)/2+(X1-X0)/2*sin(t*PI/2)};
k.grid(44,40,(u,v)=>[...at(xs(u),v*TAU),WHITE]);
const edge=x=>1.98+.34*ss(1.5,4.2,x)-.62*(1-ss(-13.5,-8,x)); /* the pink belly and its cream line */
k.grid(40,16,(u,v)=>{const x=xs(.012+u*.976),e=edge(x);return[...at(x,e+(TAU-2*e)*v,.022*sin(PI*min(1,min(v,1-v)*14)/2)+.004),PINK]},1);
for(const s of[1,-1]){const p=[];for(let i=0;i<=40;i++){const x=xs(.02+i/40*.96);p.push(at(x,s*edge(x),.01))}k.tube(p,.045,CREAM,6)}
/* a round pane that follows the hull */
const pane=(x,a,w,h,col,o=.02,bulge=.05,pow=.6)=>k.grid(5,32,(u,v)=>{const q=v*TAU,e=t=>Math.sign(t)*abs(t)**pow,r=sin(u*PI/2);return[...at(x+e(sin(q))*w*r,a+e(cos(q))*h*r/2,o+bulge*cos(u*PI/2)),typeof col==='function'?col(u,cos(q)*r):col]},1);
const glow=(u,v)=>mix([255,206,112],[255,244,200],.5-.5*v),glass=(u,v)=>mix([236,120,168],[255,214,232],.5-.5*v);
for(const s of[1,-1]){for(let i=0;i<8;i++){const x=-1.75-i*.98;pane(x,s*1.52,.30,.36,CREAM,.0,.05,.9);pane(x,s*1.52,.21,.25,glow,.045,.03,.9)}
pane(2.72,s*1.00,.42,.44,CREAM,0,.05);pane(2.72,s*1.00,.34,.34,glass,.045,.03);pane(3.38,s*.62,.30,.66,CREAM,0,.05);pane(3.38,s*.62,.23,.54,glass,.045,.03);
pane(3.35,s*1.72,.17,.18,[255,176,198],.0,.03,1)}
/* the way in and the door, pushed aside */
const door=(x,a,w,h,col,o,rc=.30)=>k.grid(20,14,(u,v)=>{const S=v*2-1,t=sin((u-.5)*PI),H=h*1.03,q=max(0,abs(t)-(1-rc/H))*H/rc,W=w-rc*(1-sqrt(max(0,1-q*q)));return[...at(x+S*W,a-t*h/2,o+.035*(1-S**6)*(1-t**6)),typeof col==='function'?col(u,-t):col]},1);
door(0,1.36,.72,1.34,CREAM,.02,.34);door(0,1.37,.57,1.15,(u,v)=>mix([255,216,150],[255,240,206],.5-.5*v),.05,.26);door(1.42,1.36,.58,1.20,WHITE,.09,.28);pane(1.42,1.18,.22,.26,CREAM,.115,.03,.9);pane(1.42,1.18,.15,.18,glow,.14,.02,.9);
/* wings and tail: fat slabs with round tips. from → to, chord, thickness */
const fin=(a,b,c0,c1,t0,t1,up,col,tip)=>k.grid(14,18,(u,v)=>{const s=1-(1-u)**1.6,r=s>.86?sqrt(max(0,1-((s-.86)/.14)**2)):1,q=v*TAU,C=(c0+(c1-c0)*s)*(.35+.65*r),T=(t0+(t1-t0)*s)*r,x=sin(q)*C/2,y=cos(q)*T*(.75+.25*sin(q)),p=a.map((w,i)=>w+(b[i]-w)*s);return up?[p[0]+x,p[1],p[2]+y,s>.72?tip:col]:[p[0]+x,p[1]+y,p[2],s>.72?tip:col]});
for(const s of[1,-1]){fin([-5.0,2.5,CZ+s*1.2],[-7.5,3.05,CZ+s*9.2],4.0,2.0,.34,.17,0,WHITE,PINK);fin([-12.2,4.6,CZ],[-13.4,4.95,CZ+s*3.6],2.0,1.1,.20,.12,0,WHITE,PINK);
/* engine: a fat bun with a cream lip */
const ex=-4.0,ey=1.62,ez=CZ+s*4.4,q=[[-1.75,.34,CREAM],[-1.5,.52,CREAM],[-1.35,.66,PINK],[-.6,.88,PINK],[.3,.92,PINK],[.85,.86,PINK],[.90,.86,CREAM],[1.08,.82,CREAM],[1.12,.72,CREAM],[1.0,.64,DEEP],[.7,.60,[190,62,110]],[.7,0,[190,62,110]]];
k.grid(q.length-1,22,(u,v)=>{const[x,r,c]=q[Math.round(u*(q.length-1))],a=v*TAU;return[ex+x,ey+cos(a)*r,ez+sin(a)*r,c]},1);k.ball(ex+.72,ey,ez,.24,.22,.22,CREAM,CREAM,6,10);k.soft(ex-.5,2.42,ez,.7,.42,.12,WHITE)}
fin([-11.9,4.7,CZ],[-14.0,8.3,CZ],3.3,1.9,.26,.17,1,PINK,PINK);
/* a cream heart on each side of the fin */
for(const s of[1,-1])k.grid(4,28,(u,v)=>{const t=v*TAU,q=sin(u*PI/2)*.036;return[-13.15+16*sin(t)**3*q,6.62+(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*q,CZ+s*(.17+.09*cos(u*PI/2)),CREAM]},1);
/* fat little wheels */
const wheel=(x,z,r,w)=>{k.grid(8,20,(u,v)=>{const p=u*PI,a=v*TAU,R=r*(.55+.45*sin(p)**.5);return[x+sin(a)*R,r-.05+cos(a)*R,z+cos(p)*w,[122,84,112]]});k.ball(x,r-.05,z,r*.5,r*.5,w+.05,CREAM,CREAM,6,12)};
for(const s of[-1,1]){wheel(2.3,CZ+s*.2,.36,.15);k.rod([-6.2,.4,CZ+s*1.5],[-6.2,2.3,CZ+s*1.3],.13,CREAM,10);for(const d of[-.24,.24])wheel(-6.2,CZ+s*1.5+d,.44,.18)}k.rod([2.3,.35,CZ],[2.3,1.8,CZ],.12,CREAM,10);
/* stairs with a pink runner, plump rails and ball ends */
{const Y=2.448,n=9,run=.36,dy=Y/n,z0=-1.43,zb=z0-.6-run*(n-1);k.soft(0,Y-.07,z0-.26,.82,.07,.36,CREAM);k.soft(0,Y-.012,z0-.28,.62,.016,.33,PINK);
for(let i=1;i<n;i++){const y=Y-dy*i,z=z0-.6-run*(i-.5);k.soft(0,y-.09,z,.76,.09,.21,CREAM,0,8,16);k.soft(0,y-.012,z,.60,.016,.20,PINK,0,6,16);k.soft(0,y-dy*.5-.02,z+run*.5,.58,dy*.5,.02,DEEP,0,4,12)}
for(const s of[-1,1]){const x=s*.80;k.rod([x,Y-.16,z0-.3],[x,.06,zb],.10,CREAM,10);k.rod([x,Y+.80,z0-.55],[x,.84,zb],.062,PINK,10);k.rod([x,Y+.80,z0-.06],[x,Y+.80,z0-.55],.062,PINK,10);
for(const t of[0,.25,.5,.75,1]){const z=z0-.55+(zb-z0+.55)*t,y=Y*(1-t);k.rod([x,y,z],[x,y+.80+.02*t,z],.045,CREAM,8)}k.ball(x,.90,zb,.12,.12,.12,DEEP,PINK,7,10);k.ball(x,Y+.84,z0-.55,.09,.09,.09,DEEP,PINK,6,10);k.ball(x,.05,zb,.13,.10,.13,DEEP,PINK,6,10)}
for(const s of[-1,1])k.rod([s*.6,.02,z0-.32],[s*.6,Y-.1,z0-.32],.075,CREAM,8)}
/* the lettering of the old plane's picture, laid on the hull above the windows */
const o=k.done(),n0=o.p.byteLength/12,L=kit(),uv=[];for(const s of[1,-1]){const nx=30,ny=4;L.grid(ny,nx,(u,v)=>{const x=s>0?-1.5-v*6.9:-8.4+v*6.9;uv.push((1056+v*592)/2048,1-(136+u*116)/1280);return[...at(x,s*(.60+u*.62),.03),[255,255,255]]},1)}
const l=L.done(),join=(T,a,b)=>{const r=new T(a.byteLength/T.BYTES_PER_ELEMENT+b.byteLength/T.BYTES_PER_ELEMENT);r.set(new T(a));r.set(new T(b),a.byteLength/T.BYTES_PER_ELEMENT);return r.buffer};
MODELS.Plane={p:join(Float32Array,o.p,l.p),n:join(Int8Array,o.n,l.n),c:join(Uint8Array,o.c,l.c),i:join(Uint16Array,o.i,new Uint16Array(l.i).map(v=>v+n0).buffer),u:new Float32Array([...Array(n0*2).fill(-1),...uv]).buffer};if(n0+l.p.byteLength/12>65535)throw Error('plane too big')}
}
