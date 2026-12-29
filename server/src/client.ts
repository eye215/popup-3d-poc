import {Client,type Room} from '@colyseus/sdk';
import {CHANNEL_JOIN_PATH,requestedChannel,requestedInvite,validInviteId,channelLink,villageShareLink,type InviteOutcome} from './channel-invite.js';
import {compact,type Move,type Presence} from './protocol.js';
import {createChannelNotices,overflowNotice} from './channel-notice.js';

declare const ROOM_URL:string;
type MapView={
  S:{x:number;z:number;land?:unknown;view?:string};
  DR:{nameOk:(s:string)=>string;on?:boolean};
  SM?:{on?:boolean};GF?:{open?:boolean};WI?:{on?:boolean};photo?:{on?:boolean};PG?:{mode?:unknown};lipBooth?:{active?:boolean};
};
type Peer={peer:string;presence:Presence;kind:'viewer'};
type Update=(event:{peers:Peer[]})=>void;
const browser=window as unknown as Window & {village:MapView;connectVillageRoom?:(map:string)=>unknown;villageShareUrl?:(home:string)=>string;openingOn?:boolean};

// Personal services run in the existing, separate infra.ts entry.
if(window===top&&new URLSearchParams(location.search).get('net')!=='0'){
  browser.connectVillageRoom=connect;
}

