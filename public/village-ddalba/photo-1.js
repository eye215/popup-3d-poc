/* the camera button: a photo of the character from the front, where it stands, with the village behind it. Parts from design-system/. c: the few things of the page it needs */
window.setupPhoto=c=>{
const{S,cv,render,act,look}=c,el=(t,p={})=>Object.assign(document.createElement(t),p);
document.head.append(el('style',{textContent:`body.photo .bar,body.photo .side,body.photo #joy,body.photo #quest,body.photo #mi,body.photo #go,body.photo #tag,body.photo #near,body.photo #wnear,body.photo #snap,body.photo #wear,body.photo #thanks,body.photo #prize,body.photo #truck,body.photo #pbtag,body.photo #bqtag,body.photo #spin,body.photo .nick,body.photo .doing{display:none!important}
#shoot,#shot{position:fixed;inset:0;pointer-events:none;z-index:6;font:var(--ds-body);color:var(--ds-berry-ink)}#shoot[hidden],#shot[hidden]{display:none}#shoot>*,#shot>*{pointer-events:auto}
#shoot .x{position:absolute;left:calc(var(--ds-margin) + env(safe-area-inset-left));top:calc(var(--ds-margin) + env(safe-area-inset-top))}
#shoot .row{position:absolute;left:0;right:0;bottom:calc(28px + env(safe-area-inset-bottom));display:flex;justify-content:center;align-items:center;gap:var(--ds-gap)}
#shoot .take{width:72px;height:72px;border-radius:50%;padding:0;border:4px solid var(--ds-snow-white);background:linear-gradient(var(--ds-strawberry-pink),var(--ds-action-pink));box-shadow:var(--ds-glass-shadow),0 0 0 2px var(--ds-glass-line);cursor:pointer;margin:0 var(--ds-gap)}#shoot .take:active{transform:scale(.95)}
#shot{display:grid;place-items:center;pointer-events:auto;background:color-mix(in srgb,var(--ds-baby-pink) 60%,transparent)}#shot .ds-panel{background:var(--ds-snow-white);width:min(300px,calc(100vw - 64px));box-sizing:border-box;display:grid;gap:var(--ds-gap);position:relative}#shot img{width:100%;max-height:58dvh;object-fit:contain;border-radius:var(--ds-radius-tile);display:block}#shot .x{position:absolute;right:-8px;top:-8px;background:var(--ds-snow-white)}`}));
const btn=(k,label,cls='')=>{const b=el('button',{className:'ds-icon-btn is-busy-background '+cls,innerHTML:dsIcon(k)});b.setAttribute('aria-label',label);return b};
const box=el('div',{id:'shoot',hidden:true}),row=el('div',{className:'row'}),take=el('button',{className:'take'}),x=btn('close','사진 그만 찍기','x');take.setAttribute('aria-label','사진 찍기');
const poses=[['wave','손인사',1],['heart','하트',c.HEART],['vee','브이',c.VEE]].map(([k,n,g])=>{const b=btn(k,n+' 포즈');b.onclick=()=>act(S,g,3.4);return b});row.append(poses[0],poses[1],take,poses[2],btn('flip','앞뒤 바꾸기'));box.append(x,row);
row.lastChild.onclick=()=>{S.yaw+=Math.PI};
const shot=el('div',{id:'shot',hidden:true}),card=el('div',{className:'ds-panel'}),im=el('img',{alt:'방금 찍은 사진'}),save=el('button',{className:'ds-cta',innerHTML:dsIcon('save')+'사진 저장'}),x2=btn('close','닫기','x');shot.setAttribute('role','dialog');card.append(im,save,x2);shot.append(card);document.body.append(box,shot);
let was=null,file=null;
const P={on:false,hides(o){const a=o.x-S.x,b=o.z-S.z,u=-a*Math.sin(S.yaw)-b*Math.cos(S.yaw),v=a*Math.cos(S.yaw)-b*Math.sin(S.yaw);return u>-.4&&u<S.dist+1.5&&Math.abs(v)<1.6},open(){if(P.on||S.view!=='walk')return;P.on=true;was=[S.yaw,S.dist,S.pitch];S.yaw=S.face+Math.PI;S.dist=4;S.pitch=.06;box.hidden=false;document.body.classList.add('photo')},
close(){if(!P.on)return;P.on=false;[S.yaw,S.dist,S.pitch]=was;box.hidden=shot.hidden=true;document.body.classList.remove('photo')},
take(){render();const d=el('canvas',{width:cv.width,height:cv.height});d.getContext('2d').drawImage(cv,0,0);const raw=atob(d.toDataURL('image/jpeg',.92).split(',')[1]);const bytes=Uint8Array.from(raw,ch=>ch.charCodeAt(0));if(im.src)URL.revokeObjectURL(im.src);file=new File([bytes],'ddalba-photo-'+Date.now()+'.jpg',{type:'image/jpeg'});im.src=URL.createObjectURL(file);shot.hidden=false;savePhoto()}};
x.onclick=P.close;take.onclick=P.take;x2.onclick=()=>shot.hidden=true;
async function savePhoto(){if(!file)return;if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}const a=el('a',{href:im.src,download:file.name});document.body.append(a);a.click();a.remove()}
save.onclick=savePhoto;
addEventListener('keydown',e=>{if(e.code==='Escape'&&P.on)shot.hidden?P.close():shot.hidden=true});
return P};
