import { EventBus } from '../../core/EventBus.js';

export const ZOOM_PRESETS = [0.25, 0.5, 1, 2, 4, 8];

export const FIT_MODES = {
  FIT_PAGE: 'fitPage',
  FIT_WIDTH: 'fitWidth',
  FIT_HEIGHT: 'fitHeight'
};

export class CanvasEngine {
  constructor(container, documentModel) {
    this.container = container;
    this.document = documentModel;
    this.zoom = 1;
    this.fitMode = FIT_MODES.FIT_PAGE;
    this._bindEvents();
  }

  _bindEvents() {
    EventBus.on('zoom:changed', ({ level }) => {
      this.zoom = level;
    });
    EventBus.on('model:loaded', ({ document }) => {
      this.document = document;
    });
  }

  getZoom() {
    return this.zoom;
  }

  setZoom(level) {
    this.zoom = Math.max(0.25, Math.min(8, level));
    EventBus.emit('zoom:changed', { level: this.zoom });
    return this.zoom;
  }

  zoomIn(delta = 0.1) {
    return this.setZoom(this.zoom + delta);
  }

  zoomOut(delta = 0.1) {
    return this.setZoom(this.zoom - delta);
  }

  zoomToFit(mode = FIT_MODES.FIT_PAGE) {
    this.fitMode = mode;
    const page = this.document.getCurrentPage();
    if (!page || !this.container) return this.zoom;

    const padding = 60;
    const availW = this.container.clientWidth - padding;
    const availH = this.container.clientHeight - padding;

    switch (mode) {
      case FIT_MODES.FIT_WIDTH:
        this.zoom = availW / page.width;
        break;
      case FIT_MODES.FIT_HEIGHT:
        this.zoom = availH / page.height;
        break;
      case FIT_MODES.FIT_PAGE:
      default:
        this.zoom = Math.min(availW / page.width, availH / page.height);
        break;
    }

    this.zoom = Math.max(0.25, Math.min(8, this.zoom));
    EventBus.emit('zoom:changed', { level: this.zoom });
    return this.zoom;
  }

  setZoomPreset(preset) {
    const val = ZOOM_PRESETS.find(z => Math.abs(z - preset) < 0.001);
    if (val !== undefined) {
      return this.setZoom(val);
    }
    return this.setZoom(preset);
  }

  getClosestPreset() {
    const pct = Math.round(this.zoom * 100);
    return ZOOM_PRESETS.find(z => Math.round(z * 100) === pct) || null;
  }
}
