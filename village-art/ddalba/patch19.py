# two-hand heart: the sixth motion. The drink is put away while it lasts, because both hands are needed
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("[0,2.8,2.5,2.6,2.6,3.4][g]","[0,2.8,2.5,2.6,2.6,3.4,3.2][g]")
r("'Peace','Cheek Heart'];","'Peace','Cheek Heart','Two-Hand Heart'];")
r('<button id="heart">볼하트</button>','<button id="heart">볼하트</button><button id="heart2">양손하트</button>')
r("$('heart').onclick=greet(5);","$('heart').onclick=greet(5);$('heart2').onclick=greet(6);")
r("const act=(o,g,","const both=o=>o.g===6&&o.gk>0,act=(o,g,")
r("DR.carry(!!SM.held);","DR.carry(!!SM.held);if(both(S))DR.L.hand=0;")
r("b=pals[far],l=o.look,","b=pals[far],l=o.look.hand&&both(o)?{...o.look,hand:0}:o.look,")
r("RG.set(S,wk,!!SM.held||DR.L.hand>0,DR.L)","RG.set(S,wk,!both(S)&&(!!SM.held||DR.L.hand>0),DR.L)")
r("wear(o,DR.L,bd,h,y,yaw,l,wk,!!SM.held)","wear(o,DR.L,bd,h,y,yaw,l,wk,!!SM.held&&!both(S))")
# six buttons in one column run off a low screen
r('#moves[hidden],','@media(max-height:700px){#moves{grid-template-columns:auto auto}}\n#moves[hidden],')
open(d+'/index.html','w').write(s)
