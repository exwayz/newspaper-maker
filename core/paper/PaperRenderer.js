import { NoiseGenerator } from './NoiseGenerator.js';
import { FiberGenerator } from './FiberGenerator.js';

export class PaperRenderer {
  constructor() {
    this._cache = new Map();
  }

  generate(config) {
    const key = this._configKey(config);
    if (this._cache.has(key)) {
      return this._cache.get(key);
    }

    const result = this._buildLayers(config);
    this._cache.set(key, result);
    return result;
  }

  clearCache() {
    this._cache.clear();
  }

  applyToElement(el, config) {
    this.removeFromElement(el);
    const layers = this.generate(config);
    el.style.backgroundColor = layers.backgroundColor;
    if (layers.backgroundImage) {
      el.style.backgroundImage = layers.backgroundImage;
    }
    if (layers.backgroundBlendMode) {
      el.style.backgroundBlendMode = layers.backgroundBlendMode;
    }
    if (layers.filter) {
      el.style.filter = layers.filter;
    }
    if (layers.overlayHtml) {
      const wrapper = document.createElement('div');
      wrapper.classList.add('paper-overlay');
      wrapper.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;';
      wrapper.innerHTML = layers.overlayHtml;
      el.appendChild(wrapper);
    }
  }

  removeFromElement(el) {
    el.style.backgroundColor = '';
    el.style.backgroundImage = '';
    el.style.backgroundBlendMode = '';
    el.style.filter = '';
    const existing = el.querySelector('.paper-overlay');
    if (existing) existing.remove();
  }

  _buildLayers(config) {
    const bgColor = this._adjustColor(config.color, config.brightness, config.warmth);
    const bgImages = [];

    if (config.noiseStrength > 0) {
      bgImages.push(NoiseGenerator.generateCSS({
        seed: 1,
        baseFrequency: 0.65,
        numOctaves: 4,
        opacity: 0.04 * config.noiseStrength
      }));
    }

    if (config.fiberStrength > 0) {
      bgImages.push(FiberGenerator.generateCSS({
        angle: 0,
        spacing: 4,
        opacity: 0.025 * config.fiberStrength,
        color: '0,0,0',
        width: 1
      }));
    }

    if (config.aging > 0 || config.yellowing > 0) {
      const agingOpacity = Math.min(0.2, config.aging * 0.15);
      const yellowOpacity = Math.min(0.15, config.yellowing * 0.12);
      bgImages.push(`radial-gradient(ellipse at 20% 10%, rgba(139,80,0,${agingOpacity}) 0%, transparent 40%)`);
      bgImages.push(`radial-gradient(ellipse at 80% 90%, rgba(100,80,20,${agingOpacity * 0.8}) 0%, transparent 40%)`);
      if (yellowOpacity > 0) {
        bgImages.push(`radial-gradient(ellipse at 50% 50%, rgba(180,160,60,${yellowOpacity}) 0%, transparent 60%)`);
      }
    }

    if (config.foldVisibility > 0) {
      const foldOpacity = Math.min(0.15, config.foldVisibility * 0.1);
      bgImages.push(`linear-gradient(90deg, transparent 49.5%, rgba(0,0,0,${foldOpacity}) 49.5%, rgba(0,0,0,${foldOpacity}) 50.5%, transparent 50.5%)`);
      bgImages.push(`linear-gradient(0deg, transparent 49.5%, rgba(0,0,0,${foldOpacity * 0.7}) 49.5%, rgba(0,0,0,${foldOpacity * 0.7}) 50.5%, transparent 50.5%)`);
    }

    let overlayHtml = '';
    if (config.edgeShadow > 0) {
      const es = Math.min(0.25, config.edgeShadow);
      overlayHtml += `<div style="position:absolute;inset:0;box-shadow:inset 0 0 ${60 * es}px rgba(0,0,0,${es});pointer-events:none;"></div>`;
    }

    let filterStr = '';
    if (config.inkBleeding > 0) {
      const blur = Math.min(0.3, config.inkBleeding * 0.2);
      filterStr = `blur(${blur}px)`;
    }

    return {
      backgroundColor: bgColor,
      backgroundImage: bgImages.length > 0 ? bgImages.join(', ') : 'none',
      backgroundBlendMode: bgImages.length > 0 ? 'multiply' : '',
      filter: filterStr || '',
      overlayHtml: overlayHtml || ''
    };
  }

  _adjustColor(hex, brightness, warmth) {
    let r = parseInt(hex.slice(1, 3), 16);
    let g = parseInt(hex.slice(3, 5), 16);
    let b = parseInt(hex.slice(5, 7), 16);

    const bShift = Math.round(brightness * 255);
    r = Math.max(0, Math.min(255, r + bShift));
    g = Math.max(0, Math.min(255, g + bShift));
    b = Math.max(0, Math.min(255, b + bShift));

    if (warmth > 0) {
      r = Math.min(255, r + Math.round(warmth * 20));
      g = Math.min(255, g + Math.round(warmth * 8));
      b = Math.max(0, b - Math.round(warmth * 15));
    } else if (warmth < 0) {
      b = Math.min(255, b + Math.round(Math.abs(warmth) * 15));
      r = Math.max(0, r + Math.round(warmth * 10));
    }

    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }

  _configKey(config) {
    return JSON.stringify(config);
  }
}
