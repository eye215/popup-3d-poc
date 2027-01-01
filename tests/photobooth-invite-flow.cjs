const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2] || 'public/jjim/photobooth/booth.js','utf8');
const fn=src.slice(src.indexOf('const canConfigureFriends'),src.indexOf('async function loadFour'));
const click=src.match(/^\$\('#invite-next'\)\.onclick=.*$/m)[0];
const ready=src.match(/^const friendsReady = .*$/m)[0];
const roster=src.match(/^const includedIds=.*$/m)[0];
const update=src.slice(src.indexOf('function updateShutter(){'),src.indexOf('let invited='));
const elements={'#invite-next':{},'#invite-content':{replaceChildren(){}},'#shutter':{},'#capture-help':{},'#capture-invite':{}};
const ctx={setupMode:null,room:{code:'ABC123',host:true,joining:false,members:[{id:'me',ready:true}],me:'me'},app:{dataset:{screen:'invite'}},$:key=>elements[key],friendsPanel(){return{}},show(x){ctx.app.dataset.screen=x},state:{friends:true,cameraError:false},byLink:false,hostSessionActive:false,canShoot:()=>true};
vm.createContext(ctx);vm.runInContext(fn+click+'\n'+roster+'\n'+ready+'\n'+update,ctx);
const render=()=>{ctx.app.dataset.screen='invite';vm.runInContext('renderInvite()',ctx);};
render();assert.equal(elements['#invite-next'].disabled,false);elements['#invite-next'].onclick();assert.equal(ctx.app.dataset.screen,'layout');assert.equal(ctx.setupMode,'as');
vm.runInContext('updateShutter()',ctx);assert.equal(elements['#shutter'].disabled,false);assert.match(elements['#capture-help'].textContent,/친구가 오기 전에도/);
ctx.room.members.push({id:'friend',ready:false});vm.runInContext('updateShutter()',ctx);assert.equal(elements['#shutter'].disabled,false);
ctx.room.members[1].ready=true;vm.runInContext('updateShutter()',ctx);assert.equal(elements['#shutter'].disabled,false);
ctx.room.host=false;render();assert.equal(elements['#invite-next'].hidden,true);elements['#invite-next'].onclick();assert.equal(ctx.app.dataset.screen,'invite');vm.runInContext('updateShutter()',ctx);assert.equal(elements['#shutter'].disabled,true);
ctx.room.host=true;ctx.room.joining=true;render();assert.equal(elements['#invite-next'].disabled,true);
ctx.room.joining=false;render();assert.equal(elements['#invite-next'].disabled,false);
ctx.state.friends=false;vm.runInContext('updateShutter()',ctx);assert.doesNotMatch(elements['#capture-help'].textContent,/친구가 오기 전에도/);ctx.state.friends=true;
ctx.room.code='';render();assert.equal(elements['#invite-next'].disabled,true);
assert.match(src,/sendLook\(\); if\(room.host\)room.send/);assert.match(src,/if\(party==='friends'&&room.host\)sendLook\(\);/);
console.log('PASS: host-only setup advance with 1 member; guests cannot configure; no room/connecting blocked; no host outfit selection required; shutter remains enabled without ready guests; late-join configuration send paths retained.');

