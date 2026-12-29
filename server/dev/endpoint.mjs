// Operator-only discovery. Send a fixed read-only command, never browser input.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
const aws=(command,...args)=>JSON.parse(execFileSync('aws',[
  '--profile','grovewell-dev','--region','ap-northeast-2','--no-cli-pager','--output','json',
  'ssm',command,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:15000}));
async function discover(){
  const id=readFileSync('.run/dev-instance','utf8').trim();
  if(!/^i-[0-9a-f]{17}$/.test(id))throw Error('Invalid instance');
  const script=`set -eu
systemctl is-active --quiet laneige-tunnel
inv=$(systemctl show --value -p InvocationID laneige-tunnel)
journalctl -b "_SYSTEMD_INVOCATION_ID=$inv" -o cat --no-pager | grep -oE 'https://[a-z0-9-]+[.]trycloudflare[.]com' | tail -1`;
  const cmd=aws('send-command','--instance-ids',id,'--document-name','AWS-RunShellScript',
    '--parameters',JSON.stringify({commands:[script]}),'--timeout-seconds','60').Command.CommandId;
  for(let i=0;i<12;i++){
    await sleep(2000);
    const res=aws('get-command-invocation','--instance-id',id,'--command-id',cmd);
    if(['Pending','InProgress','Delayed'].includes(res.Status))continue;
    const url=res.StandardOutputContent.trim();
    if(res.Status!=='Success'||!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url))break;
    writeFileSync('.run/endpoint.tmp',url,{mode:0o600});
    renameSync('.run/endpoint.tmp','.run/endpoint');
    console.log('Development tunnel address updated.');
    return;
  }
  throw Error('Tunnel not ready');
}
discover().catch(()=>{console.error('Check AWS login, EC2 state and SSM Run Command permissions.');process.exitCode=1});