function tabKey(){
  // A duplicated tab may inherit sessionStorage. Reuse only on an actual reload.
  const key='village.local.tab';
  try{
    if((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type==='reload'){
      const prior=sessionStorage.getItem(key);
      if(prior&&/^[a-f0-9]{32}$/.test(prior))return prior;
    }
  }catch{}
  const value=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  try{sessionStorage.setItem(key,value)}catch{}
  return value;
}

function connect(_map:string){
  const endpoint=ROOM_URL||location.origin.replace(/^http/,'ws');
  const sdk=new Client(endpoint,{fetchFn:(url,init)=>fetch(url,{...init,signal:AbortSignal.timeout(8000)})});
  const tab=tabKey(),peers=new Map<string,Peer>();
  let sent:Presence|undefined,waitingSince=0;
  let current:Room|undefined,latest:Presence|undefined,update:Update=()=>{};
  let timer=0,attempt=0,stopped=false,connecting=false,players=0,rx=0,tx=0,ping:number|undefined;
  const params=new URLSearchParams(location.search);
  const panel=import.meta.env.DEV&&params.get('net')==='1'&&params.get('debug')==='1'?makePanel():null;
  let status='연결 중',rates='–',assignedChannel:number|undefined;
  let preferred=requestedChannel(params),incomingInvite=requestedInvite(params),inviteStatus='';
  let ownInvite:string|undefined;
  const notices=createChannelNotices(()=>{
    const v=browser.village;
    return !!v&&!document.hidden&&!browser.openingOn&&!document.getElementById('opening')&&
      !v.S.land&&!v.DR.on&&!v.SM?.on&&!v.GF?.open&&!v.WI?.on&&!v.photo?.on&&!v.PG?.mode&&!v.lipBooth?.active&&
      !document.querySelector('dialog[open]');
  });
  // Resolve at click time; never reuse the invitation URL or a disconnected room.
  browser.villageShareUrl=home=>villageShareLink(home,!!current,assignedChannel,ownInvite);
  function render(){
    if(!panel)return;
    const v=browser.village;
    const other=Array.from(peers.values(),({peer,presence:{l,p,b}})=>
      [v?.DR.nameOk(String(l[20]))||'손님',peer,p.slice(0,2).join(', '),['','과일 수확','스무디','립 마스크 쌓기','눈썰매','눈사람','소원'][b]].join(' '));
    panel.title.textContent='네트워크 · '+status+' · '+players+'명';
    panel.lines([
      endpoint,'Room '+(current?.roomId??'–')+' · 채널 '+(assignedChannel??'–'),
      ...(inviteStatus?[inviteStatus]:[]),
      ...(assignedChannel?['채널 초대 링크: '+channelLink(location.href,assignedChannel,ownInvite)]:[]),
      '나 '+(current?.sessionId??'–')+' · '+(v?[v.S.x,v.S.z].map(n=>n.toFixed(2)).join(', '):'–'),
      'FPS '+(document.getElementById('fps')?.textContent??'–').replace(/FPS/i,'')+' · Ping '+(ping??'–')+' ms',
      '송/수신 '+rates+'건/초 · 재시도 '+attempt,
      ...other
    ]);
  }
  function publish(){update({peers:Array.from(peers.values())})}
  function send(){
    if(!current||!latest)return;
    current.send('move',compact(latest,sent));
    sent=latest;tx++;
  }
  function disconnected(){
    current=undefined;assignedChannel=undefined;ownInvite=undefined;notices.clear();sent=undefined;waitingSince=0;peers.clear();players=0;ping=undefined;publish();
    clearTimeout(timer);
    if(!stopped){
      status='재연결 중';attempt++;
      timer=window.setTimeout(join,Math.min(10000,500*2**Math.min(5,attempt-1))+Math.random()*300);
    }
    render();
  }
  async function join(){
    if(connecting||stopped||current)return;
    clearTimeout(timer);connecting=true;
    try{
      const requested=preferred;
      let room:Room;
      let outcome:InviteOutcome|undefined;
      if(requested!==undefined){
        const response=await sdk.http.post(CHANNEL_JOIN_PATH,{body:{tab,channel:requested,invite:incomingInvite}});
        const data=response.data as {seat:Parameters<Client['consumeSeatReservation']>[0];outcome:InviteOutcome};
        room=await sdk.consumeSeatReservation(data.seat);
        outcome=data.outcome;
      }else room=await sdk.joinOrCreate('village',{tab});
      if(stopped){void room.leave();return}
      room.reconnection.enabled=false;
      current=room;status='연결됨';attempt=0;
      // Consume the preference only after a socket successfully joins. A later
      // reconnect follows the existing automatic allocation policy.
      preferred=undefined;incomingInvite=undefined;
      inviteStatus=requested===undefined?'':outcome==='joined'?`초대 채널 ${requested} 입장 성공`:
        outcome==='full'?`초대 채널 ${requested} 정원 초과 · 자동 배정`:`초대 채널 ${requested} 없음 · 자동 배정`;
      room.onLeave(code=>{
        if(current!==room)return;
        if(code===4003||code===4002){
          stopped=true;status=code===4003?'세션 교체됨':'입력 거부됨';
        }
        disconnected();
      });
      let guestNoticePending=requested!==undefined&&outcome==='full';
      room.onMessage('*',(type,data)=>{
        if(room!==current)return;
        rx++;
        if(type==='channel'){
          assignedChannel=data.number;
          if(guestNoticePending){guestNoticePending=false;notices.enqueue(overflowNotice('guest',{requested,assigned:assignedChannel}))}
          render();return;
        }
        if(type==='invite-token'){if(validInviteId(data)){ownInvite=data;render()}return}
        if(type==='invite-overflow'){notices.enqueue(overflowNotice('sender',data));return}
        if(type==='count'){players=data;render();return}
        if(type==='snapshot')peers.clear();
        if(type==='gone')peers.delete(data);
        else if(type==='snapshot'||type==='delta'){
          for(const [peer,move] of data as [string,Move][]){
            if(peer===room.sessionId)continue;
            const l=move.l??peers.get(peer)?.presence.l;
            if(l)peers.set(peer,{peer,presence:{...move,l},kind:'viewer'});
          }
        }
        publish();
      });
      send();render();
    }catch{disconnected()}finally{connecting=false}
  }
  let stats=0;
  function start(){
    stopped=false;
    if(!stats)stats=window.setInterval(()=>{
      const r=current,now=Date.now();
      // A suspended mobile socket may never report close on return from sleep.
      if(r&&waitingSince&&now-waitingSince>10000){
        disconnected();
        void r.leave(false);
      }else if(r&&!waitingSince){
        waitingSince=now;
        r.ping(ms=>{if(r===current){ping=ms;waitingSince=0}});
      }
      rates=tx+' / '+rx;tx=rx=0;render();
    },panel?1000:4000);
    void join();
  }
  addEventListener('online',join);
  addEventListener('pagehide',()=>{
    stopped=true;clearInterval(stats);stats=0;
    const r=current;disconnected();void r?.leave();
  });
  addEventListener('pageshow',e=>{if(e.persisted)start()});
  return {
    every:.07,delay:.16,
    get live(){return !!current},
    onPeers(fn:Update){update=fn;start()},
    async presence(data:Presence){latest=data;send()}
  };
}
function makePanel(){
  const box=document.createElement('details'),title=document.createElement('summary'),text=document.createElement('div');
  box.id='village-net';box.className='ds-panel';box.open=true;
  const style=document.createElement('style');
  style.textContent=`
    #village-net {
      position:fixed;z-index:15;top:calc(env(safe-area-inset-top) + var(--ds-margin));
      inset-inline:0;margin-inline:auto;width:max-content;max-width:calc(100vw - 2 * var(--ds-margin));
      background:color-mix(in srgb,var(--ds-milk-cream) 85%,transparent);padding:0 var(--ds-gap-min);word-break:keep-all
    }
    #village-net summary{cursor:pointer;line-height:var(--ds-touch);font-weight:bold;touch-action:manipulation}
    #village-net .stats {
      overflow-wrap:anywhere;overflow:auto;max-height:calc(36dvh - var(--ds-touch) - var(--ds-gap));
      touch-action:pan-y;overscroll-behavior:contain;padding-bottom:var(--ds-gap)
    }
    @media (orientation:landscape){
      #village-net .stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:var(--ds-gap)}
    }
  `;
  text.className='stats';
  document.head.append(style);box.append(title,text);document.body.append(box);
  function lines(values:string[]){
    const map=document.getElementById('mp')!.getBoundingClientRect();
    const settings=document.getElementById('st')!.getBoundingClientRect();
    if(map.width&&settings.width){
      const width=settings.left-map.right;
      box.style.maxWidth='calc('+width+'px - 2 * var(--ds-gap-min))';
      box.style.left=map.right+'px';
      box.style.right=innerWidth-settings.left+'px';
    }
    while(text.childElementCount>values.length)text.lastElementChild!.remove();
    values.forEach((value,i)=>{
      const row=text.children[i]??text.appendChild(document.createElement('div'));
      if(row.textContent!==value)row.textContent=value;
    });
  }
  return {title,lines};
}
