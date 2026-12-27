// The map's round plane for the intro film: taken out of plump.js as it is, without stairs and wheels and with its door shut, into
// public/jjim/minigames/smoothie-experience/plane-map.js. Run it again when the plane in plump.js changes, and raise its number in sky.js.
// python3 -m http.server 8125 -d public, then: node village-art/ddalba/landmark/film-plane.cjs
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),U=`http://127.0.0.1:${process.env.PORT||8125}/`;
(async()=>{const b=await chromium.launch(),m=await b.newPage();await m.routeWebSocket(/.*/,()=>{});let err='';
await m.route(/plump-\d+\.js/,async q=>{const a=await q.fetch();let s=await a.text();const cut=(x,y,put='')=>{const i=s.indexOf(x),j=s.indexOf(y,i);if(i<0||j<0)err='plump.js changed: '+x;s=s.slice(0,i)+put+s.slice(j)};
cut('/* fat little wheels */','/* the lettering of the old');cut('door(0,1.36','/* wings and tail','door(0,1.36,.66,1.24,CREAM,.02,.34);door(0,1.36,.58,1.14,WHITE,.05,.28);pane(0,1.18,.22,.26,CREAM,.075,.03,.9);pane(0,1.18,.15,.18,glow,.10,.02,.9);\n');await q.fulfill({response:a,body:s})});
await m.goto(U+'village-ddalba/?intro=0',{waitUntil:'domcontentloaded',timeout:60000});await m.waitForFunction(()=>typeof MODELS!=='undefined'&&!!MODELS.Plane,null,{timeout:60000});if(err)throw Error(err);
const pj=fs.readFileSync(path.join(__dirname,'../../../public/village-ddalba/plane-2.js'),'utf8'),pic=pj.match(/data:image\/[a-z]+;base64,[A-Za-z0-9+/=]+/)[0];
const g=await m.evaluate(async pic=>{const P=MODELS.Plane,p=new Float32Array(P.p),n=new Int8Array(P.n),c=new Uint8Array(P.c),u=new Float32Array(P.u),ix=new Uint16Array(P.i),N=p.length/3,K=2.85,ns=n.length/N,cs=c.length/N;
const b64=a=>{const v=new Uint8Array(a.buffer);let s='';for(let i=0;i<v.length;i+=32768)s+=String.fromCharCode(...v.subarray(i,i+32768));return btoa(s)};
const im=new Image;im.src=pic;await im.decode();const X=1040,Y=120,W=624,H=148,cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.getContext('2d').drawImage(im,X,Y,W,H,0,0,W,H); // only the lettering of the picture
const pos=new Int16Array(N*3),nor=new Int8Array(N*3),col=new Uint8Array(N*3),uv=[],mid=[-4.8,3.42,.52],first=[...Array(N).keys()].findIndex(i=>u[i*2]>=0);
for(let i=0;i<N;i++){for(let k=0;k<3;k++){pos[i*3+k]=Math.round((p[i*3+k]-mid[k])/K*8000);nor[i*3+k]=n[i*ns+k]}
const r=c[i*cs]/255,g=c[i*cs+1]/255,b=c[i*cs+2]/255,w=Math.min(1,(r-g)*2.2)*.42*(b>g?1:0);[r+(1-r)*w,g+(.86-g)*w,b+(.88-b)*w].forEach((v,k)=>col[i*3+k]=Math.round(v*255)); // the film's light is stronger than the map's: its pinks start paler
if(i>=first)uv.push(+((u[i*2]*2048-X)/W).toFixed(4),+(1-((1-u[i*2+1])*1280-Y)/H).toFixed(4))}
const a=[],l=[];for(let t=0;t<ix.length;t+=3)(ix[t]>=first?l:a).push(ix[t],ix[t+1],ix[t+2]);
return{first,p:b64(pos),n:b64(nor),c:b64(col),i:b64(new Uint16Array(a)),l:b64(new Uint16Array(l)),uv,pic:cv.toDataURL('image/webp',.95)}},pic);await b.close();
const out=path.join(__dirname,'../../../public/jjim/minigames/smoothie-experience/plane-map.js');
fs.writeFileSync(out,`// The plane that stands on the map, for the film that opens the map. Made by village-art/ddalba/landmark/film-plane.cjs; same use as plane.js. Nose at +x.
import { THREE, lerp } from './kit.js?v=op-10';
const D = ${JSON.stringify(g)};
const by = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
const im = new Image(); im.src = D.pic; await im.decode();

export function createPlane() {
  const root = new THREE.Group(), pos = Float32Array.from(new Int16Array(by(D.p)), v => v / 8000), nor = Float32Array.from(new Int8Array(by(D.n)), v => v / 127), c = new Uint8Array(by(D.c)), col = new Float32Array(c.length), k = new THREE.Color(), uv = new Float32Array(pos.length / 3 * 2); uv.set(D.uv, D.first * 2);
  for (let i = 0; i < c.length; i += 3) k.setRGB(c[i] / 255, c[i + 1] / 255, c[i + 2] / 255, THREE.SRGBColorSpace).toArray(col, i);
  const add = (g, m, to = root) => { const o = new THREE.Mesh(g, m); to.add(o); return o; };
  const soft = o => new THREE.MeshPhysicalMaterial({ roughness: .42, clearcoat: .35, clearcoatRoughness: .3, side: THREE.DoubleSide, ...o });
  const part = i => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(by(i)), 1)); return g; };
  add(part(D.i), soft({ vertexColors: true }));
  const map = new THREE.Texture(im); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;
  add(part(D.l), soft({ map, polygonOffset: true, polygonOffsetFactor: -2 }));
  // Belly hatch: two doors shaped like the hull itself.
  const R = 2.06 / 2.85, HX = .1, W = .55, strip = (a0, a1, r, oy = 0, oz = 0) => {
    const p = [], idx = [], n = 10; for (const x of [-.47, .47]) for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); p.push(x, -Math.cos(a) * r - oy, Math.sin(a) * r - oz); }
    for (let i = 0; i < n; i++) idx.push(i, i + n + 1, i + 1, i + 1, i + n + 1, i + n + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const hole = add(strip(-W, W, R + .018), new THREE.MeshBasicMaterial({ color: '#8E4A58', side: THREE.DoubleSide })); hole.position.x = HX; hole.visible = false;
  const pink = soft({ color: '#ffb6c4' }), doors = [1, -1].map(s => { const pivot = new THREE.Group(), y = -Math.cos(W) * R, z = s * Math.sin(W) * R; pivot.position.set(HX, y, z); root.add(pivot); add(strip(s * W, 0, R + .022, y, z), pink, pivot); pivot.visible = false; return { pivot, s }; });
  return { root, update(t, open) { hole.visible = open > .01; for (const { pivot, s } of doors) { pivot.visible = open > .01; pivot.rotation.x = -s * open * 1.75; } } };
}
`);console.log('plane-map.js',fs.statSync(out).size)})()
