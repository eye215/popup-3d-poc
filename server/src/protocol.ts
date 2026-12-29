// Same small tuple format as together-7. Rebuild every outgoing field rather
// than reflecting arbitrary client objects into the village.
export type Presence = {
  p: number[]; l: (number|string)[]; g: number[]; b: number; d: number; c?: number[]; f?: number[];
};
function range(x:unknown,min:number,max:number): x is number {
  return typeof x==='number' && Number.isFinite(x) && x>=min && x<=max;
}
function int(x:unknown,min:number,max:number): x is number {
  return range(x,min,max) && Number.isInteger(x);
}
export function parse(value:unknown,previous?:Presence):Presence|null {
  if(!value || typeof value!=='object')return null;
  const {p,l=previous?.l,g,b,d,c,f}=value as Presence;
  if(!Array.isArray(p)||p.length!==5||!range(p[0],-90,90)||!range(p[1],-90,90)||
     !range(p[2],-3.15,3.15)||!range(p[3],0,1e7)||!range(p[4],0,1))return null;
  if(!Array.isArray(l)||l.length!==21||!l.slice(0,20).every(x=>int(x,-1,255))||
     typeof l[20]!=='string'||!l[20].trim()||!/^[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9 ]{1,10}$/.test(l[20]))return null;
  if(!Array.isArray(g)||g.length!==2||!int(g[0],0,6)||!int(g[1],0,1e9)||
     !int(b,0,6)||!int(d,0,1))return null;
  if(c!==undefined&&(!Array.isArray(c)||c.length!==2||!int(c[0],0,1e6)||!range(c[1],0,100)))return null;
  // Five fireworks packed as base-11 digits plus the sender's launch counter.
  if(f!==undefined&&(!Array.isArray(f)||f.length!==2||!int(f[0],0,11**5-1)||!int(f[1],1,1e6)))return null;
  return {p,l,g,b,d,...(c?{c}:{}),...(f?{f}:{})};
}

// On the ordered WS stream an unchanged look can be omitted until it changes.
// The first update after every join and all snapshots must be self-contained.
export type Move = Omit<Presence,'l'> & {l?:Presence['l']};
export function compact(next:Presence,previous?:Presence):Move {
  if(!previous||next.l.some((v,i)=>previous.l[i]!==v))return next;
  const {l,...move}=next;
  return move;
}
