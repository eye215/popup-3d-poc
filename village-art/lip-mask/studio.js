import * as THREE from './three.module.min.js';
import {createLipMasks,HEIGHT,mark} from './product.js';

const $=id=>document.getElementById(id);
document.querySelector('.brand path').setAttribute('d',mark);
$('berry').innerHTML=dsIcon('strawberry');
const canvas=document.querySelector('canvas');
function fail(message){
  $('problem').textContent=message;
  $('problem').hidden=false;
}
try { studio() } catch(e) {
  fail('3D 미리보기를 시작하지 못했습니다. WebGL 2를 지원하는 브라우저에서 다시 열어 주세요.');
  console.error(e);
}

function studio(){
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-1,1,1,-1,.01,200);
  const jars=createLipMasks(THREE);
  scene.add(jars.view);
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{falloff:{value:0}},
    vertexShader:`varying vec2 coord;
    void main(){
      coord=uv-.5;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`varying vec2 coord;
    uniform float falloff;
    void main(){
      vec2 p=coord*vec2(2.85,1.55);
      float l=length(p);
      float contact=1.-smoothstep(.35,.5,l);
      float soft=exp(-l*l*5.4);
      vec2 off=p-vec2(.23,.035);
      float penumbra=exp(-dot(off,off)*2.8);
      float fade=1.-smoothstep(.36,.5,max(abs(coord.x),abs(coord.y)));
      fade*=1.-smoothstep(falloff*.74,falloff,abs(coord.x));
      gl_FragColor=vec4(.55,.175,.26,(.26*contact+.16*soft+.14*penumbra)*fade);
    }`
  }));
  shadow.renderOrder=-1;
  scene.add(shadow);
  const mats=Array.from({length:50},()=>new THREE.Matrix4());
  const angles=[[0,11],[0,0],[90,0],[0,90]];
  const counts=[1,10,30,50];
  const viewButtons=[...$('views').children], countButtons=[...$('counts').children];
  const rad=Math.PI/180,clamp=THREE.MathUtils.clamp;
  let count=1,yaw=0,pitch=11,zoom=1,shift=0,spin=false,view=0;
  let width=0,height=0,scale=1,order=0,first=-1,last=-1;
  const select=(buttons,index)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  function rotate(on){
    spin=on;
    $('spin').setAttribute('aria-pressed',String(spin));
    if(spin){
      if(Math.abs(pitch)>89)pitch=11;
      view=-1;
      select(viewButtons,view);
    }
  }
  function aim(i){
    rotate(false);view=i;
    [yaw,pitch]=angles[i];
    shift=0;zoom=1;select(viewButtons,i);layout();
  }
  function stack(i){
    count=counts[i];order=0;
    $('detail').hidden=count===1;
    $('guide').textContent=count===1
      ?'드래그로 회전 · 휠 또는 두 손가락으로 확대 · 두 번 눌러 초기화'
      :'확대 후 위아래로 드래그해 층 이동 · 배율을 눌러 전체 보기';
    select(countButtons,i);
    // From exactly above a tower occludes every jar below the lid.
    aim(Math.abs(pitch)>85?0:Math.max(0,view));
  }
  function layout(){
    if(!width||!height)return;
    const tilt=rad*pitch, turn=rad*yaw;
    const cos=Math.cos(tilt),sin=Math.sin(tilt);
    const h=HEIGHT*count,visibleHeight=h*cos+Math.abs(sin);
    const fit=Math.min(width*.81,height*(count===1 ? .795 : .91)/visibleHeight);
    const limit=Math.max(4,count*1.05);
    zoom=clamp(zoom,.55,limit);
    scale=fit*zoom;
    jars.setProjectedWidth(scale*renderer.getPixelRatio());
    const maxShift=Math.max(0,(visibleHeight-height/scale)/2+.08);
    shift=clamp(shift,-maxShift,maxShift);
    // Pan in camera space. At high magnification an individual layer can fill the viewport.
    camera.left=-width/(2*scale);camera.right=-camera.left;
    camera.top=height/(2*scale)+shift;camera.bottom=shift-height/(2*scale);
    camera.updateProjectionMatrix();
    camera.position.set(Math.sin(turn)*cos*68,h/2+sin*68,Math.cos(turn)*cos*68);
    camera.up.set(-Math.sin(turn)*sin,cos,-Math.cos(turn)*sin);
    camera.lookAt(0,h/2,0);
    // Intersect the orthographic view with the tower. At close zoom only send
    // visible layers to the GPU. Include the projected radius at both ends.
    const next=sin>=0?1:-1;
    const step=HEIGHT*cos;
    const margin=height/(2*scale)+Math.abs(sin)*.5;
    const low=step<1e-5?0:clamp(Math.floor(count/2+(shift-margin)/step),0,count-1);
    const high=step<1e-5?count:clamp(Math.ceil(count/2+(shift+margin)/step),low+1,count);
    if(order!==next||first!==low||last!==high){
      order=next;first=low;last=high;
      for(let i=0;i<high-low;i++){
        const k=next>0?low+i:high-1-i;
        mats[i].makeTranslation(0,k*HEIGHT,0);
      }
      jars.update(mats.slice(0,high-low));
    }
    shadow.visible=sin>=0&&low===0;
    shadow.quaternion.copy(camera.quaternion);
    shadow.scale.set(2.85,1.55*(.072+.91*Math.abs(sin)),1);
    shadow.material.uniforms.falloff.value=width/(2*scale*2.85);
    shadow.position.set(0,-.004,0).addScaledVector(camera.getWorldDirection(direction),1.1);
    const value=Math.round(zoom*100)+'%';
    if($('percent').textContent!==value)$('percent').textContent=value;
    const action=zoom>1.1?'전체 보기':'부분 확대';
    if($('detail').textContent!==action)$('detail').textContent=action;
    $('plus').disabled=zoom>=limit;
    $('minus').disabled=zoom<=.55;
  }
  const direction=new THREE.Vector3();
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight;
    renderer.setSize(width,height,false);
    layout();
  }
  viewButtons.forEach((b,i)=>b.onclick=()=>aim(i));
  countButtons.forEach((b,i)=>b.onclick=()=>stack(i));
  $('spin').onclick=()=>{rotate(!spin);layout()};
  function magnify(factor,offset=0){
    const from=scale;
    zoom*=factor;layout();
    shift+=offset*(1/from-1/scale);layout();
  }
  $('detail').onclick=()=>{
    if(zoom>1.1){zoom=1;shift=0;layout();return}
    if(Math.abs(pitch)>55)aim(0);
    zoom=count/3.2;shift=0;layout();
  };
  $('minus').onclick=()=>magnify(.8);
  $('plus').onclick=()=>magnify(1.25);
  $('percent').onclick=()=>{zoom=1;shift=0;layout()};
  function orbit(x,y){
    rotate(false);yaw=(yaw+x)%360;pitch=clamp(pitch+y,-90,90);
    view=-1;select(viewButtons,view);layout();
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    const box=canvas.getBoundingClientRect();
    magnify(Math.exp(clamp(-e.deltaY*(e.deltaMode ? .028 : .0018),-.35,.35)),height/2-e.clientY+box.top);
  },{passive:false});
  const touches=new Map();
  let lastTap=0,start=null;
  const distance=([a,b])=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    start=touches.size===1?{x:e.clientX,y:e.clientY}:null;
    canvas.style.cursor='grabbing';rotate(false);
  };
  canvas.onpointermove=e=>{
    const old=touches.get(e.pointerId);
    if(!old)return;
    const before=[...touches.values()];
    const dx=e.clientX-old.x,dy=e.clientY-old.y;
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===1){
      if(e.shiftKey||(count>1&&zoom>1.1)){
        shift+=dy/scale;
        orbit(-dx*.52,0);
      }else orbit(-dx*.52,dy*.41);
    }else if(touches.size===2){
      const after=[...touches.values()];
      shift+=dy/(2*scale);
      magnify(distance(after)/distance(before),height/2+canvas.getBoundingClientRect().top-(after[0].y+after[1].y)/2);
    }
  };
  function release(e){
    if(!touches.delete(e.pointerId))return;
    if(!touches.size)canvas.style.cursor='';
    if(start&&e.type==='pointerup'&&Math.hypot(start.x-e.clientX,start.y-e.clientY)<6){
      if(lastTap&&performance.now()-lastTap<320){aim(0);lastTap=0}
      else lastTap=performance.now();
    }
    start=null;
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release;
  canvas.onkeydown=e=>{
    const action={ArrowLeft:()=>orbit(10,0),ArrowRight:()=>orbit(-10,0),
      ArrowUp:()=>orbit(0,10),ArrowDown:()=>orbit(0,-10),'+':()=>magnify(1.25),
      '=':()=>magnify(1.25),'-':()=>magnify(.8),'0':()=>aim(0)}[e.key];
    if(action){e.preventDefault();action()}
  };
  new ResizeObserver(resize).observe(canvas);
  resize();stack(0);
  let previous=0,frames=0,since=0,active=true,frame=0;
  function tick(t){
    if(!active)return;
    frame=0;
    if(!since)since=t;
    if(spin){yaw=(yaw+Math.min(80,t-previous)*.021)%360;layout()}
    previous=t;
    renderer.render(scene,camera);
    const stats=renderer.info.render;
    for(const [key,n] of [['calls',stats.calls],['triangles',stats.triangles]]){
      const el=$(key);
      if(el.dataset.n!==String(n)){el.dataset.n=n;el.textContent=n.toLocaleString('en-US')}
    }
    frames++;
    if(t-since>=750){
      $('fps').textContent=Math.round(1000*(frames-1)/(t-since));
      frames=1;since=t;
    }
    frame=requestAnimationFrame(tick);
  }
  function resume(){
    if(!active&&!document.hidden&&!renderer.getContext().isContextLost()){
      active=true;frames=since=0;frame=requestAnimationFrame(tick);
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){active=false;cancelAnimationFrame(frame)}else resume()});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;cancelAnimationFrame(frame);fail('3D 화면 복구를 기다리고 있습니다.')});
  canvas.addEventListener('webglcontextrestored',()=>{$('problem').hidden=true;resume()});
  frame=requestAnimationFrame(tick);
}
