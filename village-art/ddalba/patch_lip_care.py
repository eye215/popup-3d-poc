"""Build the hotel hooks independently of the village terrain and legacy patches."""
from pathlib import Path
import sys
from shutil import copyfile

here = Path(__file__).resolve().parent
out = Path(sys.argv[1])
page = out / 'index.html'
html = page.read_text()
steps = (out.parent / 'village/steps-3.js').read_text()

def replace(source, old, new):
    if source.count(old) != 1:
        raise ValueError('Unexpected village source: ' + old)
    return source.replace(old, new)

# Extend only the village variant. Fruit tracks for other visitors remain intact.
steps = replace(steps, 'const buf=', (here / 'dream_shape.js').read_text() + '\nconst buf=')
steps = replace(steps, 'const V={berry:', 'const V={pink:vao(CAP,1),gold:vao(CAP,1),berry:')
steps = replace(steps, 'return{get on()', 'let dream=false;return{get dream(){return dream},set dream(v){dream=v;if(v)on=true},get on()')
steps = replace(steps, 'n&1,k,who!==me', '(n&1)+(who===me&&dream?2:0),k,who!==me')
steps = replace(steps, 'p.kind?V.ban:V.berry', '[V.berry,V.ban,V.pink,V.gold][p.kind]')
steps = replace(steps, '[V.ban,nBerry,nBan]', '[V.ban,nBerry,nBan],[V.pink,nFruit,nFoot],[V.gold,nFruit+nFoot,nFoot]')
steps = replace(steps, 'return V.berry.k', 'return (V.pink.k+V.gold.k)*nFoot/3*2+V.berry.k')
# The production reward callback must paint with the live outfit. A partial
# S.look object lacks the skin and eye indices needed by DR.paint.
html = html.replace("shot(canvas,'hand',{...S.look,hand:1},0,true)",
                    "shot(canvas,'hand',{...DR.L,hand:1},0,true)")
if 'src="lip-care-1.js"' not in html:
    html = replace(html, '<script src="../village/steps-3.js"></script>',
                   '<script src="dream-steps-1.js"></script><script src="lip-care-1.js"></script>')
    html = replace(html, 'if(lipBooth.active){', 'if(lipBooth.active||PG.lipCare?.active){')
    html = replace(html, 'busy:()=>lipBooth.active?', 'busy:()=>lipBooth.active||PG.lipCare?.active?')
    html = replace(html, 'const start=d=>{', '''PG.lipCare=studio?null:setupLipCare({S,DR,SKY,FP,
  release:()=>{keys.clear();joy.onpointerup();pts.clear();pinch=0;basis=null;fold()}});
const start=d=>{''')
    arrival = 'if(!d&&!studio){DR.startLook();GF.arrive()}'
    html = replace(html, arrival, arrival + 'if(!d&&!studio)PG.lipCare.resume();')

(out / 'dream-steps-1.js').write_text(steps)
copyfile(here / 'lip-care.js', out / 'lip-care-1.js')
page.write_text(html)
