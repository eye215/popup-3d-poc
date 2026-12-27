/* The map's snowy trees, plump and round: four rings of fat leaves, each under a cushion of snow with a scalloped hem. Takes the place of Tree and TreeFar in models.js; about the same height and width */
{const {sin,cos,PI}=Math,TAU=PI*2,mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),nrm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const LOW=[53,100,64],TOP=[153,193,99],SNOW=[255,250,255],DUSK=[213,201,239];
const make=(rows,cols,detail)=>{const P=[],N=[],C=[],I=[];
/* a ball stretched by r along the way out (tilted down by t), w across and h up. a: which way out it lies, d: how far, y: how high */
const ball=(a,d,y,r,w,h,t,c0,c1)=>{const o=P.length/3,O=[sin(a)*cos(t),-sin(t),cos(a)*cos(t)],W=[cos(a),0,-sin(a)],U=[sin(a)*sin(t),cos(t),cos(a)*sin(t)];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const p=i/rows*PI,b=j/cols*TAU,q=[sin(p)*sin(b),sin(p)*cos(b),cos(p)];for(let k=0;k<3;k++)P.push([sin(a)*d,y,cos(a)*d][k]+O[k]*q[0]*r+W[k]*q[1]*w+U[k]*q[2]*h);const n=nrm([0,1,2].map(k=>O[k]*q[0]/r+W[k]*q[1]/w+U[k]*q[2]/h));N.push(...n.map(v=>Math.round(v*127)),0);C.push(...mix(c0,c1,Math.min(1,Math.max(0,.62+q[2]*.7))).map(Math.round),255)}
for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=o+i*(cols+1)+j,b=a+cols+1;if(i)I.push(a,a+1,b);if(i<rows-1)I.push(b,a+1,b+1)}};
// Continuous, rounded skirts. Keep the same lobes at both viewing distances.
function skirt(y,r,lobes,phase,snow){
  const offset=P.length/3,steps=lobes*detail;
  const profile=snow?[[0,.12],[.67,.04],[.91,.06],[1,.16],[.99,.28],[.83,.49],[.55,.67],[.26,.78],[0,.81]]:
    [[0,.01],[.65,-.17],[.96,-.19],[1.06,-.09],[1.04,.04],[.88,.21],[0,.55]];
  const point=(i,a)=>{
    const [w,h]=profile[i],wave=cos(a*lobes+phase),d=r*w*(1+w*w*(.048*wave+.016*sin(3*a+phase)));
    return [d*sin(a),y+r*(h-w*w*(.069*wave+.028*sin(3*a+phase))),d*cos(a)];
  };
  for(let i=0;i<profile.length;i++)for(let j=0;j<steps;j++){
    const a=j*TAU/steps,p=point(i,a),diff=(x,y)=>x.map((v,k)=>v-y[k]);
    const [x,b,z]=diff(point(i,a+.001),point(i,a-.001));
    const [u,v,w]=diff(point(Math.min(i+1,profile.length-1),a),point(Math.max(i-1,0),a));
    const normal=i===0?[0,-1,0]:i===profile.length-1?[0,1,0]:nrm([b*w-z*v,z*u-x*w,x*v-b*u]);
    P.push(...p);N.push(...normal.map(t=>Math.round(t*127)),0);
    const light=Math.min(1,Math.max(0,.55+.48*normal[1]+.05*cos(a*lobes+phase)));
    C.push(...mix(snow?DUSK:LOW,snow?SNOW:TOP,light).map(Math.round),255);
    const k=offset+i*steps+j,next=offset+i*steps+(j+1)%steps;
    if(i>0)I.push(k-steps,next,k);
    if(i>1)I.push(k-steps,next-steps,next);
  }
}
ball(0,0,.45,.275,.275,.79,0,[141,83,62],[199,136,91]);
ball(0,0,.04,.64,.59,.17,0,DUSK,SNOW);
[[1.06,1.60],[2.08,1.27],[2.91,.98],[3.60,.70]].forEach(([y,r],i)=>{
  skirt(y,r,9-i,i*2,false);
  skirt(y,r,9-i,i*2+.65,true);
});
ball(0,0,4.10,.38,.38,.49,0,DUSK,SNOW);
return{p:new Float32Array(P).buffer,n:new Int8Array(N).buffer,c:new Uint8Array(C).buffer,i:new Uint16Array(I).buffer}};
MODELS.Tree=make(7,12,8);MODELS.TreeFar=make(4,7,4)}
