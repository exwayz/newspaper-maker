import { EventBus } from '../core/EventBus.js';
import { DocumentModel } from '../model/DocumentModel.js';
import { CanvasRenderer } from '../renderer/CanvasRenderer.js';
import { SelectionManager } from './SelectionManager.js';
import { DragManager } from './DragManager.js';
import { HistoryManager } from './HistoryManager.js';
import { KeyboardManager } from './KeyboardManager.js';
import { ClipboardManager } from './ClipboardManager.js';

export class EditorEngine {
  constructor(documentModel) {
    this.document = documentModel;
    this.selectionManager = new SelectionManager(documentModel);
    this.historyManager = new HistoryManager(documentModel);
    this.keyboardManager = new KeyboardManager(this.selectionManager);
    this.clipboardManager = new ClipboardManager(documentModel, this.selectionManager);

    this._bindModelEvents();
  }

  initWithRenderer(renderer) {
    this.renderer = renderer;
    this.dragManager = new DragManager(
      renderer.pageContainer,
      this.document,
      renderer
    );
  }

  _bindModelEvents() {
    let saveTimeout = null;
    EventBus.on('model:changed', ({ pageId, source }) => {
      if (source !== 'history') {
        this.historyManager.pushState();
      }
      clearTimeout(saveTimeout);
      saveTimeout = setTimeout(() => {
        EventBus.emit('autosave:request');
      }, 2000);
    });
  }

  destroy() {
    this.dragManager?.destroy();
  }
}
