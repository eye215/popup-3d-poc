# the landed LANEIGE plane behind the end of the path; visitors step off it and start there
d='w/make';s=open(d+'/index.html').read()
def r(a,b):
    global s; assert s.count(a)==1,(s.count(a),a[:110]); s=s.replace(a,b)
r('<script src="truck-1.js"></script>','<script src="truck-1.js"></script><script src="plane-2.js"></script>')
# x 0 of the plane is its front door, the nose points to +x, stairs and carpet run to the path
r("const TK={","const AP={z:42,on:true,m:load('Plane',1),t:gl.createTexture()};put(AP.m,0,0,AP.z,0,1);upload(AP.m);AP.c=load('Carpet',1);put(AP.c,0,0,AP.z,0,1);upload(AP.c);\ngl.bindTexture(gl.TEXTURE_2D,AP.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,250,248,255]));{const im=new Image;im.onload=()=>{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,AP.t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4)};im.src=PLANE_TEX}\nconst TK={")
# the woods make room: no tree in the hull, under the wings or on the stairs; the four that closed the path stand behind the plane
r(" // the way in ends at the woods"," // the way in ends at the woods\ntrees.slice(-4).forEach((t,i)=>{t.x=[-17,-9.5,1.5,8][i];t.z=AP.z+[9.5,12,9,11.5][i]});for(let i=trees.length-4;i--;){const{x,z}=trees[i];if(x<7&&x>-23.5&&abs(z-AP.z)<3.6||x>-15.5&&x<-1&&abs(z-AP.z)<13.5||abs(x)<6&&z>33&&z<AP.z||trees.slice(-4).some(t=>hypot(t.x-x,t.z-z)<3.4))trees.splice(i,1)}")
# the carpet can be walked on, up to the stairs
r("o.z=clamp(o.z,-L.edge,L.edge)}","if(o.z>L.edge&&abs(o.x)<2){o.x=clamp(o.x,-1.1,1.1);o.z=min(o.z,AP.z-5.5)}else o.z=clamp(o.z,-L.edge,L.edge)}")
r("  TK.on=!","  AP.on=![-18,-15,-12,-9,-6,-3,0,3].some(x=>blocks({x,z:AP.z},2.4));if(AP.on)for(const[x,z,q]of[[-17,0,2],[-13.5,0,3],[-10,0,3.4],[-6.5,0,3.4],[-3,0,3.4],[.5,0,3.2],[3,0,2.2],[-6,-4,3],[-8,-7,2.4],[-6,4,3],[-8,7,2.4],[0,-3,1.4]])shade(x,AP.z+z,q);\n  TK.on=!")
r("  SM.opaque();gl.uniform1i(mesh.u.mode,0);","  gl.uniform1i(mesh.u.mode,7);gl.uniform1f(mesh.u.gloss,0);draw(AP.c);if(AP.on&&seen(-8,AP.z,16)){gl.uniform1f(mesh.u.gloss,.22);gl.bindTexture(gl.TEXTURE_2D,AP.t);gl.disable(gl.CULL_FACE);draw(AP.m);gl.enable(gl.CULL_FACE);gl.bindTexture(gl.TEXTURE_2D,chTex)}\n  SM.opaque();gl.uniform1i(mesh.u.mode,0);")
# start at the end of the path. Dressed: a wave in front of the plane, then the view turns to the village
r("const at0=toWorld(0,12.8);","const at0=[(Math.random()-.5)*2,28];");r("face:shop.yaw+PI,yaw:shop.yaw+PI,pitch:.2","face:PI,yaw:PI,pitch:.2")
r("function step(dt){S.time+=dt;","let land=0;const landing=(dt,go)=>{if(!land||DR.on)return;if(land===1){if(still){land=0;return}S.yaw=0;S.face=PI;S.pitch=.1;act(S,1,1.7);land=2;lastDrag=-9}land+=dt;if(go||lastDrag>0&&S.time-lastDrag<.1||S.view!=='walk'){land=0;return}const k=clamp((land-4.4)/2,0,1),q=k*k*(3-2*k);S.yaw=PI*q;S.pitch=.1+.1*q;if(k===1)land=0};\nfunction step(dt){S.time+=dt;")
r("  if(l>.12){if(basis===null)basis=S.yaw;","  landing(dt,l>.12);S.land=land>0;if(l>.12){if(basis===null)basis=S.yaw;")
r("if(!d&&!GF.arrive())DR.open(true);","if(!d&&!GF.arrive()){DR.open(true);land=1}")
r('act,picture,still});window.village.GF','act,picture,still,landGift:()=>{land=1}});window.village.GF')
r('function loop(t){','function loop(t){if(GF.unwrapping){last=t;requestAnimationFrame(loop);return}')
# the map picture reaches down to the plane
r("const r=36;P=ortho","const r=as<1?36:47;P=ortho");r("e=[0,150,0];t=[0,0,0];up=[0,0,-1]","e=[0,150,8];t=[0,0,8];up=[0,0,-1]")
open(d+'/index.html','w').write(s)
