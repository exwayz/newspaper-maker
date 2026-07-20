import { uid } from '../core/uid.js';
import { EventBus } from '../core/EventBus.js';
import { Page } from './Page.js';

export class DocumentModel {
  constructor(opts = {}) {
    this.id = opts.id || uid('doc');
    this.type = 'document';
    this.title = opts.title || 'Untitled Newspaper';
    this.settings = {
      pageWidth: opts.settings?.pageWidth ?? 1160,
      pageHeight: opts.settings?.pageHeight ?? 1560,
      unit: opts.settings?.unit ?? 'mm',
      dpi: opts.settings?.dpi ?? 96,
      pagePreset: opts.settings?.pagePreset ?? 'modern-broadsheet',
      paperPreset: opts.settings?.paperPreset ?? 'modern-newsprint',
      bleed: opts.settings?.bleed ?? 3,
      safeArea: opts.settings?.safeArea ?? 5,
      ...(opts.settings || {})
    };
    this.metadata = {
      author: opts.metadata?.author || '',
      created: opts.metadata?.created || new Date().toISOString(),
      modified: opts.metadata?.modified || new Date().toISOString(),
      version: opts.metadata?.version || '1.0.0',
      ...(opts.metadata || {})
    };
    this.pages = [];
    this.currentPageIndex = 0;

    if (opts.pages) {
      for (const p of opts.pages) {
        this.addPage(p);
      }
    }
  }

  addPage(opts = {}) {
    const page = opts instanceof Page ? opts : new Page({
      widthMm: opts.widthMm ?? this.settings.widthMm,
      heightMm: opts.heightMm ?? this.settings.heightMm,
      marginMm: opts.marginMm ?? this.settings.marginMm,
      gutterMm: opts.gutterMm ?? this.settings.gutterMm,
      baselineMm: opts.baselineMm ?? this.settings.baselineMm,
      bleedMm: opts.bleedMm ?? this.settings.bleedMm,
      safeAreaMm: opts.safeAreaMm ?? this.settings.safeAreaMm,
      columns: opts.columns ?? this.settings.columns,
      width: this.settings.pageWidth,
      height: this.settings.pageHeight,
      ...opts
    });
    this.pages.push(page);
    this.touchModified();
    return page;
  }

  removePage(id) {
    if (this.pages.length <= 1) return null;
    const idx = this.pages.findIndex(p => p.id === id);
    if (idx !== -1) {
      const [page] = this.pages.splice(idx, 1);
      this.touchModified();
      return page;
    }
    return null;
  }

  getPage(id) {
    return this.pages.find(p => p.id === id) || null;
  }

  getPageIndex(id) {
    return this.pages.findIndex(p => p.id === id);
  }

  getCurrentPage() {
    const idx = Math.min(this.currentPageIndex || 0, this.pages.length - 1);
    return this.pages[idx] || null;
  }

  touchModified() {
    this.metadata.modified = new Date().toISOString();
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      title: this.title,
      settings: { ...this.settings },
      metadata: { ...this.metadata },
      pages: this.pages.map(p => p.toJSON())
    };
  }

  static fromJSON(json) {
    return new DocumentModel(json);
  }
}
