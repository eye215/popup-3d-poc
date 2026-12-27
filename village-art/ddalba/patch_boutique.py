# the strawberry boutique: the first house on the left when one walks in, with a button that opens the dressing room. Its model (landmark/boutique.py) comes after the map has started. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("#truck,#pbtag{","#truck,#pbtag,#bqtag{");r("#truck[hidden],#pbtag[hidden]{","#truck[hidden],#pbtag[hidden],#bqtag[hidden]{")
r("#truck,#pbtag,#tag{","#truck,#pbtag,#bqtag,#tag{")
for a in("body #near,body #wnear,body #snap,body #thanks","body #near .main,body #wnear .main,body #mi,body #snap,body #go"):r(a,a.replace("body #snap","body #snap,body #wear"))
r("body #snap{font:","body #snap,body #wear{font:");r("body #near,body #wnear,body #snap,body #prize{top:14px","body #near,body #wnear,body #snap,body #wear,body #prize{top:14px")
r("#snap{position:fixed;","#snap,#wear{position:fixed;");r("#snap[hidden]{","#snap[hidden],#wear[hidden]{");r("@media(max-height:480px){#snap{top:14px;","@media(max-height:480px){#snap,#wear{top:14px;")
# door: where the steps meet the square. The front looks at the way in and at the square
r("const PB={x:-8.9,","""const BQ={k:3.75,yaw:Math.atan2(.80,-.60),door:{x:-8.1,z:19.1},tag:document.createElement('div'),go:document.createElement('button')};{const n=.82*BQ.k;BQ.x=BQ.door.x-sin(BQ.yaw)*n;BQ.z=BQ.door.z-cos(BQ.yaw)*n}
BQ.at=(u,v)=>({x:BQ.x+cos(BQ.yaw)*u+sin(BQ.yaw)*v,z:BQ.z-sin(BQ.yaw)*u+cos(BQ.yaw)*v});BQ.tag.id='bqtag';BQ.tag.textContent='딸기 부티크';BQ.go.id='wear';BQ.go.textContent='꾸미기';BQ.tag.hidden=BQ.go.hidden=true;document.body.append(BQ.tag,BQ.go);
const PB={x:-8.9,""")
# room for it, and nobody walks through the walls
r("const posts=[","for(const l of[benches,lamps])for(let i=l.length;i--;){const c=cos(BQ.yaw),n=sin(BQ.yaw),a=l[i].x-BQ.x,b=l[i].z-BQ.z;if(abs(a*c-b*n)<.86*BQ.k+.5&&a*n+b*c>-.86*BQ.k-.5&&a*n+b*c<.86*BQ.k+6)l.splice(i,1)}\nconst posts=[...[-.57,-.19,.19,.57].flatMap(u=>[-.57,-.2,.17,.5].map(v=>({...BQ.at(u*BQ.k,v*BQ.k),r:.22*BQ.k}))),")
r("// the way in ends at the woods\n","// the way in ends at the woods\nfor(let i=trees.length;i--;){const q=trees[i],k=clamp((L.edge-q.z)/(L.edge-BQ.z),0,1);if(hypot(q.x-BQ.x,q.z-BQ.z)<5.4||q.z<L.edge+1&&abs(q.x-BQ.x*k)<3&&q.x<0&&q.z>BQ.z)trees.splice(i,1)} // nor does one hide it from the way in\n")
# the camera keeps out of it, as it keeps out of the photo booth
a=s.index("PB.eye=(e,t)=>{");b=s.index("  let p=S.pitch,d=hit(p);",a);o=s[a:b]
r(o,"""PB.eye=(e,t)=>{const D=S.dist,dir=p=>[-sin(S.yaw)*cos(p),sin(p),-cos(S.yaw)*cos(p)],
  box=(p,q,B,h)=>{const c=cos(q.yaw),s=sin(q.yaw),v=dir(p),x=t[0]-q.x,z=t[2]-q.z,o=[x*c-z*s,h,x*s+z*c],v1=v[1]+(t[1]-h)/D,w=[v[0]*c-v[2]*s,v1,v[0]*s+v[2]*c];let a=0,b=D;for(let i=0;i<3;i++){const m=i===1?0:-B[i],k=1/(w[i]||1e-9),u=(m-o[i])*k,g=(B[i]-o[i])*k;a=max(a,min(u,g));b=min(b,max(u,g))}return a<b?a:D},
  hit=p=>min(box(p,PB,[1.2*PB.k+.2,3.4*PB.k+.35,1.1*PB.k+.2],1.1),BQ.m?box(p,BQ,[.80*BQ.k+.2,1.9*BQ.k+.2,.80*BQ.k+.2],1.1):D);
""")
r("  shade(PB.x,PB.z,2.5);","  shade(PB.x,PB.z,2.5);if(BQ.m)for(const u of[-.4,.4])for(const v of[-.4,.4]){const q=BQ.at(u*BQ.k,v*BQ.k);shade(q.x,q.z,.72*BQ.k)}")
# the name over the roof, and the button at the door; at the booth and at the truck their own buttons stay
r("near=ok&&q<5.2&&q<hypot(S.x-TK.x,S.z-TK.z),show=ok&&!near&&","dq=hypot(S.x-BQ.door.x,S.z-BQ.door.z),shopping=ok&&!!BQ.m&&dq<4.6&&dq<q,near=ok&&!shopping&&q<5.2&&q<hypot(S.x-TK.x,S.z-TK.z),show=ok&&!near&&")
r("TK.quiet=near;PB.tag.hidden=!show;","""TK.quiet=near||shopping;{const p=BQ.at(0,.3*BQ.k),y=1.98*BQ.k,W=vp[3]*p.x+vp[7]*y+vp[11]*p.z+vp[15],X=(vp[0]*p.x+vp[4]*y+vp[8]*p.z+vp[12])/W,Y=(vp[1]*p.x+vp[5]*y+vp[9]*p.z+vp[13])/W,on=ok&&!!BQ.m&&!shopping&&W>1&&abs(X)<.95&&abs(Y)<.95&&dq<18;BQ.tag.hidden=!on;if(on)BQ.tag.style.transform=`translate(-50%,-50%) translate(${(X+1)*50}vw,${(1-Y)*innerHeight/2}px)`;if(BQ.go.hidden===shopping)BQ.go.hidden=!shopping;if(shopping){const e=$('quest'),b=e&&!e.hidden&&e.getBoundingClientRect(),v=b&&b.height&&innerHeight>480?b.bottom+8+'px':'';if(BQ.go.style.top!==v)BQ.go.style.top=v}}
PB.tag.hidden=!show;""")
r("$('hr').onclick=()=>{fold();DR.open()};","$('hr').onclick=BQ_open=()=>{fold();DR.open()};");r("let FW=null,SKY=null;","BQ.go.onclick=BQ_open;let FW=null,SKY=null;");r("const BQ={k:3.75","let BQ_open;const BQ={k:3.75")
# drawn like the plane, with a picture of its own
r("if(AP.on&&seen(-8,AP.z,16)){","if(BQ.m&&!room&&seen(BQ.x,BQ.z,7)){gl.uniform1f(mesh.u.gloss,.10);gl.bindTexture(gl.TEXTURE_2D,BQ.t);gl.disable(gl.CULL_FACE);draw(BQ.m);gl.enable(gl.CULL_FACE);gl.bindTexture(gl.TEXTURE_2D,chTex)}if(AP.on&&seen(-8,AP.z,16)){")
r("requestAnimationFrame(loop);window.setupTest","""requestAnimationFrame(loop);if(!studio){const im=new Image,js=document.createElement('script');im.onload=()=>{js.onload=()=>{const m=load('Boutique',1);put(m,BQ.x,0,BQ.z,BQ.yaw,BQ.k);upload(m);BQ.t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,BQ.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.bindTexture(gl.TEXTURE_2D,chTex);BQ.m=m};js.src='boutique-1.js';document.head.append(js)};im.src='boutique-1.webp'}window.setupTest""")
r("window.village={","window.village={boutique:BQ,")
# the map
r("tile(PB.x,PB.z,PB.yaw,3.2,3,'#e0487c','#ffd9e6');","tile(PB.x,PB.z,PB.yaw,3.2,3,'#e0487c','#ffd9e6');tile(BQ.x,BQ.z,BQ.yaw,5.4,5.4,'#c81e4a','#fff6f4');")
r("['포토부스',PB.x+1,PB.z+5.200]","['포토부스',PB.x+7.2,PB.z+1],['부티크',BQ.x-1,BQ.z+5.6]")
open(d+'/index.html','w').write(s)
