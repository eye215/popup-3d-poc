import { HEIGHT } from '../lip-mask/product.js';
import { D, LID, FOOT, difficulty } from './config.js';

export function grade(error,c) {
  if(error<=D*c.perfect+1e-9) return 'PERFECT';
  if(error<=D*c.good+1e-9) return 'GOOD';
  if(error<=D*c.danger+1e-9 || !c.failure) return 'DANGER';
  return 'FAIL';
}

// Each joint carries the entire suffix above it. Check both edges of the
// intersection of the lid and foot, with a configurable casual-game margin.
export function balanceAt(xs,c,centers,state) {
  if(state)state.risk=0;
  let sum=0, broken=null;
  for(let i=xs.length-1;i>0;i--){
    sum+=xs[i];
    const center=sum/(xs.length-i);
    if(centers) centers[i]=center;
    const left=Math.max(xs[i-1]-LID,xs[i]-FOOT);
    const right=Math.min(xs[i-1]+LID,xs[i]+FOOT);
    const effective=xs[i-1]+(center-xs[i-1])*c.sensitivity;
    if(state){
      const delta=effective-xs[i-1];
      const limit=(delta>0?right-xs[i-1]:xs[i-1]-left)+D*c.tolerance;
      state.risk=Math.max(state.risk,Math.abs(delta)/Math.max(.001,limit));
    }
    if(effective<left-D*c.tolerance || effective>right+D*c.tolerance)
      broken={index:i,sign:Math.sign(center-xs[i-1])||1};
  }
  return broken;
}

export class Round {
  constructor(config,emit=()=>{}) {
    this.c=config;
    this.emit=emit;
    this.reset();
  }
  reset(score=0) {
    this.xs=Array(score+1).fill(0);
    this.phase='home';
    this.time=this.age=this.combo=this.maxCombo=this.perfectCount=0;
    this.last=this.failure=null;
    this.risk=this.resultTime=this.celebrated=0;
    this.record=false;
    this.paused=false;
    this.x=this.y=this.v=0;
    this.dir=1;
    this.forced=false;
  }
  get score(){return this.xs.length-1}
  get top(){return this.xs[this.score]}
  get factor(){return difficulty(this.score,this.c)}
  get speed(){return this.factor*2*this.c.range/2.4}
  // With a short tower the platform sits lower, keeping the moving jar high.
  gap(n=this.score){return this.c.height*(1-.12*Math.min(n,3))}
  result(){
    return {score:this.score,stackedCount:this.score,perfectCount:this.perfectCount,
      maxCombo:this.maxCombo,playTimeMs:Math.round(this.time*1000)};
  }
  start(preset) {
    this.reset(preset);
    this.phase='count';
    if(preset!=null) this.spawn();
    this.emit('onGameStart',this.result());
  }
  spawn(){
    this.phase='move';
    this.age=0;
    this.dir=this.score%2 ? -1 : 1;
    this.x=-this.dir*this.c.range;
    this.y=this.gap();
  }
  drop(force=false) {
    if(this.phase!=='move'||this.paused) return false;
    this.forced=force;
    if(force) this.x=this.top+(this.top>0?-1:1)*.67;
    else if(this.c.aim==='center') this.x=this.top;
    else if(this.c.aim==='random') this.x=this.top+(Math.random()-.5)*D*1.1;
    this.phase='fall';
    this.age=0;
    this.v=this.c.initialSpeed;
    return true;
  }
  land() {
    const {xs,c,x,top}=this;
    const error=Math.abs(x-top);
    const kind=this.forced?'FAIL':grade(error,c);
    const target=kind==='PERFECT'?top:x;
    xs.push(target);
    const broken=kind!=='FAIL'&&c.balance&&c.failure ? balanceAt(xs,c,null,this) : null;
    if(kind==='FAIL'||broken){
      xs.pop(); // The attempted layer never counts, even when a lower joint fails.
      this.phase='fail';
      this.failure=broken||{index:xs.length,sign:Math.sign(x-top),miss:error>=LID+FOOT};
      this.failure.snapshot=xs.slice();
      this.last={kind:'FAIL',error,time:this.time,balance:!!broken};
      this.age=0;
      return;
    }
    this.combo=kind==='PERFECT'?this.combo+1:0;
    if(this.combo) this.perfectCount++;
    this.maxCombo=Math.max(this.combo,this.maxCombo);
    const special=[5,10,20].includes(this.combo)&&this.combo>this.celebrated;
    if(special)this.celebrated=this.combo;
    this.last={kind,error,special,time:this.time,offset:x-target,sign:Math.sign(x-top)};
    this.phase='settle';
    this.age=0;
    const data={...this.result(),kind,error,combo:this.combo};
    this.emit('onStackSuccess',data);
    if(this.combo) this.emit('onPerfect',data);
  }
  tick(dt){
    if(this.paused||this.phase==='home'||this.phase==='over') return;
    this.age+=dt;
    if(this.phase==='count'){
      if(this.age>=1.68) this.spawn();
      return;
    }
    if(this.phase==='fail'){
      if(this.age>=1.8){
        this.phase='over';
        this.emit('onGameOver',this.result());
      }
      return;
    }
    this.time+=dt;
    if(this.phase==='move'){
      const r=this.c.range, prev=this.x;
      this.y=this.gap();
      this.x=Math.min(r,Math.max(-r,this.x))+this.dir*this.speed*dt;
      if(Math.abs(this.x)>=r){
        this.dir=-Math.sign(this.x);
        this.x=-this.dir*(2*r-Math.abs(this.x));
      }
      if(this.c.auto && (this.age>=1.2/this.factor || (prev-this.top)*(this.x-this.top)<=0)){
        if(this.c.aim==='manual') this.x=Math.max(-r,Math.min(r,this.top));
        this.drop();
      }
    }else if(this.phase==='fall'){
      this.y-=this.v*dt+.5*this.c.gravity*dt*dt;
      this.v+=this.c.gravity*dt;
      if(this.y<=0){this.y=0;this.land()}
    }else if(this.phase==='settle' && this.age>=this.c.delay) this.spawn();
  }
  get surface(){return this.xs.length*HEIGHT}
}
