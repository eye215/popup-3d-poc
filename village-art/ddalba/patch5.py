# tidy buttons: map, dress-up and settings on top; motions and running at the bottom left
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
I=dict(map='<path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13M15 6.5v13"/>',
 dress='<path d="M9 4 4 7l1.6 4L8 10v10h8V10l2.4 1L20 7l-5-3a3 3 0 0 1-6 0z"/>',
 set='<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
 run='<path d="m6 6 6 6-6 6M13 6l6 6-6 6"/>',
 move='<circle cx="12" cy="5" r="2.2"/><path d="M4.500 6.500 9 10.500h6l4.500-4M9 10.500V15l-2 5M15 10.500V15l2 5M9 15h6"/>')
ic=lambda k:f'<svg viewBox="0 0 24 24" aria-hidden="true">{I[k]}</svg>'
i=s.index('<div class="top"><div class="card">');j=s.index('<div id="joy"',i)
s=s[:i]+f'''<div class="bar"><button class="ib" id="mp">{ic('map')}지도</button><button class="ib" id="hr">{ic('dress')}꾸미기</button><button class="ib" id="st" aria-expanded="false" aria-controls="set">{ic('set')}설정</button></div>
<div class="side"><div id="moves" hidden><button id="hi">손인사</button><button id="bow">꾸벅</button><button id="yay">만세</button></div><button class="ib" id="mv" aria-expanded="false" aria-controls="moves">{ic('move')}모션</button><button class="ib" id="run" aria-pressed="false">{ic('run')}달리기</button></div>
<div id="set" class="side" role="dialog" aria-label="설정" hidden><h2>화면</h2><div class="r"><button id="q" aria-pressed="false">고화질</button><button id="cu" aria-pressed="true">손님 보이기</button></div><h2>테스트용</h2><div class="r"><button data-n="0" aria-pressed="true">혼자</button><button data-n="50" aria-pressed="false">50명</button><button data-n="150" aria-pressed="false">150명</button><button id="tt">렌더링 테스트</button></div><p><span id="fps">– FPS</span> · <span id="tri"></span></p><button id="sx">닫기</button></div>
<button id="back" class="side" hidden>돌아가기</button>
'''+s[j:]
r('<button id="mx">닫기</button>','<p class="go2"><button id="vf" aria-pressed="false">분수 보기</button><button id="vs" aria-pressed="false">스무디샵 보기</button><button id="vt" aria-pressed="false">위에서 보기</button><button id="home">처음 위치로</button></p><button id="mx">닫기</button>')
# --- looks
i=s.index('.top{position:fixed');j=s.index('.card{background',i);s=s[:i]+s[j:]
i=s.index('.bar{position:fixed');j=s.index('#joy{position:fixed',i)
s=s[:i]+'''.ib{width:56px;height:56px;padding:0;border-radius:18px;display:grid;place-items:center;align-content:center;gap:1px;font-size:11px;line-height:1.1}.ib svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
button[aria-expanded=true]{background:var(--berry);color:#fff}
.bar{position:fixed;right:14px;top:14px;display:flex;gap:8px}.side{position:fixed;left:14px;bottom:30px;display:grid;gap:8px}
#moves{position:absolute;left:0;bottom:calc(100% + 8px);display:grid;gap:8px;width:max-content}
#set{left:auto;right:14px;top:78px;bottom:auto;display:block;width:min(340px,calc(100vw - 28px));max-height:calc(100vh - 92px);overflow:auto;touch-action:pan-y;background:#fffafc;border-radius:22px;padding:16px;z-index:3}#set h2{font:400 18px/1.2 Jua,sans-serif;margin:0 0 8px}#set .r{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}#set p{margin:0 0 12px;font-size:13px;font-variant-numeric:tabular-nums}
#set button:not([aria-pressed=true]){background:var(--soft)}#sx{width:100%}
#back{left:14px;top:14px;bottom:auto;display:block;min-height:56px}
#moves[hidden],#set[hidden],#back[hidden]{display:none}#quest{top:84px!important}
'''+s[j:]
r('#map{position:fixed;','#map{z-index:4;position:fixed;');r('#map button{background:var(--soft)}','#map button:not([aria-pressed=true]){background:var(--soft)}#map .go2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}#map .go2 button{padding:0 6px}#mx{width:100%}')
r('@media(max-height:480px){.bar{top:12px;left:260px;right:150px}.side{grid-auto-flow:column}','@media(max-height:480px){#map div{width:auto;display:grid;grid-template-columns:auto 200px;gap:10px;align-items:end}#map canvas{width:auto;height:calc(100vh - 60px);margin:0;grid-row:1/3}#map .go2{grid-template-columns:1fr;margin:0}')
r("fail=t=>{$('msg').hidden=false;","fail=t=>{$('msg').style.zIndex=5;$('msg').hidden=false;")
i=s.index('#stat{text-align');j=s.index('\n',i);s=s[:i]+s[j+1:]
# --- behaviour
r("$('hr').onclick=()=>DR.open();","""$('hr').onclick=()=>{fold();DR.open()};
const flip=(b,p,on=$(p).hidden)=>{$(p).hidden=!on;$(b).setAttribute('aria-expanded',on)},fold=()=>{flip('mv','moves',false);flip('st','set',false)};
$('mv').onclick=()=>{const on=$('moves').hidden;fold();flip('mv','moves',on)};$('st').onclick=()=>{const on=$('set').hidden;fold();flip('st','set',on)};$('sx').onclick=fold;
$('moves').addEventListener('click',fold);$('tt').addEventListener('click',fold);cv.addEventListener('pointerdown',fold);$('joy').addEventListener('pointerdown',fold);addEventListener('keydown',e=>{if(e.key==='Escape'){fold();$('map').hidden=true}});
document.querySelector('.go2').addEventListener('click',()=>$('map').hidden=true);$('back').onclick=()=>view(S.view);""")
r("$('mp').onclick=()=>{drawMap();","$('mp').onclick=()=>{fold();drawMap();")
r("if(M.frame)M.frame(","const away=S.view==='walk'||DR.on||SM.on;if($('back').hidden!==away)$('back').hidden=away;if(M.frame)M.frame(")
open(d+'/index.html','w').write(s)
