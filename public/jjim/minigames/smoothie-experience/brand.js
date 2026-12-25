// Everything brand-specific in the opening lives here.
// logo: a transparent PNG/SVG placed next to this file (e.g. './logo.svg'), in one dark colour; it then replaces
// the typed name on the plane, invitation, ticket, stamp, seal and studio wall. Empty = typed name.
// product: e.g. the product name; shown on the invitation and the ticket when filled in.
export const BRAND = { name: 'LANEIGE', logo: '', product: '', event: '딸바 팝업스토어' };

let image = null;
export async function loadBrand() {
  if (!BRAND.logo) return;
  const i = new Image(); i.src = new URL(BRAND.logo, import.meta.url).href;
  try { await i.decode(); image = i; } catch (e) { console.warn('Brand logo unavailable, using the typed name', e); }
}
// Draws the logo (tinted to `color`) or the typed name, centred on x, y and at most `width` wide.
export function drawBrand(g, x, y, width, color) {
  if (image) {
    const h = width * image.naturalHeight / image.naturalWidth, c = document.createElement('canvas'); c.width = Math.ceil(width * 2); c.height = Math.ceil(h * 2);
    const k = c.getContext('2d'); k.drawImage(image, 0, 0, c.width, c.height); k.globalCompositeOperation = 'source-in'; k.fillStyle = color; k.fillRect(0, 0, c.width, c.height); g.drawImage(c, x - width / 2, y - h / 2, width, h); return;
  }
  g.save(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = color; g.font = '300 100px "Jost", "Pretendard Variable", sans-serif'; g.letterSpacing = '20px';
  const w = g.measureText(BRAND.name).width - 20, k = width / w; g.translate(x - width / 2, y); g.scale(k, k); g.strokeStyle = color; g.lineWidth = 2; g.strokeText(BRAND.name, 0, 6); g.fillText(BRAND.name, 0, 6); g.restore();
}
