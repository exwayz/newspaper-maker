const DB_NAME = 'newspaper-editor';
const DB_VERSION = 1;
const STORE_NAME = 'projects';

export class IndexedDBAdapter {
  constructor() {
    this.db = null;
    this._ready = this._init();
  }

  _init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = (e) => {
        this.db = e.target.result;
        resolve(this.db);
      };
      request.onerror = (e) => {
        console.warn('IndexedDB unavailable:', e.target.error);
        resolve(null);
      };
    });
  }

  async _getStore(mode = 'readonly') {
    await this._ready;
    if (!this.db) return null;
    const tx = this.db.transaction(STORE_NAME, mode);
    return tx.objectStore(STORE_NAME);
  }

  async get(key) {
    const store = await this._getStore();
    if (!store) return null;
    return new Promise((resolve) => {
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
  }

  async put(key, value) {
    const store = await this._getStore('readwrite');
    if (!store) return false;
    return new Promise((resolve) => {
      const req = store.put(value, key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  }

  async delete(key) {
    const store = await this._getStore('readwrite');
    if (!store) return false;
    return new Promise((resolve) => {
      const req = store.delete(key);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  }
}
