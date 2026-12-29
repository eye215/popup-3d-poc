import {clamp, smooth, isMilestone} from './config.js';

export const tier=n=>n>=20?5:n>=10?4:n>=5?3:n>=3?2:n?1:0;

// Closed-form particle paths. Pool entries are reused for every impact.
export function createBurst(sky){
  const pool=Array.from({length:112},(_,i)=>{
    const angle=i*2.39996;
    return {x:Math.cos(angle),y:Math.sin(angle),speed:.6+(i%7)/9,spin:i*5.37};
  });
  const star=new Path2D('M0 -1 Q.09 -.1 .8 0 Q.09 .1 0 1 Q-.09 .1 -.8 0 Q-.09 -.1 0 -1');
  const heart=new Path2D('M0 .87 C-2 -.52 -.53 -1.2 0 -.54 C.53 -1.2 2 -.52 0 .87');
  const colors=['#ff5385','#fff8f6','#ffc255','#fff5b4'];
  return function draw(g,r,frame,w,h,x,y,size,low){
    const {c,last,combo,score}=r;
    const end=r.phase==='over'&&r.record;
    frame.active=0;
    if(!c.particles||!end&&(!last||r.failure))return;
    const t=end?r.resultTime/1.05:frame.elapsed/c.life;
    if(t>=1)return;
    const rank=c.legacy?Math.min(tier(combo),2):tier(combo);
    const special=end||!c.legacy&&(isMilestone(score)||last.special);
    const edge=special?14+Math.min(30,score*.34):0;
    const count=Math.min(pool.length,Math.ceil(((end?0:[6,13,21,27,33,40][rank])+edge)*c.count*
      (low?.35:[.55,1,1.2][c.quality])));
    const radius=Math.min(size,110);
    const distance=1-(1-t)**3;
    if(!end){
      g.save();g.translate(x,y);
      g.globalAlpha=.20*(1-t);
      g.fillStyle='#87234d';
      g.beginPath();g.ellipse(0,0,size*.46,size*.05,0,0,Math.PI*2);g.fill();
      for(let j=0;j<(rank>=2?2:1);j++){
        g.strokeStyle=j?'#ff92b9':'#fffaf8';g.lineWidth=(rank>=2?4:2)*(1-t);g.globalAlpha=1-t;
        g.beginPath();g.ellipse(0,0,radius*(.47+distance*(j?.53:.88)),radius*(.07+.2*t),0,0,Math.PI*2);g.stroke();
      }
      g.restore();
    }
    for(let i=0;i<count;i++){
      const p=pool[i],side=p.x>0?1:-1;
      const outside=end||special&&i%3===1;
      const u=outside?w*(side>0?.94:.06)+p.x*distance*w*.105:x+side*radius*(.49+distance*(.35+Math.abs(p.x))*p.speed);
      const v=outside?h*(.62+.32*p.y-t*.62*p.speed):y+radius*(p.y*distance*.79-t*1.15+t*t*.45);
      const b=c.scale*(3+(i%5)*1.3)*(1-t**2)*(special?1.22:1);
      if(u<0||u>w||v<0||v>h||!b)continue;
      g.save();g.translate(u,v);g.rotate(p.spin+t*2.3);g.globalAlpha=clamp((1-t)*2.1);
      g.fillStyle=colors[i%(rank>=4||special?4:2)];
      if(!c.legacy&&rank>=3&&i%6===0)g.drawImage(sky.sprite(0),-1.55*b,-1.55*b,3.1*b,3.1*b);
      else{
        g.scale(b,b);g.fill(rank>=5&&i%5===0?heart:star);
      }
      g.restore();frame.active++;
    }
  };
}

// Keep the rim aligned once the next jar is moving. Residual bending is
// concentrated in the lower joints and never feeds back into Round.xs.
export function response(r,elapsed,low,out){
  const {c,last,score}=r;
  const danger=last?.kind==='DANGER', good=last?.kind==='GOOD';
  const duration=danger?c.duration:good?.24:.16;
  const f=clamp(elapsed/duration);
  const factor=c.wobble&&!low?(danger?1:good?.225:0):0;
  const strength=(.67+.33*Math.min(score/14,1))*(1+clamp((r.risk-.65)*3)*.24);
  const wave=Math.sin(f*Math.PI*(danger?4:2))*(1-f)**1.65;
  out.sway=(last?.sign||0)*wave*factor*Math.min(.22,.145*strength*c.shake);
  if(c.legacy)out.sway=danger&&!low?.045*Math.sin(elapsed*16)*(1-clamp(elapsed/.36))**2*c.shake*last.sign:0;
  out.pin=smooth(elapsed/Math.min(c.delay,.38));
  out.bounce=(low?0:1)*Math.abs(Math.sin(elapsed*22))*(1-clamp(elapsed/.23))**2*c.bounce*(danger?.064:good?.08:.048);
}
