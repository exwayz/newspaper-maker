import { EventBus } from '../core/EventBus.js';
import { GridOverlay } from './GridOverlay.js';
import { SelectionOverlay } from './SelectionOverlay.js';
import { getRenderer } from './PageRenderer.js';

export class CanvasRenderer {
  constructor(container, documentModel, selectionManager, paperEngine) {
    this.container = container;
    this.document = documentModel;
    this.selectionManager = selectionManager;
    this.paperEngine = paperEngine || null;
    this.currentPageIndex = 0;
    this.zoom = 1;
    this.pageElements = new Map();

    this.canvasWrapper = document.createElement('div');
    this.canvasWrapper.classList.add('canvas-wrapper');
    this.container.appendChild(this.canvasWrapper);

    this.pageContainer = document.createElement('div');
    this.pageContainer.classList.add('page-container');
    this.canvasWrapper.appendChild(this.pageContainer);

    this.gridOverlay = new GridOverlay(this.pageContainer);
    this.selectionOverlay = new SelectionOverlay(this.pageContainer, selectionManager);

    this._bindEvents();
    this.render();
  }

  setPaperEngine(paperEngine) {
    this.paperEngine = paperEngine;
    this.render();
  }

  _bindEvents() {
    EventBus.on('model:changed', () => this.render());
    EventBus.on('model:loaded', ({ document }) => {
      this.document = document;
      this.currentPageIndex = 0;
      this.pageElements.clear();
      this.render();
    });
    EventBus.on('zoom:changed', ({ level }) => {
      this.zoom = level;
      this.canvasWrapper.style.transform = `scale(${this.zoom})`;
      this.canvasWrapper.style.transformOrigin = 'top center';
    });
    EventBus.on('paper:preset-changed', () => this.render());
    EventBus.on('paper:changed', () => this.render());
    EventBus.on('page:preset-changed', () => this.render());
  }

  render() {
    this.pageContainer.innerHTML = '';
    this.pageElements.clear();

    const currentPage = this.document.getCurrentPage();
    const idx = this.document.currentPageIndex || 0;
    if (currentPage) {
      const pageEl = this._renderPage(currentPage, idx);
      this.pageContainer.appendChild(pageEl);
      this.pageElements.set(currentPage.id, pageEl);
    }

    this.gridOverlay.render(currentPage);
    EventBus.emit('render:complete');
  }

  _renderPage(page, pageIndex) {
    const pageEl = document.createElement('div');
    pageEl.classList.add('page');
    pageEl.dataset.pageId = page.id;

    pageEl.style.cssText = `
      width:${page.width}px;height:${page.height}px;
      position:relative;overflow:hidden;
      margin:20px auto;
      box-shadow:0 0 0 10px #111,0 0 0 14px #7c0000,0 30px 70px rgba(0,0,0,.9);
      border:1px solid #000;
      font-family:'Libre Baskerville',Georgia,serif;
    `;

    if (this.paperEngine) {
      this.paperEngine.renderBackground(pageEl);
    } else {
      pageEl.style.backgroundColor = page.backgroundColor || '#f4ebd2';
    }

    for (const comp of page.components) {
      if (!comp.visible) continue;
      const compEl = this._renderComponent(comp, page, pageIndex);
      if (compEl) {
        pageEl.appendChild(compEl);
      }
    }

    pageEl.addEventListener('click', (e) => {
      if (e.target === pageEl) {
        EventBus.emit('selection:cleared');
      }
    });

    return pageEl;
  }

  _renderComponent(comp, page, pageIndex) {
    const renderFn = getRenderer(comp.type);
    const el = renderFn(comp, page, pageIndex);

    el.dataset.componentId = comp.id;
    el.dataset.componentType = comp.type;

    const bounds = comp.getBounds(page);
    el.style.position = 'absolute';
    el.style.left = `${bounds.x}px`;
    el.style.top = `${bounds.y}px`;
    el.style.width = `${bounds.width}px`;
    el.style.minHeight = `${bounds.height}px`;
    el.style.zIndex = '2';

    if (comp.rotation) {
      el.style.transform = `rotate(${comp.rotation}deg)`;
    }

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!comp.locked) {
        EventBus.emit('component:clicked', { id: comp.id, event: e });
      }
    });

    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      EventBus.emit('component:dblclicked', { id: comp.id, event: e });
    });

    return el;
  }

  getPageElement(pageId) {
    return this.pageElements.get(pageId) || null;
  }

  getComponentElement(compId) {
    return this.pageContainer.querySelector(`[data-component-id="${compId}"]`);
  }

  getZoom() {
    return this.zoom;
  }

  setPageIndex(idx) {
    this.currentPageIndex = idx;
    this.render();
  }

  destroy() {
    this.gridOverlay.destroy();
    this.selectionOverlay.destroy();
    this.container.innerHTML = '';
  }
}
