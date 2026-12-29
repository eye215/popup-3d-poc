import {clamp,skyAt,smooth} from './config.js';

// Small reusable paintings in local coordinates. No downloaded textures.
function paint(w,h,draw){
  const el=document.createElement('canvas');
  el.width=w;el.height=h;
  const g=el.getContext('2d');
  draw(g);
  return el;
}
function ramp(grad,...colors){
  colors.forEach((color,i)=>grad.addColorStop(i/(colors.length-1),color));
  return grad;
}
function oval(g,x,y,rx,ry,color,angle=0){
  g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
  g.fillStyle=color;g.fill();
}
function glow(g,x,y,r,color){
  oval(g,x,y,r,r,ramp(g.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00'));
}
function berry(g,slice){
  g.translate(80,82);
  const outline=new Path2D('M0 -39 C-65 -59 -78 -2 -25 54 Q0 81 25 54 C78 -2 65 -59 0 -39');
  g.fillStyle=ramp(g.createRadialGradient(-21,-19,4,0,0,74),'#ffad9d','#ff627d','#de3058','#ff9b84');
  g.fill(outline);
  if(slice){
    g.save();g.scale(.88,.89);
    g.fillStyle=ramp(g.createLinearGradient(0,-50,0,60),'#fff8d7','#ffaea7','#ff6672');g.fill(outline);
    for(let i=-14;i<=14;i++){
      g.beginPath();g.moveTo(0,i*2+5);
      g.lineTo(Math.sin(i*.21)*52,Math.cos(i*.21)*58);
      g.strokeStyle='#fff7de65';g.lineWidth=2;g.stroke();
    }
    g.fillStyle='#fff5db';g.fill(new Path2D('M-15 -28 Q0 -14 15 -28 L0 44Z'));
    g.restore();
  }else{
    for(let i=-3;i<=3;i++){
      g.save();g.translate(0,-36);g.rotate(i*.62);
      g.fillStyle=ramp(g.createLinearGradient(0,0,0,-36),'#57975e','#c5de79');
      g.fill(new Path2D('M0 4 Q-14 -13 3 -37 Q17 -10 0 4'));g.restore();
    }
    oval(g,-26,-16,17,7,'#fff8e867',-.72);
  }
  for(let i=0;i<6;i++)for(let j=-3;j<=3;j++){
    const x=(j+(i%2)*.5)*15,y=i*14-20;
    if(Math.abs(x)>44-i*i*1.3||slice&&Math.abs(x)<30-i)continue;
    oval(g,x,y,2,3.7,'#cc405370',-x*.01);
    oval(g,x,y-1,1.45,2.7,'#fff1b7',-x*.01);
  }
}
function cream(g){
  g.fillStyle=ramp(g.createLinearGradient(0,18,0,151),'#fffef1','#ffc5b9');
  g.fill(new Path2D('M80 9 Q110 28 111 52 Q135 60 135 90 Q174 131 123 143 Q80 164 29 140 Q-3 121 24 91 Q17 67 57 42 Q85 25 80 9'));
  for(let i=0;i<3;i++){
    g.save();g.translate(80,125-i*34);g.scale(1-i*.19,1);
    g.fillStyle=ramp(g.createLinearGradient(-50,-14,50,18),'#ffe2d5','#fffef5','#fff7e8','#ffcaba');
    g.fill(new Path2D('M-64 3 Q-65 -23 -15 -32 Q38 -41 40 -57 Q79 -24 16 1 Q-44 27 -64 3'));
    g.restore();
  }
}
function cloud(g,night){
  // Clusters of softly lit volumes with translucent, feathered rims.
  for(let i=0;i<17;i++){
    const x=65+i*23, y=123-29*Math.sin(i*.2)+28*Math.cos(i*1.7);
    const r=38+33*Math.sin(i*.19)+10*Math.cos(i*1.65);
    const fill=ramp(g.createRadialGradient(x-r*.13,y-r*.55,1,x,y,r),
      ...(night?['#ffe0fbca','#d0adf396','#b595ef69','#a780ec00']:['#fffef9','#fff6f9ee','#ffcfe987','#ffcbeb00']));
    oval(g,x,y,r,r,fill);
  }
  g.save();g.translate(250,145);g.scale(1,.28);
  glow(g,0,0,248,night?'#e2bdffbc':'#fff2f5f0');g.restore();
}
function aurora(g){
  g.globalCompositeOperation='lighter';
  for(let band=0;band<3;band++){
    for(let i=0;i<720;i++){
      const u=i/720, y=270+band*115+75*Math.sin(u*6+band*.86)+35*Math.sin(u*12+band)-u*120;
      const x=i+36*Math.sin(u*4+band);
      const height=140+70*Math.sin(10*u+band)+20*Math.sin(198*u);
      const tint=['#71ecff','#fc88f8','#cea0ff'][band];
      g.fillStyle=ramp(g.createLinearGradient(0,y-height,0,y+33),tint+'00',tint+'0b',tint+'22',tint+'38',tint+'00');
      g.fillRect(x,y-height,2.4,height+34);
    }
  }
}
const palettes=[null,null,['#ffcbdf','#fff4e7','#ffb5d0'],['#8ccaff','#f4edff','#ffbddb'],
  ['#ae94ed','#ffa6ad','#ffdeab'],['#42347e','#8f72cb','#f5badd'],['#151f57','#4643a2','#bf8ce9']];
const fract=x=>x-Math.floor(x);
const noise=i=>fract(Math.sin(135.3*i+37)*6527.23);
const garden=[[.13,.22,0],[.87,.35,1],[.09,.47,2],[.93,.66,0],[.17,.8,1],[.79,.92,2],[.04,.02,1],[.97,.11,2]];
const constellation=[[.04,.23],[.13,.27],[.22,.19],[.32,.24],[.28,.31],[.22,.19]];
export function createSky(root,c){
  const sky=document.createElement('canvas'),g=sky.getContext('2d');
  sky.className='ls-sky';root.append(sky);
  const air=root.querySelector('.ls-air');
  const cache=new Map();
  function sprite(key){
    if(!cache.has(key)){
      if(key==='aurora')cache.set(key,paint(720,640,aurora));
      else if(key==='moon')cache.set(key,paint(160,160,p=>{
        oval(p,80,80,58,58,'#fff6da');p.globalCompositeOperation='destination-out';
        oval(p,103,58,55,55,'black');
      }));
      else if(key==='cloud'||key==='night')cache.set(key,paint(500,218,p=>cloud(p,key==='night')));
      else cache.set(key,paint(160,160,key===2?cream:p=>berry(p,key===1)));
    }
    return cache.get(key);
  }
  let w,h,s,prev=-1,then=-1,level=1,playback=null;
  const stars=Array.from({length:180},(_,i)=>[noise(i),noise(i+200),noise(i+500)]);
  function resize(width,height){
    w=width;h=height;s=Math.min(w,h);
    const scale=Math.min([.7,1.25,1.75][c.quality],1280/Math.max(w,h),c.dpr);
    sky.width=Math.ceil(w*scale);sky.height=Math.ceil(h*scale);
    g.setTransform(scale,0,0,scale,0,0);prev=-1;
  }
  function landscape(stage,t,scroll,amount){
    if(stage===1||!amount)return;
    g.save();
    g.globalAlpha=amount;
    g.fillStyle=ramp(g.createLinearGradient(0,0,0,h),...palettes[stage]);
    g.fillRect(0,0,w,h);
    const density=c.density*[.55,1,1.35][c.quality];
    if(stage===6){
      g.globalAlpha=clamp(.83*amount*c.light);
      g.drawImage(sprite('aurora'),-w*(.14+.06*Math.sin(t*.32)),h*(-.02+.04*Math.sin(t*.43)+.02*Math.sin(scroll)),w*1.32,h*.97);
      g.globalAlpha=.68*amount;
      g.beginPath();
      for(const [x,y] of constellation)g.lineTo(w*x,h*y+14*Math.sin(scroll*.25));
      g.strokeStyle='#ffe8ffae';g.lineWidth=1;g.stroke();
      for(const [x,y] of constellation)oval(g,x*w,y*h+14*Math.sin(scroll*.25),2,2,'#fff7fc');
      const flight=fract(t/6+.12);
      if(flight<.28){
        g.save();g.translate((1.1-flight*2.6)*w,(.02+flight*1.42)*h);g.rotate(-.65);
        g.fillStyle=ramp(g.createLinearGradient(0,0,s*.3,0),'#fffaf9','#ffc8f200');
        g.fillRect(0,0,s*.3,1.6);glow(g,0,0,7,'#fff3ff');g.restore();
      }
    }
    if(stage===4||stage===5){
      const x=w*(stage===4?.22:.81),y=h*(stage===4?.43:.24)+s*.05*Math.sin(scroll*.15);
      g.globalAlpha=amount*clamp(c.light);
      glow(g,x,y,s*.41,stage===4?'#fff5badf':'#ffcaef99');
      if(stage===4)oval(g,x,y,.091*s,.091*s,'#fffad8');
      else g.drawImage(sprite('moon'),x-.11*s,y-.11*s,.22*s,.22*s);
    }
    const count=Math.min(stars.length,(stage>=5?118:29)*density);
    for(let i=0;i<count;i++){
      const [u,v,b]=stars[i],x=u*w,y=fract(v+scroll*.006+t*.001)*h;
      const a=(.45+.25*Math.sin(i+t*1.7))*amount;
      g.globalAlpha=a;
      const r=.45+1.16*b;
      oval(g,x,y,r,r,'#fffef3');
      if(i%7===0){
        oval(g,x,y,r*.65,r*4,'#fffef9');oval(g,x,y,r*3,r*.65,'#fffef9');
        glow(g,x,y,r*8,'#fff7e6cc');
      }
    }
    if(stage>=3){
      const clouds=stage===6?3:8;
      for(let i=0;i<clouds*density;i++){
        const z=i%3,side=i%2;
        const width=(.42+z*.17)*Math.min(h,w*1.13);
        const x=w*(side?.96:.04)+s*.08*Math.sin(.23*t+i*7);
        const pos=fract(.135*i+.22+scroll*(.011+.008*z)+.075*noise(i));
        const y=h*(stage===6?.75+pos*.36:pos*1.32-.16);
        g.globalAlpha=amount*(.32+.22*z)*(stage===6?.5:1);
        g.drawImage(sprite(stage>=5?'night':'cloud'),x-width/2,y-width*.218,width,width*.436);
      }
    }
    if(stage===2||stage===3){
      const far=stage===3;
      for(let i=0;i<Math.min(14,Math.ceil(density*8));i++){
        const [u,v,key]=garden[i%8], z=i%3;
        const y=fract(v+(scroll-10)*(.026+.012*z)+(i>=8?.48:0));
        const width=s*(far?.093:.135+.034*z);
        g.save();
        g.translate(u*w+Math.sin(t*.53+i)*s*.018,(far?.72+y*.46:y*1.19-.088)*h+9*Math.sin(t*.67+i));
        g.rotate(Math.sin(t*.42+2*i)*.21+(i%2?.48:-.42));
        g.globalAlpha=amount*(far?.43:.91);
        g.drawImage(sprite(key),-width/2,-width/2,width,width);
        g.restore();
      }
    }
    g.restore();
  }
  function draw(layers,time,reduced,home){
    if(home)playback=null;
    let next=home||c.legacy||!c.background?1:c.stage||skyAt(layers);
    if(playback&&!c.legacy&&c.background){
      const f=clamp((time-playback.start)/1.85);
      next=playback.from+smooth(f)*(playback.to-playback.from);
      if(f===1)playback=null;
    }
    level=next;
    const movement=reduced?.12:1, scroll=layers*c.parallax*movement;
    if(level<2)air.style.setProperty('--speed',String(1/Math.max(.01,c.drift)));
    const t=time*c.drift*(reduced?0:1);
    if(prev===level && (time-then>=0&&time-then<1/[15,30,45][c.quality]) && time!==0)return level;
    prev=level;then=time;
    root.classList.toggle('ls-dark',level>=4.52);
    air.style.opacity=clamp(2-level);
    if(level<2)air.style.setProperty('--rise',(home||c.legacy||!c.background?0:scroll)+'');
    sky.hidden=level===1;
    if(!sky.hidden){
      g.clearRect(0,0,w,h);
      landscape(Math.floor(level),t,scroll,1);
      if(level%1)landscape(Math.ceil(level),t,scroll,fract(level));
    }
    return level;
  }
  return {resize,draw,sprite,invalidate(){prev=-1},
    replay(time,to){playback={start:time,from:level,to};c.stage=to},
    stop(){playback=null;prev=-1},dispose(){cache.clear();sky.remove()}};
}
