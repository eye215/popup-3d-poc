# how things sit and what they are made of. Hair that stood too high on the forehead comes down with its pins; wool looks like wool; a balloon skirt goes under the duffle coat the way it goes under the hoodie. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# --- hair: how far each of the eight comes down
r("const CROWD=2100,","""/* hair that stood too high comes down over the forehead, and everything pinned to it comes along. The shader has the same numbers (DROP). The side ponytail (3) is lowered by patch_ear; the ear of the ribbon curls comes along */
const DROP=[.045,.030,0.,0.,.020,.018,.008,.020],lower=(k,d)=>{const m=MODELS[k];if(!m||!d)return;const p=new Float32Array(new Uint8Array(bytes(m.p)).slice().buffer);for(let i=1;i<p.length;i+=3)p[i]-=d;MODELS[k]={...m,p:p.buffer}};
DROP.forEach((d,i)=>{lower('ChHair'+(i===1?'':i?i+1:2),d);for(const n of['PinStar','PinBow','Mask','EarMuff'])lower(n+i,d)});lower('EarCurl',DROP[5]);lower('ChHairFar',.03);lower('ChHair2Far',.03);
/* the scalp under it comes in a little, or it would look out at the parting */
for(const k of['ChBody','ChFar','BaseSkin']){const m=MODELS[k];if(!m)continue;const p=new Float32Array(new Uint8Array(bytes(m.p)).slice().buffer);for(let i=0;i<p.length;i+=3){if(p[i+1]<1.48)continue;const t=clamp((p[i+1]-1.48)/.16,0,1),e=t*t*(3-2*t);p[i]*=1-.05*e;p[i+1]-=.050*e;p[i+2]=.05+(p[i+2]-.05)*(1-.05*e)}MODELS[k]={...m,p:p.buffer}}
const CROWD=2100,""")
r("...HAIRS.berry.map(b=>[...b,1])].forEach(([x,y,z,s],i)=>{","...HAIRS.berry.map(b=>[...b,1])].map(([x,y,z,s],i)=>[x,y-DROP[i],z,s]).forEach(([x,y,z,s],i)=>{")
r("w:m.w?cut(m.w):RIG.names.indexOf('Chest')};","w:m.w?cut(m.w):RIG.names.indexOf('Chest')};if(k.startsWith('BowRed'))lower(k,DROP[k[6]]);")
r("-1.)/.64);h=clamp(h","-1.+DROP[int(hairNo+.5)])/.64);h=clamp(h")
r("uniform sampler2D faces;uniform float hairNo;","uniform sampler2D faces;uniform float hairNo;const float DROP[8]=float[8](.045,.030,0.,0.,.020,.018,.008,.020);")
# --- wool: no shine, a fine grain and a soft edge of fluff. FAB 1.3 = wool; the pegs and the fur on it keep their own material
r("const FAB=[","const FAB=[[/^Coat|^Plaid|^MintCape/,1.3],")
r("vec3 tone(vec3 c,vec3 n,vec3 V){","float felt=0.;vec3 tone(vec3 c,vec3 n,vec3 V){")
r("*(.40*pow(nh,20.)+.18*smoothstep(.78,.98,d));","*(.40*pow(nh,20.)+.18*smoothstep(.78,.98,d))*(1.-.92*felt);")
r("if(kit<.5&&!(me>.5&&T.x>=0.&&T.x<.5)&&abs(fab-1.02)>.005&&E.z<.5)c=tone(c,n,V);","""if(kit<.5&&me<.5&&fab>1.25&&hU.z>.5&&hU.z<1.5){felt=smoothstep(.90,.98,texture(strand,hU.xy).a)*smoothstep(.10,.30,max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)));vec2 q=hU.xy;float w=1.-smoothstep(.35,.9,length(fwidth(q))*170.);c*=mix(1.,.80+.40*(.6*noise(q*170.)+.4*noise(q.yx*370.)),felt*w);}
if(kit<.5&&!(me>.5&&T.x>=0.&&T.x<.5)&&abs(fab-1.02)>.005&&E.z<.5)c=tone(c,n,V);""")
r("c=mix(c,vec3(t),.10*smoothstep(.35,.80,u))*mix(1.,.82,smoothstep(.45,.80,u));","c=mix(c,vec3(t),.10*smoothstep(.35,.80,u))*mix(1.,.82,smoothstep(.45,.80,u));c+=felt*(c*.55+.03)*smoothstep(.45,1.,f)*(.35+.65*d);")
# --- balloon skirts under the duffle coat: the hoodie's way
r("uniform vec4 mHide;centroid out","uniform float under;uniform vec4 mHide;centroid out")
r("if(me>.5&&mHide.w>.5&&mHide.w<1.5&&uv.x<0.","if(me>.5&&(mHide.w>.5&&mHide.w<1.5||under>.5)&&uv.x<0.")
r("if(me>.5&&abs(mHide.w-1.5)<.05&&uv.x<0.","if(me>.5&&under<.5&&abs(mHide.w-1.5)<.05&&uv.x<0.")
r("gl.uniform4fv(mesh.u.mHide,q.hide);","gl.uniform4fv(mesh.u.mHide,q.hide);gl.uniform1f(mesh.u.under,q.under||0);")
r("'Shearling':l.bot<6||l.bot>12&&l.bot<16?'CoatWide':'Coat'; // open below over the wide skirts","'Shearling':l.bot>12&&l.bot<16?'CoatWide':'Coat'; // open below over the wide skirts; a balloon skirt goes under it")
# --- long skirts under the hoodie: the hoodie stays out with its whole band, the waist of the skirt closes inside it (it used to be the other way round, and the hem of the hoodie broke up in the folds)
r("const WEAR={};","""const under=k=>{const m=MODELS[k],p=new Float32Array(new Uint8Array(bytes(m.p)).slice().buffer);for(let i=0;i<p.length;i+=3){const t=clamp((p[i+1]-.455)/.105,0,1),e=t*t*(3-2*t),x=p[i],z=p[i+2]-.15,l=hypot(x/.160,z/.128),f=1+(min(1,1/max(l,.01))-1)*e;p[i]=x*f;p[i+2]=.15+z*f}const ix=new Uint16Array(bytes(m.i)),far=j=>hypot(p[j*3]/.160,(p[j*3+2]-.15)/.128),dn=new Set;for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]];if(max(...t.map(far))>1.2)for(const j of t)if(p[j*3+1]>.540)dn.add(j)}for(const j of dn)p[j*3+1]=.540;/* no fold may climb over the band */MODELS[k+'H']={...m,p:p.buffer};if(RIG.w[k])RIG.w[k+'H']=RIG.w[k]};['HanSkirt','HanDark'].forEach(under);
const WEAR={};""")
r("'HanSkirt','HanDark','HanBoot'","'HanSkirt','HanDark','HanSkirtH','HanDarkH','HanBoot'")
r("'HanSkirt'],['han-1'","'HanSkirt','HanSkirtH'],['han-1'");r("'HanDark'],['hanb'","'HanDark','HanDarkH'],['hanb'")
r("PlaidU:p}))","PlaidU:p,PlaidH:p}))");r("REDS.MintSkirt=REDS.MintSkirtU=","REDS.MintSkirt=REDS.MintSkirtU=REDS.MintSkirtH=")
r("if(m.z)WEAR[k].pic={f:'bags/cup-1.webp',rgb:[246,196,170]}}","if(m.z)WEAR[k].pic={f:'bags/cup-1.webp',rgb:[246,196,170]}}if(k==='Pleat'||k==='Wrap'||k==='Plaid'||k==='MintSkirt'){const n=k+'H';under(k);HB.base[n]=load(n,62);if(REDS[n]){wears.push(WEAR[n]=HB.base[n]);WEAR[n].pic=REDS[n]}}")
r("return HB.ok?u?'MintSkirtU':'MintSkirt'","return HB.ok?l.top===5?'MintSkirtH':u?'MintSkirtU':'MintSkirt'")
r("return HB.ok?u?'PlaidU':'Plaid'","return HB.ok?l.top===5?'PlaidH':u?'PlaidU':'Plaid'")
r("(l.bot===13?'Pleat':'Wrap')+(u?'U':'')","(l.bot===13?'Pleat':'Wrap')+(l.top===5?'H':u?'U':'')")
r("l.botd?'HanDark':'HanSkirt'","(l.botd?'HanDark':'HanSkirt')+(l.top===5?'H':'')")
# --- the hoodie's cuffs sat in front of the wrist, so the hand came out beside the opening: they move onto the middle of the arm and turn with the hand
r("const WEAR={};","""{const sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)},T=.2725,dx=.158/T,dy=-.222/T,al=(p,i)=>(abs(p[i])-.208)*dx+(p[i+1]-.930)*dy;
for(const[k,s,hand]of[['TopHood',1,'RigHandL'],['HoodDown',-1,'RigHandR']]){const m=MODELS[k],p=new Float32Array(new Uint8Array(bytes(m.p)).slice().buffer),w=new Uint8Array(bytes(RIG.w[k])).slice(),h=new Float32Array(new Uint8Array(bytes(MODELS[hand].p)).slice().buffer),hw=new Uint8Array(bytes(RIG.w[hand])),L=s>0?'.L':'.R',arm=RIG.names.map(n=>n.endsWith(L)&&/^(UpperArm|Forearm|Hand)/.test(n));
const mean=a=>{const o={};for(let i=0;i<h.length/3;i++){const g=Math.exp(-(((al(h,i*3)-a)/.012)**2));if(g>.01)for(let j=0;j<4;j++)o[hw[i*8+j]]=(o[hw[i*8+j]]||0)+g*hw[i*8+4+j]}const q=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4),t=q.reduce((a,b)=>a+b[1],0)||1;return q.map(([b,v])=>[+b,v/t])},bins=Array.from({length:24},(_,i)=>mean(.20+i*.01));
for(let i=0;i<p.length/3;i++){if(p[i*3]*s<.1)continue;let q=0;for(let j=0;j<4;j++)if(arm[w[i*8+j]])q+=w[i*8+4+j];if(q<150)continue;const a=al(p,i*3),e=sm(.16,.27,a);if(!e)continue;p[i*3]+=s*.016*dy*e;p[i*3+1]-=.016*dx*e;p[i*3+2]-=.030*e;p[i*3+2]=.190+(p[i*3+2]-.190)*(1+.10*e);
const t=sm(.20,.26,a),b=bins[clamp(Math.round((a-.20)*100),0,23)],o={};for(let j=0;j<4;j++)o[w[i*8+j]]=(o[w[i*8+j]]||0)+(1-t)*w[i*8+4+j]/255;for(const[c,v]of b)o[c]=(o[c]||0)+t*v;const z=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4),tt=z.reduce((a,b)=>a+b[1],0);for(let j=0;j<4;j++){w[i*8+j]=z[j]?+z[j][0]:0;w[i*8+4+j]=z[j]?Math.round(z[j][1]/tt*255):0}}
let c='';for(const x of w)c+=String.fromCharCode(x);RIG.w[k]=btoa(c);MODELS[k]={...m,p:p.buffer}}}
const WEAR={};""")
# the frill skirt under the white starting top: it reached up to the chest and cut the top off in a straight line. Now it goes under the hem like everywhere else
r("k==='bot'&&l.top>11&&l.bot===6?'FrillSlim'","k==='bot'&&l.top>10&&l.bot===6?'FrillSlim'")
r("k==='top'&&l.top===11&&l.bot===6?'BaseTuck':","")
open(d+'/index.html','w').write(s)

