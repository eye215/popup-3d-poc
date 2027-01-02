# the wish fountain (wish.js): the buttons beside the fountain, the coin everybody sees, the notes. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
# Wish feature is intentionally not loaded while excluded from the campaign.
r('family=Jua&display=swap','family=Jua&family=Gaegu:wght@700&display=swap')
r("let FP,WE,GF;","let FP,WE,GF,WI;")
r("if(SM.on||DR.on)x=y=0;","if(SM.on||DR.on||WI?.on)x=y=0;")
r("&&!DR.on&&!SM.on&&!GF.open,near=ok","&&!DR.on&&!SM.on&&!GF.open&&!WI.on,near=ok")
r("GF.step(dt);FP.step(","GF.step(dt);WI.step(dt);FP.step(")
r("busy:()=>SM.doing(),map:'ddalba3'});","busy:()=>SM.doing(),coin:{mine:()=>WI?WI.coin():[0,0],theirs:(o,p,n)=>WI?.toss(o,p,n)},map:'ddalba3'});")
r("window.village.GF=GF;","window.village.GF=GF;\nWI={on:false,step(){},coin:()=>[0,0],toss(){}}; // wish/coin disabled; fountain geometry remains")
open(d+'/index.html','w').write(s)
