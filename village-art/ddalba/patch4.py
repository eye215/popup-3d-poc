# fruit footprints and seeing other people, dressed as they dressed themselves, on top of patch3's output
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="dress-5.js"></script>','<script src="dress-6.js"></script><script src="steps-3.js"></script><script src="relay-2.js"></script><script src="together-3.js"></script>')
__import__('os').replace(d+'/dress-5.js',d+'/dress-6.js')
r("max(0.,cos(ph)*sd)","max(0.,-cos(ph)*sd)") # lift the foot that swings forward, not the one pushing back
# --- other people: one model near, a light one far away, each drawn with its own clothes
r("chBraid=load('ChHair3',1),","chBraid=load('ChHair3',61),pals=[load('ChBody',60),load('ChFar',60)],palLook=[[],[]],")
r("let shown=()=>true;","""function pal(o,e){const far=S.view==='top'||hypot(o.x-e[0],o.z-e[2])>30?1:0,b=pals[far],l=o.look,am=o.m||0,hop=o.g===2?abs(sin((o.gt||0)*7))*.16*(o.gk||0):0,y=level(o.x,o.z)+abs(cos(o.walk))*.05*am+hop,t=sin(o.walk)*.035*min(am,1);
  palLook[far][b.k]=l;put(b,o.x,y,o.z,o.face,1,t);limbs(b,o,o.walk);const h=(far?[chLongFar,chHairFar,chLongFar]:[chLong,chHair,chBraid])[l.hair];put(h,o.x,y,o.z,o.face,1,t,DR.hue(l));limbs(h,o,o.walk)}
const wearIt=q=>{const V=(k,v)=>gl.uniform3fv(mesh.u[k],v);V('mSkin',q.skin);V('mEye',q.eye);V('mTop',q.top);V('mTink',q.tink);V('mSkirt',q.skirt);V('mSink',q.sink);V('mAcc',q.acc);V('mShoe',q.shoe);gl.uniform2fv(mesh.u.mPat,q.pat)};
/* one draw per person: the clothes are uniforms, so point the instance attributes at that person and draw one */
const drawPals=()=>pals.forEach((m,f)=>{if(!m.k)return;gl.bindVertexArray(m.v);gl.bindBuffer(gl.ARRAY_BUFFER,m.b);for(let i=0;i<m.k;i++){for(let k=0;k<5;k++)gl.vertexAttribPointer(3+k,4,gl.FLOAT,false,80,i*80+k*16);wearIt(DR.paint(palLook[f][i]));M.calls++;gl.drawElementsInstanced(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0,1);tris+=m.n/3}});
let shown=()=>true;""")
r("  if(!SM.hideMe()){person(S,","  if(!DR.on)for(const o of WE.list)if(seen(o.x,o.z,2)){pal(o,e);const lv=level(o.x,o.z);shade(o.x,o.z,.8,lv+(lv>.2?.07:0))}\n  if(!SM.hideMe()){person(S,")
r("[tree,far,...folk,bench,lamp,lampLit].forEach(upload)","[tree,far,...folk,...pals,bench,lamp,lampLit].forEach(upload)")
i=s.index("  {const q=DR.paint(),V=(k,v)");e="draw(chMe);gl.uniform1f(mesh.u.me,0)}";j=s.index(e,i)+len(e)
s=s[:i]+"  gl.uniform1f(mesh.u.me,1);wearIt(DR.paint());draw(chMe);drawPals();gl.uniform1f(mesh.u.me,0);"+s[j:]
r("for(const m of folk)m.k=0;","for(const m of folk)m.k=0;for(const m of pals)m.k=0;")
# --- footprints and the connection
r("S.orb+=dt*.12}","S.orb+=dt*.12;WE.step(dt);FP.step(dt,S,SM.held,SM.on||SM.fp>.3,WE.list)}")
r("use(mesh,vp,e,fog);if(shopOn)partsOf(true);SM.glass();","if(!top&&!DR.on)tris+=FP.draw(use,vp,e,F);use(mesh,vp,e,fog);if(shopOn)partsOf(true);SM.glass();")
r("  dotAt(S.x,S.z,13,'#fff');dotAt(S.x,S.z,9,'#a83f6c')}","  for(const o of WE.list){dotAt(o.x,o.z,11,'#fff');dotAt(o.x,o.z,7,'#8a6cc8')}dotAt(S.x,S.z,13,'#fff');dotAt(S.x,S.z,9,'#a83f6c')}")
r("+(S.n+1)+'명'","+(WE.count?'접속 '+(WE.count+1):S.n+1)+'명'")
r("const DR=window.setupDress({S,view,still});","""const DR=window.setupDress({S,view,still});
const FP=window.setupSteps({gl,prog,level,still}); // glass fruit footprints, on once a smoothie is finished
const WE=window.setupTogether({S,FP,act,pose,look:DR.pack,clean:DR.clean,away:()=>DR.on,busy:()=>SM.doing(),map:'ddalba'}); // other people who have this map open right now""")
r("window.village={","window.village={FP,WE,")
open(d+'/index.html','w').write(s)
