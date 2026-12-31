/* Strawberry-banana smoothie, made inside the village: pick fruit in the greenhouse, blend it at the counter,
   pipe cream on top and carry the cup. window.setupSmoothie(ctx) is called once by index.html. */
window.setupSmoothie=c=>{
const{gl,S,PL,shop,toWorld,toShop,inShop,inGlass,model,put,upload,draw,mul,nrm,crs,mesh,still,station,trees,hands,noRoof}=c;
const{sin,cos,min,max,abs,PI,hypot,atan2}=Math,TAU=PI*2,$=i=>document.getElementById(i),clamp=(v,a,b)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t);
const NEED={strawberry:3,banana:2,milk:1},NAME={strawberry:'딸기',banana:'바나나',milk:'우유'};
/* ---- small mesh kit: every builder adds to one part list, so an object is one draw call ---- */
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
  done:(cap=1)=>model(new Float32Array(P),new Int8Array(N),new Uint8Array(C),new Uint16Array(I),cap),get arrays(){return{P,N,C,I}}};return K};
/* ---- models ---- */
const RED=[238,62,84],GREEN=[108,176,92],YEL=[255,214,86],PINK=[255,158,190],DEEP=[240,96,146],WHITE=[255,250,246],CREAM=[255,232,226],BLUSH=[255,206,212];
/* round soft shapes. Profiles are drawn through a few points, one list per colour */
const smooth=(p,n=5)=>{const o=[];for(let i=0;i<p.length-1;i++){const a=p[max(0,i-1)],b=p[i],c=p[i+1],d=p[min(p.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,h=q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t);o.push([max(0,h(0)),h(1)])}}o.push(p.at(-1));return o},turned=l=>l.flatMap(([c,...p])=>smooth(p).map(q=>[...q,c]));
const LEAF=[100,152,46],LEAF2=[166,210,86],BERRY=turned([[RED,[0,-.100],[.030,-.092],[.068,-.062],[.099,-.016],[.106,.024],[.094,.059],[.058,.081],[0,.069]]]).filter((_,i)=>i%2===0||i>34);
const lerp3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),berryC=y=>y>.060?lerp3([255,73,98],[255,135,142],clamp((y-.060)/.015,0,1)):lerp3([236,33,71],[255,73,98],clamp((y+.11)/.13,0,1)),berryR=y=>{for(let i=1;i<BERRY.length;i++){const[a,b]=BERRY[i-1],[c,d]=BERRY[i];if(d>=y)return a+(c-a)*(y-b)/(d-b||1)}return .05};
const berryKit=kit();berryKit.lathe(BERRY.map(([a,y])=>[a,y,berryC(y)]),RED,24);
[[-.068,5],[-.036,7],[-.002,8],[.032,8]].forEach(([y,n],k)=>{for(let i=0;i<n;i++){const a=(i+(k%2)/2)/n*TAU,q=berryR(y)-.0005;berryKit.ball(sin(a)*q,y,cos(a)*q,.0058,.009,.0058,[255,235,159],5,8)}});
/* five short fat leaves, round at the tip, that stand up from the shoulder, and a stub of a stalk */
for(let i=0;i<5;i++){const a=i/5*TAU+.35,l=[.074,.066,.076,.064,.070][i],up=[.036,.012,.026,.040,.010][i];berryKit.grid(7,10,(u,v)=>{const q=clamp(u,0,1),d=.004+q*l,w=q>=1?0:.032*Math.pow(max(0,1-Math.pow(abs(q*1.12-.60)/.60,2.6)),.5),b=v*TAU,h=.081+up*q*q+.006*sin(q*PI)+(w*.50)*sin(b);return{p:[sin(a)*d+cos(a)*w*cos(b),h,cos(a)*d-sin(a)*w*cos(b)],c:lerp3(LEAF,LEAF2,.5+.5*sin(b))}})}
berryKit.tube([[0,.074,0,.013],[.002,.098,0,.0105],[.004,.106,0,.0095],[.004,.107,0,.001]],8,()=>LEAF2);
/* cut in half, the way it goes into the blender: pale in the middle, facing +z */
const halfKit=kit();halfKit.grid(BERRY.length-1,14,(u,v)=>{const n=BERRY.length-1,t=clamp(u,0,1)*n,i=min(n-1,Math.floor(t)),k=t-i,A=BERRY[i],C=BERRY[i+1],q=A[0]+(C[0]-A[0])*k,y=A[1]+(C[1]-A[1])*k,a=PI/2+v*PI;return{p:[sin(a)*q,y,cos(a)*q],c:berryC(y),flip:true}});
halfKit.grid(22,34,(u,v)=>{const y=-.0985+u*.171,q=berryR(clamp(y,-.098,.072)),x=v*2-1,h=max(abs(x),clamp((-.072-y)/.026,0,1),clamp((y-.052)/.022,0,1)),a=atan2(x*q,y+.01),core=clamp(hypot(x*q/.026,(y-.005)/.062),0,1),ray=.5+.5*cos(a*13);return{p:[x*q,y,.002],c:h>.88?[226,34,54]:h>.76?[246,84,88]:core<1?lerp3([255,244,230],[255,176,160],core*core):lerp3([252,112,108],[255,186,170],ray*(1-(h-.2)/.6)),n:[0,0,1]}});
const rawKit=kit();{const a=berryKit.arrays,C=[];for(let i=0;i<a.C.length;i+=4){const[x,y,z]=a.C.slice(i,i+3),red=x>200&&y<170;C.push(...(red?[206,232,150]:[x,y,z]),255)}rawKit.raw(a.P,a.N,C,a.I)} // not ripe yet
/* bananas: the same thickness almost to the end, a neck, a blunt end with a small brown cap; the lower side is a shade deeper. way(t): the middle line, t 0 stalk, 1 tip */
const SUN=[255,248,149],SUN2=[255,187,39],ROWS=[0,.05,.10,.15,.20,.25,.31,.38,.46,.54,.62,.70,.77,.83,.88,.92,.945,.96,.961,.985,.99,1],ROWF=ROWS.filter((_,i)=>i%2===0||i>15);
const nana=(k,way,R,T=ROWS,seg=20,far=[0,0,1])=>{const n=T.length-1,fr=T.map(t=>{const a=way(max(0,t-.03)),b=way(min(1,t+.03)),d=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),w=nrm(crs(d,far));return[way(t),w,crs(w,d)]});
  k.grid(n,seg,(u,v)=>{const x=clamp(u,0,1)*n,i=min(n-1,Math.floor(x)),f=x-i,t=T[i]+(T[i+1]-T[i])*f,m=q=>lerp3(fr[i][q],fr[i+1][q],f),p=m(0),w=m(1),U=m(2),b=v*TAU,g=t<.10?.34:t<.34?.34+.62*ease((t-.10)/.24):t<.66?.96+.04*sin((t-.34)/.32*PI):t<=.96?.96-.46*Math.pow((t-.66)/.30,1.9):t<.988?.30:.30*(1-t)/.012,q=R*g*(1+.012*cos(5*b)*min(1,g*1.3)),e=clamp((.72-cos(b))/1.45,0,1);return{p:[0,1,2].map(j=>p[j]+(w[j]*cos(b)+U[j]*sin(b))*q),flip:true,c:t>.984?[204,128,60]:lerp3(SUN,SUN2,.78*ease(e)+.20*t)}})};
const BEND=t=>{const a=1.50-t*2.12;return[sin(a)*.225,.246-cos(a)*.195,0]},CUT=[222,170,84],banKit=kit();nana(banKit,BEND,.065);
{const[x,y]=BEND(0);banKit.box(x+.001,y+.010,0,.023,.017,.021,[250,212,74]);banKit.box(x+.001,y+.029,0,.0205,.003,.0185,CUT)}
/* the hand on the tree: four bananas on one stalk that all sweep the same way (+x), one over the other, tips up a little */
const bunchKit=kit();[-.66,-.22,.22,.66].forEach((a,i)=>nana(bunchKit,t=>{const d=.008+.235*Math.pow(t,1.25);return[cos(a)*d,.125-(.200+.030*i)*sin(t*2.25),sin(a)*d*1.25]},.069,ROWF,18,[sin(a),0,-cos(a)]));bunchKit.tube([[-.09,.20,0,.014],[-.03,.185,0,.018],[0,.14,0,.032],[.002,.10,0,.028]],8,()=>[196,206,92]);
const sliceKit=kit();sliceKit.lathe([[0,-.013,[255,240,184]],[.044,-.013,[255,240,184]],[.052,-.010,[252,222,130]],[.053,0,[252,222,130]],[.052,.010,[252,222,130]],[.044,.013,[255,240,184]],[0,.013,[255,240,184]]],WHITE,24);for(const y of[-.0135,.0135])for(let i=0;i<5;i++){const a=i/5*TAU;sliceKit.grid(4,6,(u,v)=>{const p=u*PI,b=v*TAU,q=.0135-cos(p)*.011,w=sin(p)*cos(b)*.0034;return{p:[sin(a)*q+cos(a)*w,y+sin(p)*sin(b)*.0014,cos(a)*q-sin(a)*w],c:[206,156,84],n:[0,Math.sign(y),0]}})}
/* the milk stands in a small glass jug: the milk and the handle are solid, the jug itself is drawn with the other glass */
const milkKit=kit();milkKit.lathe([[0,.012],[.076,.012],[.088,.04],[.088,.10],[.074,.155],[.070,.165],[0,.167]],WHITE,24);
milkKit.tube(Array.from({length:12},(_,i)=>{const a=i/11*PI;return[.076+sin(a)*.062,.215-.155*i/11,0,.0125]}),8,()=>BLUSH);
const jugKit=kit();jugKit.lathe([[0,.003],[.082,.003],[.096,.035],[.096,.105],[.078,.175],[.072,.215],[.084,.252]],[236,226,240],28);jugKit.lathe([[.081,.247],[.089,.253],[.081,.259]],[255,255,255],28);
/* the blender */
// Superellipse cross-section shared by the jar, liquid and housing.
const squareSection=(a,r)=>{
  const round=clamp((r-.076)/.07,0,1),power=3.2,d=(abs(sin(a))**power+abs(cos(a))**power)**(-1/power);
  return [1+round*(1.14*d-1),1+round*(d-1)];
};
const appliance=()=>kit(0,squareSection);
const ROSE=[255,136,168],shell=[255,241,222],baseKit=appliance();
baseKit.lathe(turned([
  [shell,[0,.028],[.24,.028],[.263,.034],[.273,.047],[.274,.071],[.269,.084],[.258,.091]],
  [ROSE,[.255,.091],[.258,.113],[.250,.17],[.234,.232],[.211,.277],[.198,.29],[.184,.297]],
  [DEEP,[.184,.298],[.187,.308],[.187,.319]],
  [ROSE,[.187,.32],[.19,.352],[.184,.365],[.163,.37],[0,.37]]
]),ROSE,64);
baseKit.ball(0,.185,.228,.083,.083,.039,DEEP,16,36);
baseKit.ball(0,.185,.244,.077,.077,.036,ROSE,16,36);
baseKit.ball(0,.185,.263,.059,.059,.029,shell,16,36);
for(const x of [-.215,.215])for(const z of [-.205,.205])
  baseKit.ball(x,.029,z,.048,.029,.044,shell,10,20);
const lidKit=appliance();lidKit.lathe(turned([
  [DEEP,[0,-.012],[.216,-.012],[.239,-.006],[.25,.005]],
  [ROSE,[.254,.015],[.253,.035],[.246,.045],[.236,.049],[.225,.049],[.217,.058],[.195,.072],[.15,.088],[.092,.098],[.042,.10]],
  [shell,[.044,.101],[.063,.108],[.075,.129],[.072,.153],[.054,.172],[.026,.181],[0,.182]]
]),ROSE,64);
// Shared scale keeps the glass, ingredients and liquid lined up.
const JAR_WIDTH=1.16,JAR_HEIGHT=.91,JAR_BASE=.37,LID_REST=.575,SPOUT_Y=.552;
const LID_SEAT=JAR_BASE+LID_REST*JAR_HEIGHT;
const JR=y=>.18+.057*clamp(y/.56,0,1),jarKit=appliance();
jarKit.lathe([[.10,0],[.168,.005],[.181,.019],[JR(.12),.12],[JR(.52),.52],[JR(.56),.56]],[236,226,240],48);
jarKit.lathe([[.231,.523],[.247,.529],[.257,.540],[.258,.556],[.251,.571],[.237,.578],[.220,.571],[.216,.555],[.224,.540]],[252,241,249],48);
// Glass foot and the rolled lip catch the light separately.
jarKit.lathe([[.17,.005],[.185,.013],[.187,.029],[.184,.038]],[252,249,251],56);
jarKit.lathe([[.233,.512],[.246,.518],[.249,.525],[.239,.531]],[255,247,249],56);
const SPOUT=.324;
jarKit.tube([[-.258,.544,-.066,.009],[-.292,.55,-.04,.012],[-SPOUT,SPOUT_Y,0,.014],[-.292,.55,.04,.012],[-.258,.544,.066,.009]],10,()=>[255,245,250]);
for(const angle of [-.91,1.02]){
  jarKit.tube([.05,.09,.28,.47,.519].map((y,i)=>[1.14*sin(angle)*JR(y)*squareSection(angle,JR(y))[1],y,-cos(angle)*JR(y)*squareSection(angle,JR(y))[1],i===0||i===4?.001:.004]),8,()=>WHITE);
}
for(let i=0;i<5;i++){const y=.12+i*.085,w=i%2?.17:.26;jarKit.tube(Array.from({length:7},(_,k)=>{const a=.62-w+w*k/6,r=(JR(y)+.003)*squareSection(a,JR(y))[1];return[1.14*sin(a)*r,y,cos(a)*r,k%6?.0048:.002]}),5,()=>[255,255,255])}
const handleKit=kit();{const p=smooth([[JR(.49)-.022,.485],[.349,.492],[.398,.464],[.405,.36],[.399,.183],[.353,.15],[JR(.12)-.022,.130]],6);handleKit.tube(p.map(([x,y],i)=>[x,y,0,.036+.010*sin(i/(p.length-1)*PI)]),18,()=>[255,224,210])}
const jl=Array.from({length:9},(_,i)=>[JR(i/8*.5)-.012,i/8*.5]),jarLiq=appliance().lathe([[0,0],...jl,[JR(.5)-.07,.503],[0,.506]],WHITE,28);
const CH=.36,CL=.335,CR=y=>.105+.05*clamp(y/CH,0,1);
const cupGlass=(k)=>{k.lathe([[0,.004],[CR(0),.004],[CR(CH/2),CH/2],[CR(CH),CH]],[236,226,240],28);k.lathe([[CR(CH)-.006,CH-.006],[CR(CH)+.006,CH],[CR(CH)-.004,CH+.008]],[255,255,255],28);return k},cupLiq=k=>k.lathe([[0,.012],[CR(.02)-.008,.014],...[1,2,3,4,5,6].map(i=>[CR(i/6*CL)-.008,i/6*CL]),[CR(CL)-.05,CL+.004],[0,CL+.006]],WHITE,28);
/* one dab of cream: a ridged bead; dabs overlap along the finger's path and read as one piped rope */
const BR=.036,beadKit=kit();beadKit.grid(6,18,(u,v)=>{const p=u*PI,q=v*TAU,r=BR*(1+.15*cos(6*q)*sin(p));const s=clamp(.5+.5*cos(6*q),0,1);return{p:[sin(p)*cos(q)*r,sin(p)*sin(q)*r*.92,cos(p)*BR*1.05],c:[238+17*s,216+34*s,216+28*s],n:[0,0,cos(p)],flip:true}});
const tipKit=kit().lathe([[.014,0],[.03,.05],[.05,.10]],[214,206,226],14);tipKit.lathe([[.048,.09],[.085,.2],[.09,.3],[.05,.38],[.02,.42],[0,.43]].map((q,i)=>[...q,i%2?PINK:[252,190,208]]),PINK,16);
/* the greenhouse garden: rounded pink planters full of round leaves and white flowers, strawberries on bent stalks, a banana palm. One mesh for every kind */
const rnd=(i,k=0)=>{const v=sin(i*127.1+k*311.7+7.3)*43758.5453;return v-Math.floor(v)},MOSS=[70,140,50],BLOOM=[255,214,216];
/* STEP: inside the greenhouse the planters stand on a round step of this height */
const STEP=.20,stepKit=kit(),planterKit=kit();{const hx=.728,hz=.31,cr=.18,L=2*(hx+hz-2*cr)*2+TAU*cr,at=(v,o)=>{let d=((v%1)+1)%1*L;for(const[cx,cz,a,len]of[[hx-cr,hz-cr,PI/2,2*(hz-cr)],[-hx+cr,hz-cr,0,2*(hx-cr)],[-hx+cr,-hz+cr,-PI/2,2*(hz-cr)],[hx-cr,-hz+cr,PI,2*(hx-cr)]]){if(d<len)return a===PI/2?[hx+o,-hz+cr+d]:a===0?[hx-cr-d,hz+o]:a===-PI/2?[-hx-o,hz-cr-d]:[-hx+cr+d,-hz-o];d-=len;if(d<PI/2*cr){const b=a-d/cr;return[cx+sin(b)*(cr+o),cz+cos(b)*(cr+o)]}d-=PI/2*cr}return at(0,o)};
  const pr=[[-.02,0,[226,92,142]],[.012,.012,[232,98,146]],[.034,.06,[246,120,168]],[.044,.13,[255,140,184]],[.044,.22,[255,152,194]],[.034,.30,[255,156,196]],[.016,.345,[240,120,164]],[.022,.352,[255,190,204]],[.052,.364,BLOOM],[.068,.390,BLOOM],[.070,.418,[255,224,226]],[.056,.446,[255,232,232]],[.026,.462,[255,236,236]],[-.010,.462,[255,232,232]],[-.034,.446,[250,204,212]],[-.044,.415,[240,176,190]],[-.046,.390,[120,140,66]]],n=pr.length-1,seg=44;
  planterKit.grid(n,seg,(u,v)=>{const x=clamp(u,0,1)*n,i=min(n-1,Math.floor(x)),k=x-i,A=pr[i],C=pr[i+1],p=at(v,A[0]+(C[0]-A[0])*k),row=k>.5?i+1:i,g=1;return{p:[p[0],A[1]+(C[1]-A[1])*k,p[1]],c:pr[row][2].map(q=>q*g)}});
  {const q=[[.03,0,[246,186,200]],[.052,.02,[255,206,214]],[.056,.08,BLOOM],[.056,.15,[255,222,224]],[.044,.185,[255,232,232]],[.015,.20,[255,232,232]],[-.05,.20,[240,180,196]]],m=q.length-1;stepKit.grid(m,44,(u,v)=>{const x=clamp(u,0,1)*m,i=min(m-1,Math.floor(x)),k=x-i,A=q[i],C=q[i+1],p=at(v,A[0]+(C[0]-A[0])*k);return{p:[p[0],A[1]+(C[1]-A[1])*k,p[1]],c:q[k>.5?i+1:i][2]}})}
  planterKit.grid(2,12,(u,v)=>{const p=at(v,-.04);return{p:[p[0]*u,.415+.03*(1-u),p[1]*u],c:[86,142,56],n:[0,1,0]}})}
