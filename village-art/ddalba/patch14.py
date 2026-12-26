# nothing on: top 11, skirt 12 and shoes 3 show the plain look of base-2.js, and bare feet stand on the ground
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-25.js">','<script src="base-2.js"></script><script src="dress-25.js">')
r("'JarSuit','JarLid0'","'BaseTop','BaseTuck','BaseBot','JarSuit','JarLid0'")
r("'SetPj','SetPj','JarSuit']","'SetPj','SetPj','JarSuit','BaseTop']");r("'','BotFrill']","'','BotFrill',...Array(5).fill(''),'BaseBot']")
r("armUp=l=>l.top===10?''","armUp=l=>l.top>9?''");r("outfit=l=>l.top>5?4:(l.top===5?2:0)+(l.bot===6?1:0)","outfit=l=>l.top>5&&l.top<11?4:(l.top===5?2:0)+(l.bot===6||l.bot===12?1:0)")
r("wk);if(l.top>5){","wk);if(l.top>5&&l.top<11){")
r("load('BareR',1),load('BareR',60)],jarLook=[[],[],[],[]],","load('BareR',1),load('BareR',60),...['BaseL','BaseR','BaseLegs','BaseRUp','BaseSlv'].flatMap(k=>[load(k,1),load(k,60)])],jarLook=jarArm.map(()=>[]),bare=(i,o,l,mine,y,yaw,t,wk,dn=0)=>{const n=i*2+(mine?0:1),a=jarArm[n];jarLook[n][a.k]=l;put(a,o.x,y,o.z,yaw,1,t);limbs(a,o,wk,dn)},foot=l=>l.shoe===3?-.068:0,")
r("putLegs(o,l,b===chMe,y,yaw,t,wk);","if(l.top===11){bare(2,o,l,b===chMe,y,yaw,t,wk);bare(l.hand&&!busy?5:3,o,l,b===chMe,y,yaw,t,wk,down?1:0);bare(6,o,l,b===chMe,y,yaw,t,wk,down?1:0)}if(l.shoe===3)bare(4,o,l,b===chMe,y,yaw,t,wk);putLegs(o,l,b===chMe,y,yaw,t,wk);")
r("putLegs(o,l,false,y,o.face,t,o.walk);","putLegs(o,l,false,y,o.face,t,o.walk);if(l.shoe===3)bare(4,o,l,false,y,o.face,t,o.walk);")
r("y=level(o.x,o.z)+abs(cos(o.walk))","y=level(o.x,o.z)+foot(l)+abs(cos(o.walk))");r("y=level(o.x,o.z)+abs(cos(wk))","y=level(o.x,o.z)+(own?foot(DR.L):0)+abs(cos(wk))")
r("mHide.w>1.5&&mHide.w<3.2&&p.y>.49","(mHide.w>1.5&&mHide.w<3.2||abs(mHide.w-1.5)<.05)&&p.y>.49");r("mHide.w>3.3&&mHide.w<3.5&&p.y>.90","(mHide.w>3.05&&mHide.w<3.5||abs(mHide.w-1.5)<.05)&&p.y>.90")
r("p.y>.90&&p.y<1.05&&abs(p.x)>.092&&","p.y>.90&&p.y<1.05&&(abs(p.x)>.092||mHide.w<3.2)&&") # our own neck and chest are whole; of the body only what is above them stays
# our own arm and chest replace the body's, which carry the shadow of the sleeve and collar that used to be there
r("if(mHide.x>.5&&part==3.||","if((abs(mHide.w-1.5)<.05||abs(mHide.w-3.1)<.03)&&part==6.&&T.x>=0.&&(abs(b)>50.&&p.y>.55&&(p.x<0.&&(abs(mHide.w-1.51)<.005||abs(mHide.w-3.11)<.005)?p.z<.315:dot(vec3(abs(p.x),p.y,p.z)-vec3(.18,.925,.155),vec3(.617,-.779,.113))<.21)||p.y>.86&&p.y<1.05)||abs(mHide.y-.17)<.002&&part==6.&&T.x>=0.&&p.y<.52&&abs(p.x)<.215||mHide.x>.5&&part==3.||")
r("part==9.&&mHide.w>1.5||","part==9.&&mHide.w>1.55||");r("(mHide.w>1.5&&mHide.w<3.2||","(mHide.w>1.55&&mHide.w<3.2||")
# the shadow left on the wrist and neck fades into the plain skin beside it
r("if(T.x>=0.){if(T.x<.5){vec2 a=","if((abs(mHide.w-1.5)<.05||abs(mHide.w-3.1)<.03)&&part==6.&&T.x>=0.){float al=dot(vec3(abs(p.x),p.y,p.z)-vec3(.18,.925,.155),vec3(.617,-.779,.113));if(p.x<0.&&(abs(mHide.w-1.51)<.005||abs(mHide.w-3.11)<.005))al=p.z-.10;if(abs(b)>50.)c=mix(c,vec3(.985,.80,.765),1.-smoothstep(.215,.33,al));else if(p.y>1.04&&p.y<1.2)c=mix(c,vec3(.985,.80,.765)*vec3(.96,.91,.91),1.-.65*smoothstep(1.05,1.14,p.y));if(abs(b)>50.)c=mix(c,vec3(.97,.77,.73),.8*(1.-smoothstep(.50,.78,lum(c))));}if(T.x>=0.&&T.x<.5&&abs(b)<50.&&p.y>1.03&&p.y<1.2)c=mix(c,vec3(.985,.80,.765)*mix(vec3(1.),vec3(.955,.905,.905),smoothstep(1.04,1.10,p.y)),(1.-smoothstep(.10,.14,length(p.xz-vec2(0.,.135))))*(1.-smoothstep(1.085,1.12,p.y)));if(T.x>=0.){if(T.x<.5){vec2 a=")
r("wearOf=(k,l)=>k==='lid'","wearOf=(k,l)=>k==='top'&&l.top===11&&l.bot===6?'BaseTuck':k==='lid'")
# the puffed skirts get a slim waist under the loose white top
r("float ph=m[0].w,am=","if(me>.5&&abs(mHide.w-1.5)<.05&&uv.x<0.&&abs(n.w*127.)<30.&&p.y>.35&&p.y<.82){vec2 a=q.xz-vec2(0.,.15);float w=length(a/vec2(.180,.142));q.xz=vec2(0.,.15)+a*mix(1.,min(1.,1./max(w,.01)),smoothstep(.61,.70,q.y));}float ph=m[0].w,am=")
# the boots' own card shows them whole, also with trousers over them
i=s.index("function shot(c,k,l,big){")+len("function shot(c,k,l,big){");s=s[:i]+"if(k==='shoe')l={...l,top:0,bot:0};"+s[i:]
# the small model for far visitors has clothes painted on, so a visitor without them keeps the full one
r("hypot(o.x-e[0],o.z-e[2])>30?1:0","hypot(o.x-e[0],o.z-e[2])>30&&o.look.top!==11&&o.look.bot!==12&&o.look.shoe!==3?1:0")
open(d+'/index.html','w').write(s)
