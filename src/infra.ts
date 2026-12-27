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
      #infra summary {padding:var(--ds-gap) var(--ds-margin);font:var(--ds-title);cursor:pointer;min-height:var(--ds-touch);box-sizing:border-box}
      #infra dl {margin:0 0 var(--ds-gap);display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--ds-gap-min) var(--ds-gap)}
      #infra dd {margin:0;overflow-wrap:anywhere;user-select:text}
      #infra dt {font-weight:bold}
      #infra button {width:100%}
    </style>
    <summary>연결 테스트</summary>
    <section class="ds-panel"><dl aria-live="polite"></dl><button type="button" class="ds-cta">연결 재시도</button></section>`;
  document.body.append(box);
  const retry = box.querySelector('button')!;
  const dl = box.querySelector('dl')!;
  const host = location.hostname;
  const env = host.endsWith('.pages.dev') ? 'Cloudflare Pages' : import.meta.env.DEV ? '개발 서버' : '정적 빌드';
  return {
    retry,
    render(s: Status) {
      const rows = {
        환경: env + ' · ' + host, 빌드: import.meta.env.DEV ? "로컬 개발" : __BUILD_TIME__, Supabase: s.connection, 'Auth 응답': s.response,
        인증: s.auth, UUID: s.id, 세션: s.session, '공개 MQTT': '비활성화', '마지막 확인': s.time, 오류: s.error || '없음'
      };
      dl.replaceChildren(...Object.entries(rows).flatMap(([label, value]) => {
        const dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = label;
        dd.textContent = value;
        return [dt, dd];
      }));
      retry.disabled = s.busy;
      retry.setAttribute('aria-busy', String(s.busy));
    }
  };
}

if (window === window.top) {
  const diagnostics = new URLSearchParams(location.search).get('infra') === '1' ? panel() : null;
  const retry = startAuth(s => diagnostics?.render(s));
  if (diagnostics) diagnostics.retry.onclick = retry;
}
