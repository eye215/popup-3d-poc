# back from the photo booth (?intro=0&at=booth): standing in front of the booth, not at the boutique. Runs last
import io
p='w/make/index.html';s=io.open(p,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
r('const S={x:at0[0],z:at0[1],face:BQ.yaw+PI,yaw:BQ.yaw+PI,',
"const from=/[?&]at=booth\\b/.test(location.search)?{x:PB.x+sin(PB.yaw)*3.4,z:PB.z+cos(PB.yaw)*3.4,yaw:PB.yaw+PI}:{x:at0[0],z:at0[1],yaw:BQ.yaw+PI};const S={x:from.x,z:from.z,face:from.yaw,yaw:from.yaw,")
io.open(p,'w',encoding='utf8',newline='').write(s)
