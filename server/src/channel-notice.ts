import {validOverflow,type ChannelOverflow} from './channel-invite.js';

export type ChannelNotice=ChannelOverflow&{side:'guest'|'sender'};
export function overflowNotice(side:ChannelNotice['side'],value:unknown):ChannelNotice|undefined{
  return validOverflow(value)?{side,requested:value.requested,assigned:value.assigned}:undefined;
}
export function noticeCopy(notice:ChannelNotice){
  const {side,requested,assigned}=notice;
  return side==='guest'?{
    title:'친구의 채널이 가득 찼어요',
    description:`초대받은 ${requested}채널의 정원이 가득 차서\n${assigned}채널에 입장했어요.`
  }:{
    title:'친구가 다른 채널에 입장했어요',
    description:`${requested}채널의 정원이 가득 차서\n친구가 ${assigned}채널에 입장했어요.`
  };
}

// One modal at a time, only when the normal village is ready. No fake channel
// information: both numbers come from the successful server-side allocation.
export function createChannelNotices(ready:()=>boolean){
  const queue:ChannelNotice[]=[];
  let active:HTMLDialogElement|undefined,timer=0;
  function schedule(){
    if(timer||active||!queue.length)return;
    timer=window.setTimeout(()=>{timer=0;show()},250);
  }
  function show(){
    if(active||!queue.length)return;
    if(!ready()){schedule();return}
    const {title,description}=noticeCopy(queue.shift()!);
    const dialog=document.createElement('dialog');
    dialog.id='channel-notice';
    dialog.className='ds-panel ds-modal is-busy-background';
    dialog.setAttribute('aria-labelledby','channel-notice-title');
    dialog.setAttribute('aria-describedby','channel-notice-description');
    const heading=document.createElement('h2');heading.id='channel-notice-title';heading.textContent=title;
    const body=document.createElement('p');body.id='channel-notice-description';body.textContent=description;
    const button=document.createElement('button');button.className='ds-cta';button.type='button';button.textContent='확인';
    dialog.append(heading,body,button);
    if(!document.getElementById('channel-notice-style')){
      const style=document.createElement('style');style.id='channel-notice-style';
      style.textContent=`
        #channel-notice{margin:auto;width:min(100% - 2 * var(--ds-margin),calc(8 * var(--ds-touch)));max-width:calc(100% - 2 * var(--ds-margin));box-sizing:border-box;word-break:keep-all}
        #channel-notice::backdrop{background:color-mix(in srgb,var(--ds-berry-ink) 15%,transparent)}
        #channel-notice p{margin:0;font:var(--ds-body);white-space:pre-line}
      `;
      document.head.append(style);
    }
    active=dialog;
    button.onclick=()=>dialog.close();
    // Don't send keys intended for the modal to the global map controls.
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.addEventListener('close',()=>{
      dialog.remove();if(active===dialog)active=undefined;schedule();
    });
    document.body.append(dialog);dialog.showModal();
  }
  return {
    enqueue(notice:ChannelNotice|undefined){if(notice&&queue.length<256){queue.push(notice);schedule()}},
    clear(){queue.length=0;clearTimeout(timer);timer=0;active?.close()}
  };
}
