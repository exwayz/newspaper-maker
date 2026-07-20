import { EventBus } from '../core/EventBus.js';

export class SelectionOverlay {
  constructor(container, selectionManager) {
    this.container = container;
    this.selectionManager = selectionManager;
    this.elements = [];
    this.snapLines = [];
    this._init();
  }

  _init() {
    EventBus.on('selection:changed', ({ ids }) => this._updateHandles(ids));
    EventBus.on('selection:cleared', () => this._clear());
    EventBus.on('snap:active', ({ lines }) => this._renderSnapLines(lines));
    EventBus.on('snap:clear', () => this._clearSnapLines());
    EventBus.on('render:complete', () => this._refreshAfterRender());
    EventBus.on('resize:moving', () => this._refreshHandles());
    EventBus.on('resize:end', () => this._refreshHandles());
  }

  _refreshAfterRender() {
    const ids = this.selectionManager?.getSelected();
    if (ids && ids.length > 0) {
      this._updateHandles(ids);
    }
  }

  _refreshHandles() {
    const ids = this.selectionManager?.getSelected();
    if (ids && ids.length > 0) {
      this._updateHandles(ids);
    }
  }

  _updateHandles(ids) {
    this._clear();
    if (!ids || ids.length === 0) return;

    for (const id of ids) {
      const el = this.container.querySelector(`[data-component-id="${id}"]`);
      if (!el) continue;

      const box = document.createElement('div');
      box.classList.add('selection-box');
      box.style.cssText = `
        position:absolute;
        left:${el.offsetLeft - 1}px;top:${el.offsetTop - 1}px;
        width:${el.offsetWidth + 2}px;height:${el.offsetHeight + 2}px;
        border:2px solid #2196f3;
        pointer-events:none;
        z-index:50;
      `;
      this.container.appendChild(box);
      this.elements.push(box);

      const handles = ['nw','ne','sw','se','n','s','e','w'];
      for (const dir of handles) {
        const handle = document.createElement('div');
        handle.classList.add('selection-handle', `handle-${dir}`);
        handle.dataset.direction = dir;
        const size = 10;
        let hx, hy;
        switch (dir) {
          case 'nw': hx = el.offsetLeft - size/2; hy = el.offsetTop - size/2; break;
          case 'ne': hx = el.offsetLeft + el.offsetWidth - size/2; hy = el.offsetTop - size/2; break;
          case 'sw': hx = el.offsetLeft - size/2; hy = el.offsetTop + el.offsetHeight - size/2; break;
          case 'se': hx = el.offsetLeft + el.offsetWidth - size/2; hy = el.offsetTop + el.offsetHeight - size/2; break;
          case 'n': hx = el.offsetLeft + el.offsetWidth/2 - size/2; hy = el.offsetTop - size/2; break;
          case 's': hx = el.offsetLeft + el.offsetWidth/2 - size/2; hy = el.offsetTop + el.offsetHeight - size/2; break;
          case 'e': hx = el.offsetLeft + el.offsetWidth - size/2; hy = el.offsetTop + el.offsetHeight/2 - size/2; break;
          case 'w': hx = el.offsetLeft - size/2; hy = el.offsetTop + el.offsetHeight/2 - size/2; break;
        }
        handle.style.cssText = `
          position:absolute;left:${hx}px;top:${hy}px;
          width:${size}px;height:${size}px;
          background:#2196f3;border:2px solid #fff;
          border-radius:2px;cursor:${this._getCursor(dir)};
          z-index:51;
        `;
        this.container.appendChild(handle);
        this.elements.push(handle);
      }

      const label = document.createElement('div');
      label.classList.add('selection-label');
      const page = this.selectionManager?._docRef?.getCurrentPage();
      const comp = page?.getComponent(id);
      const colW = page ? Math.round(page.getColWidth()) : 0;
      const dims = comp && page ? `${comp.position.colSpan}col × ${comp.position.rowSpan}row` : '';
      label.textContent = dims;
      label.style.cssText = `
        position:absolute;
        left:${el.offsetLeft}px;top:${el.offsetTop - 18}px;
        background:#2196f3;color:#fff;
        font-size:9px;font-family:monospace;
        padding:1px 5px;border-radius:2px;
        pointer-events:none;z-index:52;
        white-space:nowrap;
      `;
      this.container.appendChild(label);
      this.elements.push(label);
    }
  }

  _getCursor(dir) {
    const cursors = {
      nw: 'nw-resize', ne: 'ne-resize', sw: 'sw-resize', se: 'se-resize',
      n: 'n-resize', s: 's-resize', e: 'e-resize', w: 'w-resize'
    };
    return cursors[dir] || 'default';
  }

  _renderSnapLines(lines) {
    this._clearSnapLines();
    for (const line of lines) {
      const el = document.createElement('div');
      el.classList.add('snap-line');
      if (line.orientation === 'vertical') {
        el.style.cssText = `
          position:absolute;left:${line.x}px;top:0;
          width:1px;height:100%;
          background:#ff4081;z-index:45;pointer-events:none;
        `;
      } else {
        el.style.cssText = `
          position:absolute;top:${line.y}px;left:0;
          height:1px;width:100%;
          background:#ff4081;z-index:45;pointer-events:none;
        `;
      }
      this.container.appendChild(el);
      this.snapLines.push(el);
    }
  }

  _clearSnapLines() {
    for (const el of this.snapLines) el.remove();
    this.snapLines = [];
  }

  _clear() {
    for (const el of this.elements) el.remove();
    this.elements = [];
  }

  destroy() {
    this._clear();
    this._clearSnapLines();
  }
}