/* a round soft leaf: from its foot along dir (turn a), rising by up and bending down at the end */
const leaf=(k,x,y,z,a,l,w,up,dr,c0,c1,rows=7,cols=6)=>k.grid(rows,cols,(u,v)=>{const q=clamp(u,0,1),t=-cos(clamp(v,0,1)*PI),e=q>=1?.02:Math.pow(max(0,1-Math.pow(abs(q*1.02-.56)/.565,2.3)),.5),h=w*e,d=l*q*(1-.10*q*dr),b=Math.sqrt(max(0,1-t*t)),hy=y+l*(up*q-dr*q*q)+w*.42*e*b-w*.09*e*Math.exp(-t*t*40),s=t*h;return{p:[x+sin(a)*d+cos(a)*s,hy,z+cos(a)*d-sin(a)*s],c:lerp3(c0,c1,clamp(.10+q*.45+b*.45,0,1)),flip:true}});
const bushKit=kit();{let n=0;const put1=(x,z,y,a,l,up,dr,t)=>{leaf(bushKit,x,y,z,a,l,l*.60,up,dr*.8,lerp3(MOSS,[92,160,56],t),lerp3([84,152,54],[172,220,96],t));n++};
  for(let i=0;i<11;i++){const a=i/11*TAU+rnd(i)*.3;put1(sin(a)*.56,cos(a)*.17,.46+.05*rnd(i,1),a+(rnd(i,2)-.5)*.5,.27+.05*rnd(i,3),.55,.75,.12+.2*rnd(i,4))}
  for(let i=0;i<7;i++)for(const q of[1,-1])put1(-.57+i*.19,q*.13,.455+.02*rnd(i,20),(q>0?0:PI)+(rnd(i,21+q)-.5)*.9,.20+.03*rnd(i,23),.45,.6,.25+.3*rnd(i,24+q));
  for(let i=0;i<10;i++){const a=i/10*TAU+.2+rnd(i,5)*.3;put1(sin(a)*.42,cos(a)*.13,.57+.05*rnd(i,6),a+(rnd(i,7)-.5)*.6,.26+.05*rnd(i,8),.75,.75,.42+.25*rnd(i,9))}
  for(let i=0;i<8;i++){const a=i/8*TAU+.1+rnd(i,10)*.4;put1(sin(a)*.27,cos(a)*.08,.68+.05*rnd(i,11),a+(rnd(i,12)-.5)*.7,.23+.05*rnd(i,13),.95,.75,.75+.25*rnd(i,14))}
  for(const[x,y,z]of[[-.42,.80,.02],[.05,.86,-.03],[.47,.79,.04]]){bushKit.tube([[x,y-.16,z,.008],[x,y,z,.007]],5,()=>[150,200,80]);for(let i=0;i<3;i++)leaf(bushKit,x,y-.01,z,i*2.1+x*3,.125,.070,.55,.45,[120,186,66],[190,230,112])}
  for(const[x,y,z,t]of[[-.34,.74,.27,.5],[.42,.70,.29,.45],[.10,.82,.20,.8]]){const F=nrm([.1*x,.55+t*.3,1]),R=nrm(crs([0,1,0],F)),U=crs(F,R),at=(a,d,h)=>[0,1,2].map(i=>[x,y,z][i]+R[i]*cos(a)*d+U[i]*sin(a)*d+F[i]*h);
    for(let i=0;i<5;i++){const a=i/5*TAU+.3;bushKit.grid(4,8,(u,v)=>{const p=u*PI,b=v*TAU,q=at(a,.046+.036*-cos(p),.008+.020*sin(p)*sin(b)),s=.035*sin(p)*cos(b);return{p:[0,1,2].map(j=>q[j]+(R[j]*-sin(a)+U[j]*cos(a))*s),c:u<.3?[255,222,230]:[255,250,250]}})}
    bushKit.ball(...at(0,0,.018),.022,.022,.022,[255,206,72],5,8)}}
/* strawberry stalks: up out of the leaves, over the rim, down to the fruit */
const plantKit=kit();for(let i=0;i<5;i++){const x=-.52+i*.26,y=(i%2)*.05;plantKit.tube(smooth([[x-.05,.60,.10],[x-.03,.83-y,.26],[x+.02,.865-y,.40],[x+.03,.80-y,.485],[x+.03,.715-y,.49]],3).map((_,k,a)=>{const n=a.length-1,t=k/n*4,m=min(3,Math.floor(t)),f=t-m,P=[[x-.05,.60,.10],[x-.03,.83-y,.26],[x+.02,.865-y,.40],[x+.03,.80-y,.485],[x+.03,.715-y,.49]],A=P[max(0,m-1)],B2=P[m],C=P[m+1],D=P[min(4,m+2)];return[...[0,1,2].map(q=>.5*(2*B2[q]+(C[q]-A[q])*f+(2*A[q]-5*B2[q]+4*C[q]-D[q])*f*f+(3*B2[q]-A[q]-3*C[q]+D[q])*f*f*f)),.0135]}),7,()=>[142,192,76]);
  leaf(plantKit,x-.03,.80-y,.24,(i-2)*.5+.5,.17,.078,.40,.75,[92,160,56],[172,220,96]);if(i%2)leaf(plantKit,x+.03,.74-y,.27,(i-2)*.4-.9,.15,.07,.35,.8,[84,150,54],[156,210,86])}
/* the palm: the fruit hangs on the side of +x, so no leaf droops there */
const palmKit=kit();palmKit.tube(Array.from({length:12},(_,i)=>{const t=i/11;return[-.03*sin(t*PI),.42+t*1.20,0,.118-.040*t+(i%2?.006:0)]}),12,t=>lerp3([196,140,92],[232,182,130],t));palmKit.ball(0,1.62,0,.105,.10,.105,[156,204,88],7,12);
for(const[a,l,up,dr,w]of[[.50,.82,.62,.80,.24],[2.64,.82,.60,.82,.24],[3.60,.74,.70,.95,.21],[4.72,.72,.55,.95,.21],[5.85,.74,.70,.95,.21],[1.45,.58,1.35,.45,.17],[4.1,.56,1.3,.6,.15]])leaf(palmKit,0,1.63,0,a,l,w,up,dr,[88,158,62],[164,214,92],12,6);
const TREES=[1,5,9,11,13,14,16,18];
const POTS=[8,10,12,15,17,19].map(i=>PL.pot[i]),FRUITS=[];
/* a woven basket: strips go over and under, a rope on the rim and one for the handle */
const WICK=[240,190,124],WICK2=[204,142,80],basketKit=kit();{const R=t=>.122+.050*Math.pow(t,.8),n=4,m=13;
  basketKit.grid(n*4,m*4,(u,v)=>{const y=clamp(u,0,1),b=y*n,q=(v%1+1)%1*m,i=Math.floor(min(b,n-.001)),j=Math.floor(q),over=(i+j)%2,f=sin(PI*(b-i)),g=sin(PI*(q-j)),h=Math.pow(f,.5)*(over?.4+.6*g:.55-.4*g),r=R(y)+.017*h,a=v*TAU;return{p:[sin(a)*r,.004+y*.138,cos(a)*r],c:lerp3([206,144,86],over?[255,216,156]:[246,198,134],clamp(h*1.15,0,1)),flip:true}});
  basketKit.grid(18,40,(u,v)=>{const y=1-u,a=v*TAU,r=y>.12?R(y)-.010:(R(.12)-.010)*y/.12,k=.5+.5*cos(u*18*PI);return{p:[sin(a)*r,.020+y*.122,cos(a)*r],c:lerp3([222,164,102],[246,200,138],k*.7+y*.3)}});
  const rope=(P,seg,tw,rad)=>basketKit.grid(seg,9,(u,v)=>{const p=P(u),e=1e-3,a=P(u-e),b=P(u+e),d=nrm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),w=nrm(crs(d,abs(d[1])>.9?[0,0,1]:abs(d[2])>.7&&abs(d[1])<.1?[0,1,0]:[0,0,1])),U=crs(w,d),t=v*TAU,k=.5+.5*cos(3*t+u*tw),r=rad*(.84+.20*k);return{p:[0,1,2].map(i=>p[i]+(w[i]*cos(t)+U[i]*sin(t))*r),c:lerp3([222,160,98],[255,218,160],k),flip:true}});
  basketKit.grid(80,9,(u,v)=>{const a=u*TAU,t=v*TAU,k=.5+.5*cos(3*t+u*TAU*11),r=.0235*(.84+.20*k),q=.176+cos(t)*r;return{p:[sin(a)*q,.148+sin(t)*r,cos(a)*q],c:lerp3([222,160,98],[255,218,160],k)}});
  rope(u=>{const a=u*PI;return[cos(a)*.176,.148+sin(a)*.205,0]},48,40,.0215)}
/* on the counter the strawberries are in a bowl, on a table of pink boards that is only there while the drink is made */
const bowlKit=kit();bowlKit.lathe([[0,.002],[.085,.002],[.09,.012],[.135,.05],[.165,.105],[.172,.128],[.166,.134],[.156,.126],[.128,.062],[.085,.026],[0,.022]].map((q,i)=>[...q,i<4?[246,120,160]:i<7?[255,190,208]:PINK]),PINK,36);
const tableKit=kit();{const h=(a,b)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},n=(x,b)=>{const i=Math.floor(x),t=ease(x-i);return h(i,b)*(1-t)+h(i+1,b)*t};
  tableKit.grid(150,26,(u,v)=>{const z=-.40+u*2.75,x=-2+v*4,b=Math.floor(z/.23),e=abs(z/.23-b-.5)>.47?.976:1,g=(.955+.045*n(x*1.6+b*7,Math.round(z*55))+.03*(h(b,3)-.5))*e;return{p:[x,.004,z],c:[250*g,164*g,190*g],n:[0,1,0],flip:true}});tableKit.grid(1,1,(u,v)=>({p:[-2+v*4,.004-u*.16,-.40],c:[238,157,182],n:[0,0,-1]}))}
