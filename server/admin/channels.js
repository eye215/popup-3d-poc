'use strict';
const $=id=>document.getElementById(id);
const endpoint='/admin/channels/api';
let token='',timer,epoch=0,applied,editing=false,pending=false,polling=false;
const login=$('login'),form=$('capacity-form'),input=$('capacity'),apply=$('apply'),notice=$('notice');
function tell(message){notice.textContent=message;notice.hidden=!message}
function presets(){for(const button of document.querySelectorAll('[data-capacity]'))button.setAttribute('aria-pressed',String(input.value===button.dataset.capacity))}
function render(data){
  applied=data.capacity;
  $('current').textContent=data.capacity;
  if(!editing){input.value=String(data.capacity);presets()}
  apply.disabled=pending||!input.validity.valid||Number(input.value)===applied;
  $('players').textContent=data.players;$('channel-count').textContent=data.channels.length;
  $('live').textContent='실시간 연결됨';
  const rows=data.channels.map(room=>{
    const li=document.createElement('li'),line=document.createElement('div'),name=document.createElement('strong'),count=document.createElement('span'),state=document.createElement('span'),progress=document.createElement('progress');
    line.className='channel-line';name.textContent='채널 '+room.channel;count.className='channel-count';count.textContent=room.players+' / '+room.capacity+'명';state.className='channel-state';state.textContent=room.players>room.capacity?'정원 초과':room.accepting?'입장 가능':'입장 마감';
    line.append(name,count,state);progress.className='channel-progress';progress.max=room.capacity;progress.value=Math.min(room.players,room.capacity);progress.setAttribute('aria-label',`채널 ${room.channel} 접속 ${room.players}명, 정원 ${room.capacity}명`);li.append(line,progress);return li;
  });
  $('channels').replaceChildren(...rows);
}
async function request(method='GET',capacity){
  const response=await fetch(endpoint,{method,headers:{Authorization:'Bearer '+token,...(method==='POST'?{'Content-Type':'application/json'}:{})},...(method==='POST'?{body:JSON.stringify({capacity})}:{}),cache:'no-store',signal:AbortSignal.timeout(5000)});
  const data=await response.json();if(!response.ok)throw Error(data.error||'서버 요청 실패');return data;
}
function disconnect(){epoch++;clearInterval(timer);token='';editing=false;pending=false;polling=false;input.value='';input.disabled=false;for(const button of document.querySelectorAll('[data-capacity]'))button.disabled=false;apply.removeAttribute('aria-busy');$('code').value='';$('login-panel').hidden=false;$('dashboard').hidden=true;tell('')}
async function refresh(){
  if(pending||polling||!token)return;
  const generation=epoch;polling=true;
  try{const result=await request();if(generation===epoch&&!pending)render(result)}catch{if(generation===epoch){$('live').textContent='연결 끊김';apply.disabled=true}}
  finally{if(generation===epoch)polling=false}
}
login.addEventListener('submit',async event=>{
  event.preventDefault();const button=login.querySelector('button');button.disabled=true;
  token=$('code').value.trim();
  try{const data=await request();$('code').value='';$('login-panel').hidden=true;$('dashboard').hidden=false;editing=false;render(data);tell('');timer=setInterval(refresh,1500)}
  catch(error){token='';tell(error instanceof Error?error.message:'연결에 실패했습니다.')}
  finally{button.disabled=false}
});
function edit(){editing=true;presets();apply.disabled=pending||!input.validity.valid||Number(input.value)===applied}
input.addEventListener('input',edit);
for(const button of document.querySelectorAll('[data-capacity]'))button.addEventListener('click',()=>{input.value=button.dataset.capacity;edit()});
form.addEventListener('submit',async event=>{
  event.preventDefault();if(pending||!token||!input.reportValidity()||Number(input.value)===applied)return;
  const generation=++epoch,value=Number(input.value);polling=false;pending=true;apply.disabled=true;apply.setAttribute('aria-busy','true');
  input.disabled=true;for(const button of document.querySelectorAll('[data-capacity]'))button.disabled=true;
  try{const data=await request('POST',value);if(generation===epoch){editing=false;pending=false;render(data);tell(`채널당 정원을 ${data.capacity}명으로 변경했습니다.`)}}
  catch(error){if(generation===epoch){$('live').textContent='변경 확인 필요';tell(error instanceof Error?error.message:'정원 변경에 실패했습니다.')}}
  finally{if(generation===epoch){pending=false;input.disabled=false;for(const button of document.querySelectorAll('[data-capacity]'))button.disabled=false;apply.removeAttribute('aria-busy');apply.disabled=!input.validity.valid||Number(input.value)===applied}}
});
$('logout').addEventListener('click',disconnect);