assert.doesNotMatch(src,/guestLook|exampleLooks|inviteStyle/);
assert.doesNotMatch(src,/searchParams\.set\('look'/);
assert.match(src,/ownLook \|\|= stage.getLook\(\);stage.setLook\(ownLook\)/);
const stage=fs.readFileSync('public/jjim/photobooth/village-stage.js','utf8');
const resolve=stage.slice(stage.indexOf('const validLook='),stage.indexOf('export async function createStage'))+';initialVisitorLook()';
const oldLook='12345678901234567890',randomLook='11111111111111111111';
function resolveLook(hash,saved,live){let calls=0;let val=vm.runInNewContext(resolve,{window:{opener:live?{photoOwnLook:()=>live}:null},location:{hash},localStorage:{getItem:()=>saved}});if(!val){calls++;val=randomLook;}return {val,calls};}
assert.match(stage,/if\(!validLook\(code\)\)code=frame.contentWindow.photoOwnLook/);
assert.deepEqual(resolveLook('#'+oldLook,null),{val:oldLook,calls:0});
const stored=JSON.stringify([...Array.from(oldLook,x=>parseInt(x,36)-1),'guest']);
assert.deepEqual(resolveLook('',stored),{val:oldLook,calls:0});
assert.deepEqual(resolveLook('',stored,randomLook),{val:randomLook,calls:0});
assert.deepEqual(resolveLook('#'+oldLook,stored,randomLook),{val:oldLook,calls:0});
assert.deepEqual(resolveLook('',null),{val:randomLook,calls:1});
const portraits=src.slice(src.indexOf('const peerPortraits='),src.indexOf('function getStage()'));
const messages=[],portrait='data:image/webp;base64,AAAA';
const pc={room:{code:'ABC123',host:true,me:'me',members:[{id:'me'},{id:'friend'}],send:m=>messages.push(m)},choicePortraits:{own:portrait},app:{dataset:{screen:'invite'}},renderInvite(){}};
vm.createContext(pc);vm.runInContext(portraits,pc);vm.runInContext('sendOwnPortrait();sendOwnPortrait();',pc);assert.equal(messages.length,1);
vm.runInContext('receivePortrait("friend",{from:"spoof",data:"data:image/webp;base64,AAAA"});',pc);assert.equal(messages.length,2);assert.equal(messages[1].from,'friend');
vm.runInContext('receivePortrait("outside",{data:"data:image/webp;base64,AAAA"});receivePortrait("friend",{data:"https://bad.example/a"});',pc);assert.equal(messages.length,2);
console.log('PASS: saved/current look retained; new guest uses map initializer; no outfit in link; verified peer portrait relay and validation.');

const roomSource=fs.readFileSync('public/jjim/photobooth/room.js','utf8');
assert.doesNotMatch(roomSource,/guests.size >= MAX - 1 \|\| room.busy/);
const handler=src.slice(src.indexOf("$('#shutter').addEventListener('click'"),src.indexOf('// `shared`'));
const sess={room:{host:true,me:'me',members:[{id:'me',ready:true}],send(m){sess.sent.push(m)}},state:{friends:true,cuts:4,fourFrame:0},sent:[],shots:[],canShoot:()=>true,delay:3,sessionOrder:null,$:()=>({addEventListener(_,fn){sess.click=fn}}),shoot(x){sess.shots.push(x)}};
vm.createContext(sess);vm.runInContext(roster+'\n'+handler,sess);
sess.click();assert.deepEqual(Array.from(sess.sessionOrder),['me']);assert.equal(sess.shots[0],undefined);
sess.room.members.push({id:'late',ready:true});assert.deepEqual(Array.from(sess.sessionOrder),['me']);
sess.sessionOrder=null;sess.click();assert.deepEqual(Array.from(sess.shots[1].order),['me','late']);
sess.room.members.push({id:'later',ready:true});assert.deepEqual(Array.from(sess.shots[1].order),['me','late']);
sess.room.host=false;sess.click();assert.equal(sess.shots.length,2);
assert.match(src,/!m.order.includes\(room.me\)/);
assert.match(src,/m.t === 'gone' \|\| \(m.t==='skip'/);
assert.match(src,/mine.unavailable.has\(id\)/);
assert.match(src,/hostSessionActive\|\|state.busy/);
assert.match(src,/show\('party'\);\}\);/);
assert.match(src,/toInvite\(\);if\(!room.code&&!room.joining\)room.open\(\)/);
assert.doesNotMatch(src,/invitePage|invite-pages/);
assert.match(src,/if\(party==='friends'\)mode='as'/);assert.match(src,/if\(m.mode!=='as'\|\|!m.configured/);assert.match(src,/app.dataset.screen==='layout'&&setupParty==='friends'\)target='invite'/);
assert.match(src,/room.send\(\{t:'avatar-cut'/);
assert.match(src,/scene\(\[localPeople\[i\],image\]/);
console.log('PASS: roster captured at session start, unready/late participants excluded until subsequent session, solo host and guest gating, no mid-session admission refusal.');

// Host disconnect recovery: finished photos survive; a code-joined guest
// can keep shooting alone; the invite-link path returns to the world.
const closeSrc=src.slice(src.indexOf('function handleRoomClosed('),src.indexOf('let friendsHere ='));
function disconnect(screen,byLink,configured=true,why='host-left'){
 const x={friendsHere:'old',sharing:{},sessionOrder:['host','guest'],hostSessionActive:true,hostConfig:'look',pendingLook:{},state:{friends:true},setupParty:'friends',
  app:{dataset:{screen}},room:{code:'',joining:false},byLink,configured,stopped:false,redirected:false,
  stopShared(){x.stopped=true;x.sharing=null;},gather(){},updateShutter(){},toast(){},loading(){},
  show(v){x.app.dataset.screen=v;},setTimeout(fn){fn();},location:{replace(){x.redirected=true;}},mapAddress(){return '/world';}};
 vm.runInNewContext(closeSrc+'\nhandleRoomClosed("closed",why);',{...x,why,stopShared:x.stopShared,show:x.show});
 return x;
}
assert.equal(disconnect('printing',true).app.dataset.screen,'result');
assert.equal(disconnect('result',true).redirected,false);
assert.equal(disconnect('booth',false).state.friends,false);
assert.equal(disconnect('invite',false,false).app.dataset.screen,'party');
assert.equal(disconnect('booth',true).redirected,true);
assert.equal(disconnect('invite',false,false,'error').app.dataset.screen,'invite');
assert.doesNotMatch(src,/until\([^\n]*Infinity/);
console.log('PASS: host disconnect recovery, finished print preserved, bounded wait for shared results.');

