// Channel numbers are preferences, not private room identifiers or credentials.
export const CHANNEL_JOIN_PATH='/channels/join';
export type InviteOutcome='joined'|'full'|'missing';
export function validChannel(value:unknown):value is number{
  return typeof value==='number'&&Number.isSafeInteger(value)&&value>=1;
}
export function requestedChannel(params:URLSearchParams):number|undefined{
  const values=params.getAll('channel');
  if(values.length!==1||!/^\d{1,16}$/.test(values[0]))return;
  const number=Number(values[0]);
  return validChannel(number)?number:undefined;
}
export function validInviteId(value:unknown):value is string{
  return typeof value==='string'&&/^[a-f0-9]{36}$/.test(value);
}
export function requestedInvite(params:URLSearchParams):string|undefined{
  const values=params.getAll('invite');
  return values.length===1&&validInviteId(values[0])?values[0]:undefined;
}
export type ChannelOverflow={requested:number;assigned:number};
export function validOverflow(value:unknown):value is ChannelOverflow{
  const data=value as Partial<ChannelOverflow>|null;
  return !!data&&validChannel(data.requested)&&validChannel(data.assigned)&&data.requested!==data.assigned;
}
export function channelLink(page:string,channel:number,invite?:string){
  const url=new URL(page);
  // Share only the channel preference, not personal links, tracking or debug flags.
  url.search='';url.hash='';url.searchParams.set('net','1');url.searchParams.set('channel',String(channel));
  if(validInviteId(invite))url.searchParams.set('invite',invite);
  return url.href;
}

// A disconnected or not-yet-assigned client shares the original public home.
export function villageShareLink(home:string,online:boolean,channel:unknown,invite?:string){
  return online&&validChannel(channel)?channelLink(home,channel,invite):home;
}
