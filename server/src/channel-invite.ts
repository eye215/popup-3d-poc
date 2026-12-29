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
export function channelLink(page:string,channel:number){
  const url=new URL(page);
  // Share only the channel preference, not personal links, tracking or debug flags.
  url.search='';url.hash='';url.searchParams.set('net','1');url.searchParams.set('channel',String(channel));
  return url.href;
}

// A disconnected or not-yet-assigned client shares the original public home.
export function villageShareLink(home:string,online:boolean,channel:unknown){
  return online&&validChannel(channel)?channelLink(home,channel):home;
}
