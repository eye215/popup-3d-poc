# slippers are worn on bare feet: the socks go and the legs of the original body (legs-1.js) take their place
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-10.js">','<script src="legs-1.js"></script><script src="dress-10.js">')
r("part==2.&&mHide.y>0.&&p.y<mHide.y+.12*smoothstep(.10,.26,p.z)||","part==2.&&mHide.y>0.||part==6.&&T.x>=0.&&p.y<.42&&mHide.y>0.&&mHide.y<8.||")
r("armLook=[],","armLook=[],myLeg=load('LegBare',1),palLeg=load('LegBare',60),legLook=[],putLegs=(o,l,mine,y,yaw,t,wk)=>{if(l.shoe!==1)return;const m=mine?myLeg:palLeg;if(!mine)legLook[m.k]=l;put(m,o.x,y,o.z,yaw,1,t);limbs(m,o,wk)},")
r("limbs(a,o,wk,1)}if(l.top===6){","limbs(a,o,wk,1)}putLegs(o,l,b===chMe,y,yaw,t,wk);if(l.top===6){")
r("if(!far)wear(o,l,b,h,y,o.face,t,o.walk,false);else{","if(!far)wear(o,l,b,h,y,o.face,t,o.walk,false);else{putLegs(o,l,false,y,o.face,t,o.walk);if(l.shoe===1){const m=WEAR.ShoeCloud;put(m,o.x,y,o.z,o.face,1,t,DR.tint('shoe',l));limbs(m,o,o.walk)}")
r("...wears,myArm,palArm,myNeck,palNeck])m.k=0;","...wears,myArm,palArm,myNeck,palNeck,myLeg,palLeg])m.k=0;")
r("...wears,myArm,palArm,myNeck,palNeck,bench","...wears,myArm,palArm,myNeck,palNeck,myLeg,palLeg,bench")
r("[palNeck,neckLook]]){","[palNeck,neckLook],[palLeg,legLook]]){")
r("wearIt(DR.paint(looks[i]));","wearIt(DR.paint(looks[i]));if(m===palLeg)gl.uniform4f(mesh.u.mHide,0,0,0,0);")
r("drawPals();drawArms();","if(myLeg.k){gl.uniform4f(mesh.u.mHide,0,0,0,0);draw(myLeg)}drawPals();drawArms();")
# the frilled skirt is close at the waist: the body inside it is not drawn
r("part==1.&&mod(mHide.w,2.)>.5||","part==1.&&mod(mHide.w,2.)>.5||part==6.&&T.x>=0.&&mHide.w>1.5&&mHide.w<3.2&&p.y>.49&&p.y<.88&&abs(p.x)<.235||")
# long hair without the shadow of the pin it was made with
r('<script src="legs-1.js">','<script src="long-1.js"></script><script src="legs-1.js">')
# the hoodie goes over the balloon skirt: the skirt sits lower and its waist closes inside the hoodie's hem, so the star stays in view
r("uniform mat4 vp;out vec3 W,N,C;","uniform mat4 vp;uniform float me;uniform vec4 mHide;out vec3 W,N,C;")
r("vec3 q=p,nn=n.xyz;float ph","vec3 q=p,nn=n.xyz;if(me>.5&&mHide.w>.5&&mHide.w<1.5&&uv.x<0.&&abs(n.w*127.)<30.&&p.y>.35&&p.y<.82){q.y=.61-(.80-p.y)*.70;vec2 a=q.xz-vec2(0.,.15);float w=length(a/vec2(.200,.157));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.49,.56,q.y));}float ph")
# the open hand kept for waving is modelled at the origin: while standing still the mirrored one also goes inside its wrist
r("else if(n.w*127.>126.5)q=vec3(.333,.732,.183);","else if(abs(n.w*127.)>126.5)q=vec3(sign(n.w)*.333,.732,.183);")
# the lip mask jar: a set that hides top and skirt, with the lid as a hat, the body's own bare arms, no bag, and a waddle
r('<script src="dress-10.js">','<script src="suit-1.js"></script><script src="dress-10.js">')
r("'SetPj','PjUp'","'JarSuit','JarLid0','JarLid1','JarLid2','SetPj','PjUp'")
r("wearOf=(k,l)=>({","wearOf=(k,l)=>k==='lid'?l.top===7?'JarLid'+l.hair:'':({")
r("'TopHood','SetPj']","'TopHood','SetPj','JarSuit']");r("l.hand?'PjUp':'PjDown']","l.hand?'PjUp':'PjDown','']")
r("['HoodUp','PjUp'][l.top-5]","['HoodUp','PjUp',''][l.top-5]")
r("function wear(o,l,b,hh,y,yaw,t,wk,busy){","function wear(o,l,b,hh,y,yaw,t,wk,busy){if(l.top===7)l={...l,bag:0};")
r("for(const k of ['top','arm','bot','head',","for(const k of ['top','lid','arm','bot','head',");r("for(const k of ['top','arm','bot']){","for(const k of ['top','lid','arm','bot']){")
r("putLegs(o,l,b===chMe,y,yaw,t,wk);if(l.top===6){","putLegs(o,l,b===chMe,y,yaw,t,wk);if(l.top>5){")
r("if(k==='bot'&&l.bot===7)k='top';","if(k==='bot'&&l.bot>6){k='top';l={...l,top:l.bot-1}}")
r("if(k==='top')one(WEAR[l.top===6","if(k==='top'&&l.top!==7)one(WEAR[l.top===6")
r("if(dn)d[i+11]+=20;","if(dn)d[i+11]+=20;if((o===S?DR.L:o.look||0).top===7)d[i+11]+=40;")
r("bool dn=gv>=20.;","bool wd=gv>=40.;if(wd)gv-=40.;bool dn=gv>=20.;")
r("bend(q,nn,vec3(0,.57,0),.05*wa+.13*ru-.06*cheer,0.);","bend(q,nn,vec3(0,.57,0),.05*wa+.13*ru-.06*cheer,0.);if(wd&&(leg<=0.||p.y>.5))bend(q,nn,vec3(0,.30,.13),0.,sw*(.13*wa+.05*ru));")
r("||part==9.&&mHide.w>1.5||","||(part==6.||part==5.)&&T.x>=0.&&mHide.w>3.3&&mHide.w<3.5&&p.y>.90&&p.y<1.05&&abs(p.x)>.092&&abs(b)<100.||part==9.&&mHide.w>1.5||")
# its upper arms, drawn only while they are raised
r("legLook=[],","legLook=[],jarArm=[load('BareL',1),load('BareL',60),load('BareR',1),load('BareR',60)],jarLook=[[],[],[],[]],")
r("limbs(a,o,wk,1)}putLegs(","limbs(a,o,wk,1)}if(l.top===7&&o.g&&o.gk)for(let i=0;i<(down?2:1);i++){const n=i*2+(b===chMe?0:1),a=jarArm[n];jarLook[n][a.k]=l;put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk,i)}putLegs(")
r("myLeg,palLeg])m.k=0;","myLeg,palLeg,...jarArm])m.k=0;");r("myLeg,palLeg,bench","myLeg,palLeg,...jarArm,bench")
r("[palLeg,legLook]]){","[palLeg,legLook],...jarArm.map((m,i)=>[m,jarLook[i]])]){")
r("if(m===palLeg)","if(m===palLeg||jarArm.includes(m))")
# the jar (63) stays stiff in a bow
r("float up2=hair||ab>63.?1.:","float up2=hair||ab>62.7?1.:")
r("boxes={","boxes={JarSuit:[0,.80,.135,.86],")
open(d+'/index.html','w').write(s)
