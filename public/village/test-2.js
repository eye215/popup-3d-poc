/* Render test panel. Frame statistics follow the earlier jjimjilbang crowd test, so the numbers mean the same:
   3 s warm-up, 1% low = 1000 / mean of the slowest 1% of frames, stutter = a frame over 33.4 ms while walking. */
window.setupTest = v => {
  if (setupTest.done) return; setupTest.done = true;
  const { S, O, M, st, gl, joy } = v, $ = i => document.getElementById(i), KEY = 'snowy-village-tests';
  const css = document.createElement('style');
  css.textContent = `#tp{position:fixed;left:8px;right:8px;bottom:8px;max-height:68vh;overflow:auto;background:#fffafc;border-radius:20px;padding:14px;touch-action:pan-y;box-shadow:0 6px 30px #5b2b4540;max-width:560px;margin:auto}
#tp[hidden],#tm[hidden]{display:none}#tp h2{font:400 19px/1.2 Jua,sans-serif;margin:0}#tp h3{font-size:14px;margin:14px 0 6px}#tp .r{display:flex;flex-wrap:wrap;gap:6px}
#tp button{background:#f7e6ee;padding:0 12px;font-size:14px}#tp button[aria-pressed=true],#tp .go{background:var(--berry);color:#fff}#tp .go{width:100%;margin-top:14px;min-height:50px;font-size:17px}
#tp .hd{display:flex;justify-content:space-between;align-items:center;gap:8px}#tp p{margin:6px 0 0;font-size:13px}#tp .res{border-top:1px solid #ecd5e0;padding:9px 0;font-size:14px;font-variant-numeric:tabular-nums}#tp .res b{font-size:16px}
#tp textarea{width:100%;height:90px;font:12px monospace;margin-top:8px}
#tm{position:fixed;left:50%;top:82px;transform:translateX(-50%);background:#fffafc;border-radius:16px;padding:10px 14px;display:flex;gap:12px;align-items:center;white-space:nowrap;font-variant-numeric:tabular-nums}#tm b{display:inline-block;min-width:2ch;font-size:22px;text-align:right}#tm button{background:var(--berry);color:#fff}
body.testing .bar,body.testing .side{display:none}`;
  document.head.append(css);
  const cfg = { count: 50, gather: 15, sec: 60, target: 30, auto: true, near: 0, lod: 15, shadow: true, cull: true, scale: 1, pr: 1.5, tex: 4096 };
  const groups = [
    ['캐릭터 수', 'count', [1, 10, 30, 50, 100, 150, 200, 500, 1000, 2000].map(n => [n, n + '명'])],
    ['모이기', 'gather', [[0, '흩어짐'], [7, '7m'], [15, '15m'], [20, '20m']]],
    ['측정 시간', 'sec', [[20, '20초'], [60, '1분'], [300, '5분'], [600, '10분']]],
    ['목표 FPS', 'target', [[30, '30'], [60, '60']]],
    ['내 캐릭터', 'auto', [[true, '저절로 걷기'], [false, '내가 조이스틱으로']]],
    ['자세한 모델로 그릴 최대 인원', 'near', [[0, '제한 없음'], [30, '30명'], [50, '50명'], [80, '80명'], [100, '100명'], [150, '150명']]],
    ['멀면 가벼운 모델로 (LOD)', 'lod', [[0, '끄기'], [12, '12m'], [15, '15m'], [18, '18m'], [25, '25m'], [35, '35m'], [50, '50m']]],
    ['그림자', 'shadow', [[true, '켜기'], [false, '끄기']]],
    ['화면 밖 안 그리기', 'cull', [[true, '켜기'], [false, '끄기']]],
    ['화면 해상도', 'scale', [[.5, '50%'], [.75, '75%'], [1, '100%']]],
    ['최대 픽셀 비율', 'pr', [[1, '1'], [1.5, '1.5'], [2, '2'], [3, '3']]],
    ['캐릭터 텍스처', 'tex', [[1024, '1024'], [2048, '2048'], [4096, '원본']]]
  ];
  const presets = {
    '멀리까지 자세히': { near: 100, lod: 50, shadow: true, cull: true, scale: 1, pr: 2, tex: 2048 },
    '최적화 후': { near: 30, lod: 25, shadow: true, cull: true, scale: 1, pr: 2, tex: 2048 },
    '최적화 전': { near: 0, lod: 0, shadow: true, cull: true, scale: 1, pr: 3, tex: 4096 },
    '60fps 도전': { near: 30, lod: 12, shadow: true, cull: true, scale: .75, pr: 1.5, tex: 1024 }
  };
  const tp = document.createElement('section'); tp.id = 'tp'; tp.hidden = true; tp.setAttribute('aria-label', '렌더링 테스트');
  tp.innerHTML = `<div class="hd"><h2>렌더링 테스트</h2><button id="tx">닫기</button></div>
<h3>빠른 설정</h3><div class="r" id="tq"></div><button class="go" id="tg">측정 시작</button><p id="tn" role="status"></p><div id="to"></div>
<h3>결과</h3><div id="tl"></div><div class="r"><button id="tj">JSON 복사</button><button id="tc">CSV 복사</button><button id="te">기록 비우기</button></div><textarea id="ta" readonly hidden aria-label="결과 텍스트"></textarea>`;
  const tm = document.createElement('div'); tm.id = 'tm'; tm.hidden = true; tm.innerHTML = '<span id="tnow" hidden>지금 <b></b> fps</span><span id="tt1"></span><button id="ts">멈춤</button>';
  document.body.append(tp, tm);
  let store = []; try { store = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store.slice(-30))); } catch {} };

  const note = t => { $('tn').textContent = t; };
  function apply(what) {
    // thousands of full models at once can crash a phone, so the light model stays on there
    if (cfg.count > 500 && !cfg.lod && !cfg.near) { cfg.lod = 25; cfg.near = 50; note('500명이 넘으면 폰이 멈출 수 있어서 가벼운 모델을 켰어요.'); }
    Object.assign(O, { near: cfg.near || Infinity, lod: !!cfg.lod, lodD: cfg.lod || 15, shadow: cfg.shadow, cull: cfg.cull, scale: cfg.scale, pr: cfg.pr });
    S.hi = false; $('q').setAttribute('aria-pressed', false); v.size();
    if (what === 'tex' || what === 'all') M.tex(cfg.tex);
    if (what === 'count' || what === 'gather' || what === 'all') { O.gather = cfg.gather; v.crowd(cfg.count - 1); if (!cfg.gather) v.gather(0); if (S.view !== 'walk') v.view(S.view); Object.assign(S, { x: 0, z: 26 + (cfg.gather || 14) * .3, face: Math.PI, yaw: Math.PI, pitch: .2, dist: 9.5 }); }
    paint();
  }
  function paint() {
    $('tq').replaceChildren(...Object.entries(presets).map(([k, p]) => button(k, Object.keys(p).every(q => cfg[q] === p[q]), () => { Object.assign(cfg, p); note(''); apply('all'); })));
    $('to').replaceChildren(...groups.flatMap(([title, key, list]) => { const h = document.createElement('h3'), r = document.createElement('div'); h.textContent = title; r.className = 'r'; r.append(...list.map(([val, t]) => button(t, cfg[key] === val, () => { cfg[key] = val; note(''); apply(key); }))); return [h, r]; }));
    $('tl').replaceChildren(...(store.length ? store.slice().reverse().slice(0, 12).map(r => { const d = document.createElement('div'), b = document.createElement('b'), x = r.results; d.className = 'res'; b.textContent = `${r.characters}명 · 평균 ${x.avgFps}fps`; d.append(b, document.createElement('br'), `1% Low ${x.low1Fps} · 끊김 ${x.moveStutters}회 · 그리는 삼각형 ${(x.trianglesAvg / 1000).toFixed(0)}k · ${x.meetsTarget ? '목표 통과' : '목표 미달'}`, document.createElement('br'), `${r.label} · ${r.durationSec}초`); return d; }) : ['아직 측정한 기록이 없어요.']));
  }
  function button(t, on, f) { const b = document.createElement('button'); b.textContent = t; b.setAttribute('aria-pressed', on); b.onclick = f; return b; }
  $('tt').onclick = () => { tp.hidden = false; apply('all'); }; $('tx').onclick = () => { tp.hidden = true; };

  /* ---- measuring ---- */
  const low = a => { if (!a.length) return 0; const s = Float64Array.from(a).sort(), w = s.subarray(Math.floor(s.length * .99)); return 1000 / (w.reduce((p, c) => p + c, 0) / w.length); };
  const sum = a => a.reduce((p, c) => p + c, 0), mean = a => a.length ? sum(a) / a.length : 0, fps = a => a.length ? a.length / (sum(a) / 1000) : 0, f1 = n => +n.toFixed(1);
  let run = null, hand = false, lock = null; joy.addEventListener('pointerdown', () => { hand = true; }); for (const e of ['pointerup', 'pointercancel']) joy.addEventListener(e, () => { hand = false; });
  const label = () => [cfg.gather ? `밀집 ${cfg.gather}m` : '흩어짐', cfg.lod ? `LOD ${cfg.lod}m` : 'LOD 끔', cfg.near ? `자세히 ${cfg.near}명` : '', cfg.shadow ? '그림자' : '', cfg.cull ? '' : '화면 밖도 그림', `해상도 ${cfg.scale * 100}%`, `픽셀 ${Math.min(devicePixelRatio, cfg.pr)}`, `텍스처 ${cfg.tex}`].filter(Boolean).join(' · ');
  $('tg').onclick = () => {
    note(''); apply('all'); tp.hidden = true; tm.hidden = false; document.body.classList.add('testing');
    const start = performance.now() + 3000; $('tnow').hidden = true; run = { start, tick: start, soon: start, few: 0, win: [], cpuWin: [], all: [], cpu: [], calls: [], tris: [], move: [], line: [], hidden: false, label: label(), cfg: { ...cfg } };
    navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {});
  };
  $('ts').onclick = () => finish(performance.now());
  document.addEventListener('visibilitychange', () => { if (document.hidden && run) run.hidden = true; });
  M.frame = (t, ms, cpu, calls, tris, moving) => {
    if (!run) return; const r = run, now = performance.now(), left = Math.ceil(r.cfg.sec - (now - r.start) / 1000);
    if (r.cfg.auto && !hand) { const a = now / 1000 * 1.2; st.on = true; st.x = Math.sin(a); st.y = -Math.cos(a); }
    if (now < r.start) { $('tt1').textContent = `준비 중 ${Math.ceil((r.start - now) / 1000)}`; return; }
    r.all.push(ms); r.cpu.push(cpu); r.calls.push(calls); r.tris.push(tris); r.win.push(ms); r.cpuWin.push(cpu); if (moving) r.move.push(ms);
    // the number of this very moment: how many pictures came in the last half second
    r.few++; if (now - r.soon >= 500) { $('tnow').hidden = false; $('tnow').children[0].textContent = Math.round(r.few / ((now - r.soon) / 1000)); r.few = 0; r.soon = now; }
    if (now - r.tick >= 1000) { r.line.push({ t: f1((now - r.start) / 1000), fps: f1(r.win.length / ((now - r.tick) / 1000)), frameMsMax: f1(Math.max(...r.win)), cpuMs: +mean(r.cpuWin).toFixed(2), drawCalls: calls, triangles: Math.round(tris), near: M.near, far: M.far });
      $('tt1').textContent = `평균 ${fps(r.all).toFixed(1)} · ${Math.max(0, left)}초 남음`; r.win = []; r.cpuWin = []; r.tick = now; if (left <= 0) finish(now); }
  };
  function finish(now) {
    const r = run; run = null; if (!r) return; if (!hand) { st.on = false; st.x = st.y = 0; } lock?.release().catch(() => {}); lock = null;
    tm.hidden = true; tp.hidden = false; document.body.classList.remove('testing');
    if (r.all.length < 10) { note('너무 빨리 멈춰서 기록하지 않았어요.'); return; }
    if (r.hidden) { note('중간에 화면을 벗어나서 이번 측정은 버렸어요. 다시 해주세요.'); return; }
    const s = Float64Array.from(r.all).sort(), p = q => +s[Math.min(s.length - 1, Math.floor(s.length * q))].toFixed(2), avg = fps(r.all), dbg = gl.getExtension('WEBGL_debug_renderer_info');
    const el = (now - r.start) / 1000, first = mean(r.line.filter(x => x.t <= 60).map(x => x.fps)), last = mean(r.line.filter(x => x.t > el - 60).map(x => x.fps));
    store.push({ id: Math.random().toString(36).slice(2, 10), scene: 'snowy-smoothie-village', startedAt: new Date(Date.now() - (now - r.start)).toISOString(), durationSec: f1(el), label: r.label, characters: r.cfg.count, settings: r.cfg,
      device: { userAgent: navigator.userAgent, gpu: String(gl.getParameter(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), devicePixelRatio, canvas: `${gl.drawingBufferWidth}x${gl.drawingBufferHeight}`, viewport: `${innerWidth}x${innerHeight}` },
      results: { avgFps: f1(avg), low1Fps: f1(low(r.all)), frameMsP50: p(.5), frameMsP95: p(.95), frameMsP99: p(.99), cpuMsAvg: +mean(r.cpu).toFixed(2), drawCallsAvg: Math.round(mean(r.calls)), trianglesAvg: Math.round(mean(r.tris)), firstMinFps: f1(first), lastMinFps: f1(last), targetFps: r.cfg.target, meetsTarget: avg >= (r.cfg.target === 60 ? 59 : r.cfg.target) && low(r.all) >= r.cfg.target * .5, moveSec: f1(sum(r.move) / 1000), moveAvgFps: f1(fps(r.move)), moveLow1Fps: f1(low(r.move)), moveStutters: r.move.filter(x => x > 33.4).length }, timeline: r.line });
    store = store.slice(-30); save(); note('측정이 끝났어요.'); paint(); $('tl').scrollIntoView({ block: 'nearest' });
  }

  /* ---- results as text: this page cannot save files, so copy ---- */
  const flat = (o, k = '') => Object.entries(o).reduce((a, [n, x]) => n === 'timeline' ? a : x && typeof x === 'object' ? { ...a, ...flat(x, k + n + '.') } : { ...a, [k + n]: x }, {}), q = x => `"${String(x ?? '').replace(/"/g, '""')}"`;
  const csv = () => { const rows = store.map(r => flat(r)), keys = [...new Set(rows.flatMap(Object.keys))]; return [keys.join(','), ...rows.map(r => keys.map(k => q(r[k])).join(','))].join('\n'); };
  const copy = async t => { if (!store.length) { note('아직 복사할 기록이 없어요.'); return; } const a = $('ta'); a.hidden = false; a.value = t; try { await navigator.clipboard.writeText(t); note('복사했어요. 대화창에 붙여넣으면 돼요.'); } catch { a.focus(); a.select(); note('아래 글을 길게 눌러 복사해 주세요.'); } };
  $('tj').onclick = () => copy(JSON.stringify(store)); $('tc').onclick = () => copy(csv());
  let sure = 0; $('te').onclick = () => { if (Date.now() - sure > 4000) { sure = Date.now(); note('한 번 더 누르면 기록을 모두 지워요.'); return; } store = []; save(); $('ta').hidden = true; note('기록을 비웠어요.'); paint(); };
  v.test = { cfg, apply, get store() { return store; } };
};
