import { EventBus } from '../core/EventBus.js';

const ICONS = {
  undo: '\u21A9',
  redo: '\u21AA',
  zoomIn: '\u2315',
  zoomOut: '\u2314',
  grid: '\u2317',
  guides: '\u229E',
  export: '\u2B07',
  save: '\u2913',
  open: '\u21E7',
  plus: '+',
  trash: '\u2716',
  copy: '\u2398',
  lock: '\u{1F512}',
  unlock: '\u{1F513}'
};

export class Toast {
  constructor() {
    this.container = document.getElementById('toast-container');
    EventBus.on('toast:show', ({ message, type }) => this.show(message, type));
  }

  show(message, type = 'info') {
    const toast = document.createElement('div');
    toast.classList.add('toast', type);
    toast.textContent = message;
    this.container.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }
}
