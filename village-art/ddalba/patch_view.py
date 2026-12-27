# the walking camera stands lower, a little above the head, and looks at the middle of the body: less from above, and the feet stay clear of the buttons
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("yaw:PI,pitch:.2,","yaw:PI,pitch:LOOK.p,",2);r("const S={x:at0[0]","const LOOK={p:.10,y:1.45};\nconst S={x:at0[0]")
r("S.pitch=.1+.1*q;","S.pitch=.1+(LOOK.p-.1)*q;")
r("t=[S.x,2.3,S.z];e=[S.x-sin(S.yaw)*cos(S.pitch)*S.dist,2.3+sin(S.pitch)*S.dist,","t=[S.x,LOOK.y,S.z];e=[S.x-sin(S.yaw)*cos(S.pitch)*S.dist,LOOK.y+sin(S.pitch)*S.dist,")
open(d+'/index.html','w').write(s)
