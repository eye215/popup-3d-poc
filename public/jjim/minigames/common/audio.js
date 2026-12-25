// Soft synthesized sounds (no audio files, no microphone). Shared by all minigames so the
// whole popup sounds like one toy box. Starts on the first tap (browser autoplay rules).
export function createSounds() {
  let ctx = null, master = null, muted = false;
  const ensure = () => {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = .55;
      // Gentle low-pass keeps every sound round and soft.
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; master.connect(lp); lp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const tone = (freq, { type = 'sine', at = 0, dur = .15, vol = .3, slide = 0, attack = .005 } = {}) => {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  };
  const noise = ({ at = 0, dur = .08, vol = .12, freq = 1800 } = {}) => {
    const c = ensure(); if (!c || muted) return;
    const t = c.currentTime + at, len = Math.ceil(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  };
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const note = (base, step) => base * 2 ** (PENTA[Math.min(step, PENTA.length - 1)] / 12);
  return {
    unlock: ensure,
    set muted(v) { muted = !!v; }, get muted() { return muted; },
    // Bubbly "pop" when a fruit comes off; pitch climbs with the combo.
    pop(combo = 1) { const f = note(520, combo - 1); tone(f, { type: 'sine', dur: .12, vol: .32, slide: 1.9 }); tone(f * 2, { type: 'triangle', at: .03, dur: .1, vol: .08 }); noise({ dur: .05, vol: .05, freq: 2600 }); },
    // Squishy stretch just before the pop.
    stretch() { tone(240, { type: 'sine', dur: .14, vol: .12, slide: 1.6, attack: .03 }); },
    // Soft landing in the basket.
    plop() { tone(300, { type: 'sine', dur: .1, vol: .22, slide: .6 }); noise({ dur: .06, vol: .05, freq: 900 }); },
    // Paper ripping along a perforation: a run of tiny snaps over a rising hiss.
    tear(dur = .6) { for (let i = 0; i < 16; i++) noise({ at: i / 16 * dur + Math.random() * .012, dur: .05, vol: .16 + i * .006, freq: 1900 + i * 110 }); noise({ at: dur * .1, dur: dur * 1.1, vol: .1, freq: 3400 }); },
    paper() { noise({ dur: .22, vol: .12, freq: 1300 }); },
    // A small plane passing from the centre to the right. Returns a function that fades it out early.
    flyBy(dur = 3) {
      const c = ensure(); if (!c || muted) return () => {};
      const t = c.currentTime, g = c.createGain(), lp = c.createBiquadFilter(), pan = c.createStereoPanner?.(); lp.type = 'lowpass'; lp.Q.value = .6;
      lp.frequency.setValueAtTime(260, t); lp.frequency.exponentialRampToValueAtTime(2400, t + dur * .4); lp.frequency.exponentialRampToValueAtTime(240, t + dur);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.4, t + dur * .25); g.gain.setValueAtTime(.4, t + dur * .6); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
      const src = [];
      for (const [f, type, v] of [[110, 'sawtooth', .3], [220, 'sawtooth', .22], [331, 'triangle', .3], [880, 'sine', .08]]) { const o = c.createOscillator(), a = c.createGain(); o.type = type; a.gain.value = v; o.frequency.setValueAtTime(f * .8, t); o.frequency.exponentialRampToValueAtTime(f * 1.22, t + dur * .42); o.frequency.exponentialRampToValueAtTime(f * .88, t + dur); o.connect(a); a.connect(lp); src.push(o); }
      const buf = c.createBuffer(1, c.sampleRate, c.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const n = c.createBufferSource(), na = c.createGain(); n.buffer = buf; n.loop = true; na.gain.value = .4; n.connect(na); na.connect(lp); src.push(n);
      lp.connect(g); if (pan) { pan.pan.setValueAtTime(0, t + dur * .35); pan.pan.linearRampToValueAtTime(.85, t + dur * .9); g.connect(pan); pan.connect(master); } else g.connect(master);
      for (const s of src) { s.start(t); s.stop(t + dur + .05); }
      return () => { const now = c.currentTime; if (now > t + dur) return; g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0, now, .08); };
    },
    // "Not yet!" wobble for unripe fruit.
    boing() { tone(190, { type: 'sine', dur: .28, vol: .2, slide: 1.3, attack: .01 }); tone(380, { type: 'sine', at: .02, dur: .18, vol: .05, slide: .8 }); },
    sparkle(level = 1) { for (let i = 0; i < 2 + level; i++) tone(note(1320, i * 2), { type: 'triangle', at: i * .045, dur: .16, vol: .06 }); },
    combo(n) { for (let i = 0; i < 3; i++) tone(note(660, n + i), { type: 'triangle', at: i * .06, dur: .14, vol: .09 }); },
    tick(urgent = false) { tone(urgent ? 990 : 760, { type: 'sine', dur: .06, vol: .1 }); },
    start() { [0, 1, 2].forEach(i => tone(note(523, i * 2), { type: 'triangle', at: i * .09, dur: .16, vol: .14 })); },
    count(n) { tone(n ? 620 : 930, { type: 'triangle', dur: n ? .14 : .3, vol: .16 }); },
    success() { [0, 2, 4, 5, 7].forEach((s, i) => tone(note(523, s), { type: 'triangle', at: i * .1, dur: .32, vol: .14 })); [0, 4].forEach(i => tone(note(1046, i), { type: 'sine', at: .55 + i * .03, dur: .6, vol: .06 })); },
    fail() { [4, 2, 0].forEach((s, i) => tone(note(440, s), { type: 'triangle', at: i * .14, dur: .28, vol: .12 })); }
  };
}
