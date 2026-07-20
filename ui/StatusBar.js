import { EventBus } from '../core/EventBus.js';

export class StatusBar {
  constructor(el, documentModel) {
    this.el = el;
    this.document = documentModel;
    this._render();
    this._bindEvents();
  }

  _render() {
    const page = this.document.getCurrentPage();
    const compCount = page ? page.components.length : 0;
    this.el.innerHTML = `
      <span class="statusbar-item" id="status-page">Page 1 / ${this.document.pages.length}</span>
      <span class="statusbar-item" id="status-components">${compCount} components</span>
      <span class="statusbar-item" id="status-selected">No selection</span>
      <span class="statusbar-spacer"></span>
      <span class="statusbar-item" id="status-title">${this.document.title}</span>
      <span class="statusbar-item" id="status-zoom">100%</span>
    `;
  }

  _bindEvents() {
    EventBus.on('selection:changed', ({ ids }) => {
      const sel = this.el.querySelector('#status-selected');
      if (ids && ids.length > 0) {
        const page = this.document.getCurrentPage();
        const comp = page?.getComponent(ids[0]);
        sel.textContent = comp ? `${comp.type} (${ids[0].slice(0, 8)}...)` : ids[0];
      } else {
        sel.textContent = 'No selection';
      }
    });

    EventBus.on('selection:cleared', () => {
      this.el.querySelector('#status-selected').textContent = 'No selection';
    });

    EventBus.on('model:changed', () => {
      const page = this.document.getCurrentPage();
      this.el.querySelector('#status-components').textContent = `${page?.components.length || 0} components`;
    });

    EventBus.on('zoom:changed', ({ level }) => {
      this.el.querySelector('#status-zoom').textContent = `${Math.round(level * 100)}%`;
    });

    EventBus.on('render:complete', () => {
      const page = this.document.getCurrentPage();
      this.el.querySelector('#status-page').textContent = `Page 1 / ${this.document.pages.length}`;
    });
  }
}
