import {isMilestone,clamp} from './config.js';

const pulses={GOOD:8,PERFECT:14,DANGER:[9,32,12],FAIL:[18,42,20]};
export function vibrate(kind,c){
  if(!c.haptic||typeof navigator.vibrate!=='function')return false;
  try{return navigator.vibrate(pulses[kind])}catch{return false}
}

// Short independent chimes. Use one impact cue even when a combo and a
// height award coincide. The game owns the shared sound helper's context.
export function chime(ctx,settings,name,data){
  if(!ctx||!settings.volume)return;
  const time=ctx.currentTime;
  const {score=0,combo=0,special=false}=data||{};
  const height=isMilestone(score);
  const pitch={fail:320,stretch:270,start:620,count:760,success:1040};
  const base=pitch[name]||(combo?655*2**(Math.min(16,combo-1)/24):height?590:310);
  const n=special?(combo===20?5:combo===10?4:3):height?Math.min(5,2+Math.floor(score/30)):combo?2:1;
  for(let i=0;i<n;i++){
    const at=time+.054*i,o=ctx.createOscillator(),gain=ctx.createGain();
    const frequency=base*[1,1.5,2,2.25,2.5][i];
    const end=at+(i?.22:.15);
    o.frequency.setValueAtTime(frequency,at);
    o.frequency.exponentialRampToValueAtTime(frequency*(name==='fail'?.43:combo||height?1.05:.74),end);
    gain.gain.setValueAtTime(0,at);
    gain.gain.linearRampToValueAtTime(clamp(settings.volume)*(i?.038:.095),at+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,end);
    o.connect(gain);gain.connect(ctx.destination);
    o.start(at);o.stop(end+.02);
    o.onended=()=>{o.disconnect();gain.disconnect()};
  }
}