const strawKit=kit();strawKit.lathe(Array.from({length:25},(_,i)=>[.0165,i/24*.62,(i>>1)%2?[255,250,250]:[244,92,138]]),WHITE,12);strawKit.lathe([[.0165,.62],[.011,.62],[.011,.56]],[214,60,108],12);
/* where fruit sits in the basket: x, y, z, turn */
const SLOTS={strawberry:[[-.070,.115,.045,.4],[.062,.115,.060,2],[-.004,.125,-.030,4],[.085,.130,-.040,1],[-.085,.130,-.045,3]],banana:[[-.035,.115,-.070,.25],[.030,.130,-.010,-.5],[0,.150,.050,.9]]};
const stream=kit().lathe([[1,0],[1,1]],WHITE,10).done(1),pour={m:stream};
const B={plant:plantKit.done(POTS.length),berry:berryKit.done(64),raw:rawKit.done(32),ban:banKit.done(12),bunch:bunchKit.done(hands.length),box:planterKit.done(PL.pot.length),step:stepKit.done(PL.pot.length),bush:bushKit.done(PL.pot.length),palm:palmKit.done(TREES.length),slice:sliceKit.done(8),half:halfKit.done(6),basket:basketKit.done(2),straw:strawKit.done(),milk:milkKit.done(2),jug:jugKit.done(2),bowl:bowlKit.done(),table:tableKit.done(),base:baseKit.done(),lid:lidKit.done(),jar:jarKit.done(),handle:handleKit.done(),jarLiq:jarLiq.done(),cup:cupGlass(kit()).done(),liq:cupLiq(kit()).done(),bead:beadKit.done(320),tip:tipKit.done()};
for(const[x,y,z,a,k]of POTS){const[X,Z]=toWorld(x,z);put(B.plant,X,shop.y+y+STEP*k,Z,shop.yaw+a,k);for(let i=0;i<5;i++){const lx=(-.49+i*.26)*k,lz=.49*k,u=x+lx*cos(a)+lz*sin(a),v=z-lx*sin(a)+lz*cos(a),w=toWorld(u,v);FRUITS.push({kind:'strawberry',x:w[0],y:shop.y+y+(.64+STEP-(i%2)*.05)*k,z:w[1],yaw:i*1.7,pot:[X,Z],grow:1})}}upload(B.plant);for(const[x,Y,z,a,k]of PL.pot){const[X,Z]=toWorld(x,z),y=Y>.03?Y+STEP*k:Y;if(y>Y)put(B.step,X+sin(shop.yaw+a)*.045,shop.y+Y,Z+cos(shop.yaw+a)*.045,shop.yaw+a,k*1.035);put(B.box,X+sin(shop.yaw+a)*.045,shop.y+y,Z+cos(shop.yaw+a)*.045,shop.yaw+a,k*1.035);put(B.bush,X,shop.y+y,Z,shop.yaw+a,k)}TREES.forEach((n,i)=>{const[x,y,z,a,k]=PL.pot[n],[X,Z]=toWorld(x,z);put(B.palm,X,shop.y+y+(y>.03?STEP*k:0),Z,shop.yaw+a-PI/2,k*(.92+.05*(i%3)))});for(const k of['step','box','bush','palm'])upload(B[k]);const FIXED=new Set(['plant','step','box','bush','palm']);
for(const t of hands)FRUITS.push({kind:'banana',...t,grow:1});
/* ---- station: local x right, y up, z towards the maker; the origin is the counter top under the blender ---- */
const[bx,bz]=toWorld(station[0],station[2]),sy=shop.yaw+station[3]+PI,y0=shop.y+station[1],sc=cos(sy),sn=sin(sy),ST=new Float32Array([sc,0,-sn,0,0,1,0,0,sn,0,sc,0,bx,y0,bz,1]);
const world=(x,y,z)=>[bx+x*sc+z*sn,y0+y,bz-x*sn+z*sc];
const M4=(x,y,z,rx=0,ry=0,rz=0,s=1,yy=s)=>{const a=cos(rx),b=sin(rx),d=cos(ry),e=sin(ry),f=cos(rz),g=sin(rz),X=new Float32Array([1,0,0,0,0,a,b,0,0,-b,a,0,0,0,0,1]),Y=new Float32Array([d,0,-e,0,0,1,0,0,e,0,d,0,0,0,0,1]),Z=new Float32Array([f,g,0,0,-g,f,0,0,0,0,1,0,0,0,0,1]),Q=new Float32Array([s,0,0,0,0,yy,0,0,0,0,s,0,0,0,0,1]);const m=mul(mul(Y,mul(X,Z)),Q);m[12]=x;m[13]=y;m[14]=z;return m};
const pm=(m,mat,flag=1,t=1)=>{const o=m.k++*20;m.d.set(mat,o);m.d.set([t,t,t,1],o+16);m.d[o+3]=m.d[o+7]=m.d[o+11]=0;m.d[o+15]=flag};
/* ---- state ---- */
const G={on:false,step:'walk',basket:{strawberry:0,banana:0},fly:[],items:[],beads:[],cam:0,mix:0,fill:0,cup:0,lid:0,a:0,straw:0,sw:0,t:0,held:null,down:false,bump:0};
const CUP=[.36,0,.26],BK=[-.31,0,.42],LID=[.30,.02,.42],REST=[CUP[0]+.17,CL+.30,CUP[2]+.05];let from=null,held=null,bag=null,bagN='',note='',noteT=0;
const el=(t,o,p=document.body)=>p.appendChild(Object.assign(document.createElement(t),o));
el('style',{textContent:`#quest{position:fixed;left:50%;top:184px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:6px;width:max-content;max-width:calc(100vw - 32px);pointer-events:none;text-align:center}
#quest .card{padding:8px 16px}#quest b{font:400 17px/1.3 Jua,sans-serif;display:block}#quest .n{display:flex;gap:6px;justify-content:center}#quest .n span{background:var(--soft);border-radius:99px;padding:3px 11px;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}#quest .n .ok{background:var(--berry);color:#fff}#quest[hidden],#go[hidden],#mi[hidden],#tag[hidden],#mk[hidden],#mk [hidden]{display:none!important}
#go{position:fixed;left:calc(50% - 4px);bottom:30px;transform:translateX(-50%);width:112px;height:112px;border-radius:50%;padding:0 8px;background:var(--berry);color:#fff;font:400 19px/1.25 Jua,sans-serif;word-break:keep-all;border:4px solid #fff;box-shadow:0 4px 14px #5b2b4540}
#mi{position:fixed;left:50%;bottom:362px;transform:translateX(-50%);min-height:64px;padding:0 28px;border-radius:99px;background:var(--berry);color:#fff;font:400 22px/1.2 Jua,sans-serif;white-space:nowrap;border:4px solid #fff;box-shadow:0 4px 16px #5b2b4550}
#stop{position:fixed;left:12px;top:12px}#stop[hidden]{display:none}body.picking .top,body.picking .bar,body.picking .side,body.picking #joy{display:none}body.picking #quest{top:68px}body.picking #go{left:auto;right:18px;transform:none}
#tag{position:fixed;left:0;top:0;pointer-events:none;background:var(--berry);color:#fff;border-radius:99px;padding:6px 14px;font:400 16px/1.2 Jua,sans-serif;white-space:nowrap;border:2px solid #fff}
#mk .x{position:fixed;left:12px;top:12px}#mk .hint{position:fixed;left:50%;top:68px;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);text-align:center;pointer-events:none}#mk .hint b{font:400 20px/1.3 Jua,sans-serif;display:block}#mk .hint span{font-size:14px}
#mk .foot{position:fixed;left:16px;right:16px;bottom:calc(22px + env(safe-area-inset-bottom));display:flex;gap:10px;max-width:460px;margin:auto}#mk .foot button{flex:1;min-height:60px;border-radius:20px;font:400 19px/1.2 Jua,sans-serif;touch-action:none}#mk .foot .main{background:var(--berry);color:#fff;flex:2;position:relative;overflow:hidden}#mk .foot button:disabled{opacity:.45}
#fillbar{position:absolute;inset:0;background:#ffffff4d;transform-origin:left;transform:scaleX(0);pointer-events:none}
body.making .top,body.making .bar,body.making .side,body.making #joy,body.making #quest,body.making #go,body.making #mi,body.making #tag{display:none}
#quest .n .hot{background:#ffd84d;color:#6b2140}#dare{position:fixed;left:18px;bottom:44px;min-height:60px;padding:0 20px;border-radius:99px;background:#ffd84d;color:#6b2140;font:400 19px/1.2 Jua,sans-serif;border:4px solid #fff;box-shadow:0 4px 14px #5b2b4540}#dare[hidden],#big[hidden],#res[hidden]{display:none!important}
#big{position:fixed;left:0;right:0;top:34%;text-align:center;pointer-events:none;font:400 64px/1.1 Jua,sans-serif;color:#fff;-webkit-text-stroke:10px var(--berry);paint-order:stroke fill;z-index:3}#big.gold{color:#fff1a8}#big.pop{animation:bigpop .45s cubic-bezier(.2,1.6,.4,1)}@keyframes bigpop{from{transform:scale(.5);opacity:0}}
.plus{position:fixed;pointer-events:none;font:400 24px/1 Jua,sans-serif;color:#fff;-webkit-text-stroke:6px var(--berry);paint-order:stroke fill;transform:translate(-50%,-100%);animation:plus .8s ease-out forwards;white-space:nowrap;z-index:3}@keyframes plus{70%{opacity:1}100%{opacity:0;transform:translate(-50%,-220%)}}
#res{position:fixed;left:16px;right:16px;top:50%;transform:translateY(-50%);margin:auto;max-width:340px;box-sizing:border-box;padding:22px 18px 18px;border-radius:26px;background:#fffafcf5;text-align:center;box-shadow:0 8px 28px #5b2b4540;z-index:4;display:grid;gap:10px}#res small{font:400 17px/1.2 Jua,sans-serif;color:var(--berry)}#res b{font:400 27px/1.25 Jua,sans-serif;word-break:keep-all}#res span{font-size:15px;margin-bottom:6px}#res button{min-height:54px;border-radius:18px;font:400 19px/1.2 Jua,sans-serif}#res .more,#res .all{background:var(--soft)}#res .yes{background:var(--berry);color:#fff}
#prize{position:fixed;left:16px;right:16px;top:84px;margin:auto;max-width:320px;box-sizing:border-box;padding:16px;border-radius:26px;background:#fffafcf5;text-align:center;box-shadow:0 8px 28px #5b2b4540;z-index:4;display:grid;gap:8px}#prize[hidden]{display:none}#prize small{font:400 16px/1.2 Jua,sans-serif;color:var(--berry)}#prize b{font:400 26px/1.2 Jua,sans-serif}#prize span{font-size:15px;line-height:1.45;margin-bottom:4px}#prize button{min-height:48px;border-radius:18px;font:400 19px/1.2 Jua,sans-serif;background:var(--berry);color:#fff}
#gauge{position:absolute;left:0;right:0;bottom:calc(100% + 12px);padding:9px 14px 14px;border-radius:20px;background:#fffafcf2;box-shadow:0 2px 8px #a0406026}#gauge p{position:relative;height:20px;margin:0;font:400 14px/20px Jua,sans-serif;color:var(--berry)}#gauge p i{position:absolute;left:65%;transform:translateX(-50%);font-style:normal;white-space:nowrap}#gauge div{position:relative;height:18px;border-radius:99px;background:#f7d3e0}#gauge div u{position:absolute;left:56%;width:18%;top:0;bottom:0;background:#ffd84d}#gauge div em{position:absolute;left:0;top:-5px;width:10px;height:28px;margin-left:-5px;border-radius:9px;background:var(--berry);border:2px solid #fff;box-sizing:border-box}#gauge.in div u{background:#ffc400;box-shadow:0 0 0 3px #fff,0 0 14px #ffc400}
@media(prefers-reduced-motion:reduce){#big.pop{animation:none}.plus{animation:plus .8s step-end forwards}}
@media(max-height:480px){#prize{top:8px;right:auto;max-width:300px}#dare{bottom:14px;min-height:52px}#quest{top:112px}#mi{bottom:9px;min-height:56px;font-size:19px}#go{width:84px;height:84px;font-size:16px;bottom:76px}#mk .foot{left:auto;margin:0;width:190px;flex-direction:column-reverse}#mk .foot button{flex:none;min-height:52px}#mk .hint{top:12px}}
/* the smoothie game: strawberry pink glass from the first fruit to the straw */
#steps{--t:calc(66px + env(safe-area-inset-top));display:none;position:fixed;left:50%;top:var(--t);transform:translateX(-50%);width:min(312px,calc(100vw - 32px));box-sizing:border-box;padding:9px 20px 9px;border-radius:26px;background:#d8487fa8;border:1.5px solid #ffd3e2b0;pointer-events:none;justify-content:space-between;color:#fff}body.making #steps{display:flex}
#steps div{position:relative;width:70px;display:grid;justify-items:center;gap:3px}#steps div+div:before{content:"";position:absolute;top:22px;right:calc(50% + 26px);width:calc((min(312px,100vw - 32px) - 43px - 210px)/2 + 18px);height:1.5px;background:#ffe6ee}
#steps i{width:42px;height:42px;border-radius:50%;border:1.5px solid #ffe6ee;display:grid;place-items:center;box-sizing:border-box}#steps svg{width:27px;height:27px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}#steps b{font:700 14px/1.2 Pretendard,sans-serif;padding:3px 10px;border-radius:99px}
#steps .was i{background:#ffffff38}#steps .on i{border:2.5px solid #fff0c4;background:#e86598;box-shadow:0 0 10px 2px #ffd98a}#steps .on b{background:#fff1e2;color:#7a1f45}
body #stop,body #mk .x{position:fixed;left:calc(14px + env(safe-area-inset-left));top:calc(14px + env(safe-area-inset-top));width:46px;height:46px;min-height:0;padding:0;border-radius:50%;background:#ffdbe8e0;border:1.5px solid #fff;color:#7a1f45;display:grid;place-items:center;box-shadow:0 3px 8px #a0305a33}body #stop[hidden]{display:none}#stop svg,#mk .x svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round}
body.picking #quest,body #mk .hint{top:calc(166px + env(safe-area-inset-top))!important}body.picking #quest .card,body #mk .hint{padding:11px 26px 12px;border-radius:99px;border:1.5px solid #fff;background:linear-gradient(#ffe3ecf2,#ffcfdeea);color:#7a1f45;box-shadow:0 4px 12px #a0305a2e}
body #mk .hint{border-radius:36px}body.picking #quest .card{border-radius:36px}body #mk .hint b,body.picking #quest b{font:800 21px/1.3 Pretendard,sans-serif;letter-spacing:-.4px}body #mk .hint span{font:600 14px/1.4 Pretendard,sans-serif}body.picking #quest .n{margin-top:5px}body.picking #quest .n span{background:#fff3f6;color:#7a1f45}body.picking #quest .n .ok{background:#df3f7c;color:#fff}body.picking #quest .n .hot{background:#ffd873;color:#7a1f45}
body #mk .foot{flex-wrap:wrap;padding:14px;border-radius:28px;border:1.5px solid #ffffffd0;background:#ffc3d8b8;box-shadow:0 6px 18px #a0305a2e;box-sizing:border-box;bottom:calc(18px + env(safe-area-inset-bottom))}body #mk .foot[hidden]{display:none}
body #mk .foot button{border-radius:99px;font:800 19px/1.2 Pretendard,sans-serif;border:1.5px solid #ffffffd0}body #mk .foot .main{display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(#f0578f,#d92467);box-shadow:0 3px 8px #a0305a40}body #mk .foot .again{background:#fff1f5;color:#7a1f45}#mk .main svg{display:none;width:32px;height:32px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}#mk [data-s=blend] .main svg{display:block}
body #gauge{position:static;flex:0 0 100%;box-sizing:border-box;padding:6px 2px 4px;background:none;box-shadow:none;border-radius:0}body #gauge div{height:30px;border-radius:99px;background:linear-gradient(#e0588f,#ea6c9e);border:2px solid #fff;box-sizing:border-box;overflow:visible}body #gauge div u{background:linear-gradient(#ffe08a,#ffd160);top:1px;bottom:1px;border-radius:3px}body #gauge div em{top:-8px;width:9px;height:42px;margin-left:-4.5px;background:#fff8ea;border:0;box-shadow:0 1px 5px #7a1f4566}body #gauge.in div u{background:#ffcb3d;box-shadow:0 0 0 2px #fff,0 0 14px #ffc400}
body.picking #dare{background:linear-gradient(#fff4e4,#ffe2b4);color:#7a1f45;border:1.5px solid #fff;font:800 17px/1.2 Pretendard,sans-serif;box-shadow:0 4px 12px #a0305a33}body.picking #go{background:linear-gradient(#f0578f,#d92467);border:2px solid #fff;font:800 19px/1.25 Pretendard,sans-serif;box-shadow:0 5px 16px #a0305a4d}
body.making:before,body.picking:before{content:"";position:fixed;inset:0;pointer-events:none;background:linear-gradient(#ff9fc466,#ffb4cf33 34%,#ffb4cf00 55%)}
#lead{position:fixed;inset:0;pointer-events:none}#lead[hidden]{display:none}#lead .a{position:absolute;inset:0;width:100%;height:100%}#lead .a>path{fill:none;stroke:#fff;stroke-width:9;stroke-linecap:round;stroke-dasharray:9 11}#lead .a>path+path{stroke:#dc2a6c;stroke-width:4.5}#tip path{fill:#dc2a6c;stroke:#fff;stroke-width:1.2;stroke-linejoin:round}#lead .h{position:absolute;left:-14px;top:-2px;width:46px;height:46px;fill:#fff;stroke:#8d1f4e;stroke-width:1.5;stroke-linejoin:round;animation:nudge 1.1s ease-in-out infinite}@keyframes nudge{50%{transform:translateY(7px) scale(.95)}}
@media(max-height:759px){#steps{--t:calc(8px + env(safe-area-inset-top));left:auto;right:12px;transform:none;width:min(296px,calc(100vw - 84px));padding:6px 10px}#steps i{width:36px;height:36px}#steps div+div:before{top:19px;right:calc(50% + 22px)}body.picking #quest,body #mk .hint{top:calc(98px + env(safe-area-inset-top))!important}}
@media(max-height:480px){#steps{left:72px;right:auto;width:236px;padding:4px 6px}#steps div{gap:0}#steps i{width:30px;height:30px}#steps svg{width:20px;height:20px}#steps b{font-size:12px;padding:1px 8px}#steps div+div:before{top:16px;right:calc(50% + 19px);width:36px}body #mk .hint,body.picking #quest{left:auto;right:12px;transform:none;top:10px!important}body #mk .hint,body.picking #quest .card{padding:6px 18px}body #mk .hint b,body.picking #quest b{font-size:17px}body #mk .foot{width:240px;flex-wrap:nowrap;bottom:12px}}
#count{--t:calc(66px + env(safe-area-inset-top));display:none;position:fixed;left:0;right:0;top:var(--t);pointer-events:none;justify-content:center;align-items:center;gap:10px;color:#fff}body.picking #count{display:flex}#count .p{display:flex;align-items:center;height:62px;padding:0 24px;border-radius:99px;border:2px solid #ffe0ea;background:linear-gradient(#d23f79f0,#e8628ff0);box-shadow:0 4px 12px #a0305a33;font:700 20px/1 Pretendard,sans-serif;font-variant-numeric:tabular-nums;gap:10px;position:relative}
#count svg{width:42px;height:42px;fill:#fff0;stroke:#fff4f0;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}#count .p s{width:1.5px;height:32px;background:#ffd3e2b0;margin:0 6px}#count .got svg{fill:#ee2f66}#count .got.b svg{fill:#ffc93c}#count .dare{height:76px;padding:0 20px 20px;gap:3px;background:#d670a0c8;box-sizing:border-box}#count .dare svg{width:39px;height:39px}#count .dare em{position:absolute;left:50%;bottom:5px;transform:translateX(-50%);padding:3px 13px;border-radius:99px;background:#fff1e6;color:#7a1f45;font:700 14px/1.2 Pretendard,sans-serif}
#count .t{width:72px;height:72px;box-sizing:border-box;border-radius:50%;border:4px solid #ffd56a;outline:1.5px solid #fff3cf;display:grid;place-items:center;background:#a83d72;font:800 20px/1 Pretendard,sans-serif;font-variant-numeric:tabular-nums;box-shadow:0 0 10px #ffd98a99}#count .t.hot{background:#e02a5e}#count [hidden]{display:none}
body.picking #quest{top:calc(154px + env(safe-area-inset-top))!important}body.picking #quest .n{display:none}body.picking #quest .card{padding:12px 30px;border-radius:99px;border-width:2px}
body.picking #dare,body.picking #go{top:auto;bottom:calc(26px + env(safe-area-inset-bottom));height:68px;min-height:0;border-radius:99px;transform:none;box-sizing:border-box;border:2px solid #fff;font-size:20px}body.picking #dare{left:max(18px,50% - 210px);width:min(168px,40vw);background:linear-gradient(#fff6ee,#ffe9dd)}body.picking #go{left:auto;right:max(18px,50% - 210px);width:min(200px,46vw)}
@media(max-height:759px){#count{--t:calc(8px + env(safe-area-inset-top));padding-left:64px;padding-right:10px;gap:7px}#count .p{height:54px;padding:0 14px;font-size:17px;gap:6px}#count .p s{margin:0 2px}#count svg{width:34px;height:34px}#count .dare{height:66px;padding:0 12px 19px;gap:0}#count .dare svg{width:32px;height:32px}#count .t{width:58px;height:58px;font-size:17px}body.picking #quest{top:calc(84px + env(safe-area-inset-top))!important}}
@media(max-height:480px){#count{justify-content:flex-start}body.picking #quest{top:12px!important}body.picking #quest .card{padding:9px 20px}body.picking #dare,body.picking #go{height:52px;bottom:14px;font-size:17px}}
@media(prefers-reduced-motion:reduce){#lead .h{animation:none}}`},document.head);
const ico=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>',X=ico('<path d="M6 6l12 12M18 6 6 18"/>'),HAND='<path d="M9 11.500V4.700a1.700 1.700 0 0 1 3.400 0v5.600l5 1a2.600 2.600 0 0 1 2 2.900l-.6 3.700a4 4 0 0 1-3.900 3.300h-2.600a4 4 0 0 1-3.100-1.500L4.600 14.700a1.500 1.500 0 0 1 2.200-2.100z"/>';
const STEPSIN=[['재료','<path d="M12 21c-3.500-1.600-7.200-5.700-7.200-9.700C4.800 8.700 6.600 7.300 8.700 7.300c1.400 0 2.500.5 3.300 1.200.8-.7 1.900-1.200 3.300-1.200 2.100 0 3.900 1.400 3.900 4 0 4-3.700 8.100-7.200 9.700z"/><path d="M8.300 4.600c1.700-.3 3 .5 3.700 2 .7-1.500 2-2.300 3.700-2M12 6.500V3M9.300 11.500v.1M14.700 11.500v.1M12 14v.1M9.800 16v.1M14.200 16v.1"/>'],['갈기','<path d="M12 12c.9-1.200 2.900-.3 2.600 1.300-.4 2.300-3.700 2.700-5.100.9-2-2.500 0-6.100 3-6.400 4-.4 6.800 3.400 5.900 7.100-1.100 4.300-6.200 6-10 3.900-4.300-2.400-5-8.200-1.900-11.700C8.800 4.500 12.300 3.500 15.300 4.400"/>'],['꾸미기','<path d="M7 9.500l1.100 11h7.800l1.100-11M5.800 9.500h12.400M7.300 9.500C7.500 7 9.500 5.500 12 5.500s4.500 1.500 4.700 4M12 5.500l1-3.500h2.500M7.700 14h8.600"/>']].map(([t,p])=>'<div><i>'+ico(p)+'</i><b>'+t+'</b></div>').join('');
/* what is picked: fruit drawings, filled once it is in the basket; in the challenge all five in a row and a round clock */
const FRUIT={strawberry:ico('<path d="M12 21.300c-3.300-1.300-7-5.300-7-9.300 0-2.600 1.700-4.100 3.900-4.100 1.200 0 2.300.4 3.100 1 .8-.6 1.900-1 3.100-1 2.200 0 3.900 1.500 3.900 4.100 0 4-3.700 8-7 9.300z"/><path d="M12 8.900C10.600 9.200 8.700 8.800 7.700 7.400c1.300-.9 2.700-.9 3.500-.4-.4-.9-.1-2.200.8-3.300.9 1.100 1.200 2.400.8 3.300.8-.5 2.200-.5 3.500.4-1 1.400-2.900 1.800-4.300 1.500zM12 3.700V2.200" /><path d="M9.200 12.200v.5M14.800 12.200v.5M12 14.200v.5M9.800 16.400v.4M14.200 16.400v.4"/>'),banana:ico('<path d="M17.300 3.200l2.300-.5.6 3c1.500 4.300.6 9.500-3.700 12.600-3.500 2.500-8.500 3-11.800 1.500-1.100-.5-1.200-2.100-.1-2.400 5.900-1.300 10.700-4.300 12.800-11.300z"/><path d="M19.300 6.500c-.4 5-3.300 9.300-8.500 11.100"/>')};
const count=el('div',{id:'count',innerHTML:'<div class="p"><span class="s">'+FRUIT.strawberry+'</span><b></b><s></s><span class="b">'+FRUIT.banana+'</span><b></b></div><div class="p dare" hidden>'+[0,1,2,3,4].map(i=>i<3?'<span>'+FRUIT.strawberry+'</span>':'<span class="b">'+FRUIT.banana+'</span>').join('')+'<em></em></div><div class="t" hidden></div>'});count.setAttribute('aria-hidden','true');
const counting=()=>{const[a,b,t]=count.children,C=G.ch;a.hidden=!!C;b.hidden=t.hidden=!C;if(C){[...b.querySelectorAll('span')].forEach((n,i)=>n.classList.toggle('got',i<C.score));setText(b.lastChild,min(C.score,DARE.goal)+'/'+DARE.goal);setText(t,Math.ceil(C.left)+'초');t.classList.toggle('hot',C.left<=5)}else{const k=a.querySelectorAll('b'),n=a.querySelectorAll('span');['strawberry','banana'].forEach((f,i)=>{setText(k[i],G.mi?.free?G.basket[f]+'개':G.basket[f]+'/'+NEED[f]);n[i].classList.toggle('got',G.basket[f]>=NEED[f])})}};
const quest=el('div',{id:'quest',hidden:true,innerHTML:'<div class="card"><b></b><div class="n"><span></span><span></span></div></div>'}),go=el('button',{id:'go',hidden:true}),mi=el('button',{id:'mi',hidden:true}),steps=el('div',{id:'steps',className:'steps',innerHTML:STEPSIN}),stop=el('button',{id:'stop',hidden:true,innerHTML:X}),tag=el('div',{id:'tag',hidden:true,textContent:'딸바 스무디 만들기'});quest.setAttribute('role','status');
const mk=el('div',{id:'mk',hidden:true,innerHTML:'<button class="x" aria-label="그만하기">'+X+'</button><div class="card hint" role="status"><b></b><span></span></div><div class="foot"><div id="gauge" aria-hidden="true"><div><u></u><em></em></div></div><button class="again">다시 짜기</button><button class="main"><i id="fillbar"></i>'+ico(HAND)+'<span></span></button></div>'});
const big=el('div',{id:'big',hidden:true}),res=el('div',{id:'res',hidden:true,innerHTML:'<small></small><b></b><span></span><button class="yes"></button><button class="all">과일 더 따기</button><button class="more">다시 도전</button>'});res.setAttribute('role','dialog');res.setAttribute('aria-label','수확 도전 결과');big.setAttribute('role','status');
const lead=el('div',{id:'lead',hidden:true,innerHTML:'<svg class="a"><defs><marker id="tip" viewBox="0 0 10 10" refX="4" refY="5" markerWidth="3.600" markerHeight="3.600" orient="auto"><path d="M1 1 9 5 1 9z"/></marker></defs><path/><path marker-end="url(#tip)"/></svg>'+ico(HAND).replace('<svg','<svg class="h"')});lead.setAttribute('aria-hidden','true');
/* a dotted arrow from the thing to take to where it goes, and a finger on it; the finger alone when there is nowhere to go */
let leadTxt='';function pointAt(a,b,off=[0,-34]){const on=!!a;if(lead.hidden===on)lead.hidden=!on;if(!on)return;const n=v=>Math.round(v),x=a[0]+off[0],y=a[1]+off[1],d=b?`M${n(x)} ${n(y)}Q${n(x+(b[0]-x)*.04)} ${n(min(y,b[1])-8)} ${n(b[0])} ${n(b[1])}`:'',k=d+n(a[0])+','+n(a[1]);if(k===leadTxt)return;leadTxt=k;lead.querySelectorAll('.a>path').forEach(p=>p.setAttribute('d',d));lead.lastChild.style.translate=`${n(a[0])}px ${n(a[1])}px`}
function leading(){const at=(...p)=>screen(world(...p));if(!G.on){const f=target;return pointAt(G.fp>.95&&!G.ch&&f&&f.pot&&!G.fly.length&&!G.basket[f.kind]?screen([f.x,f.y+(f.kind==='banana'?.05:0),f.z]).map((v,i)=>f.kind==='banana'?v+[-6,20][i]:v):null)}
  if(G.cam<1||G.drag||G.snap||G.down||G.t<.35)return pointAt(null);const s=G.step;
  if(s==='add'){const i=G.items.some(i=>i.s===1)?null:G.items.find(i=>!i.s);if(!i)return pointAt(null);const q=at(i.x,i.y+(i.kind==='milk'?.10:0),i.z),e=at(i.kind==='milk'?.09:-.09,.80,.1);return pointAt(q,e,[0,i.kind==='milk'?-62:-44])}
  if(s==='lid')return pointAt(at(LID[0],LID[1]+.03,LID[2]),at(.10,1.04,0),[14,-46]);if(s==='pour'&&!G.poured&&G.a<.05)return pointAt(at(.02,.72,.1),at(CUP[0]+.02,CL+.10,CUP[2]),[16,-26]);if(s==='straw'&&!G.straw)return pointAt(at(REST[0]+.02,REST[1]+.22,REST[2]),null);pointAt(null)}
