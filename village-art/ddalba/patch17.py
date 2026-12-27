# walking: another key, or the stick pushed another way, is meant as the screen looks now and not as it looked at the first press
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r("let basis=null,lastDrag=-9;","let basis=null,aim=0,lastDrag=-9;")
r("if(basis===null)basis=S.yaw;","if(basis===null||abs(wrap(Math.atan2(x,y)-aim))>.6){basis=S.yaw;aim=Math.atan2(x,y)}")
open(d+'/index.html','w').write(s)
