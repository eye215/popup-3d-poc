/* Made by fruit.py from smoothie.js: the harvest's own strawberry and banana. FRUITS.berry / banana: {P,N,C,I}, metres; .mid (berry only) and .lite: the same with fewer triangles */
window.FRUITS=(()=>{const{sin,cos,min,max,abs,PI,hypot}=Math,atan2=Math.atan2,TAU=PI*2,clamp=(v,a,b)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t),nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],model=()=>0;
const kit=(bone=0,profileScale=null)=>{const P=[],N=[],C=[],I=[],K={
  grid(rows,cols,f){const o=P.length/3,pt=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)pt.push(f(i/rows,j/cols));const at=(i,j)=>pt[i*(cols+1)+j].p;
    for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const q=pt[i*(cols+1)+j],e=1e-3,u=i/rows,v=j/cols,a=f(u-e,v).p,b=f(u+e,v).p,d=f(u,v-e).p,g=f(u,v+e).p;let n=crs([g[0]-d[0],g[1]-d[1],g[2]-d[2]],[b[0]-a[0],b[1]-a[1],b[2]-a[2]]);n=hypot(...n)<1e-12?q.n||[0,1,0]:nrm(n);if(q.flip)n=n.map(x=>-x);P.push(...q.p);N.push(n[0]*127,n[1]*127,n[2]*127,bone);C.push(...q.c,255);
      if(i<rows&&j<cols){const e=o+i*(cols+1)+j;I.push(e,e+cols+1,e+1,e+1,e+cols+1,e+cols+2)}}return K},
  /* profile [[radius,y,[r,g,b]?],...] turned around y */
  lathe(pr,col,seg=28,[x=0,y=0,z=0]=[]){const n=pr.length-1;return K.grid(n,seg,(u,v)=>{const t=clamp(u,0,1)*n+(u<0?u*n:u>1?(u-1)*n:0),i=clamp(Math.floor(t),0,n-1),k=t-i,A=pr[i],B=pr[i+1],r=A[0]+(B[0]-A[0])*k,a=v*TAU,scale=profileScale?profileScale(a,r):[1,1];return{p:[x+sin(a)*r*scale[0],y+A[1]+(B[1]-A[1])*k,z+cos(a)*r*scale[1]],c:(k>.5?B:A)[2]||col,flip:true}})},
  tube(path,seg,col){const n=path.length-1,fr=path.map((_,i)=>{const a=path[max(0,i-1)],b=path[min(n,i+1)],t=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),w=nrm(crs(t,abs(t[2])>.8?[1,0,0]:[0,0,1]));return[w,crs(w,t)]});return K.grid(n,seg,(u,v)=>{const i=clamp(Math.round(u*n),0,n),q=path[i],a=v*TAU,k=(u*n-i),b=path[clamp(i+(k>0?1:-1),0,n)],m=abs(k),[w,U]=fr[i];return{p:[0,1,2].map(j=>q[j]+(b[j]-q[j])*m+(w[j]*cos(a)+U[j]*sin(a))*(q[3]+(b[3]-q[3])*m)),c:col(i/n),flip:true}})},
  ball(x,y,z,a,b,d,col,r=8,s=12){return K.grid(r,s,(u,v)=>{const p=u*PI,q=v*TAU,n=[sin(p)*sin(q),cos(p),sin(p)*cos(q)];return{p:[x+n[0]*a,y+n[1]*b,z+n[2]*d],c:col,n,flip:true}})},
  box(x,y,z,a,b,d,col){for(const[u,v,w]of[[[1,0,0],[0,1,0],[0,0,1]],[[-1,0,0],[0,1,0],[0,0,-1]],[[0,0,1],[0,1,0],[-1,0,0]],[[0,0,-1],[0,1,0],[1,0,0]],[[1,0,0],[0,0,-1],[0,1,0]]]){const h=[a,b,d];K.grid(1,1,(s,t)=>{const i=s*2-1,j=t*2-1;return{p:[0,1,2].map(k=>[x,y,z][k]+(u[k]*i+v[k]*j+w[k])*h[k]),c:col,n:w}});const o=N.length-16;for(let q=0;q<4;q++)for(let k=0;k<3;k++)N[o+q*4+k]=w[k]*127}return K},
  raw:(p,n,cc,i)=>{const o=P.length/3;P.push(...p);N.push(...n);C.push(...cc);for(const q of i)I.push(o+q)},
  get arrays(){return{P,N,C,I}}};return K};
