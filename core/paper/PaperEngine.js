import { EventBus } from '../EventBus.js';
import { PAPER_PRESETS, getPaperPreset } from './PaperPresets.js';
import { PaperRenderer } from './PaperRenderer.js';

export class PaperEngine {
  constructor() {
    this.activePresetName = 'modern-newsprint';
    this.activePreset = { ...getPaperPreset('modern-newsprint') };
    this.renderer = new PaperRenderer();
  }

  getPreset(name) {
    const p = getPaperPreset(name);
    return p ? { ...p } : null;
  }

  getPresets() {
    const result = {};
    for (const [key, val] of Object.entries(PAPER_PRESETS)) {
      result[key] = { ...val };
    }
    return result;
  }

  getPresetNames() {
    return Object.keys(PAPER_PRESETS);
  }

  getActivePresetName() {
    return this.activePresetName;
  }

  setPreset(name) {
    const preset = getPaperPreset(name);
    if (!preset) return false;
    this.activePresetName = name;
    this.activePreset = { ...preset };
    this.renderer.clearCache();
    EventBus.emit('paper:preset-changed', {
      preset: name,
      config: this.getConfig()
    });
    return true;
  }

  getConfig() {
    return { ...this.activePreset };
  }

  setConfig(key, value) {
    if (key in this.activePreset) {
      this.activePreset[key] = value;
      this.renderer.clearCache();
      EventBus.emit('paper:changed', { config: this.getConfig() });
    }
  }

  setConfigBatch(values) {
    for (const [k, v] of Object.entries(values)) {
      if (k in this.activePreset) {
        this.activePreset[k] = v;
      }
    }
    this.renderer.clearCache();
    EventBus.emit('paper:changed', { config: this.getConfig() });
  }

  resetToPreset() {
    const preset = getPaperPreset(this.activePresetName);
    if (preset) {
      this.activePreset = { ...preset };
      this.renderer.clearCache();
      EventBus.emit('paper:changed', { config: this.getConfig() });
    }
  }

  renderBackground(pageEl) {
    this.renderer.applyToElement(pageEl, this.activePreset);
  }

  clearBackground(pageEl) {
    this.renderer.removeFromElement(pageEl);
  }

  getExportCSS() {
    const layers = this.renderer.generate(this.activePreset);
    let css = '';
    if (layers.backgroundColor) {
      css += `background-color: ${layers.backgroundColor};\n`;
    }
    if (layers.backgroundImage && layers.backgroundImage !== 'none') {
      css += `background-image: ${layers.backgroundImage};\n`;
    }
    if (layers.backgroundBlendMode) {
      css += `background-blend-mode: ${layers.backgroundBlendMode};\n`;
    }
    return css;
  }

  getExportOverlayCSS() {
    const layers = this.renderer.generate(this.activePreset);
    return layers.overlayHtml || '';
  }

  fromDocumentSettings(settings) {
    if (settings.paperPreset) {
      this.setPreset(settings.paperPreset);
    }
  }

  toDocumentSettings() {
    return {
      paperPreset: this.activePresetName
    };
  }
}
