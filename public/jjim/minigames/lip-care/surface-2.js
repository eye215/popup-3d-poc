// Adapted from 3D 소셜 오락실 / lips.
export const size = 160;
const clamp = (n) => Math.min(1, Math.max(0, n));
export function contour(x) {
  const a = Math.abs(x);
  const taper = Math.max(0, 1 - a * a);
  const seam = taper * (-0.028 - 0.028 * Math.cos(x * 10)) + 0.035 * a * a;
  return {
    top: 0.035 + taper ** 0.84 * (0.27 + 0.095 * Math.exp(-(((a - 0.27) / 0.22) ** 2))),
    seam,
    bottom: 0.035 - 0.46 * taper ** 1.19
  };
}
export function onLips({ x, y }) {
  const { top, bottom } = contour(x);
  return Math.abs(x) < 1 && y >= bottom && y <= top;
}
export class Surface {
  constructor(phase) {
    this.phase = phase;
    for (let i = 0; i < this.target.length; i++) {
      const x = (i % size + 0.5) * 2 / size - 1;
      const y = (Math.floor(i / size) + 0.5) * 2 / size - 1;
      if (phase === "scoop" ? x * x + y * y < 1 : onLips({ x, y })) {
        this.target[i] = 1;
        this.total++;
      }
    }
  }
  data = new Uint8Array(size * size * 4);
  target = new Uint8Array(size * size);
  total = 0;
  hits = 0;
  last;
  distance = 0;
  get progress() {
    return this.phase === "scoop" ? clamp(this.distance / 0.86) : this.hits / this.total;
  }
  get ready() {
    return this.progress >= (this.phase === "scoop" ? 1 : this.phase === "morning" ? .9 : .8);
  }
  release() {
    this.last = void 0;
  }
  stroke(p) {
    const start = this.last ?? p;
    const length = Math.hypot(p.x - start.x, p.y - start.y);
    const steps = Math.max(1, Math.ceil(length / 0.032));
    this.last = p;
    let contact = false;
    for (let i = 1; i <= steps; i++) {
      const x = start.x + (p.x - start.x) * i / steps, y = start.y + (p.y - start.y) * i / steps;
      if (this.phase === "scoop" ? x * x + y * y > 0.98 : Math.abs(x) > 1.08 || Math.abs(y) > 0.55)
        continue;
      const travel = length / steps;
      if (this.stamp(x, y, travel)) {
        contact = true;
        this.distance += travel;
      }
    }
    return contact;
  }
  stamp(x, y, travel) {
    const scoop = this.phase === "scoop";
    const r = (scoop ? 0.245 : 0.235) * size / 2;
    const cx = (x + 1) * size / 2 - 0.5, cy = (y + 1) * size / 2 - 0.5;
    let contact = false;
    for (let v = Math.max(0, Math.floor(cy - r)); v <= Math.min(size - 1, cy + r); v++) {
      for (let u = Math.max(0, Math.floor(cx - r)); u <= Math.min(size - 1, cx + r); u++) {
        const i = v * size + u;
        if (!this.target[i]) continue;
        const d2 = ((u - cx) ** 2 + (v - cy) ** 2) / (r * r);
        if (d2 >= 1) continue;
        contact = true;
        const j = i * 4, d = this.data;
        const strength = 1 - d2;
        if (scoop) {
          const depth = Math.round(245 * strength ** 2);
          d[j] = Math.max(d[j], depth);
          const ridge = 125 * Math.exp(-((d2 - 0.64) ** 2) / 0.028);
          d[j + 1] = Math.round(Math.max(d[j + 1], ridge) * (1 - depth / 255));
        } else {
          const channel = j + (this.phase === "morning" ? 2 : 0);
          const old = d[channel];
          const cover = Math.round(255 * clamp(strength * 1.65));
          d[channel] = Math.max(old, cover);
          if (old < 128 && cover >= 128) this.hits++;
          if (this.phase === "apply") {
            const deposit = Math.max(0, cover - old);
            d[j + 1] = Math.min(255, Math.round(d[j + 1] * Math.exp(-travel * strength * 2.7) + deposit));
          }
        }
      }
    }
    return contact;
  }
}
