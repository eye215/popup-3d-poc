import * as T from '../../public/jjim/vendor/three.module.min.js';
import {createLipMasks, HEIGHT as H} from '../lip-mask/product.js';
import {balanceAt} from './engine.js';
import {isMilestone,LID,FOOT} from './config.js';

import {createSky} from './sky.js';
import {createBurst,response} from './effects.js';

const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const mix=(a,b,t)=>a+(b-a)*t;
const tilt=.15, cos=Math.cos(tilt), sin=Math.sin(tilt);

function pedestal(scene,c){
  // A lathed opal stand. The highlights and soft contact shadow are baked into
  // the studio shader so the product needs no shadow map or extra light pass.
  const profile=[[0,-.205],[.84,-.205],[.88,-.196],[.9,-.177],[.9,-.14],
    [.89,-.131],[.897,-.121],[.9,-.11],[.9,-.04],[.896,-.022],[.88,-.007],[.86,0],[0,0]];
  const geo=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),96);
  const mat=new T.ShaderMaterial({
    vertexShader:`varying vec3 p,n;
      void main(){ p=position; n=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader:`varying vec3 p,n;
      float glow(float d){return exp(-d*d);}
      void main(){
        vec3 N=normalize(n);
        float edge=length(p.xz);
        float s=p.x+.09*p.z;
        vec3 rose=vec3(.96,.65,.72), milk=vec3(1.,.978,.957);
        vec3 wall=mix(rose,milk,.25+.28*cos(s*6.)+.24*glow((s+.55)*8.));
        wall+=.24*glow((s+.64)*16.)+.13*glow((s-.48)*14.);
        wall+=.14*glow((p.y+.025)*64.);
        wall-=vec3(.05,.12,.10)*glow((p.y+.133)*130.);
        wall+=.12*glow((p.y+.15)*180.);
        vec3 top=mix(milk,vec3(1.,.88,.9),.33+.30*s);
        top-=vec3(.13,.28,.20)*glow(max(0.,length(p.xz-vec2(.05,-.03))-.40)*5.);
        top+=.09*glow((edge-.85)*50.);
        gl_FragColor=vec4(mix(wall,top,smoothstep(.28,.92,N.y)),1.);
      }`
  });
  const stand=new T.Mesh(geo,mat);
  const shadow=new T.Mesh(new T.PlaneGeometry(3.3,3.3),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{opacity:{value:1}},
    vertexShader:`varying vec2 q;
      void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;uniform float opacity;
      void main(){float r=length(q);gl_FragColor=vec4(.68,.17,.32,
        opacity*(.19*exp(-17.*r*r)+.18*(1.-smoothstep(.21,.32,r))));}`
  }));
  shadow.rotation.x=-Math.PI/2;
  shadow.position.set(.06,-.207,0);
  scene.add(stand,shadow);
  shadow.onBeforeRender=()=>{shadow.material.uniforms.opacity.value=c.shadow};
  return ()=>{for(const obj of [stand,shadow]){obj.geometry.dispose();obj.material.dispose()}};
}

export function createScene(root,r){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,1000);
  const disposeStand=pedestal(scene,r.c);
  let capacity=128, masks=createLipMasks(T,capacity);
  scene.add(masks.view);
  const pool=[], visible=[], centers=[];
  const fx=document.createElement('canvas'), g=fx.getContext('2d');
  fx.className='ls-fx';
  root.append(renderer.domElement,fx);
  const ink=getComputedStyle(root).getPropertyValue('--ds-berry-ink').trim();
  const sky=createSky(root,r.c), burst=createBurst(sky);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,dpr,wide,dirty=false;
  const frame={};
  function resize(){
    w=Math.max(1,root.clientWidth); h=Math.max(1,root.clientHeight);
    wide=w/h>=1.08;
    root.classList.toggle('ls-wide',wide);
    dpr=Math.min(devicePixelRatio||1,r.c.dpr,[1,1.75,2.5][r.c.quality],(r.c.quality===2?3072:2048)/Math.max(w,h));
    sky.resize(w,h);
    renderer.setDrawingBufferSize(w,h,dpr);
    fx.width=Math.round(w*dpr);fx.height=Math.round(h*dpr);
    g.setTransform(dpr,0,0,dpr,0,0);
  }
  function draw(){
    const {phase,c,age,last,score,xs,failure}=r;
    const home=phase==='home', end=phase==='over', failing=phase==='fail';
    const collapse=failing && last.balance;
    const low=reduced.matches;
    const fade=collapse&&!c.legacy?ease((age-.8)/.24)*(1-ease((age-1.06)/.28)):0;
    renderer.domElement.style.opacity=String(1-fade);
    const restore=collapse?(c.legacy?ease((age-1.04)/.33):Number(age>=1.05)):0;
    const elapsed=last?r.time-last.time:10;
    const settling=phase==='settle' ? 1-ease(age/c.delay) : 0;
    const layers=score-settling;
    frame.stage=sky.draw(layers,r.time+(failing?age:end?1.8+r.resultTime:0),low,home);
    frame.layers=layers;
    frame.reduced=low;
    const intro=phase==='count'?1-ease(age/.63):home?1:0;
    const zoom=end?1:failing?ease((age-.85)/.9):0;
    const all=c.whole&&!home&&!end&&(!failing||age<1.05);
    const heroSize=wide?Math.min(h*.42,w*.247):Math.min(w*.48,h*.222);
    const unit=Math.min(w/(2*c.range+1.22),h/Math.max(8.55,c.height+5.35));
    let size=mix(unit,heroSize,intro);
    let baseX=mix(w*.5,w*(wide?.726:.5),intro);
    const topY=Math.max(h*.172,Math.min(h*.22,92))+(H+r.gap(layers))*cos*unit;
    let baseY=mix(topY+(layers+1)*H*cos*unit,h*(wide?.686:.549),intro);
    if(zoom||all){
      const amount=all?1:zoom;
      const total=r.surface+.45+(all?r.gap()+H:0);
      const extent=all?.80:wide?.74:.36;
      const fit=Math.min(h*extent/total,w/(2*c.range+1.4),unit*(all?1:.91));
      baseX=mix(baseX,w*(all?.5:wide?.257:.5),amount);
      baseY=mix(baseY,h*(all?.545:wide?.5:.223)+(total-.45)*fit*cos*.5,amount);
      size=mix(size,fit,amount);
    }
    const px=x=>baseX+x*size, py=y=>baseY-y*size*cos;
    const cx=(w/2-baseX)/size,cy=(baseY-h/2)/(size*cos);
    const distance=20+h/size;
    camera.position.set(cx,cy+distance*sin,distance*cos);
    camera.rotation.x=-tilt;
    camera.far=distance*3;
    camera.right=w/(2*size);camera.left=-camera.right;
    camera.top=h/(2*size);camera.bottom=-camera.top;
    camera.updateProjectionMatrix();

    if(dirty){g.clearRect(0,0,w,h);dirty=false}
    if(c.centers)balanceAt(xs,c,centers);
    visible.length=0;
    function jar(x,y,a=0){
      const i=visible.length;
      const matrix=pool[i]??=new T.Matrix4();
      matrix.makeRotationZ(a).setPosition(x,y,0);
      visible.push(matrix);
      if(c.cylinders){
        dirty=true;
        g.strokeStyle=ink;g.lineWidth=1;
        g.strokeRect(px(x)-size*.5,py(y+H),size,H*size*cos);
        for(const level of [y,y+H]){
          g.beginPath();g.ellipse(px(x),py(level),size*.5,sin*size*.5,0,0,Math.PI*2);g.stroke();
        }
      }
    }
    const hit=last&&!failure && elapsed<Math.max(.36,c.duration);
    response(r,elapsed,low,frame);
    const {sway,pin,bounce}=frame;
    // The recorded positions stay immutable. Hide the swap to the record
    // behind a short dissolve instead of playing the collapse in reverse.
    const pivot=collapse?xs[failure.index-1]+failure.sign*LID:0;

    const first=collapse?0:Math.max(0,Math.floor((baseY-h)/(size*cos*H))-1);
    for(let i=first;i<=score;i++){
      let x=failure?.snapshot?.[i]??xs[i], y=i*H, angle=0;
      if(collapse && i>=failure.index && c.legacy){
        const dx=x-pivot,dy=y-failure.index*H;
        angle=-failure.sign*Math.min(1.32,age*age*1.46)*(1-restore);
        const slip=Math.max(0,age-.29)**2*(1-restore);
        x=pivot+dx*Math.cos(angle)-dy*Math.sin(angle)+failure.sign*slip;
        y=failure.index*H+dx*Math.sin(angle)+dy*Math.cos(angle)-3*slip;
      }else if(collapse && i>=failure.index && !restore){
        const j=i-failure.index;
        const t=Math.max(0,age-.017*Math.min(j,12));
        const dx=x-pivot,dy=j*H;
        const angleBase=-failure.sign*Math.min(.98,t*t*1.8)*(low?.22:1)*Math.min(1,(all?24:4)/(score-failure.index+1));
        const drift=Math.max(0,t-.20)**2*(low?.28:1)*(all?1.55:1);
        x=pivot+dx*Math.cos(angleBase)-dy*Math.sin(angleBase)+failure.sign*drift*(1.6+1.85*Math.sin(i*5.2));
        y=failure.index*H+dx*Math.sin(angleBase)+dy*Math.cos(angleBase)-drift*(5+2*Math.cos(i*2));
        angle=angleBase+drift*(Math.sin(i*2.19)*4.9-failure.sign);
      }else if(hit){
        const f=i/score;
        const bend=Math.min(1,(score-i)/2);
        x+=sway*f*(1-pin+pin*bend);
        angle=-sway*Math.min(1.25,c.lean)*f*(1-pin+pin*bend)/Math.min(5,score+1);
        if(c.legacy){
          x=xs[i]+sway*f;
          angle=i===score?-sway*.165/.045:0;
        }
        if(i===score){
          x+=last.offset*(1-ease(elapsed/.13));
          y+=Math.abs(angle)*FOOT+bounce;
        }
      }
      if(py(y)<-size*.1||py(y+H)>h+size*.1) continue;
      jar(x,y,angle);
      if(c.centers&&i){
        dirty=true;
        g.fillStyle=ink;
        g.beginPath();g.arc(px(centers[i]),py(i*H),4,0,Math.PI*2);g.fill();
      }
    }
    if(phase==='move'||phase==='fall') jar(r.x,r.surface+r.y);
    if(failing&&age<(collapse?1.04:1.34)){
      const {miss,sign}=failure;
      const t=miss?age:Math.max(0,age-.07);
      const theta=miss?0:-sign*Math.min(2.6,t*t*(2.75+last.error*1.65));
      const dx=miss?0:sign*(t*(.36+last.error*.55)+1.95*t*t);
      const fall=miss?r.v*t+.5*c.gravity*t*t:8*Math.max(0,t-.26)**2;
      jar(r.x+dx,r.surface-fall,theta);
    }
    if(visible.length>capacity){
      masks.dispose();
      capacity=visible.length*2;
      masks=createLipMasks(T,capacity);
      scene.add(masks.view);
    }
    masks.setProjectedWidth(size*dpr);
    masks.update(visible);
    renderer.render(scene,camera);
    const impactX=px(r.top),impactY=py(score*H);
    frame.elapsed=elapsed;
    burst(g,r,frame,w,h,impactX,impactY,size,low);
    if(frame.active||end||hit||elapsed<c.life)dirty=true;
    frame.x=Math.min(w-90,Math.max(90,impactX));
    frame.y=py(r.surface)-size*.17;
    frame.milestone=isMilestone(score);
    frame.jarWidth=size;
    frame.topY=py(r.surface);
    frame.movingY=py(r.surface+r.y+H);
    frame.visible=visible.length;
    return frame;
  }
  return {resize,draw,frame,sky,info:renderer.info,canvas:renderer.domElement,
    dispose(){sky.dispose();masks.dispose();disposeStand();renderer.dispose();renderer.forceContextLoss();fx.remove();renderer.domElement.remove()}};
}
