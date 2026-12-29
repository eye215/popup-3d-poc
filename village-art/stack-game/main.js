import {createStackGame} from './game.js';

const root=document.querySelector('#lip-stack');
const debug=new URLSearchParams(location.search).get('debug')==='1';
const game=createStackGame({debug});
try {
  game.mount(root);
  if(debug){
    const {addPanel}=await import('./debug.js');
    addPanel(game);
  }
} catch(error) {
  game.destroy();
  root.textContent='게임을 열 수 없습니다. WebGL 2를 지원하는 브라우저에서 다시 시도해 주세요.';
  console.error(error);
}
window.addEventListener('pagehide',e=>{if(!e.persisted)game.destroy()});
export {game};
