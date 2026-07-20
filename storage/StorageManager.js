import { EventBus } from '../core/EventBus.js';
import { IndexedDBAdapter } from './IndexedDBAdapter.js';
import { FileAdapter } from './FileAdapter.js';
import { JsonImporter } from '../export/JsonImporter.js';

const AUTOSAVE_KEY = 'autosave';

export class StorageManager {
  constructor(documentModel) {
    this.document = documentModel;
    this.indexedDB = new IndexedDBAdapter();
    this.fileAdapter = new FileAdapter();
    this.importer = new JsonImporter();
    this._bindEvents();
    this._loadAutosave();
  }

  _bindEvents() {
    EventBus.on('save:request', () => this.saveToFile());
    EventBus.on('load:request', () => this.loadFromFile());
    EventBus.on('autosave:request', () => this.autosave());
    EventBus.on('model:loaded', ({ document }) => {
      this.document = document;
    });
  }

  async autosave() {
    const json = this.document.toJSON();
    await this.indexedDB.put(AUTOSAVE_KEY, json);
  }

  async _loadAutosave() {
    const json = await this.indexedDB.get(AUTOSAVE_KEY);
    if (json) {
      try {
        const doc = this.importer.importFromString(JSON.stringify(json));
        EventBus.emit('model:loaded', { document: doc });
        EventBus.emit('toast:show', { message: 'Restored autosave', type: 'info' });
      } catch (e) {
        console.warn('Failed to load autosave:', e);
      }
    }
  }

  async saveToFile() {
    const json = this.document.toJSON();
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const filename = `${this.document.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.newspaper.json`;
    this.fileAdapter.download(blob, filename);
    EventBus.emit('toast:show', { message: 'Project saved', type: 'success' });
  }

  async loadFromFile() {
    try {
      const file = await this.fileAdapter.upload();
      const text = await file.text();
      const doc = this.importer.importFromString(text);
      EventBus.emit('model:loaded', { document: doc });
      EventBus.emit('toast:show', { message: 'Project loaded', type: 'success' });
    } catch (e) {
      EventBus.emit('toast:show', { message: `Load failed: ${e.message}`, type: 'error' });
    }
  }
}
