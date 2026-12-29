import { createWishes, type WishStatus } from './wishes';
import { startAuth, type Status } from './anonymous';
declare const __BUILD_TIME__: string;

function panel() {
  const box = document.createElement('details');
  box.id = 'infra';
  box.open = true;
  box.innerHTML = `
    <style>
      #infra {position:fixed;z-index:2147483646;inset:calc(env(safe-area-inset-top) + var(--ds-margin)) var(--ds-margin) auto auto;
        max-width:calc(100% - 2 * var(--ds-margin));max-height:80vh;overflow:auto;touch-action:pan-y;
        color:var(--ds-berry-ink);font:var(--ds-body);background:var(--ds-milk-cream);border-radius:var(--ds-radius-panel)}
      #infra:not([open]) {right:50%;transform:translateX(50%);width:max-content}
      body.wishing #infra:not([open]) {display:none}
      #infra summary {padding:var(--ds-gap) var(--ds-margin);font:var(--ds-title);cursor:pointer;min-height:var(--ds-touch);box-sizing:border-box}
      #infra dl {margin:0 0 var(--ds-gap);display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--ds-gap-min) var(--ds-gap)}
      #infra dd {margin:0;overflow-wrap:anywhere;user-select:text}
      #infra dt {font-weight:bold}
      #infra button {width:100%}
      #infra button+button {margin-top:var(--ds-gap)}
      #infra {overscroll-behavior:contain}
    </style>
    <summary>연결 테스트</summary>
    <section class="ds-panel"><dl aria-live="polite"></dl><button type="button" class="ds-cta">연결 재시도</button><button type="button" class="ds-cta is-secondary">소원 데이터 새로고침</button></section>`;
  document.body.append(box);
  const [retry, refresh] = box.querySelectorAll('button');
  let auth: Status;
  let wishes: WishStatus | undefined;
  const dl = box.querySelector('dl')!;
  const host = location.hostname;
  const env = host.endsWith('.pages.dev') ? 'Cloudflare Pages' : import.meta.env.DEV ? '개발 서버' : '정적 빌드';
  return {
    retry, refresh,
    render(s: Status) { auth = s; draw(); },
    update(s: WishStatus) { wishes = s; draw(); }
  };
  function draw() {
    const s = auth;
    const board = wishes?.board, mine = board?.mine;
    const own = !board ? '미확인' : !mine ? '없음' : 'hidden' in mine ? '숨김' : mine.body;
    refresh.disabled = s.busy || !!wishes?.busy;
    retry.disabled = refresh.disabled;
    const rows = {
      환경: env + ' · ' + host, 빌드: import.meta.env.DEV ? "로컬 개발" : __BUILD_TIME__, Supabase: s.connection, 'Auth 응답': s.response,
      인증: s.auth, UUID: s.id, 세션: s.session, '공개 MQTT': '비활성화', '마지막 확인': s.time, '인증 오류': s.error || '없음',
      '소원 DB': wishes?.connection ?? '미확인',
      '내 소원 등록': board ? (mine ? '있음' : '없음') : '미확인', '내 소원': own,
      '공개 소원': board ? '다른 사람 ' + board.items.length + '건' + (board.more ? ' 이상' : '') : '미확인',
      '최근 등록': wishes?.created ?? '—', '최근 교체': wishes?.replaced ?? '—',
      '받은 응원': mine && 'counts' in mine ? mine.counts.join(' / ') + ' (이뤄짐 / 힘내세요 / 나도 응원)' : '—',
      '내가 응원한 글': board ? board.items.filter(item => item.choice).length + '건 (불러온 목록)' : '미확인',
      '내 신고': board ? board.reported_count + '건 (교체·삭제 제외)' : '미확인',
      '최근 응원': wishes?.cheer ?? '—', '최근 신고': wishes?.report ?? '—',
      '작성자 알림': wishes?.notices ?? '—',
      '최근 삭제': wishes?.deleted ?? '—', '소원 오류': wishes?.error || '없음'
    };
    dl.replaceChildren(...Object.entries(rows).flatMap(([label, value]) => {
      const dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label;
      dd.textContent = value;
      return [dt, dd];
    }));
    retry.setAttribute('aria-busy', String(s.busy));
    refresh.setAttribute('aria-busy', String(!!wishes?.busy));
  }
}

if (window === window.top) {
  const diagnostics = new URLSearchParams(location.search).get('infra') === '1' ? panel() : null;
  const auth = startAuth(s => diagnostics?.render(s));
  const wishes = createWishes(auth, s => diagnostics?.update(s));
  type LipRpc = (name: 'lip_today' | 'lip_begin' | 'lip_finish', args: Record<string, unknown>) => Promise<unknown>;
  const map = (window as Window & { village?: { lipBooth?: { connect: (rpc: LipRpc) => void }, WI?: { connect: (api: typeof wishes) => void } } }).village;
  map?.WI?.connect(wishes);
  map?.lipBooth?.connect(async (name, args) => {
    const client = await auth.authenticated();
    const { data, error } = await client.rpc(name, args);
    if (error) throw error;
    return data;
  });
  if (diagnostics) {
    const refresh = () => wishes.refresh().catch(() => undefined);
    diagnostics.retry.onclick = () => auth.retry().then(refresh);
    diagnostics.refresh.onclick = refresh;
    void refresh();
  }
}
