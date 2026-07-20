import { EventBus } from '../core/EventBus.js';

export class Rulers {
  constructor(horizontalEl, verticalEl, canvasArea, documentModel) {
    this.horizontalEl = horizontalEl;
    this.verticalEl = verticalEl;
    this.canvasArea = canvasArea;
    this.document = documentModel;
    this.zoom = 1;
    this.scrollX = 0;
    this.scrollY = 0;
    this.guides = { horizontal: [], vertical: [] };
    this._dragging = null;

    this._createCanvases();
    this._bindEvents();
    this._render();
  }

  _createCanvases() {
    this.hCanvas = document.createElement('canvas');
    this.hCanvas.style.cssText = 'display:block;width:100%;height:100%;';
    this.horizontalEl.appendChild(this.hCanvas);

    this.vCanvas = document.createElement('canvas');
    this.vCanvas.style.cssText = 'display:block;width:100%;height:100%;';
    this.verticalEl.appendChild(this.vCanvas);

    this._resizeCanvases();
    window.addEventListener('resize', () => this._resizeCanvases());
  }

  _resizeCanvases() {
    const dpr = window.devicePixelRatio || 1;
    const hRect = this.horizontalEl.getBoundingClientRect();
    this.hCanvas.width = hRect.width * dpr;
    this.hCanvas.height = hRect.height * dpr;
    this.hCanvas.style.width = hRect.width + 'px';
    this.hCanvas.style.height = hRect.height + 'px';

    const vRect = this.verticalEl.getBoundingClientRect();
    this.vCanvas.width = vRect.width * dpr;
    this.vCanvas.height = vRect.height * dpr;
    this.vCanvas.style.width = vRect.width + 'px';
    this.vCanvas.style.height = vRect.height + 'px';

    this._render();
  }

  _bindEvents() {
    EventBus.on('zoom:changed', ({ level }) => {
      this.zoom = level;
      this._render();
    });
    EventBus.on('model:loaded', ({ document }) => {
      this.document = document;
      this._render();
    });

    this.canvasArea.addEventListener('scroll', () => {
      this.scrollX = this.canvasArea.scrollLeft;
      this.scrollY = this.canvasArea.scrollTop;
      this._render();
    });

    this.horizontalEl.addEventListener('mousedown', (e) => this._onMouseDown(e, 'horizontal'));
    this.verticalEl.addEventListener('mousedown', (e) => this._onMouseDown(e, 'vertical'));
    document.addEventListener('mousemove', (e) => this._onMouseMove(e));
    document.addEventListener('mouseup', () => this._onMouseUp());

    this.horizontalEl.addEventListener('dblclick', (e) => this._onDoubleClick(e, 'horizontal'));
    this.verticalEl.addEventListener('dblclick', (e) => this._onDoubleClick(e, 'vertical'));
  }

  _onMouseDown(e, orientation) {
    const rect = (orientation === 'horizontal' ? this.horizontalEl : this.verticalEl).getBoundingClientRect();
    const pos = orientation === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;
    const mm = this._pxToMm(pos, orientation);

    this._dragging = { orientation, startPos: pos, mm, element: null };
    e.preventDefault();
  }

  _onMouseMove(e) {
    if (!this._dragging) return;

    const { orientation } = this._dragging;
    const rect = (orientation === 'horizontal' ? this.horizontalEl : this.verticalEl).getBoundingClientRect();
    const pos = orientation === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;
    const mm = this._pxToMm(pos, orientation);

    this._dragging.mm = mm;
    this._render();
  }

  _onMouseUp() {
    if (!this._dragging) return;

    const { orientation, mm } = this._dragging;
    this.guides[orientation].push(mm);
    this._dragging = null;
    this._render();
    EventBus.emit('guides:changed', { guides: this.guides });
  }

  _onDoubleClick(e, orientation) {
    const rect = (orientation === 'horizontal' ? this.horizontalEl : this.verticalEl).getBoundingClientRect();
    const pos = orientation === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;
    const mm = this._pxToMm(pos, orientation);

    const idx = this.guides[orientation].findIndex(g => Math.abs(g - mm) < 1);
    if (idx >= 0) {
      this.guides[orientation].splice(idx, 1);
      this._render();
      EventBus.emit('guides:changed', { guides: this.guides });
    }
  }

  _pxToMm(pos, orientation) {
    const page = this.document.getCurrentPage();
    if (!page) return 0;

    const offset = orientation === 'horizontal' ? this.scrollX : this.scrollY;
    const pageOffset = orientation === 'horizontal'
      ? (this.canvasArea.clientWidth - page.width * this.zoom) / 2
      : 20;

    return ((pos + offset - pageOffset) / this.zoom);
  }

