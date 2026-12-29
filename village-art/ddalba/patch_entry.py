# Final entry flow, after all existing map/render patches. Keep the film and gift flow,
# but remove the landing stage and old start area; spawn at the boutique's actual door.
from pathlib import Path
p=Path('w/make/index.html')
s=p.read_text()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100])
    s=s.replace(a,b)
def cut(a,b):
    global s
    i=s.index(a);j=s.index(b,i)
    s=s[:i]+s[j:]
# No plane objects on the interactive map. Keep the film's separately baked plane asset.
cut('const AP={z:42,','const TK={')
cut('trees.slice(-4).forEach((t,i)=>{','for(let k=0;k<74;k++)')
r('for(const z of[24.5,30.5,36.5])','for(const z of[24.5,30.5])')
r('if(o.z>L.edge&&abs(o.x)<2){o.x=clamp(o.x,-1.1,1.1);o.z=min(o.z,AP.z-5.5)}else o.z=clamp(o.z,-L.edge,L.edge)','o.z=clamp(o.z,-L.edge,L.edge)')
cut('  AP.on=!','  shade(PB.x,PB.z,2.5);')
r('if(!room)draw(AP.c);','')
cut('if(AP.on&&seen(-8,AP.z,16)){','\n')
r(",['비행기',8.500,38]",'')
# Position just outside the door and outside its collision box, facing the building.
r('const at0=[(Math.random()-.5)*2,28];','const entry=BQ.at((Math.random()-.5)*.8,.82*BQ.k+2.5),at0=[entry.x,entry.z];')
r('const S={x:at0[0],z:at0[1],face:PI,yaw:PI,pitch:LOOK.p','const S={x:at0[0],z:at0[1],face:BQ.yaw+PI,yaw:BQ.yaw+PI,pitch:LOOK.p')
r('x:0,z:17.5,face:PI,yaw:PI,pitch:LOOK.p','x:at0[0],z:at0[1],face:BQ.yaw+PI,yaw:BQ.yaw+PI,pitch:LOOK.p')
# Remove the now-unreachable landing animation and its camera/control hooks.
# The ordinary idle face animation was added to ARR.face by a later patch.
# Retain it without any arrival-specific state, camera or movement.
load=s[s.index('const loadFaces=()=>'):s.index('  A.end=()=>')]
face=s[s.index('  A.face=()=>{'):s.index("  Object.defineProperty(A,'t'")]
face=face.replace('A.face=','return ').replace('!A.on&&(studio||still||SM.on)','studio||still||SM.on').replace('!A.on&&!blink','!blink').replace('A.on?laugh:','').replace('A.on?smile:','')
i=s.index('// the door stands at x 0;');j=s.index('function step(dt){',i)
s=s[:i]+'const idleFace=(()=>{let tex=null;'+load+face+'})();\n'+s[j:]
r('if(ARR.on)return ARR.y;','')
r('if(ARR.on){ARR.end();return}','')
r('if(ARR.on)return ARR.step(dt);','')
r('landing(dt,l>.12);S.land=land>0;','')
r('ARR.on?ARR.camera(as):','')
r('||top||ARR.on','||top')
r('ARR.face();','idleFace();')
s=s.replace('&&!ARR.on','').replace('||ARR.on','').replace('ARR.on||','').replace('!ARR.on&&','')
r('window.village.ARR=ARR;','')
r('landGift:()=>{land=1}','landGift:()=>DR.saveLook()')
r('if(!d&&!GF.arrive()){const go=()=>{DR.open(true);land=1};if(window.openingOn&&!still)ARR.begin(go);else go()}','if(!d&&!studio){DR.startLook();GF.arrive()}')
# Remove arrival-only overlays, never attached now.
i=s.index('body.arriving ')
j=s.index('</style>',i)
s=s[:i]+s[j:]
assert 'ARR.' not in s and 'AP.' not in s and 'DR.open(true)' not in s, [x[:300] for x in s.splitlines() if 'ARR.' in x or 'AP.' in x or 'DR.open(true)' in x]
p.write_text(s)
