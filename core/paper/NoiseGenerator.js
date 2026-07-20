export class NoiseGenerator {
  static generateSVGFilter(config = {}) {
    const baseFrequency = config.baseFrequency ?? 0.65;
    const numOctaves = config.numOctaves ?? 4;
    const seed = config.seed ?? 1;
    const stitchTiles = config.stitchTiles ?? 'stitch';
    const colorMatrixValues = config.colorMatrixValues ?? '0 0 0.03 0';

    return `<svg xmlns='http://www.w3.org/2000/svg' width='0' height='0'>
  <filter id='paper-noise-${seed}'>
    <feTurbulence type='fractalNoise' baseFrequency='${baseFrequency}' numOctaves='${numOctaves}' seed='${seed}' stitchTiles='${stitchTiles}' result='noise'/>
    <feColorMatrix type='matrix' values='${colorMatrixValues}' in='noise' result='colored'/>
  </filter>
</svg>`;
  }

  static generateCSS(config = {}) {
    const seed = config.seed ?? 1;
    const bf = config.baseFrequency ?? 0.65;
    const oct = config.numOctaves ?? 4;
    const opacity = config.opacity ?? 0.04;
    return `url("data:image/svg+xml,%3Csvg width='400' height='400' viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='${bf}' numOctaves='${oct}' seed='${seed}' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
  }
}
