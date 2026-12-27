# two hairs came with an ear modelled in: it is cut out of the hair and drawn as skin. And the side ponytail sat too high on the brow, so the whole hair comes down.
# Runs after patch_body
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("const load=(k,cap)=>","""{const st=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},inside=(P,x,y)=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
// the outline of each ear seen from its side (z, y), and how far out it starts; 1 in the normal's fourth place keeps the hair's shade map off it; the skin is taken from the same side of the head
const body=MODELS.ChBody,bp=new Float32Array(bytes(body.p)),bu=new Float32Array(bytes(body.u)),bc=new Uint8Array(bytes(body.c));let v=0,near=9;for(let i=0;i<bp.length/3;i++){const e=hypot(bp[i*3]+.27,bp[i*3+1]-1.16,bp[i*3+2]-.16);if(bu[i*2]>=0&&bu[i*2]<.5&&e<near){near=e;v=i}}
for(const[k,ear,out,P]of[['ChHair4','EarSide',.19,[[.10,1.335],[.055,1.340],[.024,1.332],[.000,1.306],[-.010,1.262],[-.002,1.23],[.012,1.20],[.035,1.177],[.06,1.158],[.088,1.150],[.12,1.150],[.14,1.20],[.135,1.31]]],['ChHair6','EarCurl',.18,[[.092,1.250],[.15,1.258],[.155,1.215],[.21,1.185],[.21,1.145],[.175,1.118],[.13,1.128],[.098,1.165],[.082,1.21]]]]){
const m=MODELS[k],p=new Float32Array(bytes(m.p)),i=new Uint16Array(bytes(m.i)),hair=[],skin=[];for(let t=0;t<i.length;t+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){x+=p[i[t+j]*3]/3;y+=p[i[t+j]*3+1]/3;z+=p[i[t+j]*3+2]/3}(x<-out&&(k==='ChHair4'||x>-.325)&&inside(P,z,y)?skin:hair).push(i[t],i[t+1],i[t+2])}
const id=[...new Set(skin)],X=[],XN=[],at=new Map(id.map((a,b)=>[a,b])),n=new Int8Array(bytes(m.n));
const J=[],low=k==='ChHair4'?0:.036;{id.length=0;const A=26,Q=48,T=.74,ct=cos(T),sn=sin(T),
// outline, from the top round the back to the lobe and up the cheek: (out, up); then rings from the middle of the dish over the rim to the back: (size, how far it stands forward)
O=[[-.012,.078],[.022,.092],[.060,.086],[.092,.058],[.104,.016],[.094,-.026],[.070,-.060],[.036,-.080],[.002,-.080],[-.026,-.060],[-.036,-.016],[-.030,.036]],R=[[0,-.017],[.24,-.016],[.45,-.011],[.62,-.004],[.77,.003],[.88,.006],[.96,.002],[1,-.007],[.98,-.022],[.88,-.036],[.66,-.050],[0,-.060]],
cr=(a,b,d,h,f)=>b+.5*f*(d-a+f*(2*a-5*b+4*d-h+f*(3*(b-d)+h-a))),oc=(g,o)=>{const t=(g%1+1)%1*O.length,e=t|0,G=q=>O[(q+O.length)%O.length][o];return cr(G(e-1),G(e),G(e+1),G(e+2),t-e)},rc=(a,o)=>{const t=a*(R.length-1),e=min(R.length-2,t|0),G=q=>R[clamp(q,0,R.length-1)][o];return cr(G(e-1),G(e),G(e+1),G(e+2),t-e)},
pt=(a,g)=>{const w=max(0,rc(a,0)),x=oc(g,0),y=oc(g,1),u=.030+(x-.030)*w,v=.004+(y-.004)*w,fr=(1-st(-.015,.050,u))*(1-st(6,8.5,a*(R.length-1))),h=rc(a,1)*(1-fr)+.002*fr;const H=h+low*.75;return[-(.236+u*ct+H*sn),1.236-low+v*.96,.120-u*sn+H*ct]};
for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const a=clamp(i/A,.004,.996),g=j/Q,q=pt(a,g),s=pt(a+.003,g),l=pt(a,g+.002),e=s.map((v,i)=>v-q[i]),f=l.map((v,i)=>v-q[i]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],m=hypot(...n)||1,k=(1-st(.10,.80,a*(R.length-1)/6.2))*st(-.01,.05,.030+(oc(g,0)-.030)*max(0,rc(a,0)));X.push(...q);XN.push(...n.map(v=>Math.round(v/m*127)),60+60*k)}
for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const a=i*(Q+1)+j,b=a+Q+1;J.push(a,b,a+1,a+1,b,b+1)}} // the ponytail's ear was ragged: a smooth one, a round rim about a shallow dish, its root under the cheek
const all=id.length+X.length/3,rep=(...e)=>Array(all).fill(e).flat();
MODELS[ear]={p:Float32Array.from([...id.flatMap(e=>[p[e*3],p[e*3+1],p[e*3+2]]),...X]).buffer,n:Int8Array.from([...id.flatMap(e=>[n[e*4],n[e*4+1],n[e*4+2],1]),...XN]).buffer,c:Uint8Array.from(rep(...bc.slice(v*4,v*4+4))).buffer,i:Uint16Array.from(J).buffer,u:Float32Array.from(rep(bu[v*2],bu[v*2+1])).buffer,w:RIG.names.indexOf('Head')};
{ // no hole behind the new ear: the old one is pulled flat into a sheet of hair across its own edge
const P=p.slice(),N=n.slice(),C=new Uint8Array(bytes(m.c).slice(0)),key=e=>[0,1,2].map(j=>Math.round(p[e*3+j]*2e3)).join(),w=new Map(),edge=new Set(hair.map(key)),L=new Map(),val=new Map();
for(const e of new Set(skin)){const q=key(e);w.has(q)||w.set(q,[]);w.get(q).push(e);val.set(q,[p[e*3],p[e*3+1],p[e*3+2],n[e*4],n[e*4+1],n[e*4+2],C[e*4],C[e*4+1],C[e*4+2],C[e*4+3]])}
for(let t=0;t<skin.length;t+=3){const q=[0,1,2].map(j=>key(skin[t+j]));for(let j=0;j<3;j++)for(const o of q)if(o!==q[j]){L.has(q[j])||L.set(q[j],new Set());L.get(q[j]).add(o)}}
const free=[...w.keys()].filter(q=>!edge.has(q)&&L.has(q));for(let t=0;t<600;t++)for(const q of free){const a=val.get(q),l=[...L.get(q)];for(let j=0;j<10;j++){let z=0;for(const o of l)z+=val.get(o)[j];a[j]=z/l.length+(j===0?(low?.0012:.0003):j===2?(low?-.0022:-.0009):0)}}
for(const q of free){const a=val.get(q),l=hypot(a[3],a[4],a[5])||1;for(const e of w.get(q)){for(let j=0;j<3;j++){P[e*3+j]=a[j];N[e*4+j]=a[3+j]/l*127}for(let j=0;j<4;j++)C[e*4+j]=a[6+j]}}
// and the dark ring painted round the old ear is softened
if(k==='ChHair4')for(let e=0;e<P.length/3;e++){const t=(1-st(.10,.19,hypot(P[e*3+2]-.05,(P[e*3+1]-1.24)*.9)))*(P[e*3]<-.12?1:0);if(t>0&&C[e*4+3]<90)N[e*4+3]=t*20}
MODELS[k]={...m,p:P.buffer,n:N.buffer,c:C.buffer}}}
// the four beads round the ponytail were lumpy, cracked and let the hair through: smooth round ones, a little bigger, in their places (x, y, z, radius)
{const m=MODELS.ChHair4,p=[...new Float32Array(bytes(m.p))],n=[...new Int8Array(bytes(m.n))],c=[...new Uint8Array(bytes(m.c))],u=[...new Float32Array(bytes(m.u))],a=new Uint16Array(bytes(m.i)),I=[];let e=0;for(let t=0;t<a.length;t+=3)if(c[a[t]*4+3]<90)I.push(a[t],a[t+1],a[t+2]);else e=a[t];
for(const[x,y,z,r]of[[.256,1.212,-.232,.059],[.306,1.253,-.190,.063],[.297,1.196,.152,.058],[.362,1.232,.114,.061]]){const o=p.length/3,A=14,Q=22;for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const f=i/A*PI,g=j/Q*TAU,d=[sin(f)*sin(g),cos(f),sin(f)*cos(g)];p.push(x+d[0]*r,y+d[1]*r,z+d[2]*r);n.push(...d.map(v=>Math.round(v*127)),0);{const l=st(-.75,.85,d[1]*.80+d[2]*.45+d[0]*-.1);c.push(238+17*l,200+46*l,190+44*l,240)}u.push(u[e*2],u[e*2+1])}for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const k=o+i*(Q+1)+j,l=k+Q+1;I.push(k,l,k+1,k+1,l,l+1)}}
{ // a flat cushion of hair right behind the ear, so no gap shows round it
let q=0,far=9;for(let e=0;e<p.length/3;e++){const l=hypot(p[e*3]+.33,p[e*3+1]-1.20,p[e*3+2]);if(c[e*4+3]<90&&l<far){far=l;q=e}}
const o=p.length/3,A=14,Q=26,ct=cos(.74),sn=sin(.74);for(let i=0;i<=A;i++)for(let j=0;j<=Q;j++){const f=i/A*PI,g=j/Q*TAU,a=sin(f)*sin(g),b=cos(f),h=sin(f)*cos(g),at=(U,V,H)=>[-(U*ct+H*sn),V,-U*sn+H*ct],d=at(.024+a*.100,b*.108,-.088+h*.022),k=at(a/.092,b/.108,h/.022),l=hypot(...k);p.push(d[0]-.236,d[1]+1.236,d[2]+.120);n.push(...k.map(v=>Math.round(v/l*127)),11);c.push(c[q*4],c[q*4+1],c[q*4+2],c[q*4+3]);u.push(u[q*2],u[q*2+1])}
for(let i=0;i<A;i++)for(let j=0;j<Q;j++){const k=o+i*(Q+1)+j,l=k+Q+1;I.push(k,l,k+1,k+1,l,l+1)}}
MODELS.ChHair4={...m,p:Float32Array.from(p).buffer,n:Int8Array.from(n).buffer,c:Uint8Array.from(c).buffer,u:Float32Array.from(u).buffer,i:Uint16Array.from(I).buffer}}
// the ponytail, its pins and its lid: less over the lashes, and the tail stays clear of the arm
for(const k of ['ChHair4','EarSide','PinStar3','PinBow3','JarLid3']){const m=MODELS[k];if(!m)continue;const p=new Float32Array(bytes(m.p).slice(0));for(let i=0;i<p.length;i+=3)p[i+1]-=.036*(1-.55*st(.04,-.20,p[i])*st(.05,.25,p[i+2])*(1-st(1.45,1.62,p[i+1])))*st(.90,1.12,p[i+1]);MODELS[k]={...m,p:p.buffer}}}
const load=(k,cap)=>""")
r("vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y-1.)/.64);","vec2 h=vec2(atan(B.x,B.z-.14)/4.+.5,(y+(abs(hairNo-3.)<.5?.036*(1.-.55*smoothstep(.04,-.20,B.x)):0.)-1.)/.64);")
r("'RigHandL','RigHandR','RigNeck'].flatMap(","'RigHandL','RigHandR','RigNeck','EarSide','EarCurl'].flatMap(")
a="function wear(o,l,b,hh,y,yaw,t,wk,busy){if(l.top===10)l={...l,bag:0,head:l.head<HATS?l.head:0};"
r(a,a+"if((l.hair===3||l.hair===5)&&hatOf(l)<0)bare(l.hair===3?10:11,o,l,b===chMe,y,yaw,t,wk);")
r("if(skin&&y<1.064&&y>.94&&ax<.17)c*=","""if(skin&&(abs(B.w-1.)<.2||B.w>30.)&&y>1.08&&ax>.15){vec3 n=normalize(LN);n=faceforward(n,-V,n);float k=dot(n,normalize(.55*V+vec3(0.,.55,0.)-.45*normalize(cross(vec3(0.,1.,0.),V))));c=min(c*vec3(1.09,1.31,1.29),vec3(1.))*mix(vec3(.955,.800,.780),vec3(1.),smoothstep(.10,.95,k))*mix(vec3(1.),vec3(.965,.800,.790),smoothstep(60.,120.,B.w));} // the ear: the face's own colour, lit like the body
if(skin&&y<1.064&&y>.94&&ax<.17)c*=""")
r('float g=texture(strand,hU.xy).r,','float g=texture(strand,hU.xy).r;g=mix(g,max(g,.46),clamp(B.w/20.,0.,1.));float ')
# the head has a little ear knob of its own: under the ponytail it is pressed flat into the cheek, so there is one ear and not two
r("*(1.-smoothstep(1.060,1.172,p.y))*smoothstep(1.035,1.06,p.y);}","""*(1.-smoothstep(1.060,1.172,p.y))*smoothstep(1.035,1.06,p.y);
if((abs(hairNo-3.)<.5||abs(hairNo-5.)<.5)&&p.x<0.&&p.y>1.08&&p.y<1.36&&p.z<.21){float t=clamp((1.25-p.y)/.12,0.,1.),f=.250-.055*t+.25*max(p.y-1.25,0.)-(.10+.8*t)*max(.15-p.z,0.),a=max(abs(q.x)-f,0.)*(1.-smoothstep(1.30,1.35,p.y))*(1.-smoothstep(.18,.21,p.z));q.x-=sign(p.x)*a;B.x=q.x;nn=normalize(mix(nn,vec3(.96*sign(p.x),-.20,.20),smoothstep(.0,.012,a)));}}""")
r("uniform vec4 kitPose;uniform vec3 kitPivot;","uniform float hairNo;uniform vec4 kitPose;uniform vec3 kitPivot;")
r("||(abs(b0)<.5&&p.y>1.05)?2.:0.);}","||(abs(b0)<.5&&p.y>1.05)?2.:0.);if(uv.x>=0.&&b0>30.&&p.y>1.05)E.z=0.;}") # the drawn face is not thrown on the ear
r("(hairNo+h.y)/8.)).r;}","(hairNo+h.y)/8.)).r;if(abs(hairNo-5.)<.5&&B.x<0.)hs*=1.-(1.-smoothstep(.20,.25,B.z))*(1.-smoothstep(1.25,1.30,y));}") # nor the shade of the lobe that used to hang on this hair
open(d+'/index.html','w').write(s)
