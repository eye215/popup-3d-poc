# shoes: the white heart boots from their full model (wear/shoes.py). After patch_icons
import os;d='w/make' if os.path.isdir('w/make') else 'w/tree'
s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s;assert s.count(a)==n,(s.count(a),a);s=s.replace(a,b)
r('<script src="rig-5.js"></script>','<script src="rig-5.js"></script><script src="shoes-1.js"></script>')
# the skirt's waist came through the hoodie's knitted band at the back: drawn in earlier and further
r("length(a/vec2(.200,.157));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.49,.56,q.y))","length(a/vec2(.186,.134));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.45,.535,q.y))")
# with a smoothie in the hand the forearm came through the top of the short pajama sleeve: that sleeve has a second cut, lifted around the hand (made from the first one when the page opens)
r("const WEAR={};","""{const m=MODELS.SetPj,p=new Float32Array(bytes(m.p)),sm=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};const w=new Uint8Array(bytes(RIG.w.SetPj)),arm=['UpperArm.R','Forearm.R'].map(k=>RIG.names.indexOf(k));for(let i=0;i<p.length;i+=3)if(p[i]<-.15){let k=0;for(let j=0;j<4;j++)if(arm.includes(w[i/3*8+j]))k+=w[i/3*8+4+j]/255;const t=(-p[i]-.18)*.616-(p[i+1]-.925)*.779+(p[i+2]-.155)*.113;p[i+2]+=.095*sm(.03,.14,t)*sm(.5,.9,k)}MODELS.SetPjUp={...m,p:p.buffer};RIG.w.SetPjUp=RIG.w.SetPj}
const WEAR={};""")
# the hoodie's knitted band came through the top of the pleated skirts in rags: with those on, it lies closer to the body
r("const WEAR={};","""{const m=MODELS.TopHood,p=new Float32Array(bytes(m.p)),n=new Int8Array(bytes(m.n));for(let i=0;i<p.length;i+=3){const b=abs(n[i/3*4+3]);if(b>63&&b<125)continue;const t=1-.2*clamp((.672-p[i+1])/.03,0,1);p[i]*=t;p[i+2]=.15+(p[i+2]-.15)*t}MODELS.TopHoodIn={...m,p:p.buffer};RIG.w.TopHoodIn=RIG.w.TopHood}
const WEAR={};""")
r("'TopHood','HoodUp'","'TopHood','TopHoodIn','HoodUp'")
r("'SetPj','PjUp'","'SetPj','SetPjUp','PjUp'");r("const n=wear0(k,l);if(k==='top')return n;","const n=wear0(k,l);if(k==='top')return n==='SetPj'&&l.hand?'SetPjUp':n==='TopHood'&&l.bot>12?'TopHoodIn':n;")
r("if(v<0)return wear0(k,l);","if(v<0){const n=wear0(k,l);return n==='SetPj'&&l.hand?'SetPjUp':n==='TopHood'&&l.bot>12?'TopHoodIn':n}")
# puffs beside a hat kept only their upper half, the lower one was pressed into the lining as if it were cut off. Below the bow only what is well outside the head stays free, and the curl in front of the ear goes under the hat
r("4:{x:.20,y:1.20,both:1,d:.06,u:-.05}","4:{x:.20,y:.80,both:1,d:.06,u:-.05,low:.33,z:.10}")
r("sm(B.x-.03,B.x+.04,abs(o[0]))*(1-sm(.30,.40,o[2]))","sm(-.03,.04,abs(o[0])-(B.low?B.low+(B.x-B.low)*sm(1.16,1.34,o[1]):B.x))*(1-sm(B.z??.30,(B.z??.30)+.10,o[2]))")
# rims sparkled: colours were worked out for the middle of a pixel that the shape only touches
for q in ('out','in'):
    for v in ('vec3 W,N,C;','vec2 T;','vec3 E;','vec4 B;'):s=s.replace(q+' '+v,'centroid '+q+' '+v)
# the cup of a gift only shows in its kit picture: while it is being dressed the doll has none, so its arm stays down
r("function person(o,yaw,c,wk,e,long=c%2===1,hue=hairs[c]){const own=o===S;if(own)RG.set(S,wk,!both(S)&&(!!SM.held||DR.L.hand>0),DR.L);","function person(o,yaw,c,wk,e,long=c%2===1,hue=hairs[c]){const own=o===S,me=DR.on&&!SM.held&&DR.L.hand===1?{...DR.L,hand:0}:DR.L;if(own)RG.set(S,wk,!both(S)&&(!!SM.held||me.hand>0),me);")
r("const mine=!SM.held&&DR.L.hand===1&&!both(S)&&SM.room();wear(o,DR.L,","const mine=!SM.held&&me.hand===1&&!both(S)&&SM.room();wear(o,me,")
# the dressing room, where one doll fills the screen, is drawn finer than the village: its edges looked like stairs on a phone
r("const r=min(devicePixelRatio||1,S.hi?2.5:O.pr)*O.scale;","const r=min(devicePixelRatio||1,S.hi||fine?2.5:O.pr)*O.scale;")
r("let w=1,h=1,tris=0;","let w=1,h=1,tris=0,fine=false;")
r("last=t;step(dt);render();","last=t;step(dt);if(fine!==!!DR.on){fine=!!DR.on;size()}render();")
open(d+'/index.html','w').write(s)
