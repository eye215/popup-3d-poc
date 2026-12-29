import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {sign} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
const key=readFileSync(process.env.CREDENTIALS_DIRECTORY+'/register.pem');
const cmd=(exe,...args)=>execFileSync(exe,args,{encoding:'utf8',timeout:5000}).trim();
let last='',renew=0;
for(;;){
  try{
    const url=cmd('journalctl','-b','-u','laneige-tunnel','-o','cat','--no-pager','-g','https://[a-z0-9-]+[.]trycloudflare[.]com','-n','1')
      .match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/g)?.at(-1);
    if(url&&(url!==last||Date.now()>renew)){
      const time=Date.now(),sig=sign(null,Buffer.from(url+'\n'+time),key).toString('base64');
      const res=await fetch('https://laneige-dev-router.cosre7.workers.dev/register',{method:'POST',redirect:'error',
        body:JSON.stringify({url,time,sig}),signal:AbortSignal.timeout(8000)});
      if(!res.ok)throw Error();
      console.log('Tunnel registered');
      last=url;
      renew=time+120000;
    }
  }catch{console.warn('Retrying registration')}
  await wait(10000);
}