const RED=[238,62,84];
const smooth=(p,n=5)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,h=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([max(0,h(0)),h(1)])}}o.push(p.at(-1));return o},turned=l=>l.flatMap(([c,...p])=>smooth(p).map(q=>[...q,c]));
const LEAF=[100,152,46],LEAF2=[166,210,86],BERRY=turned([[RED,[0,-.100],[.030,-.092],[.068,-.062],[.099,-.016],[.106,.024],[.094,.059],[.058,.081],[0,.069]]]).filter((_,i)=>i%2===0||i>34);
const lerp3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),berryC=y=>y>.060?lerp3([255,73,98],[255,135,142],clamp((y-.060)/.015,0,1)):lerp3([236,33,71],[255,73,98],clamp((y+.11)/.13,0,1)),berryR=y=>{for(let i=1;i<BERRY.length;i++){const[a,b]=BERRY[i-1],[c,d]=BERRY[i];if(d>=y)return a+(c-a)*(y-b)/(d-b||1)}return .05};
const berryKit=kit();berryKit.lathe(BERRY.map(([a,y])=>[a,y,berryC(y)]),RED,24);
[[-.068,5],[-.036,7],[-.002,8],[.032,8]].forEach(([y,n],k)=>{for(let i=0;i<n;i++){const a=(i+(k%2)/2)/n*TAU,q=berryR(y)-.0005;berryKit.ball(sin(a)*q,y,cos(a)*q,.0058,.009,.0058,[255,235,159],5,8)}});
/* five short fat leaves, round at the tip, that stand up from the shoulder, and a stub of a stalk */
for(let i=0;i<5;i++){const a=i/5*TAU+.35,l=[.074,.066,.076,.064,.070][i],up=[.036,.012,.026,.040,.010][i];berryKit.grid(7,10,(u,v)=>{const q=clamp(u,0,1),d=.004+q*l,w=q>=1?0:.032*Math.pow(max(0,1-Math.pow(abs(q*1.12-.60)/.60,2.6)),.5),b=v*TAU,h=.081+up*q*q+.006*sin(q*PI)+(w*.50)*sin(b);return{p:[sin(a)*d+cos(a)*w*cos(b),h,cos(a)*d-sin(a)*w*cos(b)],c:lerp3(LEAF,LEAF2,.5+.5*sin(b))}})}
berryKit.tube([[0,.074,0,.013],[.002,.098,0,.0105],[.004,.106,0,.0095],[.004,.107,0,.001]],8,()=>LEAF2);

const SUN=[255,248,149],SUN2=[255,187,39],ROWS=[0,.05,.10,.15,.20,.25,.31,.38,.46,.54,.62,.70,.77,.83,.88,.92,.945,.96,.961,.985,.99,1],ROWF=ROWS.filter((_,i)=>i%2===0||i>15);
const nana=(k,way,R,T=ROWS,seg=20,far=[0,0,1])=>{const n=T.length-1,fr=T.map(t=>{const a=way(max(0,t-.03)),b=way(min(1,t+.03)),d=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),w=nrm(crs(d,far));return[way(t),w,crs(w,d)]});
  k.grid(n,seg,(u,v)=>{const x=clamp(u,0,1)*n,i=min(n-1,Math.floor(x)),f=x-i,t=T[i]+(T[i+1]-T[i])*f,m=q=>lerp3(fr[i][q],fr[i+1][q],f),p=m(0),w=m(1),U=m(2),b=v*TAU,g=t<.10?.34:t<.34?.34+.62*ease((t-.10)/.24):t<.66?.96+.04*sin((t-.34)/.32*PI):t<=.96?.96-.46*Math.pow((t-.66)/.30,1.9):t<.988?.30:.30*(1-t)/.012,q=R*g*(1+.012*cos(5*b)*min(1,g*1.3)),e=clamp((.72-cos(b))/1.45,0,1);return{p:[0,1,2].map(j=>p[j]+(w[j]*cos(b)+U[j]*sin(b))*q),flip:true,c:t>.984?[204,128,60]:lerp3(SUN,SUN2,.78*ease(e)+.20*t)}})};
const BEND=t=>{const a=1.50-t*2.12;return[sin(a)*.225,.246-cos(a)*.195,0]},CUT=[222,170,84],banKit=kit();nana(banKit,BEND,.065);
{const[x,y]=BEND(0);banKit.box(x+.001,y+.010,0,.023,.017,.021,[250,212,74]);banKit.box(x+.001,y+.029,0,.0205,.003,.0185,CUT)}
const midKit=kit();midKit.lathe(BERRY.filter((_,i)=>i%3===0||i>=BERRY.length-2).map(([a,y])=>[a,y,berryC(y)]),RED,14);
[[-.068,5],[-.036,7],[-.002,8],[.032,8]].forEach(([y,n],k)=>{for(let i=0;i<n;i++){const a=(i+(k%2)/2)/n*TAU,q=berryR(y)-.0005;midKit.ball(sin(a)*q,y,cos(a)*q,.0058,.009,.0058,[255,235,159],2,4)}});
/* five short fat leaves, round at the tip, that stand up from the shoulder, and a stub of a stalk */
for(let i=0;i<5;i++){const a=i/5*TAU+.35,l=[.074,.066,.076,.064,.070][i],up=[.036,.012,.026,.040,.010][i];midKit.grid(4,6,(u,v)=>{const q=clamp(u,0,1),d=.004+q*l,w=q>=1?0:.032*Math.pow(max(0,1-Math.pow(abs(q*1.12-.60)/.60,2.6)),.5),b=v*TAU,h=.081+up*q*q+.006*sin(q*PI)+(w*.50)*sin(b);return{p:[sin(a)*d+cos(a)*w*cos(b),h,cos(a)*d-sin(a)*w*cos(b)],c:lerp3(LEAF,LEAF2,.5+.5*sin(b))}})}
midKit.tube([[0,.074,0,.013],[.002,.098,0,.0105],[.004,.106,0,.0095],[.004,.107,0,.001]],5,()=>LEAF2);

const lb=kit();lb.lathe(BERRY.filter((_,i)=>i%4===0||i===BERRY.length-1).map(([a,y])=>[a,y,berryC(y)]),RED,10);for(let i=0;i<5;i++){const a=i/5*TAU+.35;lb.grid(2,5,(u,v)=>{const q=clamp(u,0,1),w=q>=1?0:.030*sin((.25+q*.6)*PI),b=v*TAU,d=.004+q*.07;return{p:[sin(a)*d+cos(a)*w*cos(b),.082+.02*q+w*.5*sin(b),cos(a)*d-sin(a)*w*cos(b)],c:LEAF2}})}
const ln=kit();nana(ln,BEND,.065,ROWF,8);
return{berry:berryKit.arrays,mid:{berry:midKit.arrays},banana:banKit.arrays,lite:{berry:lb.arrays,banana:ln.arrays}}})();
