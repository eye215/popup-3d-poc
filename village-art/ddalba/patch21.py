# the wish fountain (wish.js): the buttons beside the fountain, the coin everybody sees, the notes. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="gift-40.js"></script>','<script src="gift-40.js"></script><script src="wish-1.js"></script>')
r('family=Jua&display=swap','family=Jua&family=Gaegu:wght@700&display=swap')
r("let FP,WE,GF;","let FP,WE,GF,WI;")
r("if(SM.on||DR.on)x=y=0;","if(SM.on||DR.on||WI?.on)x=y=0;")
r("&&!DR.on&&!SM.on&&!GF.open,near=ok","&&!DR.on&&!SM.on&&!GF.open&&!WI.on,near=ok")
r("GF.step(dt);FP.step(","GF.step(dt);WI.step(dt);FP.step(")
r("busy:()=>SM.doing(),map:'ddalba3'});","busy:()=>SM.doing(),coin:{mine:()=>WI?WI.coin():[0,0],theirs:(o,p,n)=>WI?.toss(o,p,n)},map:'ddalba3'});")
r("window.village.GF=GF;","window.village.GF=GF;\nWI=window.setupWish({S,DR,SM,act,still,model,put,upload,parts,room:()=>window.setupRelay?.('ddalba3-wish'),arms:({up,fore,w})=>{const a=[];if(w>0){a[RG.BEND.up[0]]={to:nrm(up),w};a[RG.BEND.fore[0]]={to:nrm(fore),w}}return w>0?a:null}});window.village.WI=WI;")
open(d+'/index.html','w').write(s)
