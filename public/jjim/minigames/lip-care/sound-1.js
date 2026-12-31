// Adapted from 3D 소셜 오락실 / lips.
export function effects(audio) {
  let buffer;
  const voices = new Set();
  let next = 0;
  function play(kind) {
    const ctx = audio();
    if (!ctx || ctx.currentTime < next) return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => {
    });
    if (!buffer) {
      buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.55), ctx.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource(), gain = ctx.createGain(), filter = ctx.createBiquadFilter();
    const lid = kind === "lid", at = ctx.currentTime, span = lid ? 0.42 : 0.14;
    next = at + 0.055;
    filter.type = "bandpass";
    filter.Q.value = lid ? 4 : 0.9;
    filter.frequency.setValueAtTime(lid ? 970 : kind === "morning" ? 1860 : 520, at);
    filter.frequency.exponentialRampToValueAtTime(lid ? 2600 : 215, at + span);
    gain.gain.setValueAtTime(1e-4, at);
    gain.gain.linearRampToValueAtTime(lid ? 0.13 : 0.065, at + 0.036);
    gain.gain.exponentialRampToValueAtTime(1e-4, at + span);
    if (lid) {
      gain.gain.setValueAtTime(0.095, at + 0.31);
      gain.gain.exponentialRampToValueAtTime(1e-4, at + 0.4);
    }
    noise.buffer = buffer;
    noise.connect(filter).connect(gain).connect(ctx.destination);
    voices.add(noise);
    noise.onended = () => voices.delete(noise);
    noise.start();
    noise.stop(at + span);
  }
  function stop() {
    for (const voice of voices) voice.stop();
    voices.clear();
  }
  return { play, stop };
}
