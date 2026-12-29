# sitting on the benches, at the tea tables and on the rim of the fountain (sitting.js). Runs last but one, before patch_mood
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="playing-1.js"></script>','<script src="playing-1.js"></script><script src="sitting-2.js"></script>')
r("const up=PG.height?.(x,z);if(up!=null)return up;","const up=PG.height?.(x,z)??PG.sit?.height(x,z);if(up!=null)return up;")
r("if(SM.on||DR.on||WI?.on||PG.mode)x=y=0;if(!DR.on){const go=SM.auto(x,y);if(go!==null){basis=S.yaw;x=sin(basis-go);y=cos(basis-go)}}","if(SM.on||DR.on||WI?.on||PG.mode)x=y=0;if(!DR.on){const go=SM.auto(x,y);if(go!==null){basis=S.yaw;x=sin(basis-go);y=cos(basis-go)}}if(PG.sit?.hold(x,y))x=y=0;")
r("const go=SM.auto(x,y);if(go!==null){basis=S.yaw;","const go=SM.auto(x,y);if(PG.sit)PG.sit.led=go!==null;if(go!==null){basis=S.yaw;")
r("function step(dt){S.time+=dt;","let stepDt=0;function step(dt){S.time+=dt;stepDt=dt;")
r("PG.step?.(dt);","PG.step?.(dt);PG.sit?.step(dt);")
r("window.village={","setupSitting({dt:()=>stepDt,S,PG,SM,DR,solid,still,benches,teas,names:RIG.names,others:()=>WE.list,busy:()=>!!(GF.open||WI.on||PH.on||ARR.on||window.openingOn)});window.village={")
open(d+'/index.html','w').write(s)
