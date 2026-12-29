import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pidFile} from './process.js';

const web=process.argv[2]==='web';
const name=web?'web':'server';
const port=Number(web?process.env.WEB_PORT||8130:process.env.PORT||2567);
const pid=Number(readFileSync(pidFile(name,port),'utf8'));
if(!Number.isSafeInteger(pid)||pid<=1)throw Error('Invalid PID');
const cmd=execFileSync('ps',['-p',String(pid),'-o','command='],{encoding:'utf8'}).trim();
if(!cmd.includes(process.cwd()+'/node_modules/tsx/')||!cmd.endsWith('src/'+name+'.ts'))
  throw Error('Process does not match this project. Refusing to stop it.');
process.kill(pid,'SIGTERM');
console.log('Sent SIGTERM to',name,pid);
