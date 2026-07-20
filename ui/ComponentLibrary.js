import { EventBus } from '../core/EventBus.js';
import { createComponent } from '../model/components/index.js';

const COMPONENT_LIST = [
  { type: 'masthead', label: 'Masthead', icon: '\u2552' },
  { type: 'headline', label: 'Headline', icon: '\u2584' },
  { type: 'subheadline', label: 'Subheadline', icon: '\u2581' },
  { type: 'textFrame', label: 'Text Frame', icon: '\u2588' },
  { type: 'imageFrame', label: 'Image Frame', icon: '\u25A3' },
  { type: 'caption', label: 'Caption', icon: '\u00B6' },
  { type: 'divider', label: 'Divider', icon: '\u2500' },
  { type: 'rule', label: 'Rule', icon: '\u2550' },
  { type: 'pullQuote', label: 'Pull Quote', icon: '\u00AB' },
  { type: 'sidebar', label: 'Sidebar', icon: '\u258C' },
  { type: 'advertisement', label: 'Advertisement', icon: '\u25A1' },
  { type: 'sectionLabel', label: 'Section Label', icon: '\u00A7' },
  { type: 'pageNumber', label: 'Page Number', icon: '\u2396' },
  { type: 'footer', label: 'Footer', icon: '\u2580' }
];

export class ComponentLibrary {
  constructor(el, documentModel) {
    this.el = el;
    this.document = documentModel;
    this._render();
    this._bindDrag();
  }

  _render() {
    this.el.innerHTML = `
      <div class="library-header">Components</div>
      <div class="library-items" id="library-items"></div>
    `;
    const items = this.el.querySelector('#library-items');
    for (const item of COMPONENT_LIST) {
      const div = document.createElement('div');
      div.classList.add('library-item');
      div.dataset.componentType = item.type;
      div.draggable = true;
      div.innerHTML = `
        <div class="library-item-icon">${item.icon}</div>
        <span>${item.label}</span>
      `;
      items.appendChild(div);
    }
  }

  _bindDrag() {
    this.el.addEventListener('dragstart', (e) => {
      const item = e.target.closest('.library-item');
      if (!item) return;
      e.dataTransfer.setData('text/plain', item.dataset.componentType);
      e.dataTransfer.effectAllowed = 'copy';
      EventBus.emit('library:dragstart', { type: item.dataset.componentType });
    });

    const canvasArea = document.getElementById('canvas-area');
    canvasArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      canvasArea.classList.add('drag-over');
    });

    canvasArea.addEventListener('dragleave', () => {
      canvasArea.classList.remove('drag-over');
    });

    canvasArea.addEventListener('drop', (e) => {
      e.preventDefault();
      canvasArea.classList.remove('drag-over');
      const type = e.dataTransfer.getData('text/plain');
      if (!type) return;
      const page = this.document.getCurrentPage();
      if (!page) return;

      const colWidth = page.getColWidth();
      const defaultSpans = {
        headline: 6, subheadline: 6, masthead: 6, footer: 6,
        pageNumber: 6, sectionLabel: 6, rule: 6, divider: 6,
        textFrame: 2, imageFrame: 6, pullQuote: 4,
        sidebar: 2, advertisement: 2, caption: 2
      };

      const maxRow = Math.floor((page.height - page.margins.top - page.margins.bottom) / page.baseline);
      const defaultRowSpans = {
        headline: 4, subheadline: 2, masthead: 3, footer: 2,
        pageNumber: 1, sectionLabel: 1, rule: 1, divider: 1,
        textFrame: 16, imageFrame: 10, pullQuote: 4,
        sidebar: 10, advertisement: 6, caption: 2
      };
      const rowSpan = defaultRowSpans[type] || 4;
      const footerStart = maxRow - 5;
      const contentBottom = Math.max(
        ...page.components
          .filter(c => (c.position.row + c.position.rowSpan) <= footerStart)
          .map(c => c.position.row + c.position.rowSpan),
        6
      );
      const dropRow = Math.min(contentBottom + 1, footerStart - rowSpan);

      const comp = createComponent(type, {
        position: {
          col: 0,
          row: Math.max(0, dropRow),
          colSpan: defaultSpans[type] || 2,
          rowSpan: rowSpan
        }
      });

      page.addComponent(comp);
      EventBus.emit('model:changed', { pageId: page.id, source: 'library-drop' });
      EventBus.emit('component:clicked', { id: comp.id });
      EventBus.emit('toast:show', { message: `Added ${type}`, type: 'success' });
    });
  }
}
