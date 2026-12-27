# the body after the face: arms and legs in the face's own colour, rounded by one light from the upper left, soft hollows, a flush at knees, elbows, fingers and toes,
# and a neck that fades into the chest. Skin only: hair and clothes are patch_tone.py's. Runs last, over patch_face
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
r("else if(skin&&y<.50)c*=mix(vec3(1.),vec3(.98,.80,.79),.75*smoothstep(.30,.46,y)); // and the legs under the skirt",
"""else if(skin&&y<1.045){vec3 n=normalize(LN);n=faceforward(n,-V,n);float f=1.-max(dot(n,V),0.),sh=0.,bl=0.,hi=0.,up=dot(n,normalize(vec3(0.,.62,0.)+.62*V-.48*normalize(cross(vec3(0.,1.,0.),V)))); // the body: a warm turn at the edges, soft hollows, a flush where a doll is rosy, a cream light from the upper left on what is round
if(y<.50){float lx=ax-.112,l=B.x-sign(B.x)*.112+.010;sh=.62*smoothstep(.350,.425,y)+.22*exp(-pow((y-.262)/.026,2.))*smoothstep(.022,.050,abs(lx))+.40*smoothstep(-.015,-.060,lx)*smoothstep(.20,.26,y)+.34*smoothstep(.150,.105,y);
bl=.50*spot(vec2(abs(lx)-.034,y-.345),vec2(.016,.030))+.55*smoothstep(.172,.120,y);
hi=.85*exp(-pow(l/.025,2.))*smoothstep(.400,.340,y)*smoothstep(.215,.290,y)+.55*spot(vec2(l+.004,y-.214),vec2(.036,.036))+1.05*smoothstep(.168,.145,y)*smoothstep(.70,.95,up);} // legs: under the hem, the sides of the ankle, inner side; beside the knee and the toes; one long light from the kneecap down the shin (two spots with a gap read as a stripe), instep, every toe
else if(ax>.17){float u=dot(vec2(ax-.215,y-.865),vec2(.669,-.743)),v=dot(vec2(ax-.215,y-.865),vec2(.743,.669));sh=.62*smoothstep(.070,.0,u)+.30*exp(-pow((u-.200)/.018,2.))+.42*smoothstep(.0,-.040,v);
bl=.60*spot(vec2(u-.108,v+.010),vec2(.020,.026))+.40*exp(-pow((u-.250)/.010,2.))+.65*smoothstep(.255,.300,u);
hi=.75*spot(vec2(u-.085,v-.008),vec2(.034,.022))+.60*spot(vec2(u-.145,v-.008),vec2(.034,.020))+.70*spot(vec2(u-.226,v-.004),vec2(.020,.020))+.70*smoothstep(.245,.262,u)*smoothstep(.80,.97,up);} // arms: under the sleeve, wrist and its crease, underside; elbow, knuckles, fingertips; upper arm, forearm, back of the hand, every finger
float side=dot(n,normalize(.42*V+vec3(0.,.42,0.)-.80*normalize(cross(vec3(0.,1.,0.),V)))),low=y<.50?smoothstep(.10,.36,y):.62;c=min(c*vec3(1.,mix(1.012,1.050,low),mix(1.006,1.030,low)),vec3(1.)); if(me>.5&&mSkin.x>0.)c*=mix(vec3(1.),vec3(.925,.905,.875),smoothstep(.885,.790,lum(mSkin))); // the limbs have the very colour of the face, on deeper skins too; light from the upper left rounds them: bright on that side, a soft core shade on the other, a little light bounced back at its very edge
c*=mix(vec3(1.),vec3(.950,.785,.768),min(sh*.60+1.05*smoothstep(.90,-.60,side)*(1.-.35*smoothstep(.72,.98,f))+.22*smoothstep(.55,.98,f),1.));c*=mix(vec3(1.),vec3(.990,.835,.830),min(bl,1.)*.62);c=mix(c,min(c*vec3(1.012,1.072,1.078),vec3(1.)),min(hi*.6+.85*smoothstep(.15,1.,side),1.));}
if(skin&&y<1.064&&y>.94&&ax<.17)c*=mix(vec3(1.),vec3(.955,.880,.850),.80*smoothstep(.965,1.045,y)); // the chin throws its shade on the neck""")
r("s=clamp(s*sh.a,0.,1.25)*own*(head?.62:.74);","if(!head&&p.y>.95&&p.y<=1.03&&a.x<.17)s+=.30*smoothstep(.965,1.03,p.y);if(!head)s*=mix(.32,1.,smoothstep(.95,1.03,p.y));s=clamp(s*sh.a,0.,1.25)*own*(head?.62:.74);") # the shade on the neck fades into the chest instead of stopping at a line
r("const load=(k,cap)=>","""// the arm and leg models are rough: even out which way their skin faces, not their shape. Fingers and toes are left alone
for(const k of ['ArmDown','RigArmL','RigArmR','BaseL','BaseR','BaseRUp','BareL','BareR','BaseLegs','LegBare']){const m=MODELS[k];if(!m)continue;const p=new Float32Array(bytes(m.p)),u=new Float32Array(bytes(m.u)),n=new Int8Array(bytes(m.n).slice(0)),leg=k[0]==='L'||k==='BaseLegs',a=[],R=leg?.035:.045;
for(let i=0;i<p.length/3;i++){const x=Math.abs(p[i*3]),y=p[i*3+1];if(u[i*2]>=0&&u[i*2]<.5&&(leg?y<.50&&y>.15:y<.97&&y>.5&&x>.15))a.push(i)}a.sort((i,j)=>p[i*3+1]-p[j*3+1]);
for(let t=0;t<2;t++){const o=n.slice();let lo=0;for(const i of a){const X=p[i*3],Y=p[i*3+1],Z=p[i*3+2],g=1-clamp(leg?(.20-Y)/.03:((Math.abs(X)-.215)*.669-(Y-.865)*.743-.17)/.05,0,1);while(p[a[lo]*3+1]<Y-R)lo++;if(!g)continue;let x=0,y=0,z=0;
for(let h=lo;h<a.length;h++){const j=a[h],f=p[j*3+1]-Y;if(f>R)break;const e=p[j*3]-X,c=p[j*3+2]-Z,d=e*e+f*f+c*c;if(d>R*R||o[i*4]*o[j*4]+o[i*4+1]*o[j*4+1]+o[i*4+2]*o[j*4+2]<0)continue;const w=(1-d/R/R)**2;x+=o[j*4]*w;y+=o[j*4+1]*w;z+=o[j*4+2]*w}
const l=Math.hypot(x,y,z)||1,v=[x,y,z].map((c,b)=>c/l*g+o[i*4+b]/127*(1-g)),s=Math.hypot(...v)||1;for(let b=0;b<3;b++)n[i*4+b]=Math.round(v[b]/s*127)}}MODELS[k]={...m,n:n.buffer}}
const load=(k,cap)=>""")
open(d+'/index.html','w').write(s)
