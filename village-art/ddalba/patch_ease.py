# the page never zooms as a whole (iPhones ignore user-scalable=no): two fingers and double taps only move the map's own camera. If it is zoomed all the same, it goes back by itself. And smoothie.js learns where one can stand (solid), to walk to the shop
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">','''<meta name="viewport" content="width=device-width,initial-scale=1,minimum-scale=1,maximum-scale=1,user-scalable=no"><style>html,body{touch-action:pan-x pan-y}</style><script>
{const no=e=>{if(e.cancelable)e.preventDefault()},o={passive:false};for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,no,o);
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale&&e.scale!==1)no(e)},o);document.addEventListener('dblclick',no,o);
document.addEventListener('load',e=>{const f=e.target;if(f.tagName!=='IFRAME')return;try{for(const t of['gesturestart','gesturechange'])f.contentDocument.addEventListener(t,no,o);f.contentDocument.addEventListener('touchmove',e=>{if(e.touches.length>1)no(e)},o)}catch{}},true); // the opening is a page of its own
const v=window.visualViewport,m=document.querySelector('meta[name=viewport]'),full=m.content;let w=0;v?.addEventListener('resize',()=>{clearTimeout(w);w=setTimeout(()=>{if(v.scale<1.02||document.activeElement?.matches?.('input,textarea'))return;m.content='width=device-width,initial-scale=1';requestAnimationFrame(()=>{m.content=full;scrollTo(0,0)})},350)})}
</script>''')
r("segs,view,hand:[","segs,solid,view,hand:[")
open(d+'/index.html','w').write(s)
