import { EventBus } from '../core/EventBus.js';
import { createComponent } from '../model/components/index.js';

const ZOOM_PRESETS = [0.25, 0.5, 1, 2, 4, 8];

export class Toolbar {
  constructor(el, documentModel, renderer, canvasEngine) {
    this.el = el;
    this.document = documentModel;
    this.renderer = renderer;
    this.canvasEngine = canvasEngine || null;
    this.zoom = 1;
    this.gridVisible = true;
    this.isPrintPreview = false;
    this._render();
    this._bindEvents();
  }

  _render() {
    this.el.innerHTML = `
      <span class="toolbar-title">NEWSPAPER EDITOR</span>
      <div class="toolbar-group">
        <button id="btn-undo" title="Undo (Ctrl+Z)">&#8617;</button>
        <button id="btn-redo" title="Redo (Ctrl+Y)">&#8618;</button>
      </div>
      <div class="toolbar-separator"></div>
      <div class="toolbar-group">
        <button id="btn-add-page" title="Add Page" style="font-size:11px;width:auto;padding:0 8px">+ PAGE</button>
        <button id="btn-del-page" title="Delete Current Page" style="font-size:11px;width:auto;padding:0 8px;color:#f44336">&#10005; PAGE</button>
        <button id="btn-prev-page" title="Previous Page">&#9664;</button>
        <span class="toolbar-title" id="page-label" style="min-width:50px;text-align:center">Page 1/1</span>
        <button id="btn-next-page" title="Next Page">&#9654;</button>
      </div>
      <div class="toolbar-separator"></div>
      <div class="toolbar-group">
        <button id="btn-zoom-out" title="Zoom Out">&#8722;</button>
        <span class="toolbar-title" id="zoom-label" style="min-width:40px;text-align:center">100%</span>
        <button id="btn-zoom-in" title="Zoom In">&#43;</button>
        <button id="btn-zoom-fit" title="Fit to Window" style="font-size:11px;width:auto;padding:0 8px">FIT</button>
        <select id="zoom-preset" title="Zoom Preset" style="font-size:10px;width:auto;padding:1px 4px;background:var(--input-bg);color:var(--text);border:1px solid var(--input-border);border-radius:3px">
          <option value="25">25%</option>
          <option value="50">50%</option>
          <option value="100" selected>100%</option>
          <option value="200">200%</option>
          <option value="400">400%</option>
          <option value="800">800%</option>
        </select>
      </div>
      <div class="toolbar-separator"></div>
      <div class="toolbar-group">
        <button id="btn-grid" title="Toggle Grid" class="active">&#8862;</button>
        <button id="btn-guides" title="Toggle Guides" class="active">&#10023;</button>
      </div>
      <div class="toolbar-separator"></div>
      <div class="toolbar-group">
        <button id="btn-print-preview" title="Print Preview" style="font-size:11px;width:auto;padding:0 8px">&#128424;</button>
      </div>
      <div class="toolbar-separator"></div>
      <div class="toolbar-group" style="position:relative">
        <select id="export-select" title="Export Format" style="font-size:10px;width:auto;padding:2px 4px;background:var(--input-bg);color:var(--text);border:1px solid var(--input-border);border-radius:3px">
          <option value="">EXPORT</option>
          <option value="html">HTML</option>
          <option value="png">PNG</option>
          <option value="pdf">PDF</option>
          <option value="json">JSON</option>
        </select>
      </div>
      <div class="toolbar-spacer"></div>
      <div class="toolbar-group">
        <button id="btn-save" title="Save Project" style="font-size:11px;width:auto;padding:0 8px">SAVE</button>
        <button id="btn-open" title="Open Project" style="font-size:11px;width:auto;padding:0 8px">OPEN</button>
      </div>
    `;
  }

