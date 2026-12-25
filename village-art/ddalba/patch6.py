# the LANEIGE opening plays over the map while it loads, then uncovers the dress-up screen
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('</style></head><body>','''#opening{position:fixed;inset:0;width:100%;height:100%;border:0;z-index:20;background:linear-gradient(#a5b5db,#d8cbe1 45%,#f6dbd8 70%,#fce9dc);transition:opacity .6s}
</style></head><body>
<script>
/* The opening is its own page in a frame (../jjim/minigames/smoothie-experience/?for=map). The map draws a few frames,
   sets openingReady so the film can start without stutter, then rests until the film calls openingDone. ?intro=0 skips it. */
(()=>{if(/[?&]intro=0\\b/.test(location.search)||window.claude)return;
const f=document.createElement('iframe');f.id='opening';f.title='LANEIGE 초대장 인트로';f.src='../jjim/minigames/smoothie-experience/?for=map';f.allow='autoplay';
window.openingOn=true;window.openingWarm=3;
window.openingDone=()=>{if(!window.openingOn)return;window.openingOn=false;let n=0;const go=()=>{if(++n<4)return requestAnimationFrame(go);f.style.opacity=0;f.style.pointerEvents='none';setTimeout(()=>{f.remove();window.focus()},650)};go()};
/* never leave a visitor behind a film that did not start */
window.openingWatch=()=>setTimeout(()=>{if(!window.openingStarted)window.openingDone()},12000);
document.body.append(f);f.onload=()=>f.contentWindow?.focus()})();
</script>''')
r('function loop(t){','function loop(t){if(window.openingOn&&window.openingWarm--<=0){if(!window.openingReady){window.openingReady=true;window.openingWatch()}last=t;requestAnimationFrame(loop);return}')
open(d+'/index.html','w').write(s)
