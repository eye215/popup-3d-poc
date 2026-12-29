import {mkdirSync,readFileSync,unlinkSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

export function pidFile(name:string,port:number){
  return resolve('.run',name+'-'+port+'.pid');
}

export function registerProcess(name:string,port:number){
  const path=pidFile(name,port);
  mkdirSync('.run',{recursive:true});
  writeFileSync(path,String(process.pid));
  process.once('exit',()=>{
    try{if(readFileSync(path,'utf8')===String(process.pid))unlinkSync(path)}catch{}
  });
}
