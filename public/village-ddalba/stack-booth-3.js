// Same-origin modal keeps the map's global input handlers and styles outside the game.
window.setupLipBooth=({JB,S,gl,prog,nickname,allowed,release})=>{
  const at=JB.at(0,.7);
  const button=document.createElement('button'), label=document.createElement('span');
  button.id='lipStackGo';
  button.className='ds-cta';
  button.textContent='립 마스크 쌓기';
  label.id='lipStackLeader';
  button.hidden=label.hidden=true;
  document.body.append(label,button);
  let dialog=null,draw=null,loading=false,rpc,leader=null,next=0,pending=false,dirty=false;
  const test=[...new URLSearchParams(location.search).keys()].some(k=>/^(test|debug|dev|infra|bench|studio)/i.test(k));
  async function refresh(){
    if(!rpc||pending)return;
    pending=true;
    dirty=false;
    next=Date.now()+30000;
    try{
      const row=await rpc('lip_today', {p_known:leader?.id??null});
      if(!row?.unchanged){
        leader=row;
        label.textContent=row?'오늘 1등 · '+row.nickname+' · '+row.score+'개':'';
      }
    }catch{next=Date.now()+60000}
    finally{pending=false;if(dirty)refresh()}
  }
  function render(P,V){
    if(!draw){
      if(!loading){
        loading=true;
        import('./stack-3/display.js').then(m=>draw=m.display(gl,prog,JB)).catch(console.error);
      }
      return;
    }
    draw(P,V,leader);
  }
  function update(vp){
    const d=Math.hypot(S.x-at.x,S.z-at.z);
    const ok=JB.m&&allowed()&&!dialog;
    button.hidden=!ok||d>=3.45;
    label.hidden=true;
    if(!ok||d>16)return;
    if(Date.now()>=next&&!document.hidden)refresh();
    if(!leader||d>7)return;
    const {x,z}=JB.at(0,.64),y=.31*JB.k;
    const clip=i=>vp[i]*x+vp[4+i]*y+vp[8+i]*z+vp[12+i];
    const w=clip(3);
    if(w<=0)return;
    const u=clip(0)/w,v=clip(1)/w;
    if(Math.abs(u)>.93||Math.abs(v)>.91)return;
    label.hidden=false;
    label.style.transform='translate(-50%,-50%) translate('+(u+1)*50+'vw,'+(1-v)*50+'vh)';
  }
  function open(){
    if(dialog||button.hidden||!allowed())return;
    release();
    const state={x:S.x,z:S.z,yaw:S.yaw,pitch:S.pitch,dist:S.dist,face:S.face};
    const host=dialog=document.createElement('dialog');
    const frame=document.createElement('iframe');
    host.id='lipStackModal';
    frame.title='립 마스크 쌓기';
    function close(){
      if(dialog!==host)return;
      frame.disposeGame?.();
      host.close();host.remove();dialog=null;
      Object.assign(S,state);release();
      button.blur();
    }
    let session;
    frame.begin=({debug})=>{
      const name=nickname();
      session=rpc&&!test&&!debug&&name
        ?rpc('lip_begin',{p_nickname:name}).catch(()=>null):null;
    };
    frame.finish=async ({debug,score,layers})=>{
      const started=session;
      session=null;
      if(debug||!started)return;
      const id=await started;
      if(!id)return;
      try{
        await rpc('lip_finish',{p_id:id,p_score:score,p_layers:layers});
        dirty=true;
        refresh();
      }catch{console.warn('립 마스크 기록을 저장하지 못했습니다.')}
    };
    frame.leave=close;
    host.oncancel=e=>{e.preventDefault();close()};
    frame.src='stack-3/booth.html';
    host.append(frame);document.body.append(host);host.showModal();
    frame.focus();
  }
  button.onclick=open;
  window.addEventListener('keydown',e=>{
    if(!dialog&&!button.hidden&&!e.repeat&&e.code==='KeyE'&&!e.target.closest('input,textarea,[contenteditable]')){
      e.preventDefault();open();
    }
  });
  return {connect(fn){rpc=fn},render,update,get active(){return !!dialog}};
};
