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
open(d+'/index.html','w').write(s)
