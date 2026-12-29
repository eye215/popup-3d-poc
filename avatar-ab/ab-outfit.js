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
function attach(root,bone,template){const group=template.clone(true);root.add(group);root.updateMatrixWorld(true);root.getObjectByName(bone)?.attach(group);}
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
function hat(style){
 const g=new T.Group();
 if(style===0){
 // Soft knitted bonnet, above the wig with a separate folded brim.
 lathe(g,peach,[[.61,0],[.65,.05],[.65,.13],[.61,.22],[.49,.34],[.31,.42],[.13,.46],[0,.47]],0,1.70,-.035,.86);
 lathe(g,ivory,[[.60,0],[.651,.015],[.66,.06],[.64,.12],[.60,.15]],0,1.69,-.035,.86);
 for(let i=0;i<32;i++){const a=i*Math.PI*2/32;ball(g,peach,Math.sin(a)*.646,1.755,Math.cos(a)*.555-.035,.023,.056,.023);}
 fruit(g,.30,1.84,.49,0,1.1);
 }else{
 const x=style===1?-.42:.42;fruit(g,x,1.65,.40,style===1?0:2,1.3);
 for(let i=0;i<5;i++){let a=i*Math.PI*2/5;ball(g,ivory,x+.115+Math.cos(a)*.037,1.66+Math.sin(a)*.037,.421,.025,.025,.019);}ball(g,gold,x+.115,1.66,.44,.025,.025,.018);
 }
 return batch(g);
}
function bag(style){
 const g=new T.Group(), c=style===1?rose:pink;
 tube(g,ivory,[[-.20,.92,.24],[-.12,.86,.31],[.10,.66,.38],[.31,.47,.30]],.027);
 tube(g,ivory,[[-.20,.92,.24],[-.23,.98,.02],[-.18,.90,-.26],[.06,.68,-.32],[.31,.47,.01],[.31,.47,.30]],.025);
 ball(g,c,.32,.48,.33,style===1?.185:.164,.137,.075);
 if(style===1){ball(g,c,.25,.53,.35,.115,.09,.069);ball(g,c,.39,.53,.35,.115,.09,.069);}
 ball(g,ivory,.32,.49,.405,.074,.019,.007);
 fruit(g,.41,.57,.405,style, .60);return batch(g);
}
function skirt(style){
 const g=new T.Group(),mat=[rose,lav,ivory][style-1]||rose;
 lathe(g,mat,[[.43,0],[.44,.025],[.40,.09],[.30,.23],[.22,.32],[.21,.36]],0,.19,.025,.8);
 lathe(g,mat,[[.215,0],[.22,.025],[.21,.045]],0,.50,.025,.83);
 return batch(g);
}
// Expose only reproducible combinations; geometries shared across every NPC.
const shoesT=[lav,rose].map((c,i)=>[shoes(.145,c,i),shoes(-.145,c,i)]);
const hats=[0,1,2].map(hat),bags=[0,1,2].map(bag),skirts=[null,skirt(1),skirt(2),skirt(3)];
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
export function addAccessories(root,{shoe,head,bag:bagId,outfit,hair},{separatedPin=false}={}){
 const set=OUTFITS[outfit],layer=layers[outfit];
 if(set.dress){attach(root,'Chest',layer.base);attach(root,'LeftUpperArm',layer.shoulder[0]);attach(root,'RightUpperArm',layer.shoulder[1]);}
 attach(root,'LeftFoot',shoesT[shoe][0]);attach(root,'RightFoot',shoesT[shoe][1]);
 if(!separatedPin){const hat=hats[head].clone(true);if(hair==='strawberry'&&head!==0)hat.position.z=-.095;attach(root,'Head',hat);}attach(root,'Chest',bags[bagId]);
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
  if(!verts.every(q=>look==='strawberry'?(q.y>1.68||(q.y>1.21&&q.z<-.025&&Math.abs(q.x)<.46)||(q.y>1.53&&Math.abs(q.x)<.45&&q.z<.24)):(q.y>(look==='bob'?1.10:1.21)&&(q.z<-.015||q.y>(look==='twintails'?1.65:1.77)||(Math.abs(q.x)>.40&&q.z<.20&&q.y>1.30)))))continue;
  for(let j=0;j<3;j++){normal.fromBufferAttribute(n,ids[j]).applyMatrix3(nm).normalize();v.copy(verts[j]).addScaledVector(normal,.018);pos.push(...v);norm.push(...normal);}
 }
 const shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 const group=new T.Group();group.add(new T.Mesh(shell,material(look==='bob'?'#805044':look==='twintails'?'#c787be':'#e5a3bd')));attach(root,'Head',group);
}
export function chooseLook(seed,index,forced='mixed',forcedOutfit='random'){
 let s=(seed ^ Math.imul(index+1,0x9e3779b1))>>>0;const rand=n=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)%n;};
 const hair=['strawberry','bob','twintails'][rand(3)];
 const randomOutfit=rand(OUTFITS.length);
 const selected=String(forcedOutfit);
 return {hair:forced==='mixed'?hair:forced,outfit:/^[0-4]$/.test(selected)?Number(selected):randomOutfit,shoe:rand(2),head:rand(3),bag:rand(3)};
}
