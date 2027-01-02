import * as T from '../jjim/vendor/three.module.min.js';
import {mergeGeometries} from '../jjim/vendor/three-addons/BufferGeometryUtils.js';

const material=color=>new T.MeshStandardMaterial({color,roughness:.92,metalness:0});
const ivory=material('#fff2df'), sole=material('#fff9ec'), gold=material('#f6cf96'), pink=material('#e99cae'), berry=material('#db5272'), leaf=material('#79a567');
const lav=material('#ad86d4'), rose=material('#e9a1b3'), peach=material('#e9c4ad'), purple=material('#9c7ec5');
const sphere=new T.SphereGeometry(1,12,8);
function ball(g,mat,x,y,z,sx,sy,sz){const m=new T.Mesh(sphere,mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m;}
function tube(g,mat,points,r=.027){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));g.add(new T.Mesh(new T.TubeGeometry(c,16,r,6,false),mat));}
function lathe(g,mat,points,x,y,z,depth=1){const m=new T.Mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),24),mat);m.position.set(x,y,z);m.scale.z=depth;g.add(m);return m;}
function batch(g){
 g.updateMatrixWorld(true);const buckets=new Map();
 for(const m of g.children){if(!m.isMesh)continue;const geo=m.geometry.clone().applyMatrix4(m.matrixWorld);if(!buckets.has(m.material))buckets.set(m.material,[]);buckets.get(m.material).push(geo);}
 const result=new T.Group();for(const [mat,geos] of buckets){const merged=mergeGeometries(geos);if(merged)result.add(new T.Mesh(merged,mat));}
 return result;
}
function attach(root,bone,template,name){const group=template.clone(true);if(name)group.name=name;root.add(group);root.updateMatrixWorld(true);root.getObjectByName(bone)?.attach(group);return group;}
function shoes(x,color,style){
 const g=new T.Group();
 ball(g,ivory,x,.225,.015,.153,.115,.157);ball(g,sole,x,.052,.037,.167,.058,.225);
 ball(g,color,x,.121,.046,.164,.116,.220);
 if(style){tube(g,ivory,[[x-.12,.165,.10],[x,.225,.12],[x+.12,.165,.10]],.024);ball(g,gold,x+.085,.207,.13,.027,.021,.021);}
 return batch(g);
}
function fruit(g,x,y,z,style,size=1){
 if(style===2){ball(g,purple,x-.039*size,y,z,.056*size,.055*size,.045*size);ball(g,purple,x+.039*size,y,z,.056*size,.055*size,.045*size);ball(g,leaf,x,y+.055*size,z,.044*size,.019*size,.027*size);}
 else if(style===1){ball(g,gold,x,y,z,.072*size,.046*size,.042*size).rotation.z=.5;ball(g,ivory,x-.05*size,y-.015*size,z,.034*size,.017*size,.032*size);}
 else{ball(g,berry,x,y,z,.065*size,.075*size,.045*size);ball(g,leaf,x-.025*size,y+.063*size,z,.03*size,.022*size,.026*size).rotation.z=.55;ball(g,leaf,x+.025*size,y+.063*size,z,.03*size,.022*size,.026*size).rotation.z=-.55;}
}
// Fit to the actual visible wig/clothing surfaces in the rest pose.
// No per-frame raycasting: the resulting templates are shared between actors.
const ray=new T.Raycaster(),Z=new T.Vector3(0,0,1);
function meshes(root){const a=[];root?.traverse(o=>{if(o.isMesh)a.push(o);});return a;}
function hit(parts,origin,direction){ray.set(origin,direction);return ray.intersectObjects(parts,false)[0]?.point;}
function radial(parts,y,a){const d=new T.Vector3(Math.sin(a),0,Math.cos(a));return hit(parts,new T.Vector3(d.x*2,y,d.z*2),d.clone().negate());}
function hat(style){
 const g=new T.Group();
 // Existing bonnet style.
 lathe(g,peach,[[.61,0],[.65,.05],[.65,.13],[.61,.22],[.49,.34],[.31,.42],[.13,.46],[0,.47]],0,1.70,-.035,.86);
 lathe(g,ivory,[[.60,0],[.651,.015],[.66,.06],[.64,.12],[.60,.15]],0,1.69,-.035,.86);
 for(let i=0;i<32;i++){const a=i*Math.PI*2/32;ball(g,peach,Math.sin(a)*.646,1.755,Math.cos(a)*.555-.035,.023,.056,.023);}
 fruit(g,.30,1.84,.49,0,1.1);return batch(g);
}
function pin(root,style){
 const g=new T.Group(),a=style===1?-.85:.85;
 const parts=meshes(root.getObjectByName('ABHair')),d=new T.Vector3(Math.sin(a),0,Math.cos(a));
 const p=radial(parts,1.73,a)||radial(parts,1.77,a);
 if(!p)return g;
 fruit(g,0,0,0,style===1?0:2,.98);
 // Put the pin's back slightly inside the wig, keeping its outer surface visible.
 const item=batch(g);item.quaternion.setFromUnitVectors(Z,d);item.position.copy(p).addScaledVector(d,.012);
 const result=new T.Group();result.add(item);return result;
}
const originalPinOffsets=new Map();
export function seatOriginalPin(root,holder,profile){
 if(originalPinOffsets.has(profile)){holder.position.add(originalPinOffsets.get(profile));return;}
 root.updateMatrixWorld(true);const b=new T.Box3().setFromObject(holder),c=b.getCenter(new T.Vector3()),a=Math.atan2(c.x,c.z),d=new T.Vector3(Math.sin(a),0,Math.cos(a));
 const p=radial(meshes(root.getObjectByName('ABHair')),c.y,a)||radial(meshes(root.getObjectByName('ABHair')),1.74,a);
 if(!p)return;
 // Preserve the source pin's rotation and design; translate it onto the wig.
 const target=p.clone().addScaledVector(d,.014),local=holder.parent.worldToLocal(target),old=holder.parent.worldToLocal(c);
 const offset=local.sub(old);originalPinOffsets.set(profile,offset);holder.position.add(offset);holder.updateMatrixWorld(true);
}
function bag(root,style){
 const g=new T.Group(),c=style===1?rose:pink,parts=meshes(root.getObjectByName('ABGarment'));
 root.traverse(o=>{if(o.name==='ABHoodieSkinned'||o.name==='ABCoveredSkinLiner')parts.push(o);if(o.name==='ABDressBase')parts.push(...meshes(o));});
 const r=.019;
 const surface=(x,y,side)=>{
  const p=hit(parts,new T.Vector3(x,y,side*2),new T.Vector3(0,0,-side));
  // Fallback remains close to the torso rather than projecting a floating loop.
  let z=p? p.z:side*Math.sqrt(Math.max(.012,.27*.27-x*x))*(side>0?.87:.82);
  // The strap passes beneath the hood/drawstrings instead of looping over
  // their raised shapes. It can be naturally occluded by those parts.
  if(y>.78){const limit=side>0?.265:.205;z=side*Math.min(Math.abs(z),limit);}

  return [x,y,z+side*(r*1.07)];
 };
 const front=[],back=[];
 for(let i=0;i<=12;i++){const t=i/12,x=-.19+.41*t,y=.94-.40*t;front.push(surface(x,y,1));back.push(surface(x,y,-1));}
 const start=front[0],end=back[0],shoulder=[];
 for(let i=1;i<6;i++){const t=i/6,z=T.MathUtils.lerp(start[2],end[2],t),p=hit(parts,new T.Vector3(-.19,1.17,z),new T.Vector3(0,-1,0));shoulder.push([-.19,p?Math.min(1.05,p.y+r*.65):.95,z]);}
 // Wrap the rear strap round the waist at contact with the fitted garment.
 const wrap=[],y=.54;
 const a0=Math.atan2(back.at(-1)[0],back.at(-1)[2]),a1=Math.atan2(front.at(-1)[0],front.at(-1)[2]);
 for(let i=1;i<10;i++){const a=T.MathUtils.lerp(a0,a1,i/10),p=radial(parts,y,a);if(p){const radius=Math.min(.32,Math.hypot(p.x,p.z))+r*.9;wrap.push([Math.sin(a)*radius,y,Math.cos(a)*radius]);}}
 const base=front.at(-1),center=new T.Vector3(base[0]+.015,base[1]-.07,base[2]+.057);
 const pouch=new T.Group();
 ball(pouch,c,0,0,0,style===1?.165:.148,.128,.075);
 if(style===1){ball(pouch,c,-.065,.05,.025,.102,.08,.06);ball(pouch,c,.065,.05,.025,.102,.08,.06);}
 ball(pouch,ivory,0,.01,.075,.064,.017,.008);
 fruit(pouch,.075,.09,.065,style,.55);
 g.add(...pouch.children.map(o=>{o.position.add(center);return o;}));
 let path=[...front.slice().reverse(),...shoulder,...back,...wrap,[center.x+.085,center.y+.07,center.z]];
 // Smooth across individual cloth folds; avoid sharp knots from point samples.
 for(let pass=0;pass<3;pass++)path=path.map((p,i)=>i===0||i===path.length-1?p:p.map((v,k)=>.62*v+.19*(path[i-1][k]+path[i+1][k])));

 // A continuous strap follows the garment; no large loop sticking out.
 g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p))),36,r,6,false),ivory));
 return batch(g);
}
function skirt(style){
 const g=new T.Group(),mat=[rose,lav,ivory][style-1]||rose;
 lathe(g,mat,[[.43,0],[.44,.025],[.40,.09],[.30,.23],[.22,.32],[.21,.36]],0,.19,.025,.8);
 lathe(g,mat,[[.215,0],[.22,.025],[.21,.045]],0,.50,.025,.83);
 return batch(g);
}
// Expose only reproducible combinations; geometries shared across every NPC.
const shoesT=[lav,rose].map((c,i)=>[shoes(.145,c,i),shoes(-.145,c,i)]);
const bonnet=hat(0),bagCache=new Map(),pinCache=new Map(),skirts=[null,skirt(1),skirt(2),skirt(3)];
// Inner knit layer seals the open shoulder/back seams of the standalone hoodie.
// The uploaded hoodie remains the visible outer garment.
// Keep the existing white base on the overall outfit; make underlayer
// and shoulder coverage match the chosen hoodie, rather than show white patches.
export const OUTFITS=[
 {name:'흰 상의 + 보라 멜빵',dress:true,liner:'#fff2df'},
 {name:'크림 후드 + 핑크 치마',hoodie:'#ffffff',liner:'#fff2df',skirt:1},
 {name:'핑크 후드 + 라벤더 치마',hoodie:'#e99cae',liner:'#e99cae',skirt:2},
 {name:'라벤더 후드 + 크림 치마',hoodie:'#ad86d4',liner:'#ad86d4',skirt:3},
 {name:'핑크 상의 + 보라 멜빵',dress:true,liner:'#e99cae'}
];
const layers=OUTFITS.map(o=>{const mat=material(o.liner),g=new T.Group();
 ball(g,mat,0,.793,.015,.311,.240,.255);
 const shoulder=[1,-1].map(sign=>{const g=new T.Group();ball(g,mat,sign*.275,.773,.015,.183,.155,.187).rotation.z=sign*.48;return batch(g);});
 return {base:batch(g),shoulder};
});
export function addAccessories(root,{shoe,head,bag:bagId,outfit,hair},{separatedPin=false,profile="balanced"}={}){
 const set=OUTFITS[outfit],layer=layers[outfit];
 if(set.dress){attach(root,'Chest',layer.base,'ABDressBase');attach(root,'LeftUpperArm',layer.shoulder[0]);attach(root,'RightUpperArm',layer.shoulder[1]);}
 attach(root,'LeftFoot',shoesT[shoe][0]);attach(root,'RightFoot',shoesT[shoe][1]);
 root.updateMatrixWorld(true);
 if(!separatedPin){if(head===0)attach(root,'Head',bonnet);else{const key=profile+':'+hair+':'+head;if(!pinCache.has(key))pinCache.set(key,pin(root,head));attach(root,'Head',pinCache.get(key));}}
 const bagKey=profile+':'+(set.dress?'dress':'hoodie')+':'+bagId;if(!bagCache.has(bagKey))bagCache.set(bagKey,bag(root,bagId));attach(root,'Chest',bagCache.get(bagKey));
 if(set.skirt)attach(root,'Hips',skirts[set.skirt]);
}
// Fill the visible gaps between raw hair locks with a scalp-shaped inner wig.
// Restrict to the back/crown; never cover the eyes, cheeks or mouth.
export function addHairLiner(root,look){
 const body=root.getObjectByName('Chibi_CommonBody');if(!body?.geometry)return;
 root.updateMatrixWorld(true);const geo=body.geometry,p=geo.attributes.position,n=geo.attributes.normal,idx=geo.index;
 const pos=[],norm=[],v=new T.Vector3(),normal=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(body.matrixWorld);
 const verts=[new T.Vector3(),new T.Vector3(),new T.Vector3()];
 const count=idx?idx.count:p.count;
 for(let i=0;i<count;i+=3){
  const ids=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);
  for(let j=0;j<3;j++)verts[j].fromBufferAttribute(p,ids[j]).applyMatrix4(body.matrixWorld);
  if(!verts.every(q=>look==='strawberry'?(q.y>1.68||(q.y>1.21&&q.z<-.025&&Math.abs(q.x)<.46)||(q.y>1.53&&Math.abs(q.x)<.45&&q.z<.24)):(q.y>(look==='bob'?1.10:1.21)&&(q.z<-.015||q.y>(look==='twintails'?1.65:1.77)||(Math.abs(q.x)>.40&&q.z<(look==='twintails'?.055:.14)&&q.y>(look==='twintails'?1.46:1.38))))))continue;
  for(let j=0;j<3;j++){normal.fromBufferAttribute(n,ids[j]).applyMatrix3(nm).normalize();v.copy(verts[j]).addScaledVector(normal,.018);
   // Extend only the interior back shell towards the back hair locks.
   // Preserve the original bang/face boundary and outer haircut.
   if(look==='bob'&&v.z<-.025){
    const f=T.MathUtils.smoothstep(-v.z,.025,.24)*T.MathUtils.smoothstep(v.y,1.16,1.38)*(1-T.MathUtils.smoothstep(v.y,1.82,1.96));
    v.z-=.003*f;
   }
   pos.push(...v);norm.push(...normal);}
 }
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 const group=new T.Group();const color=look==='bob'?'#996052':look==='twintails'?'#d293c8':'#e5a3bd';
 group.add(new T.Mesh(shell,material(color)));
 attach(root,'Head',group);
}
export function chooseLook(seed,index,forced='mixed',forcedOutfit='random'){
 let s=(seed ^ Math.imul(index+1,0x9e3779b1))>>>0;const rand=n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n;};
 const hair=['strawberry','bob','twintails'][rand(3)];
 const randomOutfit=rand(OUTFITS.length);
 const selected=String(forcedOutfit);
 return {hair:forced==='mixed'?hair:forced,outfit:/^[0-4]$/.test(selected)?Number(selected):randomOutfit,shoe:rand(2),head:rand(3),bag:rand(3)};
}