/* which of the three steps is lit */
const stepNow=()=>{const n=!G.on?0:{add:0,lid:1,blend:1,pour:1}[G.step]??2;if(steps.dataset.n!==''+n){steps.dataset.n=n;[...steps.children].forEach((d,i)=>{d.className=i===n?'on':i<n?'was':'';if(i===n)d.setAttribute('aria-current','step');else d.removeAttribute('aria-current')})}};
/* a big word in the middle for a moment */
const shout=(t,gold=false,sec=.9)=>{if(big.textContent!==t||big.hidden){big.textContent=t;big.className=gold?'gold':'';big.hidden=false;void big.offsetWidth;big.classList.add('pop')}G.big=sec};
const plus=(t,x,y)=>{const n=el('div',{className:'plus',textContent:t});n.style.left=clamp(x,64,innerWidth-64)+'px';n.style.top=y+'px';setTimeout(()=>n.remove(),800)};
const Q=s=>mk.querySelector(s),setText=(n,t)=>{if(n.textContent!==t)n.textContent=t};
const ready=()=>G.basket.strawberry>=NEED.strawberry&&G.basket.banana>=NEED.banana;
const say=(t,s=5)=>{note=t;noteT=s};
/* ---- picking ---- */
let target=null;
/* ---- mission: one button, then the character walks from stop to stop by itself ----
   Routes come from a breadth-first search over a 25 cm grid of the shop, so walls, planters and counters are walked around. */
const GW=112,GH=100,CELL=.25,U0=-14,V0=-9,solidAt=new Uint8Array(GW*GH),cu=i=>U0+(i+.5)*CELL,cv=j=>V0+(j+.5)*CELL;
for(let j=0;j<GH;j++)for(let i=0;i<GW;i++)for(const[ax,az,bx2,bz2,q]of c.segs){const dx=bx2-ax,dz=bz2-az,t=clamp(((cu(i)-ax)*dx+(cv(j)-az)*dz)/(dx*dx+dz*dz||1),0,1);if(hypot(cu(i)-ax-dx*t,cv(j)-az-dz*t)<q+.44){solidAt[j*GW+i]=1;break}}
const cellOf=(u,v)=>{let i=clamp((u-U0)/CELL|0,0,GW-1),j=clamp((v-V0)/CELL|0,0,GH-1);if(!solidAt[j*GW+i])return j*GW+i;let b=99,k=0;for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(!solidAt[y*GW+x]){const d=hypot(cu(x)-u,cv(y)-v);if(d<b){b=d;k=y*GW+x}}return k};
const clearLine=(a,b)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.1);for(let k=1;k<n;k++){const i=(a[0]+(b[0]-a[0])*k/n-U0)/CELL|0,j=(a[1]+(b[1]-a[1])*k/n-V0)/CELL|0;if(solidAt[j*GW+i])return false}return true};
function route(from,to){const A=cellOf(...from),B2=cellOf(...to),prev=new Int32Array(GW*GH).fill(-1),qu=[B2];prev[B2]=B2;for(let h=0;h<qu.length&&prev[A]<0;h++){const k=qu[h],x=k%GW,y=k/GW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=GW||Y>=GH)continue;const n=Y*GW+X;if(prev[n]>=0||solidAt[n]||a&&b&&(solidAt[y*GW+X]||solidAt[Y*GW+x]))continue;prev[n]=k;qu.push(n)}}
  if(prev[A]<0)return[to];const pts=[];for(let k=A;;k=prev[k]){pts.push([cu(k%GW),cv(k/GW|0)]);if(k===prev[k])break}const way=[];let i=0;while(i<pts.length-1){let j=pts.length-1;while(j>i+1&&!clearLine(pts[i],pts[j]))j--;way.push(pts[j]);i=j}return way}
G.mi=null;const area=()=>!!inShop(S.x,S.z,2);
/* from anywhere in the village to the foot of the shop's steps, round the fountain, trees, benches and houses: the same search over a 75 cm grid, asking the map itself (solid) where one can stand. Points are in shop axes, like the route inside */
const DOOR=[0,12.5];
function outside(){const goal=toWorld(...DOOR),R=.75,pad=20,x0=min(S.x,goal[0])-pad,z0=min(S.z,goal[1])-pad,w=Math.ceil((abs(S.x-goal[0])+pad*2)/R),h=Math.ceil((abs(S.z-goal[1])+pad*2)/R),seen=new Int8Array(w*h),X=i=>x0+(i+.5)*R,Z=j=>z0+(j+.5)*R;
  const open=(x,z)=>{const o={x,z};c.solid(o,.5);return hypot(o.x-x,o.z-z)<.02},ok=(i,j)=>i>=0&&j>=0&&i<w&&j<h&&(seen[j*w+i]||(seen[j*w+i]=open(X(i),Z(j))?1:-1))>0;
  const near=(x,z)=>{const a=(x-x0)/R|0,b=(z-z0)/R|0;for(let q=0;q<14;q++)for(let j=b-q;j<=b+q;j++)for(let i=a-q;i<=a+q;i++)if(max(abs(i-a),abs(j-b))===q&&ok(i,j))return j*w+i;return -1},A=near(S.x,S.z),E=near(...goal);if(A<0||E<0)return[DOOR];
  const prev=new Int32Array(w*h).fill(-1),qu=[E];prev[E]=E;for(let n=0;n<qu.length&&prev[A]<0;n++){const k=qu[n],x=k%w,y=k/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=x+a,v=y+b,m=v*w+u;if(!ok(u,v)||prev[m]>=0||a&&b&&!(ok(u,y)&&ok(x,v)))continue;prev[m]=k;qu.push(m)}}
  if(prev[A]<0)return[DOOR];const p=[];for(let k=A;;k=prev[k]){p.push([X(k%w),Z(k/w|0)]);if(k===prev[k])break}p.push(goal);
  const line=(a,b)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.3);for(let k=1;k<n;k++)if(!open(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true},way=[p[0]];let i=0;while(i<p.length-1){let j=min(p.length-1,i+40);while(j>i+1&&!line(p[i],p[j]))j--;way.push(p[j]);i=j}return way.map(q=>toShop(...q))}
const wayTo=(here,to)=>area()?route(here,to):[...outside(),...route(DOOR,to)];
function plan(only){const M=G.mi,here=toShop(S.x,S.z),kind=only||(G.basket.strawberry<NEED.strawberry?'strawberry':G.basket.banana<NEED.banana?'banana':'make');let to,at;
  if(kind==='make'){const w=world(0,0,1.3);to=toShop(w[0],w[2]);at=[bx,bz]}
  else{const by=new Map;for(const f of FRUITS)if(f.kind===kind){const[u,v]=toShop(...f.pot);if(hypot(u,v)>4)continue;const k=f.pot.join();const o=by.get(k)||{n:0,u,v,pot:f.pot};if(f.grow===1)o.n++;if(kind==='banana')o.f=(f.pot[0]-f.x)*(f.pot[0]-toWorld(0,0)[0])+(f.pot[1]-f.z)*(f.pot[1]-toWorld(0,0)[1]);by.set(k,o)} // bananas: a bunch on the near side of the trunk is the one to walk to
    const want=only?5:NEED[kind]-G.basket[kind],o=[...by.values()].sort((a,b)=>(min(b.n,want)-min(a.n,want))*50+((b.f||0)-(a.f||0))*20+hypot(a.u-here[0],a.v-here[1])-hypot(b.u-here[0],b.v-here[1]))[0],l=hypot(o.u,o.v);to=[o.u*(1-1.15/l),o.v*(1-1.15/l)];at=o.pot;M.pot=o.pot}
  M.kind=kind;M.at=at;M.way=wayTo(here,to);M.t=0;M.d=1e9;M.there=false}
function mission(){noDare();G.called=false;if(S.view!=='walk')c.view(S.view);S.g=0;S.gk=0;G.mi={run:true};noteT=0;G.back=null;if(ready())plan();else dare()}
mi.onclick=()=>{mission();mi.hidden=true};
/* ---- the 10 second challenge: 3 strawberries, then 2 bananas, as many as the smoothie needs, picked in the same first-person view. Small pale fruit is not ripe yet.
   The clock stands still while walking to the bananas. Fruit counts for the smoothie too, up to what it needs. G.ch: where the challenge is; go, count, play, end ---- */
const DARE={time:10,goal:NEED.strawberry+NEED.banana,first:NEED.strawberry,combo:1.6,ripen:{strawberry:[.9,2.6],banana:[.9,1.6]}};
/* how fast pale fruit ripens. After two misses in a row it ripens twice as fast, until the challenge is won */
const ripen=(kind,k)=>{const w=DARE.ripen[kind];return k/(w[0]+Math.random()*(w[1]-w[0]))*(G.misses>=2?2:1)};
const calm=()=>{for(const f of FRUITS){f.rate=0;f.pop=0}},noDare=()=>{if(!G.ch)return;if(G.ch.at!=='end')Object.assign(G.basket,G.ch.before);G.ch=null;calm();res.hidden=true;big.hidden=true};
function dare(){if(!G.mi)return;for(const f of FRUITS){f.grow=1;f.wait=0;f.rate=0;f.pop=0}res.hidden=true;G.ch={before:{...G.basket},at:'go',begun:false,left:DARE.time,n:3,score:0,run:0,best:0,last:-9,time:0};G.mi.run=true;plan('strawberry');greenAt()}
/* once there is enough for the smoothie: every strawberry and banana may be picked, without a clock. One plant after another, the nearest first */
function gather(){noDare();for(const f of FRUITS){f.grow=1;f.wait=f.rate=f.pop=0}G.mi={run:true,free:true};onward()}
function onward(){const M=G.mi,l=FRUITS.filter(f=>f.grow===1).sort((a,b)=>hypot(a.pot[0]-S.x,a.pot[1]-S.z)-hypot(b.pot[0]-S.x,b.pot[1]-S.z))[0];if(!l){M.free=false;say('과일을 다 땄어요!',3);plan();return}
  const[u,v]=toShop(...l.pot),k=hypot(u,v);M.kind=l.kind;M.at=M.pot=l.pot;M.way=wayTo(toShop(S.x,S.z),[u*(1-1.15/k),v*(1-1.15/k)]);M.t=0;M.d=1e9;M.there=false}
const toMake=()=>{G.mi.free=false;target=null;plan()};
res.querySelector('.all').onclick=gather;res.querySelector('.more').onclick=dare;res.querySelector('.yes').onclick=()=>{noDare();if(ready())plan();else dare()};
const ripeAt=()=>FRUITS.filter(f=>f.kind===G.mi.kind&&f.pot[0]===G.mi.at[0]&&f.pot[1]===G.mi.at[1]);
/* one is ripe at the start, the others turn ripe one after another once the clock runs */
const greenAt=()=>{const l=ripeAt(),k=Math.random()*l.length|0;l.forEach((f,i)=>{f.grow=i===k?1:.3;f.wait=0;f.rate=i===k?0:ripen(f.kind,.7)})};
function harvestBurst(x,y,combo,parent=document.body){
  if(still||!Element.prototype.animate)return;
  const power=min(4,combo),n=4+power*2;
  for(let i=0;i<n;i++){
    const a=TAU*i/n,r=32+power*7+(i%2)*14;
    const spark=el('span',{textContent:i%2?'✦':'●'},parent);
    spark.setAttribute('aria-hidden','true');
    spark.style.cssText='position:fixed;pointer-events:none;z-index:3;line-height:1;text-shadow:0 0 4px white;left:'+x+'px;top:'+y+'px;color:'+(i%2?'#fff8ae':'#ff91bb')+';font-size:'+(i%2?15+power*3:7)+'px';
    spark.animate([{transform:'translate(-50%,-50%)'},{transform:'translate('+r*cos(a)+'px,'+(r*sin(a)-14)+'px) scale(.2)',opacity:0}],{duration:450,easing:'ease-out'}).onfinish=()=>spark.remove();
  }
}
function dareEnd(won){
  const C=G.ch,q=s=>res.querySelector(s);
  C.at='end';C.won=won;G.misses=won?0:(G.misses||0)+1;
  const stars=C.score>=DARE.goal+2?3:won?2:C.score?1:0;
  G.harvestStars=max(G.harvestStars||0,stars);
  q('small').textContent=stars?'★'.repeat(stars)+'☆'.repeat(3-stars)+(won?'  도전 성공!':'  시간 끝!'):'시간 끝!';
  q('b').textContent=C.score+'개 땄어요';
  q('span').textContent=(stars===3?'딸기와 슈가펄 토핑 획득':won?'딸기 토핑 획득 · 7개면 슈가펄 추가':'5개부터 딸기 토핑')+' · 최고 '+C.best+'콤보';
  q('.yes').textContent=ready()?'스무디 만들러 가기':'다시 도전';
  q('.more').hidden=q('.all').hidden=!ready();res.hidden=false;q('.yes').focus({preventScroll:true});
}
function dareSign(n){const C=G.ch,[a,b]=n.querySelectorAll('span');setText(n.querySelector('b'),C.at==='go'?(C.begun?'이제 바나나! 시간은 멈춰 있어요':'10초 안에 딸기 3개 · 바나나 2개'):C.at==='count'?'다 익어서 커진 것만 톡톡!':C.score>=DARE.goal?'성공! 보너스 '+(C.score-DARE.goal)+'개':NAME[G.mi.kind]+'를 톡톡!');setText(a,`${min(C.score,DARE.goal)}/${DARE.goal}개`);a.className=C.score>=DARE.goal?'ok':'';setText(b,`${Math.ceil(C.left)}초`);b.className=C.left<=5?'hot':''}
// Frame deltas are capped on slow devices. Only count time at the plants.
function startPicking(C){C.at='play';C.deadline=performance.now()+1000*C.left}
function pickingTime(C){
  C.left=max(0,(C.deadline-performance.now())/1000);
  const seconds=Math.ceil(C.left);
  if(seconds>0&&seconds<=3&&seconds!==C.tick){
    C.tick=seconds;
    if(!still){
      count.querySelector('.t').animate?.([{transform:'scale(1)'},{transform:'scale(1.16)'},{transform:'scale(1)'}],320);
      try{navigator.vibrate?.(25)}catch{}
    }
  }
  if(!C.left)dareEnd(C.score>=DARE.goal);
  return C.left;
}
function dareStep(dt){const C=G.ch,M=G.mi;C.time+=dt;
  if(C.at==='go'){if(M.there&&G.fp>.85&&G.gl>=1){if(C.begun)startPicking(C);else C.at='count'}}
  else if(C.at==='count'){C.n-=dt;if(C.n>0)shout(String(Math.ceil(C.n)));else{C.begun=true;startPicking(C);shout('시작!',true,.6)}}
  else if(C.at==='play')pickingTime(C)}
/* one tap in the challenge: ripe fruit is picked, pale fruit only breaks the row */
function darePick(f){const C=G.ch;if(!pickingTime(C))return;const q=screen([f.x,f.y,f.z])||[innerWidth/2,innerHeight/2];if(f.grow<1){C.run=0;plus('아직이에요',q[0],q[1]);return}
  C.run=C.time-C.last<=DARE.combo?C.run+1:1;C.last=C.time;C.best=max(C.best,C.run);C.score++;const extra=G.basket[f.kind]>=NEED[f.kind];f.grow=0;f.wait=.35;f.rate=ripen(f.kind,1);G.fly.push({n:extra?C.score:G.basket[f.kind],kind:f.kind,a:[f.x,f.y,f.z],t:0,yaw:f.yaw,extra});if(!extra)G.basket[f.kind]++;
  harvestBurst(q[0],q[1],C.run);plus(C.run>1?C.run+'콤보!':'+1',q[0],q[1]);try{navigator.vibrate?.(12)}catch{}
  if(C.score===DARE.first){C.at='go';C.last=-9;plan('banana');greenAt()}}
/* called while walking: the direction to take, or null to leave the joystick in charge */
/* the finished drink is shown close up; the first steps after it bring the camera back so the footprints fit in the picture. Zooming or tilting by hand keeps the player's own view */
function camBack(){const b=G.back;if(S.dist!==b[0]||S.pitch!==b[1]){G.back=null;return}const k=still?1:1-Math.exp(-(G.dt||0)*2.5);S.dist+=(9.5-S.dist)*k;S.pitch+=(.2-S.pitch)*k;G.back=9.5-S.dist<.05?null:[S.dist,S.pitch]}
function auto(x,y){if((x||y)&&G.ch){noDare();G.mi=null;target=null;G.called=!area()}if(G.back&&!G.on&&S.view==='walk'&&(x||y))camBack();const M=G.mi;if(!M||G.on)return null;if(x||y){M.run=false;return null}if(!M.run||S.view!=='walk')return null;S.dist+=(5.6-S.dist)*.05;S.pitch+=(.36-S.pitch)*.05;
  while(M.way.length){const[X,Z]=toWorld(...M.way[0]),dx=X-S.x,dz=Z-S.z,d=hypot(dx,dz);if(d<M.d-.2){M.d=d;M.t=0}if(M.t>3){S.x=X;S.z=Z}/* stuck: no nearer for three seconds */else if(d>.32){const a=atan2(dx,dz),t=((a-S.yaw+PI)%TAU+TAU)%TAU-PI;if(abs(t)>2.3)S.yaw+=t*.03;/* turn the camera round, or one walks towards it all the way */return a}M.way.shift();M.d=1e9;M.t=0}
  M.there=true;const a=atan2(M.at[0]-S.x,M.at[1]-S.z),w=q=>((q+PI)%TAU+TAU)%TAU-PI;S.face+=w(a-S.face)*.15;S.yaw+=w(a-S.yaw)*.12;return null}
