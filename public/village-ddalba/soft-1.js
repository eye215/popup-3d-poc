/* The map's snowy trees, plump and round: four rings of fat leaves, each under a cushion of snow made of soft balls. Takes the place of Tree and TreeFar in models.js; about the same height and width */
{const {sin,cos,PI}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const LOW=[62,104,56],TOP=[134,176,92],SNOW=[255,250,255],DUSK=[222,204,242];
const make=(rows,cols,ring)=>{const P=[],N=[],C=[],I=[];
/* a ball stretched by r along the way out (tilted down by t), w across and h up. a: which way out it lies, d: how far, y: how high */
const ball=(a,d,y,r,w,h,t,c0,c1)=>{const o=P.length/3,O=[sin(a)*cos(t),-sin(t),cos(a)*cos(t)],W=[cos(a),0,-sin(a)],U=[sin(a)*sin(t),cos(t),cos(a)*sin(t)];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const p=i/rows*PI,b=j/cols*TAU,q=[sin(p)*sin(b),sin(p)*cos(b),cos(p)];for(let k=0;k<3;k++)P.push([sin(a)*d,y,cos(a)*d][k]+O[k]*q[0]*r+W[k]*q[1]*w+U[k]*q[2]*h);const n=nrm([0,1,2].map(k=>O[k]*q[0]/r+W[k]*q[1]/w+U[k]*q[2]/h));N.push(...n.map(v=>Math.round(v*127)),0);C.push(...mix(c0,c1,Math.min(1,Math.max(0,.62+q[2]*.7))).map(Math.round),255)}
for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=o+i*(cols+1)+j,b=a+cols+1;if(i)I.push(a,a+1,b);if(i<rows-1)I.push(b,a+1,b+1)}};
ball(0,0,.42,.26,.26,.75,0,[142,90,70],[178,122,98]);
[[1.02,1.74],[2.06,1.36],[3.02,.98],[3.88,.60]].forEach(([y,R],t)=>{const m=[ring+2,ring+1,ring,ring-1][t],n=[ring+1,ring,ring-1,ring-2][t];
for(let i=0;i<m;i++)ball((i+.5*(t%2))/m*TAU,R*.66,y-.02,R*.42,R*2.5/m,R*.17+.04,.42,LOW,TOP);
for(let i=0;i<n;i++)ball((i+.25+.4*(t%2))/n*TAU,R*.52,y+.25*R+.06,R*.44,R*2.35/n,R*.23+.07,.38,DUSK,SNOW);
ball(0,0,y+.42*R+.12,R*.60,R*.60,R*.42+.16,0,DUSK,SNOW)});ball(0,0,4.56,.22,.22,.44,0,DUSK,SNOW);
return{p:new Float32Array(P).buffer,n:new Int8Array(N).buffer,c:new Uint8Array(C).buffer,i:new Uint16Array(I).buffer}};
MODELS.Tree=make(6,9,7);MODELS.TreeFar=make(3,5,5)}
