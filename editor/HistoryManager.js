import { EventBus } from '../core/EventBus.js';
import { deepClone } from '../core/deepClone.js';

const MAX_HISTORY = 100;

export class HistoryManager {
  constructor(documentModel) {
    this.document = documentModel;
    this.undoStack = [];
    this.redoStack = [];
    this._saveInitialState();
    this._bindEvents();
  }

  _saveInitialState() {
    this.undoStack.push(deepClone(this.document.toJSON()));
  }

  _bindEvents() {
    EventBus.on('action:undo', () => this.undo());
    EventBus.on('action:redo', () => this.redo());
  }

  pushState() {
    this.undoStack.push(deepClone(this.document.toJSON()));
    if (this.undoStack.length > MAX_HISTORY) {
      this.undoStack.shift();
    }
    this.redoStack = [];
    this._emitHistoryState();
  }

  undo() {
    if (this.undoStack.length <= 1) return;
    const current = this.undoStack.pop();
    this.redoStack.push(current);
    const prev = this.undoStack[this.undoStack.length - 1];
    this._restoreState(prev);
    EventBus.emit('toast:show', { message: 'Undo', type: 'info' });
  }

  redo() {
    if (this.redoStack.length === 0) return;
    const next = this.redoStack.pop();
    this.undoStack.push(next);
    this._restoreState(next);
    EventBus.emit('toast:show', { message: 'Redo', type: 'info' });
  }

  _restoreState(state) {
    const restored = this.document.constructor.fromJSON(state);
    this.document.id = restored.id;
    this.document.title = restored.title;
    this.document.settings = restored.settings;
    this.document.metadata = restored.metadata;
    this.document.pages = restored.pages;
    EventBus.emit('model:changed', { pageId: null, source: 'history' });
    this._emitHistoryState();
  }

  _emitHistoryState() {
    EventBus.emit('history:changed', {
      canUndo: this.undoStack.length > 1,
      canRedo: this.redoStack.length > 0
    });
  }

  canUndo() { return this.undoStack.length > 1; }
  canRedo() { return this.redoStack.length > 0; }
}
