import { EventBus } from '../core/EventBus.js';
import { SnapEngine } from './SnapEngine.js';
import { createComponent } from '../model/components/index.js';

const DRAG_THRESHOLD = 4;

export class DragManager {
  constructor(container, documentModel, renderer) {
    this.container = container;
    this.document = documentModel;
    this.renderer = renderer;
    this.snapEngine = new SnapEngine();
    this.isMouseDown = false;
    this.isDragging = false;
    this.dragTarget = null;
    this.startX = 0;
    this.startY = 0;
    this.offsetX = 0;
    this.offsetY = 0;
    this._onMouseMove = this._onMouseMove.bind(this);
    this._onMouseUp = this._onMouseUp.bind(this);
    this._bindEvents();
  }

  _bindEvents() {
    this.container.addEventListener('mousedown', (e) => this._onMouseDown(e));
    document.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('mouseup', this._onMouseUp);

    EventBus.on('model:loaded', ({ document }) => {
      this.document = document;
    });

    this.container.addEventListener('dblclick', (e) => {
      const compEl = e.target.closest('[data-component-id]');
      if (compEl) {
        const id = compEl.dataset.componentId;
        const type = compEl.dataset.componentType;
        if (type === 'imageFrame') {
          this._handleImageDrop(id);
        }
      }
    });

    this.container.addEventListener('paste', (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) this._handleImageFile(file);
          break;
        }
      }
    });
  }

  _onMouseDown(e) {
    if (e.button !== 0) return;

    const handle = e.target.closest('.selection-handle');
    if (handle) {
      this._startResize(e, handle.dataset.direction);
      return;
    }

    const compEl = e.target.closest('[data-component-id]');
    if (!compEl) return;

    const id = compEl.dataset.componentId;
    const page = this.document.getCurrentPage();
    const comp = page?.getComponent(id);
    if (!comp || comp.locked) return;

    e.preventDefault();
    e.stopPropagation();

    const pageEl = this.renderer.getPageElement(page.id);
    const containerRect = pageEl.getBoundingClientRect();
    const zoom = this.renderer.getZoom();

    this.isMouseDown = true;
    this.isDragging = false;
    this.dragTarget = { id, compEl, comp, page };
    this.startX = (e.clientX - containerRect.left) / zoom;
    this.startY = (e.clientY - containerRect.top) / zoom;

    const bounds = comp.getBounds(page);
    this.offsetX = this.startX - bounds.x;
    this.offsetY = this.startY - bounds.y;

    EventBus.emit('component:clicked', { id, event: e });
  }

  _onMouseMove(e) {
    if (!this.isMouseDown || !this.dragTarget) return;

    const { compEl, comp, page } = this.dragTarget;
    const pageEl = this.renderer.getPageElement(page.id);
    if (!pageEl) return;
    const containerRect = pageEl.getBoundingClientRect();
    const zoom = this.renderer.getZoom();

    const rawX = (e.clientX - containerRect.left) / zoom;
    const rawY = (e.clientY - containerRect.top) / zoom;

    if (!this.isDragging) {
      const dx = rawX - this.startX;
      const dy = rawY - this.startY;
      if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
      this.isDragging = true;
      compEl.classList.add('dragging');
    }

    const currentX = rawX - this.offsetX;
    const currentY = rawY - this.offsetY;

    const bounds = comp.getBounds(page);
    const { snapped, snapLines } = this.snapEngine.snap(
      currentX, currentY, bounds.width, bounds.height, page, comp.id
    );

    compEl.style.left = `${snapped.x}px`;
    compEl.style.top = `${snapped.y}px`;

    EventBus.emit('snap:active', { lines: snapLines });
    EventBus.emit('drag:moving', { id: comp.id, position: snapped });
  }

  _onMouseUp(e) {
    if (!this.isMouseDown) return;
    this.isMouseDown = false;

    if (!this.dragTarget) return;
    const { comp, compEl, page } = this.dragTarget;

    if (this.isDragging) {
      this.isDragging = false;
      compEl.classList.remove('dragging');

      const finalX = parseFloat(compEl.style.left);
      const finalY = parseFloat(compEl.style.top);
      const bounds = comp.getBounds(page);
      comp.setBounds(page, finalX, finalY, bounds.width, bounds.height);

      EventBus.emit('snap:clear');
      EventBus.emit('model:changed', { pageId: page.id, source: 'drag' });
      EventBus.emit('drag:end', { id: comp.id });
    }

    this.dragTarget = null;
  }

  _startResize(e, direction) {
    e.preventDefault();
    e.stopPropagation();

    const compEl = e.target.closest('[data-component-id]');
    if (!compEl) return;

    const id = compEl.dataset.componentId;
    const page = this.document.getCurrentPage();
    const comp = page?.getComponent(id);
    if (!comp || comp.locked) return;

    const pageEl = this.renderer.getPageElement(page.id);
    const containerRect = pageEl.getBoundingClientRect();
    const zoom = this.renderer.getZoom();

    const bounds = comp.getBounds(page);
    const startX = (e.clientX - containerRect.left) / zoom;
    const startY = (e.clientY - containerRect.top) / zoom;

    const originalBounds = { ...bounds };
    let hasResized = false;

    const onMove = (e2) => {
      const dx = (e2.clientX - containerRect.left) / zoom - startX;
      const dy = (e2.clientY - containerRect.top) / zoom - startY;

      if (!hasResized) {
        if (Math.abs(dx) < DRAG_THRESHOLD && Math.abs(dy) < DRAG_THRESHOLD) return;
        hasResized = true;
      }

      let newX = originalBounds.x;
      let newY = originalBounds.y;
      let newW = originalBounds.width;
      let newH = originalBounds.height;

      if (direction.includes('e')) newW = Math.max(50, originalBounds.width + dx);
      if (direction.includes('w')) { newX = originalBounds.x + dx; newW = Math.max(50, originalBounds.width - dx); }
      if (direction.includes('s')) newH = Math.max(20, originalBounds.height + dy);
      if (direction.includes('n')) { newY = originalBounds.y + dy; newH = Math.max(20, originalBounds.height - dy); }

      const { snapped } = this.snapEngine.snap(newX, newY, newW, newH, page, comp.id);

      comp.position.col = Math.max(0, Math.round((snapped.x - page.margins.left) / (page.getColWidth() + page.gutter)));
      comp.position.row = Math.max(0, Math.round((snapped.y - page.margins.top) / page.baseline));
      comp.position.colSpan = Math.max(1, Math.round((newW + page.gutter) / (page.getColWidth() + page.gutter)));
      comp.position.rowSpan = Math.max(1, Math.round(newH / page.baseline));

      const newBounds = comp.getBounds(page);
      compEl.style.left = `${newBounds.x}px`;
      compEl.style.top = `${newBounds.y}px`;
      compEl.style.width = `${newBounds.width}px`;
      compEl.style.minHeight = `${newBounds.height}px`;

      EventBus.emit('snap:active', { lines: [] });
      EventBus.emit('resize:moving', { id: comp.id });
    };

    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
      EventBus.emit('snap:clear');

      if (hasResized) {
        EventBus.emit('model:changed', { pageId: page.id, source: 'resize' });
        EventBus.emit('resize:end', { id: comp.id });
      }
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }

  _handleImageDrop(id) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) this._handleImageFile(file, id);
    };
    input.click();
  }

  _handleImageFile(file, targetId = null) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      if (targetId) {
        const page = this.document.getCurrentPage();
        const comp = page?.getComponent(targetId);
        if (comp) {
          comp.content.src = dataUrl;
          EventBus.emit('model:changed', { pageId: page.id, source: 'image-paste' });
          return;
        }
      }

      const page = this.document.getCurrentPage();
      if (!page) return;

      const maxRow = Math.max(...page.components.map(c => c.position.row + c.position.rowSpan), 0);
      const comp = createComponent('imageFrame', {
        position: { col: 0, colSpan: 6, row: maxRow + 1, rowSpan: 10 },
        content: { src: dataUrl, alt: file.name }
      });
      page.addComponent(comp);
      EventBus.emit('model:changed', { pageId: page.id, source: 'image-paste' });
      EventBus.emit('component:clicked', { id: comp.id });
      EventBus.emit('toast:show', { message: 'Image added', type: 'success' });
    };
    reader.readAsDataURL(file);
  }

  destroy() {
    document.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('mouseup', this._onMouseUp);
  }
}
