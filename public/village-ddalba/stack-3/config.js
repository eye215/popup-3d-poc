// Model units, seconds. The smaller flat face limits the contact patch.
export const FOOT = .42, LID = .47, D = FOOT * 2;
export const levels = [[0,1],[5,1.15],[10,1.3],[15,1.45],[20,1.6],[30,1.8],[40,2]];
export const milestones = [5,10,20,30,50,100];
export const defaults = Object.freeze({
  speed:1, range:1.18, gravity:24, initialSpeed:0, height:3.2, delay:.38,
  growth:1, maxSpeed:2, perfect:.05, good:.25, danger:.45,
  balance:true, sensitivity:1, tolerance:.12, shake:1, bounce:1, failure:true,
  stage:0, background:true, legacy:false, parallax:1, density:1, drift:1,
  wobble:true, duration:.62, lean:1, particles:true, count:1, scale:1, life:.8,
  volume:1, haptic:true, light:1, shadow:1, quality:1, dpr:1.75,
  auto:false, aim:'manual', whole:false, cylinders:false, centers:false
});

export function difficulty(score,c) {
  const factor=levels.findLast(([min])=>score>=min)[1];
  return Math.min(c.maxSpeed,c.speed*(1+(factor-1)*c.growth));
}
export const stages=['Strawberry Cream','Strawberry Garden','Pink Cloud','Sunset Sky','Dreamy Night','Aurora Dream'];
export const thresholds=[0,10,20,30,50,100];
export const isMilestone=n=>milestones.includes(n)||(n>100&&n%50===0);
export const clamp=t=>Math.min(1,Math.max(0,t));
export const smooth=t=>clamp(t)**2*(3-2*clamp(t));
export function skyAt(height){
  let stage=1;
  for(let i=1;i<thresholds.length;i++)stage+=smooth((height-thresholds[i]+2)/3);
  return stage;
}