  _bindEvents() {
    this.el.querySelector('#btn-undo').addEventListener('click', () => EventBus.emit('action:undo'));
    this.el.querySelector('#btn-redo').addEventListener('click', () => EventBus.emit('action:redo'));
    this.el.querySelector('#btn-zoom-in').addEventListener('click', () => this._changeZoom(0.1));
    this.el.querySelector('#btn-zoom-out').addEventListener('click', () => this._changeZoom(-0.1));
    this.el.querySelector('#btn-zoom-fit').addEventListener('click', () => this._fitZoom());

    const zoomPreset = this.el.querySelector('#zoom-preset');
    zoomPreset.addEventListener('change', () => {
      const val = parseFloat(zoomPreset.value) / 100;
      this.zoom = val;
      this.el.querySelector('#zoom-label').textContent = `${Math.round(this.zoom * 100)}%`;
      EventBus.emit('zoom:changed', { level: this.zoom });
    });

    this.el.querySelector('#btn-grid').addEventListener('click', (e) => {
      this.gridVisible = !this.gridVisible;
      e.currentTarget.classList.toggle('active', this.gridVisible);
      EventBus.emit('grid:toggle', { visible: this.gridVisible });
    });

    this.el.querySelector('#btn-print-preview').addEventListener('click', () => {
      this.isPrintPreview = !this.isPrintPreview;
      this.el.querySelector('#btn-print-preview').classList.toggle('active', this.isPrintPreview);
      EventBus.emit(this.isPrintPreview ? 'print-preview:enter' : 'print-preview:exit');
    });

    const exportSelect = this.el.querySelector('#export-select');
    exportSelect.addEventListener('change', () => {
      const format = exportSelect.value;
      if (format) {
        EventBus.emit('export:request', { format });
        exportSelect.value = '';
      }
    });

    this.el.querySelector('#btn-save').addEventListener('click', () => {
      EventBus.emit('save:request');
    });

    this.el.querySelector('#btn-open').addEventListener('click', () => {
      EventBus.emit('load:request');
    });

    this.el.querySelector('#btn-add-page').addEventListener('click', () => this._addPage());

    this.el.querySelector('#btn-del-page').addEventListener('click', () => this._deletePage());

    this.el.querySelector('#btn-prev-page').addEventListener('click', () => {
      const idx = this.document.currentPageIndex || 0;
      if (idx > 0) {
        this.document.currentPageIndex = idx - 1;
        this.renderer.setPageIndex(idx - 1);
        this._updatePageLabel();
        EventBus.emit('selection:cleared');
      }
    });

    this.el.querySelector('#btn-next-page').addEventListener('click', () => {
      const idx = this.document.currentPageIndex || 0;
      if (idx < this.document.pages.length - 1) {
        this.document.currentPageIndex = idx + 1;
        this.renderer.setPageIndex(idx + 1);
        this._updatePageLabel();
        EventBus.emit('selection:cleared');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); EventBus.emit('action:undo'); }
        if (e.key === 'z' && e.shiftKey) { e.preventDefault(); EventBus.emit('action:redo'); }
        if (e.key === 'y') { e.preventDefault(); EventBus.emit('action:redo'); }
        if (e.key === 's') { e.preventDefault(); EventBus.emit('save:request'); }
        if (e.key === 'o') { e.preventDefault(); EventBus.emit('load:request'); }
      }
      if (e.key === '=' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this._changeZoom(0.1); }
      if (e.key === '-' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this._changeZoom(-0.1); }
      if (e.key === '0' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); this._fitZoom(); }
      if (e.key === 'Escape' && this.isPrintPreview) {
        this.isPrintPreview = false;
        this.el.querySelector('#btn-print-preview').classList.remove('active');
        EventBus.emit('print-preview:exit');
      }
    });

    this._updatePageLabel();
  }

  _addPage() {
    const pageIdx = this.document.pages.length;
    const newPage = this.document.addPage();
    const pageNum = pageIdx + 1;
    const monthNames = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
    const dayNames = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
    const now = new Date();
    const dayName = dayNames[now.getDay()];
    const monthName = monthNames[now.getMonth()];
    const day = now.getDate();
    const year = now.getFullYear();

    newPage.addComponent(createComponent('sectionLabel', {
      position: { col: 0, colSpan: 6, row: 0, rowSpan: 1 },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 11,
        letterSpacing: 0.08,
        textTransform: "uppercase",
        color: "#8b0000",
        textAlign: "center",
        fontWeight: 700
      },
      content: { text: `PAGE ${pageNum} — ${dayName}, ${day} ${monthName} ${year}` }
    }));

    newPage.addComponent(createComponent('masthead', {
      position: { col: 0, colSpan: 6, row: 1, rowSpan: 3 },
      style: {
        titleFontFamily: "'Playfair Display SC', serif",
        titleFontSize: 76,
        titleFontWeight: 900,
        titleColor: "#000",
        titleLineHeight: 0.85,
        titleLetterSpacing: 0.01,
        taglineFontFamily: "'Special Elite', monospace",
        taglineFontSize: 15,
        taglineLetterSpacing: 0.2,
        taglineColor: "#1a1a1a",
        borderBottom: "7px double #000",
        paddingBottom: 10,
        textAlign: "center",
        marginBottom: 4
      },
      content: {
        title: "THE DAILY CHRONICLE",
        tagline: "Est. 2026 — Truth in Every Column"
      }
    }));

    newPage.addComponent(createComponent('footer', {
      position: { col: 0, colSpan: 6, row: 73, rowSpan: 2 },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 13.1,
        letterSpacing: 0.1,
        textTransform: "uppercase",
        borderTop: "6px double #000",
        paddingTop: 12,
        textAlign: "center",
        color: "#111"
      },
      content: { text: "Published by The Daily Chronicle — All Rights Reserved" }
    }));

    newPage.addComponent(createComponent('pageNumber', {
      position: { col: 0, colSpan: 6, row: 75, rowSpan: 1 },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 11,
        textAlign: "center",
        color: "#666"
      },
      content: { format: `— ${pageNum} —` }
    }));

    this.document.currentPageIndex = pageIdx;
    this.renderer.setPageIndex(pageIdx);
    this._updatePageLabel();
    EventBus.emit('selection:cleared');
    EventBus.emit('model:changed', { pageId: newPage.id, source: 'add-page' });
    EventBus.emit('toast:show', { message: `Page ${pageNum} added`, type: 'success' });
  }

  _deletePage() {
    const idx = this.document.currentPageIndex || 0;
    if (this.document.pages.length <= 1) {
      EventBus.emit('toast:show', { message: 'Cannot delete the last page', type: 'error' });
      return;
    }

    const page = this.document.getCurrentPage();
    const pageNum = idx + 1;
    this.document.removePage(page.id);

    if (this.document.currentPageIndex >= this.document.pages.length) {
      this.document.currentPageIndex = this.document.pages.length - 1;
    }

    this.renderer.setPageIndex(this.document.currentPageIndex);
    this._updatePageLabel();
    EventBus.emit('selection:cleared');
    EventBus.emit('model:changed', { source: 'delete-page' });
    EventBus.emit('toast:show', { message: `Page ${pageNum} deleted`, type: 'success' });
  }

  _updatePageLabel() {
    const current = (this.document.currentPageIndex || 0) + 1;
    const total = this.document.pages.length;
    this.el.querySelector('#page-label').textContent = `Page ${current}/${total}`;
  }

  _changeZoom(delta) {
    if (this.canvasEngine) {
      this.zoom = this.canvasEngine.zoomIn(delta);
    } else {
      this.zoom = Math.max(0.25, Math.min(8, this.zoom + delta));
      EventBus.emit('zoom:changed', { level: this.zoom });
    }
    this.el.querySelector('#zoom-label').textContent = `${Math.round(this.zoom * 100)}%`;
    this._syncZoomPresetSelect();
  }

  _fitZoom() {
    if (this.canvasEngine) {
      this.zoom = this.canvasEngine.zoomToFit('fitPage');
    } else {
      const canvasArea = document.getElementById('canvas-area');
      const page = this.document.getCurrentPage();
      if (!page || !canvasArea) return;
      const available = canvasArea.clientWidth - 60;
      this.zoom = Math.min(1, available / page.width);
      EventBus.emit('zoom:changed', { level: this.zoom });
    }
    this.el.querySelector('#zoom-label').textContent = `${Math.round(this.zoom * 100)}%`;
    this._syncZoomPresetSelect();
  }

  _syncZoomPresetSelect() {
    const select = this.el.querySelector('#zoom-preset');
    if (!select) return;
    const pct = Math.round(this.zoom * 100);
    const match = ZOOM_PRESETS.find(z => Math.round(z * 100) === pct);
    if (match) {
      select.value = String(Math.round(match * 100));
    } else {
      select.value = '';
    }
  }
}
