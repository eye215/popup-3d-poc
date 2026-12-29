# things worn that were torn, dark or hung in the wrong place: bags, boots, socks, earmuffs, sleep masks. Runs after patch_mood
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# 1 the rabbit, flower, cupcake and cherry bags hang nearer the middle and close to the clothes (wear/bag_paths.py)
r('<script src="snow-2.js"></script>','<script src="snow-2.js"></script><script src="bagpaths-1.js"></script><script src="bagline-1.js"></script><script src="mask-1.js"></script>')
# the tied places of five hairs look like hair with no bow or pin on them (wear/hairs/seam.py)
r('<script src="knots-1.js"></script>','<script src="seams-1.js"></script>')
r("pic={f:`hairs/${i}-3.webp`,gray:1}","pic={f:`hairs/${i}-${[2,4,5,6,7].includes(i)?4:3}.webp`,gray:1}") # with the strip where the strands go on across the tied places
r("const load=(k,cap)=>{const m=MODELS[k],","""for(const k in BAGLINE.line)if(MODELS[k])MODELS[k]=BAGLINE.chain(k,MODELS[k],bytes);Object.assign(BAGZ,BAGLINE.z);
// the sock under the strap of the first shoes: a few of its corners were lit as if they faced the ground, and looked like holes
{const m=MODELS.ChBody,p=new Float32Array(bytes(m.p)),n=new Int8Array(bytes(m.n).slice(0)),i=new Uint16Array(bytes(m.i)),S={};for(let t=0;t<i.length;t+=3){const[a,b,c]=[0,1,2].map(j=>[0,1,2].map(h=>p[i[t+j]*3+h])),x=abs(a[0]+b[0]+c[0])/3,y=(a[1]+b[1]+c[1])/3,z=(a[2]+b[2]+c[2])/3;if(x<.065||x>.185||y<.165||y>.203||z<.236||z>.292)continue;const e=b.map((v,h)=>v-a[h]),f=c.map((v,h)=>v-a[h]),q=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...q)||1;if(q[1]/l<.7||q[2]/l<.2)continue;for(let j=0;j<3;j++){const s=S[i[t+j]]||=[0,0,0];for(let h=0;h<3;h++)s[h]+=q[h]}}
for(const v in S){const l=hypot(...S[v]);for(let h=0;h<3;h++)n[v*4+h]=Math.round(S[v][h]/l*127)}MODELS.ChBody={...m,n:n.buffer}}
{const PI2=Math.PI*2,ring=(k,parts)=>{const m=MODELS[k],p=[...new Float32Array(bytes(m.p))],n=[...new Int8Array(bytes(m.n))],c=[...new Uint8Array(bytes(m.c))],u=m.u&&[...new Float32Array(bytes(m.u))],I=[...new Uint16Array(bytes(m.i))],W=RIG.w[k],w=W!=null&&typeof W!=='number'?[...new Uint8Array(bytes(W))]:null;
for(const{at,like,A,B}of parts){let v=0,near=9;for(let i=0;i<p.length/3;i++){const e=hypot(p[i*3]-like[0],p[i*3+1]-like[1],p[i*3+2]-like[2]);if(e<near){near=e;v=i}}const o=p.length/3,g=(i,j)=>at(i/A*PI2,j/B*PI2),e=.02;for(let i=0;i<=A;i++)for(let j=0;j<=B;j++){const q=g(i,j),a=g(i+e,j).map((x,h)=>x-q[h]),b=g(i,j+e).map((x,h)=>x-q[h]),z=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=hypot(...z)||1;p.push(...q);n.push(...z.map(x=>Math.round(x/l*127)),n[v*4+3]);c.push(...c.slice(v*4,v*4+4));if(u)u.push(u[v*2],u[v*2+1]);if(w)w.push(...w.slice(v*8,v*8+8))}
for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=o+i*(B+1)+j,b=a+B+1;I.push(a,b,a+1,a+1,b,b+1)}}
MODELS[k]={...m,p:Float32Array.from(p).buffer,n:Int8Array.from(n).buffer,c:Uint8Array.from(c).buffer,i:Uint16Array.from(I).buffer,...(u?{u:Float32Array.from(u).buffer}:{})};if(w)RIG.w[k]=Uint8Array.from(w).buffer};
// the big star of the twisted tails sits on that lock, not in it
{const m=MODELS.PinStar7,p=new Float32Array(bytes(m.p).slice(0)),c=new Uint8Array(bytes(m.c));for(let i=0;i<p.length/3;i++)if(c[i*4+3]<90){p[i*3]+=.014;p[i*3+1]+=.018;p[i*3+2]+=.016}MODELS.PinStar7={...m,p:p.buffer}}
// the hands were cut off just inside the pajama cuffs, in teeth: cut from the same arm again, further up the sleeve
for(const e of'LR'){const m=MODELS['RigArm'+e],p=new Float32Array(bytes(m.p)),i=new Uint16Array(bytes(m.i)),I=[],up=v=>(abs(p[v*3])-.18)*.617-(p[v*3+1]-.925)*.779+(p[v*3+2]-.155)*.113>.150;for(let t=0;t<i.length;t+=3)if(up(i[t])&&up(i[t+1])&&up(i[t+2]))I.push(i[t],i[t+1],i[t+2]);MODELS['RigHand'+e]={...m,i:Uint16Array.from(I).buffer};RIG.w['RigHand'+e]=RIG.w['RigArm'+e]}
// the armpits of the pajamas: some corners in the folds were lit as if they faced away, and showed as dark scraps
for(const k of['SetPj','SetPjUp']){const m=MODELS[k];if(!m)continue;const p=new Float32Array(bytes(m.p)),n=new Int8Array(bytes(m.n).slice(0));for(let v=0;v<p.length/3;v++){const x=p[v*3],y=p[v*3+1],z=p[v*3+2];if(abs(x)>.165&&abs(x)<.26&&y>.72&&y<.91&&z>.14&&n[v*4+2]<25){n[v*4]=Math.sign(x)*40;n[v*4+1]=0;n[v*4+2]=120}}MODELS[k]={...m,n:n.buffer}}
// the sleep masks: made again from the original with a round ribbon and frill (wear/mask_fine.py), and five of them sat in the air in front of the hair
{const q=new Uint16Array(bytes(MASK.p)),n0=new Int8Array(bytes(MASK.n)),low=k=>{const p=new Float32Array(bytes(MODELS['Mask'+k].p));let y=9,z=9;for(let i=0;i<p.length;i+=3){y=min(y,p[i+1]);z=min(z,p[i+2])}return[y,z]},A=low(0),at=[...Array(8)].map((_,k)=>{const b=low(k),d=[0,0,0,.110,.075,.200,.115,.095][k];return k===2?[0,0]:[b[0]-A[0],b[1]-A[1]-d]}),C=cos(-PI/12),S=sin(-PI/12);
for(let k=0;k<8;k++){const f=MASK.fit[k===2?'Mask2':'Mask0'],P=new Float32Array(q.length),N=new Int8Array(n0.length);for(let i=0;i<q.length/3;i++){const v=[0,1,2].map(h=>(MASK.lo[h]+q[i*3+h]/65535*(MASK.hi[h]-MASK.lo[h]))*f.s),z=v[2]+f.c+f.b*v[0]*v[0],m=[n0[i*4]-n0[i*4+2]*2*f.b*v[0],n0[i*4+1],n0[i*4+2]],l=hypot(...m)||1;P[i*3]=v[0];P[i*3+1]=v[1]*C-z*S+f.y+at[k][0];P[i*3+2]=v[1]*S+z*C+.15+at[k][1];N[i*4]=m[0]/l*127;N[i*4+1]=(m[1]*C-m[2]*S)/l*127;N[i*4+2]=(m[1]*S+m[2]*C)/l*127}MODELS['Mask'+k]={...MODELS['Mask'+k],p:P.buffer,n:N.buffer,c:bytes(MASK.c),i:bytes(MASK.i)}}}
// the heart boots: a soft rolled collar round the top, where the leg came through the front
ring('ShoeBoots',[-1,1].map(g=>({like:[g*.126,.462,.013],A:40,B:12,at:(a,b)=>{const R=.026*cos(b);return[g*.128+(.101+R)*sin(a)*g,.452+.031*sin(b)*g,.122+(.108+R)*cos(a)]}})));
// the earmuffs: a clean round roll of fur over the frayed edge
for(let k=0;k<8;k++){const m=MODELS['EarMuff'+k],p=new Float32Array(bytes(m.p));let a=9,b=0,e=9,f=-9;for(let i=0;i<p.length;i+=3)if(p[i]>0&&p[i+1]<1.36){a=min(a,p[i]);b=max(b,p[i]);e=min(e,p[i+2]);f=max(f,p[i+2])}const x=(a+b)/2,z=(e+f)/2,y=1.236,N=[.255,-.038,.966],X=[.967,0,-.255],Y=[.010,.999,.037];{const w=p.slice();for(let i=0;i<w.length;i+=3){if(w[i+1]>1.385)continue;const g=Math.sign(w[i]),d=[w[i]*g-x,w[i+1]-y,w[i+2]-z],a=d.reduce((t,v,h)=>t+v*X[h],0),b=d.reduce((t,v,h)=>t+v*Y[h],0),c=d.reduce((t,v,h)=>t+v*N[h],0),l=hypot(a/.082,b/.096);if(l<=1)continue;const f=1/l,q=min(c,.012);w[i]=g*(x+X[0]*a*f+Y[0]*b*f+N[0]*q);w[i+1]=y+Y[1]*b*f+N[1]*q;w[i+2]=z+X[2]*a*f+Y[2]*b*f+N[2]*q}MODELS['EarMuff'+k]={...m,p:w.buffer}} // the old frayed fur tucks in behind it
ring('EarMuff'+k,[-1,1].map(g=>({like:[g*(x-.105),y-.06,z],A:96,B:14,at:(t,b)=>{const l=1+.055*sin(t*13+1.3*sin(b))+.035*sin(t*22+2*b+1),T=.045*l,R=T*cos(b)*g,H=T*sin(b),cx=(.099+R)*sin(t),cy=(.113+R)*cos(t);return[g*(x+X[0]*cx+Y[0]*cy+N[0]*(H+.022)),y+X[1]*cx+Y[1]*cy+N[1]*(H+.022),z+X[2]*cx+Y[2]*cy+N[2]*(H+.022)]}})))}}
const load=(k,cap)=>{const m=MODELS[k],""")
r("if(m.z)BAGZ[k]=m.z;HB.base[k]=load(k,62);","if(m.z)BAGZ[k]=BAGLINE.z[k]||m.z;MODELS[k]=BAGLINE.chain(k,MODELS[k],bytes);HB.base[k]=load(k,62);")
r("put(m,o.x+Math.sin(yaw)*dz,y,o.z+Math.cos(yaw)*dz,yaw,1,t,","const dx=k==='bag'&&BAGLINE.z[l.bag===5||l.bag===4?['BagBunny','BagFlower'][l.bag-4]:n]?BAGLINE.dx:0;put(m,o.x+Math.sin(yaw)*dz+Math.cos(yaw)*dx,y,o.z+Math.cos(yaw)*dz-Math.sin(yaw)*dx,yaw,1,t,")
# 2 the leg ends inside the boot; (3 the sock: above)
r("part==6.&&T.x>=0.&&p.y<.42&&mHide.y>0.&&mHide.y<8.","part==6.&&T.x>=0.&&(p.y<.42&&mHide.y>0.&&mHide.y<8.||p.y<.455&&mHide.y>9.5)")
# 4 masks and earmuffs: lit from the side they are seen from, half as much shade
r("const FAB=[","const FAB=[[/^(Mask|EarMuff)/,1.04],")
r("if(doll>.5){ // characters carry their own baked studio light","bool soft=fab>1.03&&fab<1.045;vec3 flat0=c;if(soft&&dot(n,V)<0.)n=-n;\nif(doll>.5){ // characters carry their own baked studio light")
r("&&E.z<.5)c=tone(c,n,V);","&&E.z<.5)c=tone(c,n,V);if(soft&&kit<.5)c=mix(c,flat0,.55);")
r("max(b[0]-a[0],b[1]-a[1])*1.16]","max(b[0]-a[0],b[1]-a[1])*(/^Mask/.test(n)?.95:1.16)]") # the sleep mask is wide and low: larger on its card
# under the mustang the wide skirts have a waist of their own (…M), as wide as its hem is inside; they came through the hem and the belt
r("const under=k=>{const m=MODELS[k]","const under=(k,e_='H',X=.160,Z=.128,lo=.455,up=.105,band=.540,tuck=0,back=Z,pleats=0)=>{const m=MODELS[k]")
r("const t=clamp((p[i+1]-.455)/.105,0,1)","const t=clamp((p[i+1]-lo)/up,0,1)")
r("l=hypot(x/.160,z/.128)","l=hypot(x/X,z/(z<0?back:Z))")
r("p[i]=x*f;p[i+2]=.15+z*f}const ix=new Uint16Array(bytes(m.i)),far","p[i]=x*f*(1-tuck*clamp((p[i+1]-.66)/.04,0,1));p[i+2]=.15+z*f}const ix=new Uint16Array(bytes(m.i)),far")
# pleats: each height is drawn in as a whole, sideways, forwards and backwards on their own, so that the folds stay folds; the hem comes in too (to `pleats` of its width), or the skirt would bulge below the coat
r("for(let i=0;i<p.length;i+=3){const t=clamp((p[i+1]-lo)","const far3=[0,1,2].map(()=>new Float32Array(61)),at=(k,h)=>far3[k][h|0]*(1-h%1)+far3[k][(h|0)+1]*(h%1);if(pleats)for(let i=0;i<p.length;i+=3){const b=clamp(p[i+1]*50|0,0,59),z=p[i+2]-.15,k=z<0?2:1;far3[0][b]=max(far3[0][b],abs(p[i])/X);far3[k][b]=max(far3[k][b],abs(z)/(z<0?back:Z))}for(let i=0;i<p.length;i+=3){const t=clamp((p[i+1]-lo)")
r("p[i]=x*f*(1-tuck","if(pleats){const h=clamp(p[i+1]*50-.5,0,58.9),d=k=>pleats+(min(1,1/max(at(k,h),.01))-pleats)*t,s=clamp(z/.08+.5,0,1);p[i]=x*d(0)*(1-tuck*clamp((p[i+1]-.66)/.04,0,1));p[i+2]=.15+z*(d(2)*(1-s)+d(1)*s);continue}p[i]=x*f*(1-tuck")
r("far=j=>hypot(p[j*3]/.160,(p[j*3+2]-.15)/.128)","far=j=>hypot(p[j*3]/X,(p[j*3+2]-.15)/Z)")
r("if(p[j*3+1]>.540)dn.add(j)}for(const j of dn)p[j*3+1]=.540;","if(p[j*3+1]>band)dn.add(j)}for(const j of dn)p[j*3+1]=band;")
r("MODELS[k+'H']={...m,p:p.buffer};if(RIG.w[k])RIG.w[k+'H']=RIG.w[k]}","MODELS[k+e_]={...m,p:p.buffer};if(RIG.w[k])RIG.w[k+e_]=RIG.w[k]}")
r("['HanSkirt','HanDark'].forEach(under)","['HanSkirt','HanDark'].forEach(k=>{under(k);under(k,'M',.212,.175,.57,.07,.70,0,.150)})")
r("'HanSkirtH'],['han-1'","'HanSkirtH','HanSkirtM'],['han-1'");r("'HanDarkH'],['hanb'","'HanDarkH','HanDarkM'],['hanb'");r("(l.top===5?'H':'')","(l.top===5?'H':l.top===12?'M':'')")
r("{const n=k+'H';under(k);HB.base[n]","for(const e of'HM'){const n=k+e;e==='H'?under(k):under(k,'M',.230,.172,.36,.26,9,.28,.143,.86);HB.base[n]")
r("'HanSkirtH','HanDarkH','HanBoot'","'HanSkirtH','HanDarkH','HanSkirtM','HanDarkM','HanBoot'");r("PlaidH:p}","PlaidH:p,PlaidM:p}");r("REDS.MintSkirtH=","REDS.MintSkirtH=REDS.MintSkirtM=")
r("l.top===5?'MintSkirtH'","l.top===5?'MintSkirtH':l.top===12?'MintSkirtM'");r("l.top===5?'PlaidH'","l.top===5?'PlaidH':l.top===12?'PlaidM'")
r("(l.top===5?'H':u?'U':'')","(l.top===5?'H':l.top===12?'M':u?'U':'')")
# in the gift case the pale mask and earmuffs lay in their own shade and went grey
r("  float sharpness=mix(86.,8.,kitRoughness);","  if(soft)light=mix(light,vec3(1.,.95,.94),.75);\n  float sharpness=mix(86.,8.,kitRoughness);")
open(d+'/index.html','w').write(s)
