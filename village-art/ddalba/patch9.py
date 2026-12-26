# the real product on the fountain, and the delivery truck on the plaza
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="village-4.js"></script>','<script src="village-4.js"></script><script src="jar-1.js"></script><script src="truck-1.js"></script>')
i=s.index("for(const k of['Jar','Cream'])rework");s=s[:i]+s[s.index("\n",i)+1:]
r("['Jar',10,.3],['Lid',0,.3],['Cream',10,.5]","['Jar',9,.22],['JarText',3,0],['Lid',9,.2],['Cream',9,.4]")
# the truck: x is along its side, the parcels lie on +z; spots are solid
r("two:k==='Flowers'}});","two:k==='Flowers'}});\nconst TK={x:-13.4,z:9.6,yaw:Math.atan2(13.4,-9.6),on:true,at:(u,v)=>({x:TK.x+cos(TK.yaw)*u+sin(TK.yaw)*v,z:TK.z-sin(TK.yaw)*u+cos(TK.yaw)*v}),tag:document.createElement('div')};TK.tag.id='truck';TK.tag.textContent='올리브영 차 왔어요';TK.tag.hidden=true;document.body.append(TK.tag);\nfor(const k of['OyTruck','OyGifts']){const m=load(k,1);put(m,TK.x,0,TK.z,TK.yaw,1);upload(m);parts.push({m,mode:9,g:.16,two:true,truck:k==='OyTruck'})}")
r("const posts=[...lamps","for(const l of[benches,lamps])for(let i=l.length;i--;)if(hypot(l[i].x-TK.x,l[i].z-TK.z)<5.2)l.splice(i,1);\nconst posts=[...[-2.5,-1.25,0,1.25,2.5].map(u=>({...TK.at(u,0),r:1.35})),...[[-3.1,2.2,.5],[-2.1,2.75,.6],[-1,2.35,.6],[-1.55,3.55,.4],[-2.9,3.35,.4],[.55,2.75,.45],[1.05,3.75,.35],[1.5,2.35,.55],[2.55,2.6,.6],[1.85,3.4,.5],[3.35,3.3,.4]].map(([u,v,r])=>({...TK.at(u,v),r})),...lamps")
r("posts.some(p=>abs(p.x-ax)<1&&abs(p.z-az)<1&&","posts.some(p=>hypot(p.x-ax,p.z-az)<max(1.2,p.r+.6)&&")
r("  for(const b of benches)if(seen(b.x,b.z,2))","  TK.on=![-2,0,2].some(u=>blocks(TK.at(u,0),1.5));for(const u of[-2,0,2]){const q=TK.at(u,0);shade(q.x,q.z,3.1)}\n  {const x=TK.x,y=4.6,z=TK.z,cw=vp[3]*x+vp[7]*y+vp[11]*z+vp[15],cx=(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/cw,cy=(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/cw,show=TK.on&&!top&&S.view==='walk'&&!DR.on&&!SM.on&&cw>1&&abs(cx)<.95&&abs(cy)<.95&&hypot(S.x-x,S.z-z)<14;TK.tag.hidden=!show;if(show)TK.tag.style.transform=`translate(-50%,-50%) translate(${(cx+1)*50}vw,${(1-cy)*innerHeight/2}px)`}\n  for(const b of benches)if(seen(b.x,b.z,2))")
r("  for(const p of parts){","  for(const p of parts){if(p.truck&&!TK.on)continue;")
r("#map{z-index:4;","#truck{position:fixed;left:0;top:0;padding:7px 14px;border-radius:99px;background:#fffafcee;color:#7a2f50;font-weight:700;font-size:14px;white-space:nowrap;pointer-events:none;box-shadow:0 2px 8px #a0406033}#truck[hidden]{display:none}\n#map{z-index:4;")
open(d+'/index.html','w').write(s)
