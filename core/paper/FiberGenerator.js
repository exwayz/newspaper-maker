export class FiberGenerator {
  static generateCSS(config = {}) {
    const angle = config.angle ?? 0;
    const spacing = config.spacing ?? 4;
    const opacity = config.opacity ?? 0.025;
    const color = config.color ?? '0,0,0';
    const width = config.width ?? 1;

    return `repeating-linear-gradient(${angle}deg, rgba(${color},${opacity}) 0px, rgba(${color},${opacity}) ${width}px, transparent ${width}px, transparent ${spacing}px)`;
  }

  static generateFiberLayer(config = {}) {
    const layers = [];
    layers.push(this.generateCSS({
      angle: 0,
      spacing: config.spacing ?? 4,
      opacity: config.opacity ?? 0.025,
      color: config.color ?? '0,0,0',
      width: config.width ?? 1
    }));
    layers.push(this.generateCSS({
      angle: 90,
      spacing: (config.spacing ?? 4) * 3,
      opacity: (config.opacity ?? 0.025) * 0.5,
      color: config.color ?? '0,0,0',
      width: (config.width ?? 1) * 0.5
    }));
    return layers.join(', ');
  }
}
