# walking in: a foot on the steps of the boutique opens the dressing room, a step into the photo booth opens its screen. Runs last
import io
p='w/make/index.html';s=io.open(p,encoding='utf8',newline='').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
# the booth is open in the middle of its front: only its sides stop one there
r('({x:PB.x+cos(PB.yaw)*u,z:PB.z-sin(PB.yaw)*u,r:1.35})','({x:PB.x+cos(PB.yaw)*u,z:PB.z-sin(PB.yaw)*u,r:1.35,booth:true})')
r('for(const t of[...trees,...posts]){const a=o.x-t.x','const[bu,bv]=within(o,PB),inside=abs(bu)<.8&&bv>0;for(const t of[...trees,...posts]){if(t.booth&&inside)continue;const a=o.x-t.x')
r('function solid(o,r){',"""// where somebody is, seen from a house: to its side and out of its door
const within=(o,h)=>{const c=cos(h.yaw),n=sin(h.yaw),x=o.x-h.x,z=o.z-h.z;return[x*c-z*n,x*n+z*c]};
const enter=()=>{if(studio||PG.sit?.led||DR.on||SM.on||GF.open||WI.on||PH.on||PG.mode||window.openingOn)return;
  const[u,v]=within(S,BQ),[bu,bv]=within(S,PB),shop=!!BQ.m&&abs(u)<1.15&&v>0&&v<3.15&&-cos(S.face-BQ.yaw)>.3,booth=abs(bu)<.8&&bv>0&&bv<1.35;if(!shop&&!booth)return;
  // the stick is let go, and one comes out again in front of the door
  keys.clear();st.on=false;st.x=st.y=0;nub.style.transform='';basis=null;const h=shop?BQ:PB,d=shop?4.7:3.4;S.x=h.x+sin(h.yaw)*d;S.z=h.z+cos(h.yaw)*d;S.m=0;S.yaw=h.yaw+PI;S.face=shop?h.yaw:h.yaw+PI;
  if(shop)return BQ_open();
  // a new tab keeps the map as it is, but a phone only allows one straight after a tap: otherwise this tab goes there, and its way back leads to the booth
  const to='../jjim/photobooth/index.html#'+DR.codeOf(DR.L);if(navigator.userActivation?.isActive&&window.open(to,'_blank'))return;
  const q=new URLSearchParams(location.search);q.delete('gift');q.delete('name');q.set('intro','0');q.set('at','booth');history.replaceState(null,'',location.pathname+'?'+q);location.href=to};
function solid(o,r){""")
r('S.z+=cos(a)*v*dt;solid(S,.4);','S.z+=cos(a)*v*dt;solid(S,.4);enter();')
r(",tag:document.createElement('div'),go:document.createElement('button')};{const n=.82",",tag:document.createElement('div')};{const n=.82");r("BQ.go.id='wear';BQ.go.textContent='꾸미기';BQ.tag.hidden=BQ.go.hidden=true;","BQ.tag.hidden=true;")
r(",tag:document.createElement('div'),go:document.createElement('button')};PB.yaw",",tag:document.createElement('div')};PB.yaw");r("PB.go.id='snap';PB.go.textContent='포토부스에서 사진 찍기';PB.tag.hidden=PB.go.hidden=true;","PB.tag.hidden=true;")
# so neither has a button any more: the name stays over it, also from close by
r('document.body.append(BQ.tag,BQ.go);','document.body.append(BQ.tag);');r('document.body.append(PB.tag,PB.go);','document.body.append(PB.tag);')
r('on=ok&&!!BQ.m&&!shopping&&W>1','on=ok&&!!BQ.m&&W>1');r('show=ok&&!near&&cw>1&&abs(cx)<.95&&abs(cy)<.95&&q<14;TK.quiet','show=ok&&cw>1&&abs(cx)<.95&&abs(cy)<.95&&q<14;TK.quiet')
def cut(a,b):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+s[j:]
cut('if(BQ.go.hidden===shopping)','}\nPB.tag.hidden=!show;');cut('if(PB.go.hidden===near)','}\n  pin(vp,top);')
cut('BQ.go.onclick=BQ_open;','let FW=null,SKY=null;');cut("PB.go.onclick=()=>{",'\n')
io.open(p,'w',encoding='utf8',newline='').write(s)
