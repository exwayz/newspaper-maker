import { EventBus } from '../core/EventBus.js';

export class KeyboardManager {
  constructor(selectionManager) {
    this.selection = selectionManager;
    this.shortcuts = new Map();
    this._registerDefaults();
    document.addEventListener('keydown', (e) => this._handle(e));
  }

  _registerDefaults() {
    this.register('ctrl+z', () => EventBus.emit('action:undo'));
    this.register('ctrl+y', () => EventBus.emit('action:redo'));
    this.register('ctrl+shift+z', () => EventBus.emit('action:redo'));
    this.register('ctrl+s', () => EventBus.emit('save:request'));
    this.register('ctrl+o', () => EventBus.emit('load:request'));
    this.register('ctrl+d', () => EventBus.emit('action:duplicate'));
    this.register('ctrl+c', () => EventBus.emit('action:copy'));
    this.register('ctrl+v', () => EventBus.emit('action:paste'));
    this.register('ctrl+x', () => EventBus.emit('action:cut'));
    this.register('ctrl+a', () => EventBus.emit('action:selectAll'));
    this.register('delete', () => EventBus.emit('action:deleteSelected'));
    this.register('backspace', () => EventBus.emit('action:deleteSelected'));
    this.register('escape', () => EventBus.emit('selection:clear'));
    this.register('g', () => EventBus.emit('grid:toggle', { visible: true }));
  }

  register(combo, handler) {
    this.shortcuts.set(combo.toLowerCase(), handler);
  }

  _handle(e) {
    if (this._isEditingText(e)) return;

    const parts = [];
    if (e.ctrlKey || e.metaKey) parts.push('ctrl');
    if (e.shiftKey) parts.push('shift');
    if (e.altKey) parts.push('alt');
    parts.push(e.key.toLowerCase());
    const combo = parts.join('+');

    const handler = this.shortcuts.get(combo);
    if (handler) {
      e.preventDefault();
      handler(e);
    }
  }

  _isEditingText(e) {
    const tag = e.target?.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable;
  }
}
