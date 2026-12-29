// Only browser-safe Supabase projects and publishable keys may enter either bundle.
export function validProject(url: string) {
  return /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url);
}
export function publicKey(key: string) {
  return /^sb_publishable_[\w-]+$/.test(key);
}

export function roomEndpoint(value: string) {
  if (!value) return null;
  const url = new URL(value);
  if (!['ws:', 'wss:'].includes(url.protocol) || url.username || url.password || url.search || url.hash)
    throw Error('Use a ws or wss endpoint without credentials');
  return url;
}
