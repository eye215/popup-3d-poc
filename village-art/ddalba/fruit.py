# fruit-2.js: the strawberry and the banana of the harvest, taken from smoothie.js, for everything else that shows fruit. python3 fruit.py smoothie.js OUT
import sys,re
L=open(sys.argv[1]).read().split('\n')
def of(a,b=None):
    i=next(k for k,x in enumerate(L) if x.startswith(a));return L[i] if b is None else '\n'.join(L[i:next(k for k,x in enumerate(L) if k>i and x.startswith(b))])
# the same strawberry with a quarter of the triangles, for where many of them are seen from a few steps away
mid=of('const berryKit=','const halfKit').rsplit('/* cut in half',1)[0]
for a,b in(('berryKit','midKit'),('BERRY.map(','BERRY.filter((_,i)=>i%3===0||i>=BERRY.length-2).map('),('RED,24)','RED,14)'),(',5,8)}',',2,4)}'),('grid(7,10,','grid(4,6,'),(']],8,()',']],5,()')):
    assert a in mid,a;mid=mid.replace(a,b)
o='''/* Made by fruit.py from smoothie.js: the harvest's own strawberry and banana. FRUITS.berry / banana: {P,N,C,I}, metres; .mid (berry only) and .lite: the same with fewer triangles */
window.FRUITS=(()=>{const{sin,cos,min,max,abs,PI,hypot}=Math,atan2=Math.atan2,TAU=PI*2,clamp=(v,a,b)=>min(b,max(a,v)),ease=t=>t*t*(3-2*t),nrm=a=>{const l=hypot(...a)||1;return a.map(v=>v/l)},crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],model=()=>0;
'''+of('const kit=','/* ---- models').replace('done:(cap=1)=>model(new Float32Array(P),new Int8Array(N),new Uint8Array(C),new Uint16Array(I),cap),','')+'\n'+re.match(r'const RED=\[[^\]]*\]',of('const RED='))[0]+';\n'+of('const smooth=')+'\n'+of('const LEAF=','const halfKit').rsplit('/* cut in half',1)[0]+'\n'+of('const SUN=','const BEND=')+'\n'+re.sub(r'banKit=kit\(\);','banKit=kit();',of('const BEND='))+'\n'+of('{const[x,y]=BEND(0)')+'\n'+mid+'''
const lb=kit();lb.lathe(BERRY.filter((_,i)=>i%4===0||i===BERRY.length-1).map(([a,y])=>[a,y,berryC(y)]),RED,10);for(let i=0;i<5;i++){const a=i/5*TAU+.35;lb.grid(2,5,(u,v)=>{const q=clamp(u,0,1),w=q>=1?0:.030*sin((.25+q*.6)*PI),b=v*TAU,d=.004+q*.07;return{p:[sin(a)*d+cos(a)*w*cos(b),.082+.02*q+w*.5*sin(b),cos(a)*d-sin(a)*w*cos(b)],c:LEAF2}})}
const ln=kit();nana(ln,BEND,.065,ROWF,8);
return{berry:berryKit.arrays,mid:{berry:midKit.arrays},banana:banKit.arrays,lite:{berry:lb.arrays,banana:ln.arrays}}})();
'''
open(sys.argv[2],'w').write(o)
