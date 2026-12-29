# Keep the shared legacy village intact. Its presence interpolator and dress
# renderer are also the sources for these versioned, ddalba-only variants.
from pathlib import Path
import sys

folder = Path('w/make')
def replace(text, old, new):
    assert text.count(old) == 1, (old, text.count(old))
    return text.replace(old, new)

page = (folder/'index.html').read_text()
page = replace(page, 'src="together-7.js"', 'src="together-10.js"')
page = replace(page, 'src="dress-37.js', 'src="dress-38.js')
page = replace(page, '<script src="relay-3.js"></script>', '')
page = replace(page, 'away:()=>DR.on,busy:()=>SM.doing()',
    """connectRoom:studio||!window.connectVillageRoom?undefined:window.withFireworks(window.connectVillageRoom),
away:()=>DR.on||window.openingOn,
busy:()=>lipBooth.active?3:(PG.mode==='sled'||SM.winter.mode)?4:PG.mode==='snow'?5:WI.on?6:SM.doing()""")
(folder/'index.html').write_text(page)

dress = (folder/'dress-37.js').read_text()
dress = replace(dress, "'스무디 만드는 중']", "'스무디 만드는 중','립 마스크 쌓는 중','눈썰매 타는 중','눈사람 만드는 중','소원 비는 중']")
(folder/'dress-38.js').write_text(dress)

together = Path(sys.argv[1]).read_text()
together = replace(together, 'away,map,busy,coin', 'away,map,connectRoom,busy,coin')
together = replace(together,
    "window.claude?.use?await window.claude.use('room'):window.setupRelay?.(map)",
    'await connectRoom?.(map)')
together = replace(together, "// Claude's room there, the relay on a plain web address", "// The host may supply a Colyseus connection.")
together = replace(together, 'num(d.b,0,2)', 'num(d.b,0,6)')
together = replace(together, 'get live(){return!!room}', 'get live(){return !!room && room.live!==false}')
# Movement is continuous (4.8 world units/s at full stick deflection).
# Use the existing pose blend for both slow steps and full-speed movement.
together = replace(together, 'v>13?2:v>.5?1:0', 'v>.5?R(Math.min(1,v/(4.8*2.3))):0')
together = replace(together, 'Math.round(num(p[4],0,2))', 'num(p[4],0,1)')
# The arrival wave and the next manual wave can have the same action code.
together = replace(together, 'S.g!==lastG||S.gt<lastT', 'lastT<0||S.g!==lastG||S.gt<lastT')
together = replace(together, 'lastT=S.g?S.gt:0', 'lastT=S.g?S.gt:-1')
together = replace(together, 'no names are used', 'outfit data includes a nickname')
together = replace(together, 'o={x:s.x', 'o={id:q.peer,x:s.x')
# Delta batches retain references to unchanged peers and outfit arrays.
# Avoid feeding the entire channel back into the pose queue for one moving avatar.
together = replace(together, 'let o=people.get(q.peer);', 'let o=people.get(q.peer);if(o?.presence===d)return;')
together = replace(together, 'if(clean)o.look=clean(d.l);',
    'if(clean&&o.presence?.l!==d.l)o.look=clean(d.l);o.presence=d;')
# Keep the fractional frame remainder, without queuing catch-up sends after a pause.
together = replace(together, 'wait=EVERY*crowd();now()', 'wait=wait<=-EVERY?EVERY*crowd():wait+EVERY*crowd();now()')
(folder/'together-10.js').write_text(together)