  _mmToRulerPx(mm, orientation) {
    const page = this.document.getCurrentPage();
    if (!page) return 0;

    const pageOffset = orientation === 'horizontal'
      ? (this.canvasArea.clientWidth - page.width * this.zoom) / 2
      : 20;

    const offset = orientation === 'horizontal' ? this.scrollX : this.scrollY;
    return mm * this.zoom - offset + pageOffset;
  }

  _render() {
    this._renderHorizontal();
    this._renderVertical();
  }

  _renderHorizontal() {
    const ctx = this.hCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = this.hCanvas.width / dpr;
    const h = this.hCanvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#252526';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#555';
    ctx.fillStyle = '#888';
    ctx.font = '9px -apple-system, sans-serif';
    ctx.textAlign = 'center';

    const step = this._getTickStep();
    const page = this.document.getCurrentPage();
    if (!page) return;

    const pageStart = -this.scrollX / this.zoom + (this.canvasArea.clientWidth - page.width * this.zoom) / 2 / this.zoom;
    const pageEnd = pageStart + page.width + (this.canvasArea.clientWidth / this.zoom);

    const startMm = Math.floor(pageStart / step) * step;
    const endMm = Math.ceil(pageEnd / step) * step;

    for (let mm = startMm; mm <= endMm; mm += step) {
      const x = this._mmToRulerPx(mm, 'horizontal');
      if (x < -10 || x > w + 10) continue;

      ctx.beginPath();
      ctx.moveTo(x, h - 8);
      ctx.lineTo(x, h);
      ctx.stroke();

      if (mm % (step * 5) === 0 || step >= 10) {
        ctx.fillText(String(Math.round(mm)), x, h - 10);
      }
    }

    this._drawGuides(ctx, w, h, 'horizontal');
  }

  _renderVertical() {
    const ctx = this.vCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const w = this.vCanvas.width / dpr;
    const h = this.vCanvas.height / dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = '#252526';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#555';
    ctx.fillStyle = '#888';
    ctx.font = '9px -apple-system, sans-serif';

    const step = this._getTickStep();
    const page = this.document.getCurrentPage();
    if (!page) return;

    const pageStart = -this.scrollY / this.zoom + 20 / this.zoom;
    const pageEnd = pageStart + page.height + (this.canvasArea.clientHeight / this.zoom);

    const startMm = Math.floor(pageStart / step) * step;
    const endMm = Math.ceil(pageEnd / step) * step;

    for (let mm = startMm; mm <= endMm; mm += step) {
      const y = this._mmToRulerPx(mm, 'vertical');
      if (y < -10 || y > h + 10) continue;

      ctx.beginPath();
      ctx.moveTo(w - 8, y);
      ctx.lineTo(w, y);
      ctx.stroke();

      if (mm % (step * 5) === 0 || step >= 10) {
        ctx.save();
        ctx.translate(w - 10, y);
        ctx.rotate(-Math.PI / 2);
        ctx.textAlign = 'center';
        ctx.fillText(String(Math.round(mm)), 0, 0);
        ctx.restore();
      }
    }

    this._drawGuides(ctx, w, h, 'vertical');
  }

  _drawGuides(ctx, w, h, orientation) {
    const guides = this.guides[orientation] || [];
    ctx.strokeStyle = '#00aaff';
    ctx.lineWidth = 1;

    for (const mm of guides) {
      const pos = this._mmToRulerPx(mm, orientation);
      if (pos < -5 || (orientation === 'horizontal' ? w : h) + 5 < pos) continue;

      ctx.beginPath();
      if (orientation === 'horizontal') {
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, h);
      } else {
        ctx.moveTo(0, pos);
        ctx.lineTo(w, pos);
      }
      ctx.stroke();
    }

    if (this._dragging && this._dragging.orientation === orientation) {
      const pos = this._mmToRulerPx(this._dragging.mm, orientation);
      ctx.strokeStyle = '#ff4444';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      if (orientation === 'horizontal') {
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, h);
      } else {
        ctx.moveTo(0, pos);
        ctx.lineTo(w, pos);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.lineWidth = 1;
  }

  _getTickStep() {
    const pixelsPerMm = this.zoom;
    if (pixelsPerMm >= 4) return 1;
    if (pixelsPerMm >= 2) return 2;
    if (pixelsPerMm >= 1) return 5;
    return 10;
  }

  setZoom(zoom) {
    this.zoom = zoom;
    this._render();
  }
}
