# nothing on: top 11, skirt 12 and shoes 3 show the plain look of base-2.js, and bare feet stand on the ground
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-16.js">','<script src="base-2.js"></script><script src="dress-16.js">')
r("'JarSuit','JarLid0'","'BaseTop','BaseTuck','BaseBot','JarSuit','JarLid0'")
r("'SetPj','SetPj','JarSuit']","'SetPj','SetPj','JarSuit','BaseTop']");r("'','BotFrill']","'','BotFrill',...Array(5).fill(''),'BaseBot']")
r("armUp=l=>l.top===10?''","armUp=l=>l.top>9?''");r("outfit=l=>l.top>5?4:(l.top===5?2:0)+(l.bot===6?1:0)","outfit=l=>l.top>5&&l.top<11?4:(l.top===5?2:0)+(l.bot===6||l.bot===12?1:0)")
r("wk);if(l.top>5){","wk);if(l.top>5&&l.top<11){")
r("load('BareR',1),load('BareR',60)],jarLook=[[],[],[],[]],","load('BareR',1),load('BareR',60),...['BaseL','BaseR','BaseLegs','BaseRUp'].flatMap(k=>[load(k,1),load(k,60)])],jarLook=jarArm.map(()=>[]),bare=(i,o,l,mine,y,yaw,t,wk,dn=0)=>{const n=i*2+(mine?0:1),a=jarArm[n];jarLook[n][a.k]=l;put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk,dn)},foot=l=>l.shoe===3?-.095:0,")
r("putLegs(o,l,b===chMe,y,yaw,t,wk);","if(l.top===11){bare(2,o,l,b===chMe,y,yaw,t,wk);bare(l.hand&&!busy?5:3,o,l,b===chMe,y,yaw,t,wk,down?1:0)}if(l.shoe===3)bare(4,o,l,b===chMe,y,yaw,t,wk);putLegs(o,l,b===chMe,y,yaw,t,wk);")
r("putLegs(o,l,false,y,o.face,t,o.walk);","putLegs(o,l,false,y,o.face,t,o.walk);if(l.shoe===3)bare(4,o,l,false,y,o.face,t,o.walk);")
r("y=level(o.x,o.z)+abs(cos(o.walk))","y=level(o.x,o.z)+foot(l)+abs(cos(o.walk))");r("y=level(o.x,o.z)+abs(cos(wk))","y=level(o.x,o.z)+(own?foot(DR.L):0)+abs(cos(wk))")
r("mHide.w>1.5&&mHide.w<3.2&&p.y>.49","(mHide.w>1.5&&mHide.w<3.2||abs(mHide.w-1.5)<.05)&&p.y>.49");r("mHide.w>3.3&&mHide.w<3.5&&p.y>.90","(mHide.w>3.05&&mHide.w<3.5||abs(mHide.w-1.5)<.05)&&p.y>.90")
# our own arms with their hands, and our chest, replace the body's, which carry the shadow of the sleeve and collar that used to be there
r("if(mHide.x>.5&&part==3.||","if((abs(mHide.w-1.5)<.05||abs(mHide.w-3.1)<.03)&&part!=4.&&T.x>=0.&&(abs(b)>62.||p.y>.86&&p.y<1.05)||abs(mHide.y-.17)<.002&&part==6.&&T.x>=0.&&p.y<.52&&abs(p.x)<.215||mHide.x>.5&&part==3.||")
r("part==9.&&mHide.w>1.5||","part==9.&&mHide.w>1.55||");r("(mHide.w>1.5&&mHide.w<3.2||","(mHide.w>1.55&&mHide.w<3.2||")
# the shadow left on the neck fades into the plain skin beside it
r("if(T.x>=0.){if(T.x<.5){vec2 a=","if((abs(mHide.w-1.5)<.05||abs(mHide.w-3.1)<.03)&&part==6.&&(T.x>=0.||abs(b)>126.5)){if(abs(b)>126.5)c*=vec3(1.0,.925,.955);else if(p.y>1.04&&p.y<1.2)c=mix(c,vec3(.985,.80,.765)*vec3(.90,.80,.81),1.-smoothstep(1.05,1.11,p.y));}if(T.x>=0.){if(T.x<.5){vec2 a=")
r("wearOf=(k,l)=>k==='lid'","wearOf=(k,l)=>k==='top'&&l.top===11&&l.bot===6?'BaseTuck':k==='lid'")
# long hair lies behind bare arms, which it would cut into; with sleeves it stays as it is. A raised bare arm is lifted at the shoulder and then bent at the elbow, at its own length. Sleeves keep the one long bend, which would look like sagging skin here. 80 in the pose marks it
r("if((o===S?DR.L:o.look||0).top===10)d[i+11]+=40;","{const w=(o===S?DR.L:o.look||0).top;if(w===10)d[i+11]+=40;if(w===11&&m!==chHair&&m!==chBraid)d[i+11]+=80}")
r("bool wd=gv>=40.;","bool ba=gv>=80.;if(ba){gv-=80.;if(c.a>.1&&c.a<.4){float x=abs(p.x),w=smoothstep(.10,.17,x)*(1.-smoothstep(.36,.60,x))*smoothstep(.50,.58,p.y)*(1.-smoothstep(.90,1.24,p.y)),z=p.z+.08;if(z>0.)q.z-=w*(z-z*min(1.,.165/max(.30,z)));}}bool wd=gv>=40.;")
r("vec3 tube(vec3 q,","""vec3 turn(vec3 v,vec3 K,float a){return v*cos(a)+cross(K,v)*sin(a)+K*dot(K,v)*(1.-cos(a));}
vec3 joint(vec3 a,vec3 b){vec3 k=cross(a,b);return k/max(length(k),1e-4);}
vec3 raise(vec3 q,inout vec3 n,vec3 o,vec3 U,vec3 A,vec3 F,float up,vec3 lift){const float s1=.115,l1=.055;float t=min(dot(q-o,U),.262),w=smoothstep(-.03,.06,t);vec3 v=(q-o-U*t)*(1.-.34*up*smoothstep(.15,.25,t)),K=joint(U,A),J=joint(A,F);
float a0=acos(clamp(dot(U,A),-1.,1.)),a=up*a0,b=max(up*acos(clamp(dot(A,F),-1.,1.)),2e-3),h=a*w,g=b*clamp((t-s1)/l1,0.,1.),r=l1/b;J=turn(J,K,a-a0);
vec3 D=turn(U,K,a),W=cross(J,D),c=o+mix(U,D,w)*min(t,s1)+(D*sin(g)+W*(1.-cos(g)))*r+(D*cos(g)+W*sin(g))*max(t-s1-l1,0.);
n=turn(turn(n,K,h),J,g);return c+turn(turn(v,K,h),J,g)+lift*up*smoothstep(s1,.26,t);}
vec3 tube(vec3 q,""")
r("q=mix(q,tube(q,n2,sh,U,K,an,up*of,1.+up),ww);","vec3 dA=normalize(vec3(.88,.08,.42)),dF=normalize(vec3(.28+.24*wg*wave+.06*wg*cheer,1.,.22)),lf=vec3(.01,.01,.05);if(ba&&up>0.){n2=nn;n3=nn;cq=raise(cu,n3,sh,U,dA,dF,up,lf);q=mix(q,raise(q,n2,sh,U,dA,dF,up,lf),smoothstep(0.,.12,arm));}else q=mix(q,tube(q,n2,sh,U,K,an,up*of,1.+up),ww);")
r("bend(cu,U,sh,ax,az);cu=cq;","bend(cu,U,sh,ax,az);cu=cq;if(ba)U=dF;")
r("(.75+.35*up)","(.75+(ba?.08:.35)*up)")
# the boots' own card shows them whole, also with trousers over them
i=s.index("function shot(c,k,l,big){")+len("function shot(c,k,l,big){");s=s[:i]+"if(k==='shoe')l={...l,top:0,bot:0};"+s[i:]
# the small model for far visitors has clothes painted on, so a visitor without them keeps the full one
r("hypot(o.x-e[0],o.z-e[2])>30?1:0","hypot(o.x-e[0],o.z-e[2])>30&&o.look.top!==11&&o.look.bot!==12&&o.look.shoe!==3?1:0")
open(d+'/index.html','w').write(s)
