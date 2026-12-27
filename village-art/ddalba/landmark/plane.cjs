// The landed plane: the intro film's own plane (public/jjim/minigames/smoothie-experience/plane.js), with fewer triangles and
// everything on one small picture, plus wheels, an open door, stairs and a carpet for standing on the ground.
// python3 -m http.server 8125 -d public, then: node village-art/ddalba/landmark/plane.cjs
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const U='http://127.0.0.1:8125/',X='jjim/minigames/smoothie-experience/';
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/plane.js*',async r=>{const q=await r.fetch();let t=await q.text();const sw=(a,c)=>{if(!t.includes(a))throw Error('plane.js changed: '+a);t=t.split(a).join(c)};
  sw('N = 110, M = 56','N = 60, M = 32');sw('M = 28)','M = 9)');sw('n: [0, 0, 1] }], 10)','n: [0, 0, 1] }], 6)');sw('[.38, .188], [.2, .18], [.2, 0]','[.38, .188], [.12, .18], [.12, 0]');sw('p: [.32, .1, 0]','p: [.30, .235, 0]');sw(', 44)',', 22)');await r.fulfill({response:q,body:t})});
await p.goto(U+X+'index.html',{waitUntil:'domcontentloaded'});
const out=await p.evaluate(async base=>{await document.fonts.ready;const{createPlane}=await import(base+'plane.js?v=op-9'),{THREE}=await import(base+'kit.js?v=op-9');
 const S=3.4,H=3.2,DOOR=2.24,PO=[],NO=[],CO=[],UV=[],IX=[],W=2048,HH=1280,at=document.createElement('canvas');at.width=W;at.height=HH;const g=at.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#FFFDFB';g.fillRect(0,0,W,HH);
 const push=(geo,mat,col,uv)=>{const G=geo.index?geo:geo,P=G.attributes.position,N=G.attributes.normal,o=PO.length/3,v=new THREE.Vector3,nm=new THREE.Matrix3().getNormalMatrix(mat);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(mat);PO.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();NO.push(v.x,v.y,v.z);CO.push(...col);uv?UV.push(...uv(i)):UV.push(-1,-1)}
  const I=G.index?[...G.index.array]:[...Array(P.count).keys()];for(const i of I)IX.push(o+i)};
 const rgb=c=>{const q=new THREE.Color(c).getHex(THREE.SRGBColorSpace);return[q>>16,q>>8&255,q&255]};
 // plane units to ground units: the front door stands at x 0
 const M=new THREE.Matrix4().makeTranslation(-DOOR*S,H,0).multiply(new THREE.Matrix4().makeScale(S,S,S)),pl=createPlane().root;pl.updateMatrixWorld(true);
 pl.traverse(o=>{if(!o.isMesh)return;for(let q=o;q;q=q.parent)if(!q.visible)return;const m=new THREE.Matrix4().multiplyMatrices(M,o.matrixWorld),map=o.material.map,A=o.geometry.attributes.uv;
  if(!map)return push(o.geometry,m,rgb(o.material.color));const big=map.image.width>1000,r=big?[0,0,W,1024]:[0,1028,204,252];g.drawImage(map.image,...r);
  push(o.geometry,m,[255,255,255],i=>[(r[0]+1+A.getX(i)*(r[2]-2))/W,1-(r[1]+1+(1-A.getY(i))*(r[3]-2))/HH])});
 // ---- on the ground ----
 const I4=new THREE.Matrix4,T=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z),box=(x,y,z,a,b,c,col)=>push(new THREE.BoxGeometry(a,b,c),T(x,y,z),col),rose=rgb('#C98391'),deep=rgb('#8E4A5C'),gold=rgb('#E6CFAE'),pearl=rgb('#FBF7F4'),dark=rgb('#4A4356'),carpet=rgb('#E08FA3');
 const cyl=(r0,r1,l,n,m,col)=>push(new THREE.CylinderGeometry(r0,r1,l,n),m,col),rx=a=>new THREE.Matrix4().makeRotationX(a);
 const wheel=(x,z,r,w)=>{cyl(r,r,w,20,T(x,r-.05,z).multiply(rx(Math.PI/2)),dark);cyl(r*.52,r*.52,w+.03,16,T(x,r-.05,z).multiply(rx(Math.PI/2)),gold)},leg=(x,z,top,r)=>cyl(.1,.1,top-r+.05,10,T(x,(top+r-.05)/2,z),pearl);
 for(const s of[-.24,.24])wheel(1.15,s,.36,.2);leg(1.15,0,1.95,.36);cyl(.07,.07,.5,8,T(1.15,.31,0).multiply(rx(Math.PI/2)),pearl);
 for(const s of[-1,1]){for(const d of[-.27,.27])wheel(-7.4,s*1.75+d,.46,.24);leg(-7.4,s*1.75,2.5,.46);cyl(.08,.08,.56,8,T(-7.4,.41,s*1.75).multiply(rx(Math.PI/2)),pearl)}
 // the open door, on the side of the path (-z): a panel that follows the hull
 const patch=(x0,x1,a0,a1,r,col)=>{const n=12,q=[],ix=[];for(const x of[x0,x1])for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;q.push(x,H+Math.cos(a)*r,-Math.sin(a)*r)}for(let i=0;i<n;i++)ix.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2);const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(q,3));e.setIndex(ix);e.computeVertexNormals();const nn=e.attributes.normal;for(let i=0;i<nn.count;i++){const a=a0+(a1-a0)*(i%(n+1))/n;nn.setXYZ(i,0,Math.cos(a),-Math.sin(a))}push(e,I4,col)};
 const R=.47*S,a0=.98,a1=2.06;patch(-.58,.58,a0-.05,a1+.04,R+.012,gold);patch(-.5,.5,a0,a1,R+.024,rgb('#FFE9C9'));patch(-.5,.5,a0,a0+.12,R+.03,rgb('#F3CFA8'));
 patch(.6,1.62,a0-.02,a1+.02,R+.10,pearl);patch(.6,1.62,a1-.10,a1-.04,R+.108,gold); // the door itself, slid forward along the hull
 // stairs from the sill down to the carpet
 const sill=H+Math.cos(a1)*R,z0=-Math.sin(a1)*R-.02,n=9,run=.36,dy=sill/n;box(0,sill-.05,z0-.3,1.5,.1,.62,rose);
 for(let i=1;i<n;i++){const y=sill-dy*i,z=z0-.6-run*(i-.5);box(0,y-.05,z,1.3,.1,run+.03,rose);box(0,y-dy/2-.05,z+run/2,1.3,dy,.04,pearl);box(0,y-.02,z-run/2+.02,1.32,.07,.05,gold)}
 const zb=z0-.6-run*(n-1),bar=(x,y0,za,y1,zb,r,col)=>{const l=Math.hypot(y1-y0,zb-za);cyl(r,r,l,8,T(x,(y0+y1)/2,(za+zb)/2).multiply(rx(Math.atan2(zb-za,y1-y0))),col)};
 for(const s of[-1,1]){const x=s*.72;bar(x,sill-.12,z0-.6,.02,zb,.075,pearl);bar(x,sill+.85,z0-.6,.9+.02,zb,.045,gold);bar(x,sill+.85,z0-.02,sill+.85,z0-.6,.045,gold);for(const k of[0,.5,1])bar(x,sill*(1-k)-.05,z0-.6+(zb-z0+.6)*k,sill*(1-k)+.87,z0-.6+(zb-z0+.6)*k,.035,gold)}
 for(const s of[-1,1])bar(s*.55,0,z0-.45,sill,z0-.45,.06,pearl);
 const flat=(x0,x1,za,zc,y,col)=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute([x0,y,za,x1,y,za,x0,y,zc,x1,y,zc],3));e.setAttribute('normal',new THREE.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));e.setIndex([0,2,1,1,2,3]);push(e,I4,col)};
 const cut=[PO.length/3,IX.length]; // the carpet is a model of its own: it stays when the plane steps out of the camera's way
 flat(-1.25,1.25,-9.9,zb+.1,.014,gold);flat(-1.13,1.13,-9.8,zb+.1,.02,carpet);
 const b64=a=>{const u=new Uint8Array(a.buffer);let t='';for(let i=0;i<u.length;i++)t+=String.fromCharCode(u[i]);return btoa(t)},n4=[],c4=[];for(let i=0;i<PO.length/3;i++){n4.push(...NO.slice(i*3,i*3+3).map(v=>Math.round(v*127)),0);c4.push(...CO.slice(i*3,i*3+3),255)}
 const nv=cut[0],ni=cut[1],pack=(a,z,i,ie)=>({p:b64(new Float32Array(PO.slice(a*3,z*3))),n:b64(new Int8Array(n4.slice(a*4,z*4))),c:b64(new Uint8Array(c4.slice(a*4,z*4))),u:b64(new Float32Array(UV.slice(a*2,z*2))),i:b64(new Uint16Array(IX.slice(i,ie).map(v=>v-a)))});
 return{info:[PO.length/3,IX.length/3,sill,z0,zb],pic:at.toDataURL('image/webp',.86),m:pack(0,nv,0,ni),k:pack(nv,PO.length/3,ni,IX.length)}},U+X);
const f=path.join(__dirname,'../../../public/village-ddalba/plane-2.js');fs.writeFileSync(f,'window.MODELS.Plane='+JSON.stringify(out.m)+';window.MODELS.Carpet='+JSON.stringify(out.k)+';window.PLANE_TEX="'+out.pic+'";\n');console.log(out.info,fs.statSync(f).size>>10,'KB');if(process.argv[2])fs.writeFileSync(process.argv[2],Buffer.from(out.pic.split(',')[1],'base64'));await b.close()})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
