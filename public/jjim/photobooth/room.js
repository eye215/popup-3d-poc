// A room of up to four phones for shooting four cuts together. Phones talk directly to each other (WebRTC);
// PeerJS's public server only introduces them. Only finished cuts are sent, never the camera's video.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PREFIX = 'ddalba-booth2-', MAX = 4, WAIT = 15000;
const random = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => LETTERS[x % LETTERS.length]).join('');
export const cleanCode = x => String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);

let library = null;
function loadPeer() {
  return library ||= new Promise((resolve, reject) => {
    const s = document.createElement('script'); s.src = new URL('../vendor/peerjs/peerjs-1.5.5.min.js', import.meta.url).href;
    s.onload = () => resolve(window.Peer); s.onerror = () => { s.remove(); library = null; reject(Error('peerjs')); };
    document.head.append(s);
  });
}
const within = (promise, ms = WAIT) => Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(Error('timeout')), ms))]);

// onChange(): members or the code changed. onMessage(from, message). onClosed(text): the room is gone.
export function createRoom({ onChange, onMessage, onClosed }) {
  let peer = null, up = null, guests = new Map(), ready = false, offset = 0, bestTrip = Infinity, visit = 0;
  const room = { code: '', host: false, me: '', members: [], joining: false };
  const post = (c, m) => { if (c?.open) try { c.send(m); } catch (error) { console.warn('room', error); } };
  const everyone = (m, except) => guests.forEach((g, id) => { if (id !== except) post(g.c, m); });
  // The moving pictures are skipped for a phone that still has the last ones on their way.
  const busy = c => (c?.dataChannel?.bufferedAmount || 0) > 60000;
  function sync() {
    room.members = [{ id: room.me, ready }, ...Array.from(guests, ([id, g]) => ({ id, ready: g.ready }))];
    everyone({ t: 'members', members: room.members }); onChange();
  }
  async function connect(id) {
    const Peer = await loadPeer(), mine = visit;
    // The id is made here: asking the server for one is an extra request that the booth's privacy guard refuses.
    const p = peer = new Peer(id, { debug: 0, ...window.boothPeerServer });
    await within(new Promise((resolve, reject) => { p.once('open', resolve); p.once('error', reject); }));
    if (mine !== visit) { p.destroy(); throw Error('left'); }
    p.on('error', error => console.warn('room', error.type));
    p.on('disconnected', () => { if (p === peer && !p.destroyed) setTimeout(() => { if (p === peer && p.disconnected && !p.destroyed) p.reconnect(); }, 800); });
    return p;
  }
  function close() { visit++; ready=false;offset=0;bestTrip=Infinity;room.busy=false; try { peer?.destroy(); } catch { /* already gone */ } peer = up = null; guests = new Map(); Object.assign(room, { code: '', host: false, me: '', members: [], joining: false }); }
  function leave(text = '', why = '') { const had = room.code || room.joining; close(); onChange(); if (had && text) onClosed(text, why); }

  Object.assign(room, {
    leave,
    async open() {
      close(); room.joining = true; onChange();
      const code = random(6), mine = visit;
      try {
        const p = await connect(PREFIX + code);
        p.on('connection', c => c.on('open', () => {
          if (guests.size >= MAX - 1) { post(c, { t: 'full' }); setTimeout(() => c.close(), 500); return; }
          guests.set(c.peer, { c, ready: false });
          c.on('data', m => {
            const g = guests.get(c.peer); if (!g || !m || typeof m !== 'object') return;
            if (m.t === 'ready') { g.ready = m.v === true; sync(); }
            else if (m.t === 'ping') post(c, { t: 'pong', sent: m.sent, now: Date.now() });
            else onMessage(c.peer, m);
          });
          c.on('close', () => { if (guests.delete(c.peer)) { sync(); onMessage(c.peer, { t: 'gone' }); } });
          post(c, { t: 'welcome' }); sync(); onMessage(c.peer, { t: 'came' });
        }));
        Object.assign(room, { code, host: true, me: p.id, joining: false }); sync();
      } catch (error) { if (mine === visit) { console.warn('room', error); leave('방을 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); } }
    },
    async join(code) {
      close(); code = cleanCode(code); room.joining = true; onChange();
      const mine = visit;
      try {
        const p = await connect(PREFIX + 'guest-' + random(12));
        room.me = p.id;
        const c = up = p.connect(PREFIX + code, { reliable: true });
        await within(new Promise((resolve, reject) => {
          p.once('error', reject); c.once('error', reject);
          c.on('data', m => {
            if (mine !== visit || !m || typeof m !== 'object') return;
            if (m.t === 'welcome') resolve();
            else if (m.t === 'full') reject(Object.assign(Error('full'), { text: m.busy ? '친구들이 지금 찍고 있어요. 잠시 뒤에 다시 들어와 주세요.' : '방이 가득 찼어요. 4명까지 찍을 수 있어요.' }));
            else if (m.t === 'members') { if (Array.isArray(m.members) && m.members.length <= MAX) { room.members = m.members; onChange(); } }
            // The answer that came back quickest tells the host's clock best.
            else if (m.t === 'pong') { const trip = Date.now() - m.sent; if (trip < bestTrip) { bestTrip = trip; offset = m.now - (m.sent + Date.now()) / 2; } }
            else onMessage('host', m);
          });
        }));
        c.on('close', () => { if (mine === visit) leave('친구와 연결이 끊겼어요.', 'host-left'); });
        Object.assign(room, { code, joining: false }); bestTrip = Infinity;
        for (let i = 0; i < 4; i++) setTimeout(() => post(c, { t: 'ping', sent: Date.now() }), i * 300);
        post(c, { t: 'ready', v: ready }); onChange();
      } catch (error) { if (mine === visit) { console.warn('room', error); leave(error.text || (error.type === 'peer-unavailable' ? '방을 찾을 수 없어요. 친구가 포토부스를 열어 두었는지 확인해 주세요.' : '친구와 연결하지 못했어요. 다시 시도해 주세요.')); } }
    },
    setReady(v) { if (v === ready) return; ready = v; if (room.host) sync(); else post(up, { t: 'ready', v }); },
    send(m) { if (room.host) everyone(m); else post(up, m); },
    live(m, except) { if (room.host) guests.forEach((g, id) => { if (id !== except && !busy(g.c)) post(g.c, m); }); else if (!busy(up)) post(up, m); },
    hostTime: t => t - offset // the host's moment on this phone's clock
  });
  return room;
}
