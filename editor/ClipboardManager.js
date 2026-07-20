import { EventBus } from '../core/EventBus.js';
import { deepClone } from '../core/deepClone.js';
import { uid } from '../core/uid.js';

export class ClipboardManager {
  constructor(documentModel, selectionManager) {
    this.document = documentModel;
    this.selection = selectionManager;
    this.clipboard = null;
    this._bindEvents();
  }

  _bindEvents() {
    EventBus.on('action:copy', () => this.copy());
    EventBus.on('action:cut', () => this.cut());
    EventBus.on('action:paste', () => this.paste());
    EventBus.on('action:duplicate', () => this.duplicate());
    EventBus.on('action:deleteSelected', () => this.deleteSelected());
    EventBus.on('action:selectAll', () => this.selectAll());
  }

  copy() {
    const page = this.document.getCurrentPage();
    if (!page) return;
    const ids = this.selection.getSelected();
    if (ids.length === 0) return;
    this.clipboard = ids.map(id => {
      const comp = page.getComponent(id);
      return comp ? deepClone(comp.toJSON()) : null;
    }).filter(Boolean);
    EventBus.emit('toast:show', { message: `Copied ${ids.length} component(s)`, type: 'info' });
  }

  cut() {
    this.copy();
    this.deleteSelected();
  }

  paste() {
    if (!this.clipboard || this.clipboard.length === 0) return;
    const page = this.document.getCurrentPage();
    if (!page) return;

    this.selection.clear();
    const maxRow = Math.max(...page.components.map(c => c.position.row + c.position.rowSpan), 0);

    for (const json of this.clipboard) {
      const newJson = deepClone(json);
      newJson.id = uid(newJson.type);
      newJson.position = {
        ...newJson.position,
        row: newJson.position.row + maxRow + 2
      };
      const comp = page.addComponent(newJson);
      this.selection.select(comp.id, true);
    }
    EventBus.emit('model:changed', { pageId: page.id, source: 'paste' });
    EventBus.emit('toast:show', { message: `Pasted ${this.clipboard.length} component(s)`, type: 'success' });
  }

  duplicate() {
    this.copy();
    this.paste();
  }

  deleteSelected() {
    const page = this.document.getCurrentPage();
    if (!page) return;
    const ids = this.selection.getSelected();
    if (ids.length === 0) return;
    for (const id of ids) {
      page.removeComponent(id);
    }
    this.selection.clear();
    EventBus.emit('model:changed', { pageId: page.id, source: 'delete' });
    EventBus.emit('toast:show', { message: `Deleted ${ids.length} component(s)`, type: 'info' });
  }

  selectAll() {
    const page = this.document.getCurrentPage();
    if (!page) return;
    this.selection.selectAll(page);
  }
}
