# warm light by day, the boutique on the right of the way in, and the camera button (photo.js) that takes a photo where one stands. Runs last
d='w/make';s=open(d+'/index.html').read()
HEART,VEE=5,4 # gestures
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
# shade is peach pink, not violet; sunlight a touch warmer
r("vec3(.75,.62,.76),vec3(.83,.82,.97)","vec3(1.,.78,.77),vec3(1.05,.935,.93)")
r("vec3(.46,.41,.35)*d","vec3(.48,.35,.27)*d")
r("vec3(.83,.69,.79)","vec3(1.,.85,.82)")
# paving: the joints are a deeper pink of the brick itself
r("br=mix(br,br*mix(.85,1.,j)","br=mix(br,mix(vec3(.965,.705,.71),br,j)",2)
r("vec3(.935,.735,.79),vec3(.985,.83,.845)","vec3(1.,.82,.80),vec3(1.,.905,.86)",2)
# the boutique across the way: the mirror image of where it stood
r("yaw:Math.atan2(.80,-.60),door:{x:-8.1,z:19.1}","yaw:Math.atan2(-.80,-.60),door:{x:8.1,z:19.1}")
r("abs(q.x-BQ.x*k)<3&&q.x<0&&q.z>BQ.z","abs(q.x-BQ.x*k)<3&&q.x>0&&q.z>BQ.z")
r("const vec3 FC=vec3(.925,.875,.95)","const vec3 FC=vec3(1.,.925,.90)") # the far haze
r('vec3(.80,.78,.93),smoothstep(0.,.1,h)','mix(vec3(.97,.80,.80),vec3(.80,.76,.92),min(dark*2.,1.)),smoothstep(0.,.1,h)') # hills
r('mix(vec3(.86,.87,.975),vec3(.975,.97,1.),nn+.15);sn=mix(sn*vec3(.93,.90,.97)','mix(vec3(.975,.885,.90),vec3(1.,.965,.955),nn+.15);sn=mix(sn*vec3(.98,.91,.92)') # snow in the fields
# the camera button: a photo where one stands (photo.js) instead of a new tab with the booth
r("PB.go.onclick=$('photo').onclick=()=>{","$('photo').onclick=()=>{fold();PH.open()};PB.go.onclick=()=>{")
r("window.village={","PH=setupPhoto({S,cv,render,act,HEART:%s,VEE:%s});window.village={photo:PH,"%(HEART,VEE))
r("const PB={x:-8.9,","let PH={on:false};const PB={x:-8.9,")
r("PB.eye(e,t);","if(PH.on){const y=level(S.x,S.z)+1.02;t=[S.x,y,S.z];e=[S.x-sin(S.yaw)*cos(S.pitch)*S.dist,y+sin(S.pitch)*S.dist,S.z-cos(S.yaw)*cos(S.pitch)*S.dist]}else PB.eye(e,t);")
for q in 'bl':r(f'if(seen({q}.x,{q}.z,',f'if(!(PH.on&&PH.hides({q}))&&seen({q}.x,{q}.z,',{'b':2,'l':1}[q]) # nothing stands between the camera and the character
r("P[9]=-.09*","P[9]=PH.on?0:-.09*")
r('<script src="snow-1.js"></script>','<script src="snow-1.js"></script><link rel="stylesheet" href="ds-tokens-1.css"><link rel="stylesheet" href="ds-components-1.css"><script src="ds-icons-1.js"></script><script src="photo-1.js"></script>')
open(d+'/index.html','w').write(s)