# the doll in the gift kit has the very hair of the dressing room: same colour, same satin, no light of the kit on top (gift.js keeps its gleam off it too)
s=open(d+'/index.html').read()
r("else if(kit>.5&&hU.z>1.5){float t=max(c.r,max(c.g,c.b));c=mix(c,vec3(t),.20*smoothstep(.45,.65,t));} // the doll in the gift kit has the same dusty hair","else if(kit>.5&&hU.z>1.5){o=vec4(clamp(tone(c,n,V),0.,1.),1.);return;}")
r("float rm=smoothstep(1.06,1.38,shadeIs().a);","float rm=kit>.5?1.:smoothstep(1.06,1.38,shadeIs().a);")
open(d+'/index.html','w').write(s)

# in pictures the star pin is the star itself: the frame used to cut one of its two side crystals in half
s=open(d+'/index.html').read()
r("// Match the clip position and thumbnail camera to each hairstyle.","""// Match the clip position and thumbnail camera to each hairstyle.
for(const i of [0]){const m=MODELS['PinStar'+i];if(!m)continue;const p=new Float32Array(new Uint8Array(bytes(m.p)).slice().buffer),a=[9,9,9],b=[-9,-9,-9];let q=[0,-9,0];for(let k=0;k<p.length;k+=3)if(p[k+1]>q[1])q=[p[k],p[k+1]];
for(let t=0;t<9;t++){let x=0,y=0,n=0;for(let k=0;k<p.length;k+=3)if(Math.hypot(p[k]-q[0],p[k+1]-q[1])<.16){x+=p[k];y+=p[k+1];n++}q=[x/n,y/n]}
for(let k=0;k<p.length;k+=3)if(Math.hypot(p[k]-q[0],p[k+1]-q[1])<.16)for(let j=0;j<3;j++){a[j]=Math.min(a[j],p[k+j]);b[j]=Math.max(b[j],p[k+j])}
boxes['PinStar'+i]=[...a.map((q,j)=>(q+b[j])/2),Math.max(b[0]-a[0],b[1]-a[1])*1.5]}""")
r("k==='head'&&l.hair>2?{...l,hair:0}:l","k==='head'&&(l.hair>2||l.head===2)?{...l,hair:0}:l") # and the same star whatever the hair: on some it sits edge on
r("c+=(gl-c)*GLOW*(.17*pow(nh,7.)+.15*pow(nh,30.));","c+=(gl-c)*GLOW*(.17*pow(nh,7.)+.15*pow(nh,30.))*(kit>.5?.12:1.);") # and less light on it in the kit
r("(.095*pow(s,8.)","((kit>.5?.03:.095)*pow(s,8.)")
r("*shine*mix(.82,.0,sqrt(kitRoughness))","*shine*mix(.40,.0,sqrt(kitRoughness))")
r("vec3(1.,.95,.93)*.12*pow(","vec3(1.,.95,.93)*.05*pow(")
open(d+'/index.html','w').write(s)
