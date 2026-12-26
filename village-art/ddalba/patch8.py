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
r("part==1.&&mod(mHide.w,2.)>.5||","part==1.&&mod(mHide.w,2.)>.5||part==6.&&T.x>=0.&&mHide.w>1.5&&mHide.w<3.5&&p.y>.49&&p.y<.88&&abs(p.x)<.235||")
# long hair without the shadow of the pin it was made with
r('<script src="legs-1.js">','<script src="long-1.js"></script><script src="legs-1.js">')
# the hoodie goes over the balloon skirt: the skirt sits lower and its waist closes inside the hoodie's hem, so the star stays in view
r("uniform mat4 vp;out vec3 W,N,C;","uniform mat4 vp;uniform float me;uniform vec4 mHide;out vec3 W,N,C;")
r("vec3 q=p,nn=n.xyz;float ph","vec3 q=p,nn=n.xyz;if(me>.5&&mHide.w>.5&&mHide.w<1.5&&uv.x<0.&&abs(n.w*127.)<30.&&p.y>.35&&p.y<.82){q.y=.61-(.80-p.y)*.70;vec2 a=q.xz-vec2(0.,.15);float w=length(a/vec2(.200,.157));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.49,.56,q.y));}float ph")
# the open hand kept for waving is modelled at the origin: while standing still the mirrored one also goes inside its wrist
r("else if(n.w*127.>126.5)q=vec3(.333,.732,.183);","else if(abs(n.w*127.)>126.5)q=vec3(sign(n.w)*.333,.732,.183);")
open(d+'/index.html','w').write(s)
