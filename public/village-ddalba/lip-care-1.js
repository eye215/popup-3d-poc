// The room has its own renderer. Keep the live village, outfit and connection.
window.setupLipCare = ({S, DR, SKY, FP, release}) => {
  const key = 'ddalba:sweet-dream-footsteps:v1';
  const pending = 'ddalba:lip-return';
  let frame, earned = false;
  try { earned = localStorage.getItem(key) === '1'; } catch {}
  if (earned) FP.dream = true;

  const prize = document.getElementById('prize');
  const start = document.createElement('button');
  start.className = 'ds-cta';
  start.textContent = '립마스크 체험 미션 하기';
  prize.querySelector('.yes').before(start);
  function enter() {
    if (frame) return;
    release();
    prize.hidden = true;
    frame = document.createElement('iframe');
    frame.title = '립케어 체험';
    frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:1000';
    const url = new URL('../jjim/minigames/lip-care/index.html',document.baseURI);
    url.searchParams.set('hotel','1');
    url.searchParams.set('look',DR.codeOf({...DR.L,hand:0}));
    frame.src = url;
    // Only this visitor transitions to the night room. Keep the shared sky unchanged.
    SKY.at = 22;
    document.body.append(frame);
    frame.focus();
  }
  start.onclick = enter;

  function showReward() {
    const panel = document.createElement('section');
    panel.className = 'ds-panel';
    panel.id = 'dreamReward';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-labelledby','dreamTitle');
    panel.style.cssText = 'position:fixed;z-index:90;bottom:max(var(--ds-margin),env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(90%,calc(8 * var(--ds-touch)));text-align:center;max-height:90svh;overflow:auto;background:linear-gradient(155deg,var(--ds-glass-line),var(--ds-milk-cream))';
    panel.innerHTML = '<small>립마스크 체험 완료</small><h2 id="dreamTitle">Sweet Dream Footsteps</h2><canvas width="300" height="130" aria-hidden="true"></canvas><p>별빛 발자국을 받았어요.</p><button type="button" class="ds-cta">확인</button>';
    document.body.append(panel);
    const canvas = panel.querySelector('canvas');
    canvas.style.cssText = 'display:block;width:88%;margin:var(--ds-gap) auto;position:static;height:auto;background:radial-gradient(ellipse,var(--ds-glass-line),transparent 72%)';
    panel.querySelector('button').style.width = '100%';
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.animate([{opacity:0,scale:'.84'}, {opacity:1,scale:'1'}],
        {duration:520,easing:'ease-out'});
    }
    const ctx = canvas.getContext('2d');
    const color = name => getComputedStyle(panel).getPropertyValue('--ds-'+name);
    for (const side of [-1,1]) {
      ctx.save();
      ctx.translate(150+side*44,74-side*9);
      ctx.rotate(side*.26);
      const tint = color(side<0?'strawberry-pink':'banana-yellow');
      const shade = ctx.createLinearGradient(0,-36,0,36);
      shade.addColorStop(0,tint);
      shade.addColorStop(1,color('milk-cream'));
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(0,0,24,36,0,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle = tint;
      for (let i=-1;i<=1;i++) {
        ctx.beginPath();
        ctx.arc(16*i,-46+4*Math.abs(i),7,0,Math.PI*2);
        ctx.fill();
      }
      ctx.fillStyle = color('selection-gold');
      ctx.beginPath();
      for(let i=0;i<8;i++) {
        const r = i%2 ? 5 : 18;
        ctx.lineTo(side*53+r*Math.cos(i*Math.PI/4),side*9+r*Math.sin(i*Math.PI/4));
      }
      ctx.fill();
      ctx.restore();
    }
    const ok = panel.querySelector('button');
    ok.style.width = '100%';
    ok.onclick = () => panel.remove();
    ok.focus({preventScroll:true});
  }

  function finish() {
    frame?.remove();
    frame = null;
    release();
    Object.assign(S,{x:0,z:9.5,face:0,yaw:Math.PI,pitch:.32,dist:6,m:0});
    SKY.at = 8;
    document.querySelectorAll('[data-sky]').forEach(button => button.setAttribute('aria-pressed','false'));
    FP.dream = true;
    let first = !earned;
    try {
      first = first && localStorage.getItem(key) !== '1';
      localStorage.setItem(key,'1');
    } catch {}
    earned = true;
    if (first) requestAnimationFrame(()=>requestAnimationFrame(showReward));
  }
  window.addEventListener('message', e => {
    if (frame && e.origin === location.origin && e.source === frame.contentWindow &&
        e.data === 'lip-care:complete') finish();
  });
  return {
    get active() { return !!frame; },
    resume() {
      try {
        if (sessionStorage.getItem(pending) !== '1') return false;
        sessionStorage.removeItem(pending);
      } catch { return false; }
      finish();
      return true;
    }
  };
};
