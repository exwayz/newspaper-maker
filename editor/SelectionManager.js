import { EventBus } from '../core/EventBus.js';

export class SelectionManager {
  constructor(documentModel) {
    this.selectedIds = [];
    this._docRef = documentModel || null;
    this._bindEvents();
  }

  _bindEvents() {
    EventBus.on('component:clicked', ({ id }) => this.select(id));
    EventBus.on('selection:clear', () => this.clear());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.clear();
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (this.selectedIds.length > 0 && !this._isEditingText(e)) {
          e.preventDefault();
          EventBus.emit('action:deleteSelected');
        }
      }
      if (e.key === 'a' && (e.ctrlKey || e.metaKey) && !this._isEditingText(e)) {
        e.preventDefault();
        EventBus.emit('action:selectAll');
      }
    });
  }

  _isEditingText(e) {
    const tag = e.target?.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
  }

  select(id, multi = false) {
    if (multi) {
      const idx = this.selectedIds.indexOf(id);
      if (idx !== -1) {
        this.selectedIds.splice(idx, 1);
      } else {
        this.selectedIds.push(id);
      }
    } else {
      this.selectedIds = [id];
    }
    EventBus.emit('selection:changed', { ids: [...this.selectedIds] });
  }

  clear() {
    this.selectedIds = [];
    EventBus.emit('selection:cleared');
  }

  getSelected() {
    return [...this.selectedIds];
  }

  isSelected(id) {
    return this.selectedIds.includes(id);
  }

  selectAll(page) {
    this.selectedIds = page.components.map(c => c.id);
    EventBus.emit('selection:changed', { ids: [...this.selectedIds] });
  }

  getFirst() {
    return this.selectedIds[0] || null;
  }
}
