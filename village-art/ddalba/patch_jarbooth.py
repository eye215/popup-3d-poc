# the cosmetics booth: left of the sled run as one walks up to it, on the snow at the edge of the square, looking at the fountain. Its model (landmark/boutique.py) comes after the map has started. The daily tower sits on the front table. Runs last
d='w/make';s=open(d+'/index.html').read()
def r(a,b,n=1):
    global s; assert s.count(a)==n,(s.count(a),a[:110]); s=s.replace(a,b)
r("let BQ_open;const BQ={","""const JB=(([a,b],along,left,k)=>{const x=a*along+b*left,z=b*along-a*left,yaw=Math.atan2(-x,-z);return{x,z,k,yaw,at:(u,v)=>({x:x+cos(yaw)*u*k+sin(yaw)*v*k,z:z-sin(yaw)*u*k+cos(yaw)*v*k}),near:(p,q,m)=>hypot(p-x,q-z)<m}})(PLAY.dir,22.6,8.4,2.5);
let BQ_open;const BQ={""")
# room for it, and nobody walks through it. The snow heaps under it sink, so that all others stay where they were
r("const posts=[","for(const l of[benches,lamps])for(let i=l.length;i--;)if(JB.near(l[i].x,l[i].z,4.2))l.splice(i,1);\nconst posts=[...[-.66,-.22,.22,.66].map(u=>({...JB.at(u,-.26),r:.36*JB.k})),{...JB.at(0,.14),r:.5*JB.k},")
r("// the way in ends at the woods\n","// the way in ends at the woods\nfor(let i=trees.length;i--;)if(JB.near(trees[i].x,trees[i].z,4.6))trees.splice(i,1);\n")
r("put(mound,x,-.06,z,a+","put(mound,x,JB.near(x,z,4)?-9:-.06,z,a+");r("put(mound,x,-.1,z,","put(mound,x,JB.near(x,z,4.4)?-9:-.1,z,")
r("BQ.m?box(p,BQ,","JB.m?box(p,JB,[1*JB.k+.2,1.55*JB.k+.2,.65*JB.k+.2],1.1):D,BQ.m?box(p,BQ,")
r("  shade(PB.x,PB.z,2.5);","  shade(PB.x,PB.z,2.5);if(JB.m){for(const u of[-.5,.5]){const q=JB.at(u,-.2);shade(q.x,q.z,.72*JB.k)}const q=JB.at(0,.2);shade(q.x,q.z,.62*JB.k)}")
r("if(PG.items&&!room){","if(JB.m&&!room&&seen(JB.x,JB.z,5)){gl.uniform1f(mesh.u.gloss,.12);gl.bindTexture(gl.TEXTURE_2D,JB.t);gl.disable(gl.CULL_FACE);draw(JB.m);lipBooth.render(P,V);gl.useProgram(mesh.p);gl.enable(gl.CULL_FACE);gl.bindTexture(gl.TEXTURE_2D,chTex)}if(PG.items&&!room){")
r("requestAnimationFrame(loop);HB.load();","""requestAnimationFrame(loop);HB.load();if(!studio){const im=new Image,js=document.createElement('script');im.onload=()=>{js.onload=()=>{const m=load('JarBooth',1);put(m,JB.x,0,JB.z,JB.yaw,JB.k);upload(m);JB.t=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,JB.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);gl.bindTexture(gl.TEXTURE_2D,chTex);JB.m=m};js.src='jarbooth-1.js';document.head.append(js)};im.src='jarbooth-1.webp'}""")
r("window.village={","window.village={jarbooth:JB,lipBooth,")
r("['부티크',BQ.x-1","['화장품 부스',JB.x-1,JB.z+4],['부티크',BQ.x-1");r("disc(PLAY.SNOW.x,PLAY.SNOW.z,1.5,'#fff');","disc(PLAY.SNOW.x,PLAY.SNOW.z,1.5,'#fff');tile(JB.x,JB.z,JB.yaw,4.6,3,'#e0487c','#fff6f4');")
r("</head>", """<script src="stack-booth-3.js"></script>
<style>
#lipStackLeader{position:fixed;top:0;left:0;pointer-events:none;white-space:nowrap;font:var(--ds-body);font-weight:700;color:var(--ds-berry-ink);background:var(--ds-milk-cream);padding:2px 10px;border-radius:var(--ds-radius-pill)}
#lipStackGo{--stack-action-bottom:146px;position:fixed;z-index:5;left:50%;transform:translateX(-50%);bottom:calc(var(--stack-action-bottom) + env(safe-area-inset-bottom));white-space:nowrap}
body:has(#sitgo:not([hidden])) #lipStackGo{bottom:calc(var(--stack-action-bottom) + env(safe-area-inset-bottom) + var(--ds-cta) + var(--ds-gap))}
@media(max-height:480px){#lipStackGo{--stack-action-bottom:20px}}
#lipStackGo[hidden],#lipStackLeader[hidden]{display:none}
#lipStackModal{width:100%;height:100%;max-width:none;max-height:none;border:0;padding:0;background:var(--ds-snow-white)}
#lipStackModal iframe{display:block;width:100%;height:100%;border:0}
</style></head>""")
r("let last=0,fc=0,ft=0;function loop(t){", """const lipBooth=setupLipBooth({JB,S,gl,prog,nickname:()=>DR.nameOk(DR.nick()),
  allowed:()=>!studio&&S.view==='walk'&&!S.land&&!DR.on&&!SM.on&&!PG.mode&&!PG.sit?.led&&!SM.winter.mode&&!GF.open&&!WI.on&&!PH.on&&!window.openingOn&&$('map').hidden,
  release:()=>{keys.clear();joy.onpointerup();pts.clear();pinch=0;basis=null;fold()}
});
let last=0,fc=0,ft=0;function loop(t){
if(lipBooth.active){WE.step(min(.05,(t-last)/1000));last=t;requestAnimationFrame(loop);return}
""")
r("  {const x=PB.x,y=4.5", "  lipBooth.update(vp);\n  {const x=PB.x,y=4.5")
open(d+'/index.html','w').write(s)