function missionStep(dt){const M=G.mi;if(!M)return;if(!M.run){if(!area())G.mi=null;return}M.t+=dt;if(G.ch){dareStep(dt);return}if(!M.there)return;if(M.kind==='make'){enter();return}if(M.free){if(!G.fly.length&&!FRUITS.some(f=>f.grow===1&&f.pot[0]===M.at[0]&&f.pot[1]===M.at[1]))onward();return}
  if(G.basket[M.kind]>=NEED[M.kind]){if((M.w=(M.w||0)+dt)>.45){M.w=0;plan()}}else if(!FRUITS.some(f=>f.kind===M.kind&&f.pot===M.pot||f.kind===M.kind&&f.pot[0]===M.pot[0]&&f.pot[1]===M.pot[1]&&f.grow===1)){plan()}}
/* first person while picking: the camera takes the player's place in front of the plant */
G.fp=0;let fpAt=null;
function firstPerson(dt){const M=G.mi,f=M&&!G.on&&S.view==='walk'?M.run?M.there&&M.kind!=='make'?{pot:M.at,kind:M.kind}:null:target&&target.pot&&S.m<.05?target:null:null;if(f){if(fpAt&&G.fp>.3&&(fpAt.pot[0]!==f.pot[0]||fpAt.pot[1]!==f.pot[1])&&!still){G.from=scene();G.gl=0}fpAt=f}G.gl=min(1,(G.gl??1)+dt*1.5);G.fp=still?+!!f:clamp(G.fp+(f?dt:-dt)*1.9,0,1)}
const chrome=()=>{const on=(G.fp>.4||!!G.ch)&&!G.on;if(stop.hidden===on){stop.hidden=!on;document.body.classList.toggle('picking',on)}};stop.onclick=()=>{noDare();G.mi=null;target=null;go.hidden=true;G.called=!area()}; // called: stopped on the way there, so the button stays at hand
/* the picking picture: the whole planter across the screen, its right end nearer, the window behind and the basket on the floor in front on the left */
const FACE=new Map(PL.pot.map(([x,,z,a])=>[toWorld(x,z).map(v=>v.toFixed(2)).join(),shop.yaw+a])),SHOT={turn:.40,eye:1.76,look:.84};
/* from one planter to the next the picture glides */
function scene(){const q=shotOf(),a=G.from,k=G.gl??1;if(k>=1||!a)return q;const u=ease(k),w=((q.yaw-a.yaw+PI)%TAU+TAU)%TAU-PI;return{e:mixv(a.e,q.e,u),t:mixv(a.t,q.t,u),b:mixv(a.b,q.b,u),yaw:a.yaw+w*u,s:q.s}}
function shotOf(){const[X,Z]=fpAt.pot,w=FACE.get(X.toFixed(2)+','+Z.toFixed(2))??atan2(S.x-X,S.z-Z),as=innerWidth/innerHeight,D=clamp(1.52/(1.92*Math.tan((as<1?1.05:.85)/2)*as),as<1?2.5:2.35,3.5),a=w+SHOT.turn,dir=[sin(a),cos(a)],R=[cos(a),-sin(a)],n=D-(as<1?.80:.62),l=as<1?-.215*D/2.95:-1.05;
  const m=as<1?-.07:0;return{e:[X+dir[0]*D+R[0]*m,shop.y+SHOT.eye,Z+dir[1]*D+R[1]*m],t:[X+R[0]*m,shop.y+SHOT.look-(as<1?0:.12),Z+R[1]*m],b:[X+dir[0]*(D-n)+R[0]*l,shop.y+.055,Z+dir[1]*(D-n)+R[1]*l],yaw:a,s:as<1?1.55*clamp(D/2.95,.8,1):1.0}}
function fpCam(e,t){if(!G.fp||!fpAt||S.view!=='walk')return[e,t];const q=scene(),k=ease(G.fp);return[mixv(e,q.e,k),mixv(t,q.t,k)]}
G.tap=e=>{if(G.ch){if(G.ch.at==='play'){let b=1,h=null;for(const f of ripeAt()){if(f.grow<.12)continue;const q=screen([f.x,f.y+(f.kind==='banana'?.05:0),f.z]),d=q?hypot(q[0]-e.clientX,q[1]-e.clientY)/64*(f.grow<1?1:.75):9;if(d<b){b=d;h=f}}if(h)darePick(h)}return true}if(G.fp<.6||!target||!target.pot)return false;let b=64,h=null;for(const f of FRUITS){if(f.grow<1||f.kind!==target.kind||f.pot[0]!==target.pot[0]||f.pot[1]!==target.pot[1])continue;const q=screen([f.x,f.y+(f.kind==='banana'?.05:0),f.z]),d=q?hypot(q[0]-e.clientX,q[1]-e.clientY):99;if(d<b){b=d;h=f}}if(h){pick(h);look4()}return!!h};
function look4(){target=null;if(G.ch||G.on||S.view!=='walk'||!G.mi||!ready()||G.mi.run&&(!G.mi.there||G.mi.kind==='make'))return;const d=hypot(S.x-bx,S.z-bz);if(ready()&&d<2.5&&!G.mi.free){target='make';return}
  let best=1.75;for(const f of FRUITS){if(f.grow<1||G.basket[f.kind]>=NEED[f.kind]&&!G.mi.free||G.mi.run&&f.kind!==G.mi.kind)continue;const q=hypot(S.x-f.pot[0],S.z-f.pot[1])+hypot(S.x-f.x,S.z-f.z)*.05;if(q<best){best=q;target=f}}}
function pick(f){f.grow=0;f.wait=G.mi?.free?600:14;G.fly.push({n:G.basket[f.kind],kind:f.kind,a:[f.x,f.y,f.z],t:0,yaw:f.yaw});G.basket[f.kind]++;}
const act=()=>{if(G.ch){if(G.ch.at==='play'){const f=ripeAt().find(f=>f.grow===1);if(f)darePick(f)}return}if(target==='make')enter();else if(G.mi?.free&&G.mi.run)toMake();else if(target)pick(target);look4()};go.onclick=act;
/* ---- making ---- */
const ITEMS=[['strawberry',-.368,.150,.44,0,-.05,.38],['strawberry',-.258,.145,.45,0,-.02,-.42],['strawberry',-.318,.205,.375,0,-.12,.14],...[.42,-.02].map(a=>['banana',.215-.2245*cos(a),0,.51+.2245*sin(a),a]),['milk',.37,0,.42,-.5]];
function setStep(s){G.step=s;G.tip=false;G.t=0;G.snap=false;G.drag=null;cid=null;G.lf=G.sf=null;G.after=0;const T={add:['재료를 담아요','딸기, 바나나, 우유를 하나씩 눌러요'],lid:['뚜껑을 닫아요','뚜껑을 블렌더 위로 끌어다 놓아요'],blend:['꾹 눌러 갈아요','노란 구간에서 손을 떼세요'],pour:['컵에 따라요','블렌더를 톡 누르거나 컵 쪽으로 끌어요'],cream:['크림을 짜요','화면을 꾹 누르고 있으면 예쁘게 짜져요'],straw:['빨대를 꽂아요','빨대를 컵으로 끌어다 놓아요'],walk:['','']}[s];setText(Q('.hint b'),T[0]);setText(Q('.hint span'),T[1]);Q('.hint span').hidden=!T[1];
  Q('.foot').hidden=!(s==='blend'||s==='cream');Q('.foot').dataset.s=s;Q('.again').hidden=s!=='cream';$('gauge').hidden=s!=='blend';setText(Q('.main span'),s==='blend'?'꾹 눌러 갈기':'다 짰어요');$('fillbar').style.transform='scaleX(0)';foot()}
const ZONE=[.56,.74],HOLD=4.2,LEAST=.3; // the same numbers as the first try-out of this game
const judge=()=>{G.judge=G.g>=ZONE[0]&&G.g<=ZONE[1]?'perfect':'good';G.jt=0;G.down=G.was=false;shout(G.judge==='perfect'?'Perfect!':'Good!',G.judge==='perfect',1.2);foot()};
const foot=()=>{Q('.main').disabled=G.step==='cream'&&G.sw<1||G.step==='blend'&&!!G.judge;Q('.again').disabled=!G.beads.length};
function enter(){G.fp=0;chrome();noDare();Object.assign(G,{on:true,g:0,judge:null,jt:0,was:false,mix:0,fill:0,cup:0,lid:0,a:0,straw:0,snap:false,drag:null,poured:false,down:false,items:ITEMS.map(([kind,x,y,z,ry,rx=0,rz=0])=>({kind,x,y,z,ry,rx,rz,s:0,t:0}))});from=null;G.cam=still?1:0;clear();document.body.classList.add('making');mk.hidden=false;S.m=0;setStep('add')}
function leave(done){G.mi=null;G.down=false;G.out=still?0:1;mk.hidden=true;document.body.classList.remove('making');G.on=false;
  if(done){G.basket.strawberry=G.basket.banana=0; // the basket is emptied, extra fruit too
    makeHeld();const[X,,Z]=world(0,0,1.2);S.x=X;S.z=Z;S.yaw=sy+PI/2*c.side;S.pitch=.12;S.dist=4.2;G.back=[4.2,.12];say(G.judge==='perfect'?'완벽한 딸바 스무디 완성!':'딸바 스무디 완성!',7);c.act(S,2,2.2);G.prized=true;G.wait=2.6}setStep('walk')}
