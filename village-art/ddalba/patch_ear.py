# two hairs came with an ear modelled in, in the hair's colour: it is painted as skin. And the side ponytail sat too high on the brow, so the whole hair comes down.
# Runs after patch_body
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("const load=(k,cap)=>","""{const st=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},inside=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
// the outline of each ear seen from its side (z, y), and how far out it starts; 1 in the normal's fourth place keeps the hair's shade map off it; the skin is taken from the same side of the head
const body=MODELS.ChBody,bp=new Float32Array(bytes(body.p)),bu=new Float32Array(bytes(body.u)),bc=new Uint8Array(bytes(body.c));let v=0,near=9;for(let i=0;i<bp.length/3;i++){const e=hypot(bp[i*3]+.27,bp[i*3+1]-1.16,bp[i*3+2]-.16);if(bu[i*2]>=0&&bu[i*2]<.5&&e<near){near=e;v=i}}
for(const[k,ear,out,P]of[['ChHair4','EarSide',.10,[[.092,1.318],[.055,1.328],[.03,1.322],[.008,1.30],[-.004,1.26],[-.002,1.23],[.012,1.20],[.035,1.177],[.06,1.158],[.082,1.154],[.108,1.172],[.150,1.205],[.122,1.262]]],['ChHair6','EarCurl',.18,[[.092,1.250],[.15,1.258],[.21,1.185],[.21,1.145],[.175,1.118],[.13,1.128],[.098,1.165],[.082,1.21]]]]){
// the ear keeps its own shape and its place: it is only painted. The model is split along a smooth outline, not along its coarse triangles: inside it is skin, outside it stays hair
const m=MODELS[k],p=new Float32Array(bytes(m.p)),i=new Uint16Array(bytes(m.i)),n=new Int8Array(bytes(m.n)),C=new Uint8Array(bytes(m.c)),W=new Float32Array(bytes(m.u)),X=[],XN=[],J=[],hp=[...p],hn=[...n],hc=[...C],hu=[...W],hi=[],L=P.length,O=[];
for(let e=0;e<L;e++)for(let t=0;t<1;t+=.25){const G=o=>[0,1,2,3].map(q=>P[(e+q-1+L)%L][o]),c=([a,b,d,h])=>b+.5*t*(d-a+t*(2*a-5*b+4*d-h+t*(3*(b-d)+h-a)));O.push([c(G(0)),c(G(1))])}
const side=(a,b,q)=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[2]-a[0]); // q = x, y, z, normal
const hull=(()=>{const a=O.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),half=l=>{const h=[];for(const q of l){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(q[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(q[0]-h.at(-2)[0])<=0)h.pop();h.push(q)}h.pop();return h};return[...half(a),...half(a.reverse())]})();
for(let t=0;t<i.length;t+=3){let f=[0,1,2].map(j=>{const e=i[t+j];return[p[e*3],p[e*3+1],p[e*3+2],n[e*4],n[e*4+1],n[e*4+2],W[e*2],W[e*2+1]]});const x=(f[0][0]+f[1][0]+f[2][0])/3,rest=[],keep=()=>hi.push(i[t],i[t+1],i[t+2]);if(x>-out||k==='ChHair6'&&x<-.325){keep();continue}
for(let e=0;e<hull.length&&f.length;e++){const a=hull[e],b=hull[(e+1)%hull.length],o=[],g=[];for(let j=0;j<f.length;j++){const q=f[j],w=f[(j+1)%f.length],u=side(a,b,q),v=side(a,b,w);(u>=0?o:g).push(q);if(u>=0!==v>=0){const z=u/(u-v),c=q.map((c,h)=>c+(w[h]-c)*z);o.push(c);g.push(c)}}if(g.length>2)rest.push(g);f=o}
if(f.length<3){keep();continue}const o=X.length/3;for(const q of f){const l=hypot(q[3],q[4],q[5])||1;X.push(q[0],q[1],q[2]);XN.push(...[3,4,5].map(h=>Math.round(q[h]/l*127)),60)}for(let j=1;j<f.length-1;j++)J.push(o,o+j,o+j+1);
for(const g of rest){const o=hp.length/3;for(const q of g){hp.push(q[0],q[1],q[2]);hn.push(q[3],q[4],q[5],0);hc.push(...C.slice(i[t]*4,i[t]*4+4));hu.push(q[6],q[7])}for(let j=1;j<g.length-1;j++)hi.push(o,o+j,o+j+1)}}
if(k==='ChHair4'){const o=X.length/3,A=12,Q=18;for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const f=i/A*PI,g=j/Q*TAU,d=[sin(f)*sin(g),cos(f),sin(f)*cos(g)],R=[.050,.066,.026],l=hypot(...d.map((v,h)=>v/R[h]));X.push(-.272+d[0]*R[0],1.240+d[1]*R[1],.030+d[2]*R[2]);XN.push(...d.map((v,h)=>Math.round(v/R[h]/l*127)),60)}for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const a=o+i*(Q+1)+j,b=a+Q+1;J.push(a,b,a+1,a+1,b,b+1)}} // the root of the ear, or the hair behind shows through a slit between ear and cheek
const all=X.length/3,rep=(...e)=>Array(all).fill(e).flat();
MODELS[ear]={p:Float32Array.from(X).buffer,n:Int8Array.from(XN).buffer,c:Uint8Array.from(rep(...bc.slice(v*4,v*4+4))).buffer,i:Uint16Array.from(J).buffer,u:Float32Array.from(rep(bu[v*2],bu[v*2+1])).buffer,w:RIG.names.indexOf('Head')};
if(k==='ChHair4')for(let e=0;e<hp.length/3;e++){const t=(1-st(.10,.19,hypot(hp[e*3+2]-.05,(hp[e*3+1]-1.24)*.9)))*(hp[e*3]<-.12?1:0);if(t>0&&hc[e*4+3]<90)hn[e*4+3]=t*20}
MODELS[k]={...m,p:Float32Array.from(hp).buffer,n:Int8Array.from(hn).buffer,c:Uint8Array.from(hc).buffer,u:Float32Array.from(hu).buffer,i:Uint16Array.from(hi).buffer}} // the dark ring painted round the ear is softened
// the four beads round the ponytail were lumpy, cracked and let the hair through: smooth round ones, a little bigger, in their places (x, y, z, radius)
{const m=MODELS.ChHair4,p=[...new Float32Array(bytes(m.p))],n=[...new Int8Array(bytes(m.n))],c=[...new Uint8Array(bytes(m.c))],u=[...new Float32Array(bytes(m.u))],a=new Uint16Array(bytes(m.i)),I=[];let e=0;for(let t=0;t<a.length;t+=3)if(c[a[t]*4+3]<90)I.push(a[t],a[t+1],a[t+2]);else e=a[t];
for(const[x,y,z,r]of[[.256,1.212,-.232,.059],[.306,1.253,-.190,.063],[.297,1.196,.152,.058],[.362,1.232,.114,.061]]){const o=p.length/3,A=14,Q=22;for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const f=i/A*PI,g=j/Q*TAU,d=[sin(f)*sin(g),cos(f),sin(f)*cos(g)];p.push(x+d[0]*r,y+d[1]*r,z+d[2]*r);n.push(...d.map(v=>Math.round(v*127)),0);{const l=st(-.75,.85,d[1]*.80+d[2]*.45+d[0]*-.1);c.push(238+17*l,200+46*l,190+44*l,240)}u.push(u[e*2],u[e*2+1])}for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const k=o+i*(Q+1)+j,l=k+Q+1;I.push(k,l,k+1,k+1,l,l+1)}}
MODELS.ChHair4={...m,p:Float32Array.from(p).buffer,n:Int8Array.from(n).buffer,c:Uint8Array.from(c).buffer,u:Float32Array.from(u).buffer,i:Uint16Array.from(I).buffer}}
// the ponytail, its pins and its lid: less over the lashes, the tail stays clear of the arm, and the ear stays where it meets the cheek
for(const k of ['ChHair4','EarSide','PinStar3','PinBow3','JarLid3']){const m=MODELS[k];if(!m)continue;const p=new Float32Array(bytes(m.p).slice(0));for(let i=0;i<p.length;i+=3)p[i+1]-=.036*(1-.55*st(.04,-.20,p[i])*st(.05,.25,p[i+2])*(1-st(1.45,1.62,p[i+1])))*st(.90,1.12,p[i+1])*(1-st(-.12,-.20,p[i])*(1-st(.10,.20,hypot(p[i+2]-.065,p[i+1]-1.235))));MODELS[k]={...m,p:p.buffer}}}
const load=(k,cap)=>""")
r("vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y-1.)/.64);","vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y+(abs(hairNo-3.)<.5?.036*(1.-.55*smoothstep(.04,-.20,B.x)):0.)-1.)/.64);")
r("'RigHandL','RigHandR','RigNeck'].flatMap(","'RigHandL','RigHandR','RigNeck','EarSide','EarCurl'].flatMap(")
a="function wear(o,l,b,hh,y,yaw,t,wk,busy){if(l.top===10)l={...l,bag:0,head:l.head<HATS?l.head:0};"
r(a,a+"if((l.hair===3||l.hair===5)&&hatOf(l)<0)bare(l.hair===3?10:11,o,l,b===chMe,y,yaw,t,wk);")
r("if(skin&&y<1.064&&y>.94&&ax<.17)c*=","""if(skin&&(abs(B.w-1.)<.2||B.w>30.)&&y>1.08&&ax>.15){vec3 n=normalize(LN);n=faceforward(n,-V,n);float k=dot(n,normalize(.55*V+vec3(0.,.55,0.)-.45*normalize(cross(vec3(0.,1.,0.),V))));c=min(c*vec3(1.09,1.31,1.29),vec3(1.))*mix(vec3(.955,.800,.780),vec3(1.),smoothstep(.10,.95,k))*mix(vec3(1.),vec3(.965,.800,.790),smoothstep(60.,120.,B.w));} // the ear: the face's own colour, lit like the body
if(skin&&y<1.064&&y>.94&&ax<.17)c*=""")
r('float g=texture(strand,hU.xy).r,','float g=texture(strand,hU.xy).r;g=mix(g,max(g,.46),clamp(B.w/20.,0.,1.));float ')
r("||(abs(b0)<.5&&p.y>1.05)?2.:0.);}","||(abs(b0)<.5&&p.y>1.05)?2.:0.);if(uv.x>=0.&&b0>30.&&p.y>1.05)E.z=0.;}") # the drawn face is not thrown on the ear
open(d+'/index.html','w').write(s)
