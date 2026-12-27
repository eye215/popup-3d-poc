# two hairs came with an ear modelled in: it is cut out of the hair and drawn as skin. And the side ponytail sat too high on the brow, so the whole hair comes down.
# Runs after patch_body
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("const load=(k,cap)=>","""{const st=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},inside=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
// the outline of each ear seen from its side (z, y), and how far out it starts; 1 in the normal's fourth place keeps the hair's shade map off it; the skin is taken from the same side of the head
const body=MODELS.ChBody,bp=new Float32Array(bytes(body.p)),bu=new Float32Array(bytes(body.u)),bc=new Uint8Array(bytes(body.c));let v=0,near=9;for(let i=0;i<bp.length/3;i++){const e=hypot(bp[i*3]+.27,bp[i*3+1]-1.16,bp[i*3+2]-.16);if(bu[i*2]>=0&&bu[i*2]<.5&&e<near){near=e;v=i}}
for(const[k,ear,out,P]of[['ChHair4','EarSide',.19,[[.10,1.325],[.055,1.328],[.03,1.322],[.008,1.30],[-.004,1.26],[-.002,1.23],[.012,1.20],[.035,1.177],[.06,1.158],[.088,1.150],[.12,1.150],[.14,1.20],[.135,1.31]]],['ChHair6','EarCurl',.18,[[.092,1.250],[.15,1.258],[.155,1.215],[.21,1.185],[.21,1.145],[.175,1.118],[.13,1.128],[.098,1.165],[.082,1.21]]]]){
const m=MODELS[k],p=new Float32Array(bytes(m.p)),i=new Uint16Array(bytes(m.i)),hair=[],skin=[];for(let t=0;t<i.length;t+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=p[i[t+j]*3]/3;y+=p[i[t+j]*3+1]/3;z+=p[i[t+j]*3+2]/3}(x<-out&&(k==='ChHair4'||x>-.325)&&inside(P,z,y)?skin:hair).push(i[t],i[t+1],i[t+2])}
const id=[...new Set(skin)],X=[],XN=[],at=new Map(id.map((a,b)=>[a,b])),n=new Int8Array(bytes(m.n));
const J=k==='ChHair4'?[]:skin.map(e=>at.get(e));if(k==='ChHair4'){id.length=0;const A=22,Q=30,R=[[0,-.040],[.30,-.040],[.52,-.030],[.68,-.006],[.82,.006],[.93,.001],[1,-.014],[1.02,-.034],[.94,-.070],[.70,-.115],[0,-.135]],pt=(a,g)=>{const t=a*(R.length-1),e=min(R.length-2,t|0),f=t-e,c=o=>{const G=q=>R[clamp(q,0,R.length-1)][o],[a,b,d,h]=[G(e-1),G(e),G(e+1),G(e+2)];return b+.5*f*(d-a+f*(2*a-5*b+4*d-h+f*(3*(b-d)+h-a)))},w=max(0,c(0)),y=cos(g)*w*(.092-.012*cos(g)*-1),z=.052+sin(g)*w*.064*(1+.12*cos(g));return[-(.352+c(1)-.75*(z-.03)),1.236+y,z]};
for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const a=clamp(i/A,.004,.996),g=j/Q*TAU,q=pt(a,g),s=pt(a+.003,g),l=pt(a,g+.01),e=s.map((v,i)=>v-q[i]),f=l.map((v,i)=>v-q[i]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=hypot(...n)||1;X.push(...q);XN.push(...n.map(v=>Math.round(v/m*127)),1)}
for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const a=i*(Q+1)+j,b=a+Q+1;J.push(a,b,a+1,a+1,b,b+1)}} // the ponytail's ear was ragged: a smooth one, a round rim about a shallow dish, its root under the cheek
const all=id.length+X.length/3,rep=(...e)=>Array(all).fill(e).flat();
MODELS[ear]={p:Float32Array.from([...id.flatMap(e=>[p[e*3],p[e*3+1],p[e*3+2]]),...X]).buffer,n:Int8Array.from([...id.flatMap(e=>[n[e*4],n[e*4+1],n[e*4+2],1]),...XN]).buffer,c:Uint8Array.from(rep(...bc.slice(v*4,v*4+4))).buffer,i:Uint16Array.from(J).buffer,u:Float32Array.from(rep(bu[v*2],bu[v*2+1])).buffer,w:RIG.names.indexOf('Head')};MODELS[k]={...m,i:Uint16Array.from(hair).buffer}}
// the four beads round the ponytail were lumpy, cracked and let the hair through: smooth round ones, a little bigger, in their places (x, y, z, radius)
{const m=MODELS.ChHair4,p=[...new Float32Array(bytes(m.p))],n=[...new Int8Array(bytes(m.n))],c=[...new Uint8Array(bytes(m.c))],u=[...new Float32Array(bytes(m.u))],a=new Uint16Array(bytes(m.i)),I=[];let e=0;for(let t=0;t<a.length;t+=3)if(c[a[t]*4+3]<90)I.push(a[t],a[t+1],a[t+2]);else e=a[t];
for(const[x,y,z,r]of[[.256,1.212,-.232,.059],[.306,1.253,-.190,.063],[.297,1.196,.152,.058],[.362,1.232,.114,.061]]){const o=p.length/3,A=14,Q=22;for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const f=i/A*PI,g=j/Q*TAU,d=[sin(f)*sin(g),cos(f),sin(f)*cos(g)];p.push(x+d[0]*r,y+d[1]*r,z+d[2]*r);n.push(...d.map(v=>Math.round(v*127)),0);{const l=st(-.75,.85,d[1]*.80+d[2]*.45+d[0]*-.1);c.push(238+17*l,200+46*l,190+44*l,240)}u.push(u[e*2],u[e*2+1])}for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const k=o+i*(Q+1)+j,l=k+Q+1;I.push(k,l,k+1,k+1,l,l+1)}}
MODELS.ChHair4={...m,p:Float32Array.from(p).buffer,n:Int8Array.from(n).buffer,c:Uint8Array.from(c).buffer,u:Float32Array.from(u).buffer,i:Uint16Array.from(I).buffer}}
// the ponytail, its pins and its lid: less over the lashes, and the tail stays clear of the arm
for(const k of ['ChHair4','EarSide','PinStar3','PinBow3','JarLid3']){const m=MODELS[k];if(!m)continue;const p=new Float32Array(bytes(m.p).slice(0));for(let i=0;i<p.length;i+=3)p[i+1]-=.036*(1-.55*st(.04,-.20,p[i])*st(.05,.25,p[i+2])*(1-st(1.45,1.62,p[i+1])))*st(.90,1.12,p[i+1]);MODELS[k]={...m,p:p.buffer}}}
const load=(k,cap)=>""")
r("vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y-1.)/.64);","vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y+(abs(hairNo-3.)<.5?.036*(1.-.55*smoothstep(.04,-.20,B.x)):0.)-1.)/.64);")
r("'RigHandL','RigHandR','RigNeck'].flatMap(","'RigHandL','RigHandR','RigNeck','EarSide','EarCurl'].flatMap(")
a="function wear(o,l,b,hh,y,yaw,t,wk,busy){if(l.top===10)l={...l,bag:0,head:l.head<HATS?l.head:0};"
r(a,a+"if((l.hair===3||l.hair===5)&&hatOf(l)<0)bare(l.hair===3?10:11,o,l,b===chMe,y,yaw,t,wk);")
r("if(skin&&y<1.064&&y>.94&&ax<.17)c*=","""if(skin&&abs(B.w-1.)<.2&&y>1.08&&ax>.15){vec3 n=normalize(LN);n=faceforward(n,-V,n);float k=dot(n,normalize(.55*V+vec3(0.,.55,0.)-.45*normalize(cross(vec3(0.,1.,0.),V))));c=min(c*vec3(1.09,1.31,1.29),vec3(1.))*mix(vec3(.955,.800,.780),vec3(1.),smoothstep(.10,.95,k));} // the ear: the face's own colour, lit like the body
if(skin&&y<1.064&&y>.94&&ax<.17)c*=""")
open(d+'/index.html','w').write(s)
