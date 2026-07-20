import { EventBus } from '../EventBus.js';
import { PAGE_PRESETS, getPagePreset, createCustomPreset } from './PagePresets.js';
import { getColumnWidthMm, getBaselineCount, getUsableWidthMm, getUsableHeightMm, geometryToPagePx } from './GridCalculator.js';

export class PageEngine {
  constructor() {
    this.activePresetName = 'modern-broadsheet';
    this.activePreset = { ...getPagePreset('modern-broadsheet') };
    this._customPreset = null;
  }

  getPreset(name) {
    if (name === 'custom' && this._customPreset) {
      return { ...this._customPreset };
    }
    const p = getPagePreset(name);
    return p ? { ...p } : null;
  }

  getPresets() {
    const result = {};
    for (const [key, val] of Object.entries(PAGE_PRESETS)) {
      result[key] = { ...val };
    }
    if (this._customPreset) {
      result.custom = { ...this._customPreset };
    }
    return result;
  }

  getPresetNames() {
    return [...Object.keys(PAGE_PRESETS), 'custom'];
  }

  getActivePresetName() {
    return this.activePresetName;
  }

  setPreset(name) {
    let preset;
    if (name === 'custom') {
      preset = this._customPreset;
      if (!preset) {
        preset = createCustomPreset({});
        this._customPreset = preset;
      }
    } else {
      preset = getPagePreset(name);
      if (!preset) return false;
    }
    this.activePresetName = name;
    this.activePreset = { ...preset };
    EventBus.emit('page:preset-changed', {
      preset: name,
      geometry: this.getGeometry()
    });
    return true;
  }

  setCustom(config) {
    this._customPreset = createCustomPreset(config);
    this.activePresetName = 'custom';
    this.activePreset = { ...this._customPreset };
    EventBus.emit('page:preset-changed', {
      preset: 'custom',
      geometry: this.getGeometry()
    });
  }

  getGeometry() {
    const p = this.activePreset;
    return {
      widthMm: p.widthMm,
      heightMm: p.heightMm,
      columns: p.columns,
      marginMm: p.marginMm,
      gutterMm: p.gutterMm,
      baselineMm: p.baselineMm,
      bleedMm: p.bleedMm,
      safeAreaMm: p.safeAreaMm
    };
  }

  getGeometryPx() {
    return geometryToPagePx(this.getGeometry());
  }

  getColumnWidthMm() {
    const g = this.getGeometry();
    return getColumnWidthMm(g.widthMm, g.columns, g.gutterMm, g.marginMm);
  }

  getBaselineCount() {
    const g = this.getGeometry();
    const usable = getUsableHeightMm(g.heightMm, g.marginMm, g.marginMm);
    return getBaselineCount(usable, g.baselineMm);
  }

  getPrintableArea() {
    const g = this.getGeometry();
    return {
      x: g.marginMm,
      y: g.marginMm,
      width: getUsableWidthMm(g.widthMm, g.marginMm),
      height: getUsableHeightMm(g.heightMm, g.marginMm, g.marginMm)
    };
  }

  getBleedArea() {
    const g = this.getGeometry();
    return {
      x: 0,
      y: 0,
      width: g.widthMm + 2 * g.bleedMm,
      height: g.heightMm + 2 * g.bleedMm
    };
  }

  getSafeArea() {
    const g = this.getGeometry();
    const safe = g.marginMm + g.safeAreaMm;
    return {
      x: safe,
      y: safe,
      width: g.widthMm - 2 * safe,
      height: g.heightMm - 2 * safe
    };
  }

  fromDocumentSettings(settings) {
    if (settings.pagePreset && settings.pagePreset !== 'custom') {
      this.activePresetName = settings.pagePreset;
      this.activePreset = { ...getPagePreset(settings.pagePreset) };
    } else if (settings.widthMm && settings.heightMm) {
      this._customPreset = createCustomPreset({
        widthMm: settings.widthMm,
        heightMm: settings.heightMm,
        columns: settings.columns || 6,
        marginMm: settings.marginMm || 15,
        gutterMm: settings.gutterMm || 5,
        baselineMm: settings.baselineMm || 4,
        bleedMm: settings.bleedMm || 3,
        safeAreaMm: settings.safeAreaMm || 5
      });
      this.activePresetName = 'custom';
      this.activePreset = { ...this._customPreset };
    } else if (settings.pageWidth && settings.pageHeight) {
      const pxToMmVal = (px) => Math.round(px * 25.4 / 96 * 10) / 10;
      this._customPreset = createCustomPreset({
        widthMm: pxToMmVal(settings.pageWidth),
        heightMm: pxToMmVal(settings.pageHeight),
        columns: settings.columns || 6,
        marginMm: pxToMmVal(settings.margin || 15),
        gutterMm: pxToMmVal(settings.gutter || 5),
        baselineMm: pxToMmVal(settings.baseline || 4),
        bleedMm: 3,
        safeAreaMm: 5
      });
      this.activePresetName = 'custom';
      this.activePreset = { ...this._customPreset };
    }
  }

  toDocumentSettings() {
    const g = this.getGeometry();
    return {
      pagePreset: this.activePresetName,
      widthMm: g.widthMm,
      heightMm: g.heightMm,
      columns: g.columns,
      marginMm: g.marginMm,
      gutterMm: g.gutterMm,
      baselineMm: g.baselineMm,
      bleedMm: g.bleedMm,
      safeAreaMm: g.safeAreaMm
    };
  }
}