/* the first smoothie earns the fruit footprints; steps-3.js switches them on for a drink made here */
// The same miniature is used in the reward and the export.
const maskIcon=document.createElement('canvas');maskIcon.width=360;maskIcon.height=300;
{
 const g=maskIcon.getContext('2d'),oval=(x,y,a,b,color)=>{g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,TAU);g.fill()};
 const glaze=(...colors)=>{const f=g.createLinearGradient(40,0,320,0);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f};
 oval(180,263,142,19,'#86234a30');
 g.fillStyle=glaze('#f69458','#ffcc73','#ff8688','#f65573','#ffb875','#f78253');
 g.beginPath();g.roundRect(46,78,268,185,45);g.fill();
 const pink=glaze('#b92b56','#ff98b2','#fa6689','#eb375e','#b9254d');
 g.fillStyle=pink;g.beginPath();g.roundRect(41,53,278,72,22);g.fill();
 oval(180,58,138,32,'#ffafbc');oval(180,56,132,27,'#ff789a');
 oval(126,46,44,5,'#ffffff66');
 g.fillStyle='white';g.textAlign='center';g.font='bold 32px sans-serif';g.fillText('L A N E I G E',180,172);
 g.font='bold 16px sans-serif';g.fillText('LIP SLEEPING MASK',180,204);
 g.font='12px sans-serif';g.fillText('STRAWBERRY BANANA',180,226);
}
const prize=el('div',{id:'prize',hidden:true,innerHTML:'<small>미션 완료 · 디지털 기념품</small><b>딸바 립 슬리핑 마스크</b><span>과일 발자국도 받았어요!</span><button class="photo">기념사진 저장</button><button class="yes">마을로 돌아가기</button>'});
prize.setAttribute('role','dialog');
prize.style.cssText='max-height:76dvh;overflow:auto';
maskIcon.style.cssText='width:min(132px,22vh);height:auto;margin:auto';
prize.querySelector('b').after(maskIcon);
prize.querySelector('.yes').style.cssText='background:#ffe3ee;color:#842442';
prize.querySelector('.yes').onclick=()=>prize.hidden=true;
prize.querySelector('.photo').onclick=()=>{
 const card=document.createElement('canvas');card.width=900;card.height=1200;
 const g=card.getContext('2d');
 const original={x:S.x,z:S.z,face:S.face};
 Object.assign(S,{x:0,z:12,face:0});G.portrait=true;
 try{
   const frame=c.portrait(),size=min(frame.width,frame.height);
   g.fillStyle='#fff6f6';g.fillRect(0,0,900,1200);
   g.drawImage(frame,(frame.width-size)/2,(frame.height-size)/2,size,size,32,32,836,836);
 }finally{Object.assign(S,original);G.portrait=false}
 g.drawImage(maskIcon,539,756,333,278);
 g.fillStyle='#ac315d';g.font='bold 44px sans-serif';g.fillText('L A N E I G E',60,970);
 g.font='bold 32px sans-serif';g.fillText('딸바 윈터 빌리지',60,1030);
 g.font='26px sans-serif';g.fillText('Strawberry Banana  ·  Lip Sleeping Mask',60,1120);
 const a=el('a',{download:'ddalba-winter.png',href:card.toDataURL()});a.click();a.remove();
};
/* Winter activities. The sled run goes round the village, far out, comes down the sled hill of the map (play.js) and ends on the square. */
const snow=[255,247,255],rose=[240,57,117],gold=[255,196,80],coal=[72,40,66];
const winterMeshes=[];
function seasonal(k,cap=1){
  const name='winter'+winterMeshes.length;
  B[name]=k.done(cap);winterMeshes.push(B[name]);return B[name];
}
const sledModel=kit();
for(const side of [-1,1]){
  sledModel.tube([[side*.35,.06,-.56,.043],[side*.35,.06,.59,.043],[side*.35,.11,.79,.044],[side*.35,.24,.86,.04],[side*.35,.32,.77,.038]],10,()=>gold);
  for(const z of [-.37,.44])sledModel.box(side*.35,.16,z,.038,.11,.04,rose);
}
for(let i=-2;i<=2;i++)sledModel.box(.18*i,.26,.07,.086,.05,.65,i%2?rose:[255,146,179]);
sledModel.box(0,.42,-.52,.45,.16,.05,rose);
const sled=seasonal(sledModel),ghostSled=seasonal(sledModel);
const COURSE_LENGTH=574,START=14,HILL=66; // metres in all; the last ones are the map's own sled hill
/* the way, laid backwards from the square: down the hill, a bend, then a wide winding round about the village. One point every half metre: x, z, heading */
const WAY=(()=>{
 const D=PLAY.dir,Y=atan2(...D),step=.5,way=[];
 let x=0,z=0,back=Y;
 for(let i=0;i<=COURSE_LENGTH/step;i++){
   const e=i*step,s=18+e;
   if(e<=HILL){const u=PLAY.C(s);x=D[0]*s+cos(Y)*u;z=D[1]*s-sin(Y)*u}
   else{
     const q=e-HILL,bend=ease(clamp(q/12,0,1))*(1-ease(clamp((q-44)/14,0,1)));
     back+=step*(bend/30+(1-bend)*ease(clamp((q-30)/20,0,1))*(1/116+.021*sin((q-50)*.085)));
     x+=sin(back)*step;z+=cos(back)*step;
   }
   way.push([x,z]);
 }
 return way.reverse();
})();
const wayAt=distance=>{const q=clamp(distance*2,0,WAY.length-1),i=min(WAY.length-2,Math.floor(q)),a=WAY[i],b=WAY[i+1];return [a[0]+(b[0]-a[0])*(q-i),a[1]+(b[1]-a[1])*(q-i)]};
const courseYaw=distance=>{const a=wayAt(max(0,distance-.8)),b=wayAt(min(COURSE_LENGTH,distance+.8));return atan2(b[0]-a[0],b[1]-a[1])};
const courseY=distance=>{const e=COURSE_LENGTH-distance,q=max(0,e-HILL+4);return PLAY.H(min(18+e,80))+q*.03+.8*sin(q*.075)*ease(clamp(q/20,0,1))};
/* how far from the middle one can steer: narrower on the hill, and in the middle at the end */
const laneLimit=distance=>{const e=COURSE_LENGTH-distance;return 3.5-1.3*ease(clamp((HILL+22-e)/18,0,1))-1.5*ease(clamp((16-e)/10,0,1))};
// Rows of strawberries, and peels with a clear way round each of them.
const strawberries=[],peels=[];
for(let d=42,i=0;d<COURSE_LENGTH-HILL-30;i++){
 const progress=(d-START)/(COURSE_LENGTH-START),side=i%2?1:-1;
 const spacing=progress<.2?34:progress<.6?27:22;
 strawberries.push([d,side*2.15],[d+4.5,side*1.45]);
 peels.push([d+11,i%3===2?0:side*1.4]);
 if(progress>.36)peels.push([d+17,i%3===0?-side*1.85:side*.25]);
 d+=spacing+(i*7%5)-2;
}
strawberries.push([COURSE_LENGTH-54,1.2],[COURSE_LENGTH-49,.4],[COURSE_LENGTH-36,-1.2]);
const courseItems=[...strawberries.map(([d,u])=>({d,u,kind:'berry'})),...peels.map(([d,u])=>({d,u,kind:'peel'}))].sort((a,b)=>a.d-b.d);
const sledBerry=seasonal(berryKit,strawberries.length);
// Open three curved peel flaps, using the harvest banana colours.
const peelKit=kit();
for(let i=0;i<3;i++){
 const a=i*TAU/3+.2;
 peelKit.grid(14,12,(u,v)=>{
   const t=clamp(u,0,1),b=v*TAU,d=.035+.31*t;
   const w=.09*Math.pow(max(0,sin(PI*t)),.55)+.009;
   const h=.22*(1-t)**3+.045+.035*t*t+.025*sin(b);
   return {p:[sin(a)*d+cos(a)*w*cos(b),h,cos(a)*d-sin(a)*w*cos(b)],c:lerp3(SUN2,SUN,.3+.55*max(0,sin(b))),flip:true};
 });
}
peelKit.tube([[0,.13,0,.045],[0,.24,0,.045],[.015,.33,0,.029]],12,()=>YEL);
peelKit.ball(.015,.33,0,.027,.018,.027,CUT,6,10);
const sledPeel=seasonal(peelKit,peels.length);
const seenItems=new Set;
const roadPoint=(distance,lane,y=0)=>{const [x,z]=wayAt(distance),yaw=courseYaw(distance);return [x-cos(yaw)*lane,courseY(distance)+y,z+sin(yaw)*lane]};
/* the snow beside the road, falling away to the ground as the hill does */
const bankY=(distance,side)=>{const y=courseY(distance),w=laneLimit(distance)+.5,a=abs(side),k=clamp((a-w-3)/(2.2+y*1.15),0,1);return y+.4*ease(clamp((a-w)/.9,0,1))*(1-k)-(y+.3)*ease(k)};
const ROAD_END=COURSE_LENGTH-HILL+2;
// In pieces: only those near by are drawn, or the far side of the round would stand behind the village.
const PIECE=ROAD_END/14,slopes=[];
for(let n=0;n<14;n++){
 const piece=kit();
 piece.grid(26,30,(u,v)=>{
  const d=PIECE*(n+u),q=v*2-1,a=abs(q),w=laneLimit(d)+.5,run=5.2+courseY(d)*1.15;
  const side=(a<.5?a/.5*w:w+(max(0,a-.5)/.5)**1.4*run)*(q<0?-1:1),lane=.5+.5*cos(side*5.2);
  const [x,,z]=roadPoint(d,side);
  return {p:[x,bankY(d,side),z],c:a<.47?lerp3([255,240,242],[250,214,226],lane*.8):[253,243,247],flip:true};
 });
 slopes.push(seasonal(piece));
}
const poleKit=kit();
for(let i=0;i<4;i++)poleKit.tube([[0,i*.27-.2,0,.055],[0,i*.27+.07,0,.055]],8,()=>i%2?CREAM:rose);
poleKit.ball(0,.98,0,.16,.19,.16,[255,218,139],9,13);
poleKit.ball(0,1.14,0,.116,.06,.116,snow,7,11);
const pole=seasonal(poleKit,44);
const firKit=kit();
firKit.tube([[0,-.5,0,.13],[0,1.9,0,.08]],8,()=>[171,111,104]);
for(let tier=0;tier<3;tier++){
 const radius=.76-tier*.17,cy=.67+tier*.48;
 firKit.ball(0,cy,0,radius,.47,radius,[113,151,120],7,12);
 firKit.ball(0,cy+.17,0,radius*.94,.39,radius*.94,snow,7,12);
}
const fir=seasonal(firKit,60);
const poles=[],firs=[];
for(let d=3;d<ROAD_END-2;d+=7)for(const side of [-1,1])poles.push({d,side:side*(laneLimit(d)+.75)});
for(let d=0,i=0;d<ROAD_END-6;d+=5.5,i++){const side=i%2?1:-1;firs.push({d:d+(i*7%4),side:side*(laneLimit(d)+2.6+(i*5%7)*.95),size:1.25+(i*3%5)*.22})}
for(const o of [...poles,...firs]){const [x,,z]=roadPoint(o.d,o.side);o.at=[x,bankY(o.d,o.side),z]}
const powderKit=kit().ball(0,0,0,1,1,1,snow,5,8);
const sledPowder=seasonal(powderKit,30);
const boostPowder=seasonal(kit().ball(0,0,0,1,1,1,PINK,5,8),30);
const winterUI=el('section',{id:'winterUI',hidden:true});
el('style',{textContent:`
#winterUI[hidden],#winterUI [hidden]{display:none!important}
body.winter> :not(#gl):not(#winterUI){display:none!important}
#winterUI{position:fixed;inset:0;z-index:80;touch-action:none;text-align:center;user-select:none;font:var(--ds-body);color:var(--ds-berry-ink)}
#winterUI article{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(var(--ds-margin) + env(safe-area-inset-bottom));width:min(91%,364px);display:grid;gap:var(--ds-gap)}
#winterUI .exit{position:absolute;left:calc(var(--ds-margin) + env(safe-area-inset-left));top:calc(var(--ds-margin) + env(safe-area-inset-top))}
#winterUI output{position:absolute;top:calc(var(--ds-margin) + env(safe-area-inset-top));left:50%;transform:translateX(-50%);box-sizing:border-box;width:max-content;max-width:calc(100% - 2 * (var(--ds-touch) + 2 * var(--ds-margin)));padding:var(--ds-gap-min) var(--ds-gap);font:var(--ds-body)}
#winterUI .feedback{position:absolute;top:calc(var(--ds-touch) + 2 * var(--ds-margin) + env(safe-area-inset-top));left:50%;transform:translateX(-50%);padding:var(--ds-gap-min) var(--ds-gap);pointer-events:none;white-space:nowrap;font:var(--ds-body)}
#winterUI .primary{width:100%}
#winterUI .hud{position:absolute;top:calc(var(--ds-margin) + env(safe-area-inset-top));left:calc(var(--ds-touch) + 2 * var(--ds-margin) + env(safe-area-inset-left));right:calc(var(--ds-margin) + env(safe-area-inset-right));height:var(--ds-touch);display:grid;align-content:center;gap:2px;padding:0 var(--ds-gap);box-sizing:border-box;border:1px solid var(--ds-glass-line);border-radius:var(--ds-radius-pill);background:var(--ds-glass-white-strong);box-shadow:var(--ds-glass-shadow);font:var(--ds-body);pointer-events:none}
#winterUI .hud label{display:flex;justify-content:space-between;font-weight:700}
#winterUI progress{appearance:none;width:100%;height:8px;border:none;border-radius:var(--ds-radius-pill);overflow:hidden;background:var(--ds-glass-white-strong)}
#winterUI progress::-webkit-progress-bar{background:var(--ds-glass-white-strong)}
#winterUI progress::-webkit-progress-value{background:var(--ds-strawberry-pink);border-radius:var(--ds-radius-pill)}
#winterUI progress::-moz-progress-bar{background:var(--ds-strawberry-pink);border-radius:var(--ds-radius-pill)}
#winterUI .guide{position:absolute;bottom:calc(var(--ds-margin) + env(safe-area-inset-bottom) + 72px + var(--ds-gap));left:50%;transform:translateX(-50%);width:max-content;max-width:90%;pointer-events:none}
#winterUI .sled-steer{position:absolute;left:calc(var(--ds-margin) + env(safe-area-inset-left));right:calc(var(--ds-margin) + env(safe-area-inset-right));bottom:calc(var(--ds-margin) + env(safe-area-inset-bottom));display:flex;justify-content:space-between;pointer-events:none}
#winterUI .sled-steer button{width:72px;height:72px;pointer-events:auto;touch-action:none;background:var(--ds-glass-white-strong)}
#winterUI .sled-steer button svg{width:32px;height:32px}
#winterUI .sled-steer [data-sled-dir="1"] svg{transform:rotate(180deg)}
#winterUI .sled-steer button[aria-pressed="true"]{background:var(--ds-baby-pink)}
#winterUI .count{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font:var(--ds-title);font-size:clamp(40px,12vw,76px);font-weight:700;text-shadow:0 2px 12px var(--ds-snow-white);pointer-events:none}
#winterUI .speedfx{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .2s;background:linear-gradient(113deg,transparent 0 5%,var(--ds-glass-line) 5.2%,transparent 5.6% 100%),linear-gradient(67deg,transparent 0 94%,var(--ds-glass-line) 94.2%,transparent 94.6% 100%)}
#winterUI .speedfx.active{opacity:.85}
@media(prefers-reduced-motion:reduce){#winterUI .speedfx{display:none}}
#winterUI .finish-title{font:var(--ds-title);margin:0}
#sledDone{position:fixed;z-index:30;left:50%;transform:translateX(-50%);top:calc(var(--ds-touch) + 6 * var(--ds-margin) + env(safe-area-inset-top));white-space:nowrap;pointer-events:none}
#sledDone[hidden]{display:none}
`});
const sledDone=el('div',{id:'sledDone',className:'ds-toast is-busy-background',hidden:true});sledDone.setAttribute('role','status');
const winter=G.winter={mode:'',height:0,landed:0};
let original,bestTime=0;
let travel=0,courseDistance=0,lane=0,drift=0,speed=0,boost=0,boosts=0,rollSled=0,trail=[],slip=0,slips=0,doneT=0;
let countdown=0,paused=false,drag=null,dragTarget=null,sledGuide=true,steerPress=null;
const SPIN=.8,spinOf=()=>slip?TAU*ease(1-slip/SPIN):0; // a banana peel: once round
const REPLAY_VERSION=4,REPLAY_INTERVAL=.15;
// Records of the older, shorter courses stay in their own places: the times are not comparable.
const SLED_SAVE='ddalba-snow-v4';
let bestReplay=null,currentReplay=[],nextReplaySample=0,ghostPose=null;
function validSledReplay(replay){
 if(replay?.version!==REPLAY_VERSION||!Array.isArray(replay.frames))return false;
 const frames=replay.frames;
 return frames.length>1&&frames.length<1200&&frames[0]?.[0]===0&&
   frames.every((f,i)=>Array.isArray(f)&&f.length===5&&f.every(Number.isFinite)&&
     (i===0||f[0]>frames[i-1][0]&&f[1]>=frames[i-1][1])&&
     f[1]>=0&&f[1]<=COURSE_LENGTH&&abs(f[2])<=3.51&&f[3]>=0&&f[3]<=6.3&&abs(f[4])<=.33)&&
   frames.at(-1)[1]===COURSE_LENGTH;
}
try{
 const save=JSON.parse(localStorage.getItem(SLED_SAVE)||'{}');
 const savedTime=Number(save.bestTime);
 if(Number.isFinite(savedTime)&&savedTime>0)bestTime=savedTime;
 if(validSledReplay(save.replay))bestReplay=save.replay.frames;
}catch{}
const saveWinter=()=>{try{
 const replay=bestReplay?{version:REPLAY_VERSION,frames:bestReplay}:null;
 localStorage.setItem(SLED_SAVE,JSON.stringify({bestTime,replay}));
}catch{}};
function replayBracket(frames,value,axis){
 let left=0,right=frames.length-1;
 while(right-left>1){
   const mid=(left+right)>>1;
   if(frames[mid][axis]<value)left=mid;else right=mid;
 }
 const a=frames[left],b=frames[right];
 return [a,b,clamp((value-a[axis])/max(.00001,b[axis]-a[axis]),0,1)];
}
function recordSledFrame(){
 if(travel<nextReplaySample&&courseDistance<COURSE_LENGTH)return;
 currentReplay.push([travel,courseDistance,lane,spinOf(),rollSled]
   .map(value=>Math.round(value*1000)/1000));
 nextReplaySample=travel+REPLAY_INTERVAL;
}
function stopDrag(){drag=null;dragTarget=null;steerPress?.button.setAttribute('aria-pressed','false');steerPress=null;drift=0}
function togglePause(){
 if(winter.mode!=='ride')return;
 paused=!paused;stopDrag();
 winterUI.querySelector('.sled-steer').hidden=paused||countdown>0;
 const panel=winterUI.querySelector('article'),button=winterUI.querySelector('.exit');
 button.setAttribute('aria-label',paused?'계속하기':'일시정지');
 button.innerHTML=dsIcon(paused?'resume':'pause');
 panel.innerHTML=paused?'<button type="button" class="ds-cta primary">계속 타기</button><button type="button" class="ds-cta is-secondary quit">광장으로 돌아가기</button>':'';
 if(paused){panel.firstChild.onclick=togglePause;panel.querySelector('.quit').onclick=()=>activity('')}
}
winterUI.addEventListener('pointerdown',e=>{
 if(winter.mode!=='ride'||paused||countdown>0||e.button!==0)return;
 const button=e.target.closest('[data-sled-dir]');
 if(button){
   e.preventDefault?.();stopDrag();steerPress={id:e.pointerId,dir:Number(button.dataset.sledDir),button};
   button.setAttribute('aria-pressed','true');sledGuide=false;winterUI.setPointerCapture?.(e.pointerId);return;
 }
 if(drag||steerPress||e.target.closest('button,article'))return;
 drag={id:e.pointerId,x:e.clientX,lane};dragTarget=lane;winterUI.setPointerCapture?.(e.pointerId);
});
winterUI.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const limit=laneLimit(courseDistance);
 dragTarget=clamp(drag.lane+(e.clientX-drag.x)*2*limit/max(160,innerWidth*.72),-limit,limit);
 sledGuide=false;
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])winterUI.addEventListener(name,e=>{if(drag?.id===e.pointerId||steerPress?.id===e.pointerId)stopDrag()});
addEventListener('blur',stopDrag);
function activity(mode){
 if(!original)original={x:S.x,z:S.z,yaw:S.yaw,face:S.face,m:S.m,g:S.g,gk:S.gk,aim:S.aim};
 Object.assign(S,original,mode?{m:0,g:0,gk:0,aim:null}:{});
 winter.height=0;winter.mode=mode;ghostPose=null;sledDone.hidden=true;winter.landed=0;
 stopDrag();paused=false;countdown=0;sledGuide=true;
 document.body.classList.remove('sledding');
 document.body.classList.toggle('winter',!!mode);winterUI.hidden=!mode;
 if(!mode){original=null;winterUI.replaceChildren();return}
 winterUI.innerHTML='<div class="speedfx"></div><button type="button" class="ds-icon-btn is-busy-background exit" aria-label="마을로">'+dsIcon('close')+'</button><output class="ds-toast is-busy-background" aria-live="off"></output><div class="hud" hidden><label for="sledProgress"><span>START</span><span>FINISH</span></label><progress id="sledProgress" max="100" value="0" aria-label="완주 진행률"></progress></div><div class="count" hidden></div><div class="feedback ds-toast is-busy-background" role="status" hidden></div><div class="guide ds-toast is-busy-background" hidden>방향 버튼을 누르거나 화면을 드래그하세요</div><div class="sled-steer" role="group" aria-label="썰매 방향 조작" hidden><button type="button" class="ds-icon-btn is-busy-background" data-sled-dir="-1" aria-label="왼쪽으로 이동" aria-pressed="false">'+dsIcon('back')+'</button><button type="button" class="ds-icon-btn is-busy-background" data-sled-dir="1" aria-label="오른쪽으로 이동" aria-pressed="false">'+dsIcon('back')+'</button></div><article></article>';
 const panel=winterUI.querySelector('article'),out=winterUI.querySelector('output');
 winterUI.querySelector('.exit').onclick=()=>activity('');
 courseDistance=START;travel=lane=drift=boost=boosts=rollSled=slip=slips=0;
 speed=6;trail=[];seenItems.clear();currentReplay=[];nextReplaySample=0;recordSledFrame();positionSled();
 out.textContent=bestReplay?'내 기록 · '+formatSledTime(bestReplay.at(-1)[0]):'딸기 먹고 가속! 바나나 껍질은 빙글';
 panel.innerHTML='<button type="button" class="ds-cta primary">출발</button>';
 panel.firstChild.onclick=()=>{
  winter.mode='ride';countdown=3.6;out.hidden=true;panel.replaceChildren();document.body.classList.add('sledding');
  const exit=winterUI.querySelector('.exit');exit.innerHTML=dsIcon('pause');exit.setAttribute('aria-label','일시정지');exit.onclick=togglePause;
  winterUI.querySelector('.hud').hidden=false;const count=winterUI.querySelector('.count');count.textContent='3';count.hidden=false;
 };
}
winter.openSled=()=>activity('sled');
addEventListener('keydown',e=>{if(winter.mode&&e.key==='Escape')activity('')});
const formatSledTime=seconds=>seconds.toFixed(1)+'초';
const crossed=(before,after,mark)=>before<mark&&after>=mark;
winter.ride=()=>['sled','ride'].includes(winter.mode);
/* 1: night, as on the way; 0: the hour of the village, where one arrives */
winter.night=()=>ease(clamp((COURSE_LENGTH-courseDistance-22)/60,0,1));
function positionSled(){
 [S.x,,S.z]=roadPoint(courseDistance,lane);
 S.face=courseYaw(courseDistance)-atan2(drift,max(4,speed))*.8-(still?0:spinOf());
 winter.height=courseY(courseDistance)-.06;
}
/* off the sled, on the square, just where it stopped */
function arrive(){
 const isRecord=!bestTime||travel<bestTime;
 if(isRecord)bestTime=travel;
 if(!bestReplay||travel<bestReplay.at(-1)[0])bestReplay=currentReplay;
 saveWinter();
 const x=S.x,z=S.z,yaw=courseYaw(COURSE_LENGTH);
 activity('');
 Object.assign(S,{x,z,yaw,face:yaw,m:0,aim:null});
 winter.landed=still?0:1;doneT=4;
 sledDone.hidden=false;sledDone.textContent=(isRecord?'신기록! ':'도착! ')+formatSledTime(travel)+' · 딸기 '+boosts+'개';
 // Keep the result on the actual village square, with a replay or return choice.
 winter.mode='finish';winterUI.hidden=false;document.body.classList.add('winter');
 winterUI.innerHTML='<article class="ds-panel is-busy-background"><h2 class="finish-title">완주!</h2><p class="finish-result"></p><button type="button" class="ds-cta primary">다시 타기</button><button type="button" class="ds-cta is-secondary quit">광장으로 돌아가기</button></article>';
 winterUI.querySelector('.finish-result').textContent=sledDone.textContent;
 winterUI.querySelector('.primary').onclick=()=>{activity('');winter.openSled()};
 winterUI.querySelector('.quit').onclick=()=>activity('');
}
winter.tick=(dt,dir)=>{
 if(winter.mode==='finish'){winter.glide(dt);return}
 if(winter.mode!=='ride'||paused)return;
 const count=winterUI.querySelector('.count');
 if(countdown>0){
   countdown=max(0,countdown-dt);setText(count,countdown>.6?String(Math.ceil(countdown-.6)):'GO!');
   count.hidden=countdown===0;if(countdown===0)winterUI.querySelector('.sled-steer').hidden=false;return;
 }
 winterUI.querySelector('.guide').hidden=!sledGuide||travel>5;
 const prevLane=lane;
 slip=max(0,slip-dt);
 // Held buttons steer continuously; drag and desktop arrows remain available.
 const steer=steerPress?steerPress.dir:dragTarget!==null?clamp((dragTarget-lane)*3,-1,1):clamp(dir,-1,1);
 if(dir)sledGuide=false;
 drift+=((slip?0:steer*9.2)-drift)*(1-Math.exp(-dt*(steer?18:28)));
 const limit=laneLimit(courseDistance);
 lane=clamp(lane+drift*dt,-limit,limit);
 rollSled+=(clamp((lane-prevLane)/max(.008,dt)*.045,-.32,.32)-rollSled)*min(1,dt*14);
 travel+=dt;
 const before=courseDistance,left=COURSE_LENGTH-courseDistance;
 boost=max(0,boost-dt);
 const downhill=ease(clamp((60-left)/10,0,1));
 const progress=clamp((courseDistance-START)/(COURSE_LENGTH-START),0,1);
 const desired=min(23.6,12.3+5.4*ease(progress)+5.9*min(1,boost*2)+2.2*downhill)*(slip?.64:1)*(1-.72*ease(clamp((12-left)/11,0,1)));
 speed+=(desired-speed)*min(1,dt*3.4);
 courseDistance=min(COURSE_LENGTH,courseDistance+speed*dt);
 for(const item of courseItems){
   if(seenItems.has(item)||!crossed(before,courseDistance,item.d))continue;
   seenItems.add(item);
   const hitLane=prevLane+(lane-prevLane)*clamp((item.d-before)/max(.0001,courseDistance-before),0,1);
   if(abs(hitLane-item.u)>.75)continue;
   if(item.kind==='berry'){
     if(!slip){boost=2;boosts++;harvestBurst(innerWidth*.5,innerHeight*.6,boosts,winterUI)}
   }else{
     boost=0;slip=SPIN;slips++;
   }
 }
 if(!still&&(boost>0||slip>0||abs(drift)>2||Math.floor(before*.6)!==Math.floor(courseDistance*.6))){
   for(const side of [-1,1]){
     const p=roadPoint(courseDistance,lane+side*.32,.11);
     trail.push({p,age:0,side,pink:boost>0});
   }
   if(trail.length>30)trail.splice(0,trail.length-30);
 }
 for(const flake of trail)flake.age+=dt;
 trail=trail.filter(flake=>flake.age<.50);
 positionSled();
 recordSledFrame();
 if(courseDistance>=COURSE_LENGTH){arrive();return}
 const progressBar=winterUI.querySelector('progress');
 progressBar.value=100*(courseDistance-START)/(COURSE_LENGTH-START);

 if(bestReplay){
   const [lo,hi,fraction]=replayBracket(bestReplay,travel,0);
   ghostPose=travel<bestReplay.at(-1)[0]?mixv(lo,hi,fraction):null;

 }
 winterUI.querySelector('.speedfx').classList.toggle('active',!still&&speed>17);
 const feedback=winterUI.querySelector('.feedback'),message=slip?'바나나! 빙글':boost>0?'딸기! 가속 중':'';
 feedback.hidden=!message;setText(feedback,message);
};
const sledding=winter.ride;
const rideCamera=as=>{
 const zoom=max(1,.52/as)*(still?1:1+.12*ease(clamp((speed-12)/11.6,0,1))),d=courseDistance,yaw=courseYaw(d);
 const [tx,ty,tz]=roadPoint(min(COURSE_LENGTH,d+6),lane*.6),over=max(0,d+6-COURSE_LENGTH),back=4.9*zoom,y=courseY(d);
 const e=[S.x-sin(yaw)*back,max(y,courseY(max(0,d-back))) +2.75*zoom,S.z-cos(yaw)*back];
 return winter.last=[e,[tx+sin(yaw)*over,ty+.6,tz+cos(yaw)*over]];
};
/* the third: how much of the picture is still the ride's. After the arrival it glides over to the camera one walks with */
winter.camera=(as,e,t)=>{
 if(sledding())return [...rideCamera(as),1];
 if(!winter.landed)return null;
 const k=ease(winter.landed),[a,b]=winter.last;
 return [mixv(e,a,k),mixv(t,b,k),k];
};
/* for the checks (tests/play.cjs): how to hold the stick to get the strawberries, or every peel */
winter.pilot=fast=>{
 const next=courseItems.find(i=>i.d>courseDistance),want=courseItems.find(i=>i.d>courseDistance&&i.kind===(fast?'berry':'peel'));
 const u=fast&&next?.kind==='peel'&&next.d-courseDistance<7?next.u+(next.u>0?-1.6:1.6):want?want.u:0;
 return clamp((u-lane)*3,-1,1);
};
winter.glide=dt=>{
 winter.landed=max(0,winter.landed-dt/1.1);
 if(doneT>0&&(doneT-=dt)<=0)sledDone.hidden=true;
};
function winterScene(){
 if(!sledding())return;
 slopes.forEach((m,n)=>{if(PIECE*(n+1)>courseDistance-16&&PIECE*n<courseDistance+150)put(m,0,0,0,0,1)});
 const near=(o,far)=>o.d>courseDistance-6&&o.d<courseDistance+far,grow=(o,far)=>min(1,(courseDistance+far-o.d)/14);
 for(const o of poles)if(near(o,100))put(pole,...o.at,0,grow(o,100));
 for(const o of firs)if(near(o,140))put(fir,...o.at,o.d,o.size*grow(o,140));
 for(const item of courseItems){
   if(seenItems.has(item)||item.d<courseDistance-1||item.d>courseDistance+70)continue;
   const berry=item.kind==='berry',p=roadPoint(item.d,item.u,berry?.36:.025),k=min(1,(courseDistance+70-item.d)/8);
   put(berry?sledBerry:sledPeel,...p,item.d*.47,(berry?3.2:1.9)*k);
 }
 const slant=d=>atan2(courseY(max(0,d-.6))-courseY(min(COURSE_LENGTH,d+.6)),1.2);
 pm(sled,M4(S.x,courseY(courseDistance)+.02,S.z,slant(courseDistance),S.face,still?0:rollSled));
 if(ghostPose){
   const [,distance,offset,spin,lean]=ghostPose,[x,y,z]=roadPoint(distance,offset,.02);
   if(hypot(x-S.x,z-S.z)>.53)
     pm(ghostSled,M4(x,y,z,slant(distance),courseYaw(distance)-(still?0:spin),still?0:lean));
 }
 if(winter.mode==='ride')for(const {p,age,side,pink} of trail){
   const size=.10*(1-age/.50);
   put(pink?boostPowder:sledPowder,p[0]+age*side*.7,p[1]+sin(age*PI*2)*.23,p[2]+age*.65,0,size);
 }
}
function villageLife(dt){
 winter.glide(dt);

 const walk=S.view==='walk'&&!G.mi&&!G.on&&!G.fp&&!G.out&&!S.land&&!G.portrait;
 if(G.wait>0&&(G.wait-=dt)<=0&&!G.mi){
   prize.hidden=false;noteT=0;
   if(!still)maskIcon.animate?.([{transform:'translateY(16px) scale(.55)',opacity:0},{transform:'scale(1.08)',offset:.74},{transform:'none'}],660);
 }
 if(!walk||S.m>.35)prize.hidden=true;
 if(walk&&held&&!S.g&&!S.aim&&S.m<.05&&prize.hidden&&!still){
   G.pause=(G.pause||0)+dt;
   const phase=G.pause%12;
   G.sip=ease(clamp(min(phase-2,4.5-phase)*1.7,0,1));
 }else G.sip=G.pause=0;
}
/* what the others see me doing: 1 picking fruit, 2 making the drink */
G.doing=()=>G.on?2:G.mi&&G.mi.run?1:0;
Q('.x').onclick=()=>leave(false);
Q('.again').onclick=()=>{clear();setStep('cream')};
const main=Q('.main');main.onpointerdown=e=>{if(G.step==='blend'){try{main.setPointerCapture(e.pointerId)}catch{}G.down=true}};main.onpointerup=()=>{if(G.step==='blend')G.down=false};main.onpointercancel=main.onlostpointercapture=()=>{if(G.step==='blend'&&G.down)G.down=G.was=false};main.oncontextmenu=e=>e.preventDefault();main.onclick=()=>{if(G.step==='cream'&&!main.disabled){G.down=false;setStep('straw')}};
const drop=i=>{if(i&&!i.s){i.s=1;i.t=0}};
addEventListener('keydown',e=>{if(e.code==='Escape')G.on?leave(false):!stop.hidden&&stop.onclick();if(e.code!=='Space'||e.repeat||e.target.closest?.('button')&&!G.on)return;if(!G.on)mi.hidden?act():mi.onclick();else if(G.step==='add'){e.preventDefault();drop(G.items.find(i=>!i.s))}else{e.preventDefault();if(G.step==='lid'||G.step==='straw')G.snap=true;else G.down=true}});addEventListener('keyup',e=>{if(e.code==='Space')G.down=false});
const screen=p=>{const m=G.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return w<=0?null:[((m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*innerWidth,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*innerHeight]};
/* every hand move is relative: press anywhere, and the lid, jar or straw follows the finger from where it was */
let cid=null;
const pointer={down(e){if(G.step==='add'){let b=80,h=null;for(const i of G.items)if(!i.s){const q=screen(world(i.x,i.y+(i.kind==='milk'?.15:0),i.z)),d=q?hypot(q[0]-e.clientX,q[1]-e.clientY):99;if(d<b){b=d;h=i}}drop(h);return}
    if(cid!==null||G.snap)return;cid=e.pointerId;G.drag={x:e.clientX,y:e.clientY,dx:0,dy:0,far:0};if(G.step==='cream')G.down=true},
  move(e){if(e.pointerId!==cid||!G.drag)return;const d=G.drag;d.dx=e.clientX-d.x;d.dy=e.clientY-d.y;d.far=max(d.far,hypot(d.dx,d.dy))},
  up(e){if(e.pointerId!==cid)return;cid=null;const d=G.drag;G.drag=null;if(G.step==='cream')G.down=false;if((G.step==='lid'||G.step==='straw')&&d&&d.far<10&&e.type==='pointerup')G.snap=true;if(G.step==='pour'&&d)G.tip=true}}; // a tap, a pull or letting go: any touch pours the whole cup
/* where a dragged thing is: its resting place moved by the finger, on an upright plane through z */
function held3(rest,z){if(!G.drag)return rest;const q=screen(world(...rest));if(!q)return rest;const{e,F,R,U,k}=G.camera,nx=(q[0]+G.drag.dx)/innerWidth*2-1,ny=1-(q[1]+G.drag.dy)/innerHeight*2,d=[0,1,2].map(i=>F[i]+R[i]*nx*k[0]+U[i]*ny*k[1]),loc=(a,b)=>[a*sc-b*sn,a*sn+b*sc],E=loc(e[0]-bx,e[2]-bz),D=loc(d[0],d[2]),t=(z-E[1])/(D[1]||-1e-3);return[clamp(E[0]+D[0]*t,-.6,.7),max(.03,e[1]+d[1]*t-y0),z]}
/* cream: holding squeezes, the swirl steers itself. Each dab is a point on a rising spiral that narrows to a peak */
const R0=CR(CL)-.036,TURNS=5.2,TALL=.215,SWIRL=[];{let a=0,u=0;while(u<1){const r=R0*Math.pow(1-u,.82);SWIRL.push({x:sin(a)*r,z:cos(a)*r,y:BR*.62+TALL*u,yaw:a+PI/2,roll:SWIRL.length*.045,z0:1.22-.62*u});const st=.0135*(1.1-.45*u),da=min(.55,st/max(r,.012));a+=da;u+=da/(TURNS*TAU)*(1+1.1*u)}for(let i=1;i<=5;i++)SWIRL.push({x:.004*i*.4,z:0,y:BR*.62+TALL+i*.0085,yaw:a,roll:0,z0:.6-.085*i})}
const clear=()=>{G.beads=[];G.sw=0};
function pipe(dt){if(!G.down||G.sw>=1)return;G.sw=min(1,G.sw+dt/3.6);const n=Math.ceil(G.sw*SWIRL.length);while(G.beads.length<n)G.beads.push({...SWIRL[G.beads.length],s:.15});if(G.sw>=1){G.down=false;setText(Q('.hint span'),'예쁘게 됐어요!')}foot()}
/* things in the character's hands are rebuilt in the character's own space and tied to an arm bone, so the shader swings them */
const HO=c.hand,HS=HO[3],bake=(k,{arrays:b},m,bone)=>{const p=[],n=[],l=hypot(m[0],m[1],m[2]);for(let v=0;v<b.P.length/3;v++){const[x,y,z]=[b.P[v*3],b.P[v*3+1],b.P[v*3+2]],[a,d,e]=[b.N[v*4]/l,b.N[v*4+1]/l,b.N[v*4+2]/l];for(let i=0;i<3;i++){p.push(m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]);n.push(m[i]*a+m[4+i]*d+m[8+i]*e)}n.push(bone)}k.raw(p,n,b.C,b.I)};
function toHand(k,n){const a=k.arrays;for(let i=0;i<a.P.length;i+=3){a.P[i]=HO[0]+a.P[i]*HS;a.P[i+1]=HO[1]+a.P[i+1]*HS;a.P[i+2]=HO[2]+a.P[i+2]*HS}return k.done(n)}
// Sugar pearls nest in the cream. Use the same coordinates in the hand mesh.
const pearls=kit();
for(let i=0;i<12;i++){
  const q=SWIRL[Math.floor((i+.5)*SWIRL.length/12)];
  pearls.ball(q.x,CL+q.y+.023,q.z,.012,.012,.012,i%2?[255,190,45]:[255,81,123],6,10);
}
B.pearls=pearls.done();
const garnish=[0,.132,.094,.28,0,-.38,.48];
const STRAW=[.052,CL-.20,-.030,0,0,-.16],BEAD=1.06;
const inBag=kind=>min(SLOTS[kind].length,G.basket[kind]-G.fly.filter(f=>f.kind===kind&&!f.extra).length);
function makeBag(){const n=inBag('strawberry')+'.'+inBag('banana');if(n===bagN)return;bagN=n;const k=kit(125),s=.80,P0=M4(.405,.40,.20,0,.35,0,s);bake(k,basketKit,P0,125);for(const kind in SLOTS)SLOTS[kind].slice(0,inBag(kind)).forEach(([x,y,z,a])=>bake(k,kind==='banana'?banKit:berryKit,mul(P0,M4(x,y,z,0,a,0,.8)),125));free(bag);bag=k.done()}
const free=m=>{if(m){gl.deleteVertexArray(m.v);gl.deleteBuffer(m.b)}};
function drink(beads,n,stars=0){const cr=kit(-124);
  if(stars>=2)bake(cr,berryKit,M4(garnish[0],CL+garnish[1],...garnish.slice(2)),-124);
  if(stars>=3)bake(cr,pearls,M4(0,0,0),-124);
  beads.forEach((q,i)=>{if(i%2)return;bake(cr,beadKit,M4(q.x,CL+q.y,q.z,0,q.yaw,q.roll,BEAD*q.z0),-124)});bake(cr,strawKit,M4(-STRAW[0],STRAW[1],.01,.10,0,.24),-124);
  return {cream:toHand(cr,n),liq:toHand(cupLiq(kit(-124)),n),glass:toHand(cupGlass(kit(-124)),n) }}
function makeHeld(beads=G.beads){
  if(held)Object.values(held).forEach(free);
  G.held=held=drink(beads,1,G.harvestStars);G.harvestStars=0;
}
// A complete brooch, independent of the triangles on the hair beneath it.
G.berryPin=(x,y,z,s)=>{
  const m=kit();
  bake(m,berryKit,M4(x,y,z,.12,0,-.15,s),0);
  return m.done(62);
};
/* other people who made one hold the same drink. b: their body, just placed; false when there are too many */
const LOOK=2.87,OTHERS=24;let theirs=null;
G.give=b=>{theirs=theirs||drink(SWIRL,OTHERS);if(theirs.liq.k>=OTHERS)return false;const row=b.d.subarray((b.k-1)*20,b.k*20);for(const k in theirs){const m=theirs[k],o=m.k++*20;m.d.set(row,o);m.d[o+15]=k==='liq'?4+1/HS:1;m.d[o+16]=m.d[o+17]=m.d[o+18]=1}return true};
G.room=()=>!theirs||theirs.liq.k<OTHERS;
let sample;
G.pictureDrink=one=>{
  const {liq,cream,glass}=sample||(sample=drink(SWIRL));
  gl.disable(gl.CULL_FACE);
  gl.uniform1f(mesh.u.mixk,1);gl.uniform1f(mesh.u.spin,LOOK);
  set(6,.22);one(liq,[1,1,1],4+1/HS);
  set(7,.05);one(cream,[1,1,1],1);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  set(8,0);one(glass,[1,1,1],1);
  gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  set(0,0);
};
/* ---- every frame ---- */
function step(dt){G.t+=dt;G.dt=dt;villageLife(dt);noteT-=dt;G.time=S.time;
  for(const f of FRUITS){if(f.rate&&G.ch&&G.ch.at!=='play')continue;if(f.grow<1){f.wait-=dt;if(f.wait<0){f.grow=min(1,f.grow+dt*(f.rate||.8));if(f.grow===1&&f.rate)f.pop=.3}}else if(f.pop>0)f.pop=max(0,f.pop-dt)}if(G.big>0&&(G.big-=dt)<=0)big.hidden=true;
  for(const f of G.fly)f.t+=dt*1.7;{const n=G.fly.length;G.fly=G.fly.filter(f=>f.t<1);if(G.fly.length<n)G.bump=1}G.bump=max(0,G.bump-dt*4);
  if(!G.on){if(G.out>0)G.out=max(0,G.out-dt*1.5);missionStep(dt);if(G.on)return;if(G.called&&area())G.called=false;look4();firstPerson(dt);chrome();const on=S.view==='walk'&&!!G.mi||noteT>0,M=G.mi;mi.hidden=!!G.prized&&!M||!prize.hidden||/* gone once the drink is made */noteT>0&&!M||!(M?!M.run&&S.view==='walk'&&!target:S.view==='shop'||S.view==='walk'&&(area()||G.called||S.z>19&&S.z<34&&abs(S.x)<5&&!S.land));setText(mi,M?'미션 이어하기':'스무디샵 미션하기');quest.hidden=!on;if(on){const b=G.basket;setText(quest.querySelector('b'),noteT>0?note:M.run&&!M.there?{strawberry:'딸기 따러 가는 중',banana:'바나나 따러 가는 중',make:'카운터로 가는 중'}[M.kind]:M.run?NAME[M.kind]+'를 눌러서 따요':ready()?'카운터에서 스무디를 만들어요':'온실에서 딸기랑 바나나를 따요');quest.querySelectorAll('span').forEach((s,i)=>{const k=['strawberry','banana'][i];setText(s,M?.free?`${NAME[k]} ${b[k]}개`:`${NAME[k]} ${b[k]}/${NEED[k]}`);s.className=b[k]>=NEED[k]?'ok':''});if(G.ch)dareSign(quest);counting()}
    {const f=G.mi?.free&&G.mi.run;go.hidden=!target&&!f;if(f)setText(go,'스무디 만들러 가기');else if(target)setText(go,target==='make'?'스무디 만들기':NAME[target.kind]+' 따기')}return}
  G.cam=min(1,G.cam+dt*1.4);for(const b of G.beads)if(b.s<1)b.s=min(1,b.s+dt*9);
  if(G.step==='add'){for(const i of G.items)if(i.s===1){i.t=min(1,i.t+dt*1.7);if(i.t>=1){i.s=2;i.land=G.items.filter(q=>q.s===2&&q.kind!=='milk').length-1;if(i.kind==='milk')G.milk=0}}const m=G.items[5];if(m.s===2)G.fill=min(.34,G.fill+dt*.5);setNeed();if(G.items.every(i=>i.s===2)&&G.fill>=.34)setStep('lid')}
  else if(G.step==='lid'){if(G.snap){G.lid=min(1,G.lid+dt*2.4);if(G.lid>=1){G.snap=false;setStep('blend')}}else if(G.drag&&G.lp&&abs(G.lp[0])<.17&&G.lp[1]>LID_SEAT-.19){G.lf=G.lp;G.lid=.45;G.snap=true}}
  else if(G.step==='blend'){if(G.judge){G.mix=min(1,G.mix+dt/.9);G.spin+=dt*7;if((G.jt+=dt)>1.2)setStep('pour')}else{if(G.down){G.g=min(1,G.g+dt/HOLD);G.mix=max(G.mix,G.g);G.spin=(G.spin||0)+dt*(6+6*G.g);if(G.g>=1)judge()}else if(G.was){if(G.g<LEAST)setText(Q('.hint span'),'조금만 더 갈아요. 다시 꾹!');else judge()}G.was=G.down}
    G.fill=.34+.44*ease(min(1,G.mix*1.6));$('gauge').querySelector('em').style.left=G.g*100+'%';$('gauge').classList.toggle('in',G.g>=ZONE[0]&&G.g<=ZONE[1])}
  else if(G.step==='pour'){const want=G.poured?0:G.down||G.tip?1:G.drag?clamp(G.drag.far/110,0,.45):0;if(G.drag?.far>44)G.tip=true; /* pulled a little, to any side: it goes over by itself */G.a+=(want-G.a)*min(1,dt*9);if(G.a>.9&&G.cup<1){G.cup=min(1,G.cup+dt/2.2);G.fill=.78*(1-G.cup*.93);if(G.cup>=1){G.poured=true;G.down=false}}if(G.poured&&G.a<.02){G.a=0;setStep('cream')}}
  else if(G.step==='cream')pipe(dt)
  else if(G.step==='straw'){if(G.straw>0||G.snap){G.straw=min(1,G.straw+dt*2.2);if(G.straw>=1){if(!G.after){setText(Q('.hint b'),'딸바 스무디 완성!');setText(Q('.hint span'),G.harvestStars>=3?'딸기와 슈가펄을 올렸어요':G.harvestStars>=2?'딸기를 올렸어요':'');Q('.hint span').hidden=!(G.harvestStars>=2)}if((G.after+=dt)>2.25)leave(true)}}else{G.after=0;if(G.drag&&G.sp&&abs(G.sp[0]-CUP[0])<.10&&G.sp[1]<CL+.36&&G.drag.far>10){G.sf=G.sp;G.snap=true}}}}
let needTxt='';function setNeed(){const n=k=>G.items.filter(i=>i.kind===k&&i.s===2).length,t=['strawberry','banana','milk'].map(k=>`${NAME[k]} ${n(k)}/${NEED[k]}`).join('  ·  ');if(t!==needTxt)setText(Q('.hint span'),needTxt=t)}
/* camera while making: [target, eye] in station axes; blends from and back to the walking camera */
const mixv=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function camera(e,t,as){const w=G.on?1:G.out||0;if(!w){from=null;G.cl=null;return fpCam(e,t)}const f=as<1?1:.72,CAM={wide:[[0,as<1?.60:.50,.12],[0,as<1?1.22:1.06,.12+2.32*f]],cream:[[CUP[0],CL+.06,CUP[2]],[CUP[0],CL+.78,CUP[2]+.92]],straw:[[CUP[0]+.05,CL+.30,CUP[2]],[CUP[0]+.05,CL+.92,CUP[2]+1.95]]},g=G.on?CAM[G.step]?G.step:'wide':G.last||'wide';
  if(G.on&&G.last!==g){G.pc=G.cl;G.ct=G.last&&G.cl?0:1;G.last=g}if(!G.on&&!G.out)G.last=null;let q=CAM[g];
  if(g==='straw'&&G.straw===1){
    const t=still?1:ease(min(1,G.after/1.35)),a=still?0:(t-1)*.29,d=as<1?max(.91,.43/as):1.15;
    q=[mixv(q[0],[CUP[0],.34,CUP[2]],t),mixv(q[1],[CUP[0]+sin(a)*d,.56,CUP[2]+cos(a)*d],t)];
  }
  if(G.ct<1&&G.pc){G.ct=still?1:min(1,G.ct+(G.dt||0)*1.4);q=[mixv(G.pc[0],q[0],ease(G.ct)),mixv(G.pc[1],q[1],ease(G.ct))]}G.cl=q;
  const T=world(...q[0]),E=world(...q[1]),k=ease(G.on?G.cam:G.out);return[mixv(e,E,k),mixv(t,T,k)]}
const near=(x,z)=>G.fp>.2&&hypot(x-S.x,z-S.z)<1.8||(G.on||G.out>.5)&&hypot(x-bx,z-bz)<1.75; // the guest right behind the blender steps out of the picture
const hideMe=()=>G.fp>.3?true:G.on?G.cam>.35:(G.out||0)>.5;
const LIST=[];
function build(cx,vp){G.vp=vp;G.camera=cx;for(const k in B)if(!FIXED.has(k))B[k].k=0;stream.k=0;winterScene();
  for(const f of FRUITS)if(f.grow>0){const raw=f.rate&&f.grow<1,s=raw?.60*ease(min(1,f.grow*2.5)):ease(min(1,f.grow))*(1+.28*sin(PI*(f.pop||0)/.3)),up=raw&&f.kind==='strawberry';if(f.kind==='strawberry')put(up?B.raw:B.berry,f.x,f.y,f.z,f.yaw,s);else put(B.bunch,f.x,f.y,f.z,f.yaw,f.k*s)}
  {const v=ease(clamp(G.fp*2-1,0,1)),Q=fpAt?scene():{b:[S.x,shop.y,S.z],yaw:0,s:1},yw=Q.yaw,q=Q.b,bs=Q.s*(.6+.4*v),sq=1-.10*sin(G.bump*PI),bm=M4(q[0],q[1],q[2],0,yw,0,bs,bs*sq);G.shade=v>0&&!G.on?[q[0],q[2],.30*bs*v]:null;
    const slot=(kind,i)=>SLOTS[kind][i%SLOTS[kind].length];
    if(v>0&&!G.on){pm(B.basket,bm);for(const kind in SLOTS)for(let i=0;i<inBag(kind);i++){const[x,y,z,a]=slot(kind,i);pm(kind==='banana'?B.ban:B.berry,mul(bm,M4(x,y,z,0,a,0,.8)))}}
    for(const f of G.fly){const t=ease(f.t),n=slot(f.kind,f.n),m=mul(bm,M4(n[0],n[1],n[2])),b=v>0?[m[12],m[13],m[14]]:[S.x,1+shop.y,S.z],p=mixv(f.a,b,t);p[1]+=sin(f.t*PI)*.30;put(f.kind==='banana'?B.ban:B.berry,p[0],p[1],p[2],yw+n[3]+(1-t)*5,1+(bs*.8-1)*t)}}
  const L=(m,x,y,z,o={})=>pm(m,mul(ST,M4(x,y,z,o.rx,o.ry,o.rz,o.s,o.yy)),o.flag);
  L(B.base,0,0,0);
  /* jar: sits on the base, or lifts and tips over the cup */
  const pourAngle=1.35;
  // Solve the lift against the actual mesh spout so the stream enters the cup.
  const spoutXAtPour=SPOUT_Y*JAR_HEIGHT*sin(pourAngle)+SPOUT*JAR_WIDTH*cos(pourAngle);
  G.tilt=0;
  let J=M4(0,JAR_BASE,0,0,PI,0,JAR_WIDTH,JAR_HEIGHT);
  if(G.step==='pour'){
    const up=ease(clamp(G.a/.6,0,1)),tilt=ease(clamp((G.a-.5)/.45,0,1));
    G.tilt=tilt;
    J=M4(up*(CUP[0]-spoutXAtPour),JAR_BASE+up*.36,up*CUP[2],0,PI,tilt*pourAngle,JAR_WIDTH,JAR_HEIGHT);
  }
  const JM=mul(ST,J),jp=(x,y,z,o={})=>mul(JM,M4(x,y,z,o.rx,o.ry,o.rz,o.s,o.yy));const turn=PI*(1-ease(clamp(G.a/.54,0,1)));
  pm(B.jar,jp(0,0,0,{ry:turn}));pm(B.handle,jp(0,0,0,{ry:turn}));
  const after=G.step==='pour'||G.step==='cream'||G.step==='straw';
  if(!G.on||G.step==='blend')pm(B.lid,jp(0,LID_REST,0));
  else if(!after&&G.step!=='add'){const top=[0,LID_SEAT,0];let q=LID;if(G.step==='lid'){if(G.snap){const a=G.lf||LID,k=G.lf?(G.lid-.45)/.55:G.lid,t=ease(clamp(k,0,1));q=mixv(a,top,t);q[1]+=sin(t*PI)*(G.lf?.03:.55)}else G.lp=q=held3(LID,.12)}L(B.lid,q[0],q[1],q[2],{s:JAR_WIDTH,yy:JAR_HEIGHT,rx:G.step==='lid'&&!G.snap&&!G.drag&&!still?sin(S.time*5)*.05:0})}
  if(G.on&&G.step!=='add'||G.on&&G.fill>0){if(G.fill>.01){const w=G.tilt||0,q=1-w*(1-clamp(.15+G.fill*.8,0,1)),m=jp(-(1-q)*.264*w,.01,0,{s:1,yy:G.fill/.81*(1-w)+1.10*w});for(let i=0;i<3;i++)m[i]*=q;pm(B.jarLiq,m,5)} /* tipped: the drink runs along the lower side */}
  if(G.on){if(G.cam>.35)L(B.table,0,0,0);if(G.step==='add')L(B.bowl,...BK);for(const i of G.items){const m={strawberry:B.berry,banana:B.ban,milk:B.milk}[i.kind],ly=i.y;
      if(i.s===0){L(m,i.x,ly+(still?0:abs(sin(S.time*2.4+i.ry))*.012),i.z,{ry:i.ry,rx:i.rx,rz:i.rz})}
      else if(i.s===1){const t=ease(i.t),h=sin(i.t*PI);if(i.kind==='milk'){const q=ease(clamp(i.t*2.2,0,1));L(m,i.x+(.24-i.x)*q,(LID_SEAT+.035)*q+.02,i.z*(1-q),{rz:q*1.9})}else L(m,i.x*(1-t),ly+(.62-ly)*t+h*.62,i.z*(1-t),{ry:i.ry+t*5,rx:i.rx+t*3,rz:i.rz})}
      if(i.kind==='milk'&&i.s<2)B.jug.d.set(B.milk.d.subarray((B.milk.k-1)*20,B.milk.k*20),20*B.jug.k++);
if(i.s===2&&i.kind!=='milk'&&G.mix<.55&&!after){ // cut up in the jar, bananas at the bottom, strawberries on top of them; they sink when there is nothing below yet
        const ban=i.kind==='banana',q=G.items.filter(o=>o.kind===i.kind&&o.s===2).indexOf(i),w=(G.spin||0)*1.6,k=1-G.mix/.55,low=ban||G.items.some(o=>o.kind==='banana'&&o.s===2)?0:-.105;i.h=i.h===undefined?low:i.h+(low-i.h)*min(1,(G.dt||0)*7);
        for(const[m,a,d,y,z,rx,rz]of(ban?[[[B.slice,-.80,.088,.085,1.12,1.45,0],[B.slice,2.4,.080,.10,1.1,1.3,0]],[[B.slice,.02,.100,.066,1.12,1.70,0],[B.slice,.92,.092,.100,1.12,1.42,0]]]:[[[B.half,.05,.098,.190,.92,-.12,.25],[B.berry,2.9,.070,.215,.92,-.2,.5]],[[B.berry,-1.02,.082,.205,.92,-.35,.55],[B.berry,-.35,.045,.300,.86,-.3,-.3]],[[B.berry,1.05,.084,.210,.92,-.3,-.5],[B.berry,2.0,.070,.285,.84,-.3,.4]]])[q])
          pm(m,jp(sin(PI+a+w)*d,y+i.h+G.fill*.16+(G.down?sin(S.time*30+a*3)*.012:0),cos(PI+a+w)*d,{ry:PI+a+w,rx,rz,s:z*k}))}}
    if(G.items[5].s===1&&G.items[5].t>.45){pm(stream,mul(ST,M4(.02,.45,0,0,0,0,.018,LID_SEAT+.06-.45)),1)}}
  const showCup=G.on&&after;
  if(showCup){const s=ease(clamp(G.step==='pour'?G.t*4:1,0,1));L(B.cup,...CUP,{s});if(G.cup>.01)L(B.liq,...CUP,{s,yy:max(.04,G.cup)*s,flag:5});
    if(G.step==='pour'&&G.a>.9&&!G.poured){
      // Project the low edge of the rotating rim into station space.
      const lip=mul(J,M4(-SPOUT,SPOUT_Y,0)),surface=G.cup*CL;
      const flow=M4(CUP[0],surface,CUP[2],0,0,0,.024,lip[13]-surface);
      flow[4]=lip[12]-CUP[0];flow[6]=lip[14]-CUP[2];
      pm(stream,mul(ST,flow),5);
    }
    if(G.sw>=1&&G.harvestStars>=2){
      const [x,y,z,rx,ry,rz,s]=garnish;
      L(B.berry,CUP[0]+x,CL+y,CUP[2]+z,{rx,ry,rz,s});
      if(G.harvestStars>=3)L(B.pearls,CUP[0],0,CUP[2]);
    }
    for(const b of G.beads)L(B.bead,CUP[0]+b.x,CL+b.y,CUP[2]+b.z,{ry:b.yaw,rz:b.roll,s:b.s*BEAD*b.z0});
    if(G.step==='straw'){const top=[CUP[0]+STRAW[0],STRAW[1],CUP[2]+STRAW[2]],a=G.sf||REST,t=ease(G.straw),q=G.snap||G.straw>0?[a[0]+(top[0]-a[0])*min(1,t*2),a[1]+(max(a[1],CL+TALL+.12)-a[1])*min(1,t*2)+(top[1]-max(a[1],CL+TALL+.12))*max(0,t*2-1),a[2]+(top[2]-a[2])*min(1,t*2)]:G.sp=held3(REST,CUP[2]);L(B.straw,q[0],q[1]+(G.drag||G.snap||still||G.straw?0:sin(S.time*3)*.012),q[2],{rz:STRAW[5]*(.3+.7*t)})}
    if(G.step==='cream'&&(G.sw<1||G.t<.1)){const b=G.beads.at(-1)||{...SWIRL[0],y:.05+.01*sin(S.time*3)},h=[b.x,b.y+BR*.8+(G.down?0:.03),b.z];G.q=G.q?mixv(G.q,h,.45):h;L(B.tip,CUP[0]+G.q[0],CL+G.q[1],CUP[2]+G.q[2],{rz:-.36,s:.62})}}
  for(const k in B)if(!FIXED.has(k))upload(B[k]);upload(stream);stepNow();leading();
  if(!G.on)guide()}
/* the floating sign: always points at the next thing to do, and sits at the screen edge when that is out of view */
const door=toWorld(0,3.4),out=toWorld(0,5);
function next(){const[u,v]=toShop(S.x,S.z),inside=inGlass(u,v);if(ready())return inside?['밖으로 나가요',out[0],1.9,out[1]]:['딸바 스무디 만들기',...world(0,1.35,0)];
  if(!inside)return['온실로 들어가요',door[0],2.2,door[1]];
  let b=99,h=null;for(const f of FRUITS){if(f.grow<1||G.basket[f.kind]>=NEED[f.kind])continue;const[a,c]=toShop(...f.pot);if(!nearGlass(a,c))continue;const d=hypot(f.x-S.x,f.z-S.z);if(d<b){b=d;h=f}}return h&&[NAME[h.kind]+' 여기 있어요',h.x,h.y+.5,h.z]}
const nearGlass=(u,v)=>hypot(u,v)<4;
function guide(){const n=S.view==='walk'&&!target&&G.mi&&!G.mi.run?next():null;tag.hidden=!n;if(!n)return;const[t,x,y,z]=n,d=Math.round(hypot(x-S.x,z-S.z)),q=screen([x,y,z]),W=innerWidth,H=innerHeight;let a=atan2(x-S.x,z-S.z)-S.yaw;a=((a+PI)%TAU+TAU)%TAU-PI;
  const side=!q||q[0]<0||q[0]>W?(a>0?-1:1):0,txt=(side<0?'← ':'')+t+(d>3?` ${d}m`:'')+(side>0?' →':side?'':' ↓');setText(tag,txt);const w=tag.offsetWidth/2+10,py=side?H*.4:clamp(q[1],H<480?200:300,H<480?H-130:H*.5);tag.style.transform=`translate(${clamp(side?side*1e4:q[0],w,W-w)}px,${py}px) translate(-50%,-100%)`}
const set=(mode,g)=>{gl.uniform1i(mesh.u.mode,mode);gl.uniform1f(mesh.u.gloss,g)};
const holdSet=(m,flag)=>{m.k=0;const b=c.folk0(),d=m.d;put(m,0,0,0,0,1);d.set(b.subarray(0,20),0);d[15]=flag;d[16]=d[17]=d[18]=1;upload(m)};
function opaque(){gl.disable(gl.CULL_FACE);set(7,.10);if(G.shopOn!==false)for(const k of FIXED)draw(B[k]);set(7,.05);for(const m of[B.table,B.milk,B.bead,B.tip,B.basket,B.straw])draw(m);set(7,.43);if(sledding()){gl.uniform1f(mesh.u.upal,-1);for(const m of winterMeshes)if(m!==ghostSled)draw(m);gl.uniform1f(mesh.u.upal,7)}for(const m of[B.pearls,B.ban,B.bunch,B.slice,B.half,B.berry,B.raw,B.bowl])draw(m);set(7,.72);draw(B.base);draw(B.lid);draw(B.handle);
  gl.uniform1f(mesh.u.mixk,G.on?G.step==='pour'||G.step==='cream'||G.step==='straw'?1:G.mix:1);gl.uniform1f(mesh.u.spin,G.step==='blend'?G.spin||0:0);set(6,.22);draw(B.jarLiq);draw(B.liq);if(G.step==='pour')draw(stream);
  if(held&&!hideMe()&&!(S.g===6&&S.gk>0)){holdSet(held.liq,4+1/HS);holdSet(held.cream,1);holdSet(held.glass,1);gl.uniform1f(mesh.u.mixk,1);gl.uniform1f(mesh.u.spin,LOOK);gl.uniform1f(mesh.u.sip,G.sip||0);draw(held.liq);set(7,.05);draw(held.cream);gl.uniform1f(mesh.u.sip,0)}
  if(theirs&&theirs.liq.k){for(const k in theirs)upload(theirs[k]);set(6,.22);gl.uniform1f(mesh.u.mixk,1);gl.uniform1f(mesh.u.spin,LOOK);draw(theirs.liq);set(7,.05);draw(theirs.cream)}
  if(G.mi&&!G.on&&!hideMe()){makeBag();holdSet(bag,1);set(7,.08);draw(bag)}
  if(G.step!=='pour'){set(7,.1);draw(stream)}gl.enable(gl.CULL_FACE)}
function glass(){
  if(ghostSled.k){
    gl.enable(gl.CULL_FACE);
    set(11,0);draw(ghostSled);
  }
  gl.disable(gl.CULL_FACE);set(8,0);draw(B.jar);draw(B.jug);draw(B.cup);if(held&&!hideMe()&&!(S.g===6&&S.gk>0)){gl.uniform1f(mesh.u.sip,G.sip||0);draw(held.glass);gl.uniform1f(mesh.u.sip,0)}if(theirs){draw(theirs.glass);for(const k in theirs)theirs[k].k=0}}
G.pots=POTS;G.FRUITS=FRUITS;G.enter=enter;G.dare=dare;G.leave=leave;G.pick=pick;G.world=world;G.screen=screen;G.CUP=CUP;G.CL=CL;G.station=[bx,bz];
return Object.assign(G,{step_:step,camera_:camera,build,opaque,glass,hideMe,near,pointer,auto,route,solidAt})};
