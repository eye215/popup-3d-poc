// Paint one seamless turn of the jar, before glass reflections and lettering.
export function marbleWrap({ tint, milk, banana }) {
  const canvas = document.createElement('canvas');
  const width = canvas.width = 1024;
  const height = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(width, height);
  const [berry, cream, yellow] = [tint, milk, banana].map(hex =>
    hex.slice(1).match(/../g).map(pair => parseInt(pair, 16)));
  const smooth = value => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };
  for (let x = 0; x < width; x++) {
    const angle = (x / width - .5) * 2 * Math.PI;
    for (let y = 0; y < height; y++) {
      const v = y / height;
      const flow = angle + .37 * Math.sin(3 * angle + 4 * v) + .29 * Math.sin(5 * angle - 3 * v);
      const fold = 8 * v + 3 * flow + 1.7 * Math.sin(4 * flow + 2 * v);
      const pink = .76 * smooth(.53 + 1.1 * Math.cos(fold));
      const gold = .94 * smooth(.33 + 1.55 * Math.sin(fold - .62 + .56 * Math.cos(4 * angle)));
      const offset = (y * width + x) * 4;
      for (let i = 0; i < 3; i++) {
        image.data[offset + i] = cream[i] + pink * (berry[i] - cream[i]) + gold * (yellow[i] - cream[i]);
      }
      image.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}
