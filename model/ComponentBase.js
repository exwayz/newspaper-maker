import { uid } from '../core/uid.js';

export class ComponentBase {
  constructor(type, opts = {}) {
    this.id = opts.id || uid(type);
    this.type = type;
    this.position = {
      col: opts.position?.col ?? 0,
      row: opts.position?.row ?? 0,
      colSpan: opts.position?.colSpan ?? 2,
      rowSpan: opts.position?.rowSpan ?? 2
    };
    this.style = { ...(opts.style || {}) };
    this.content = { ...(opts.content || {}) };
    this.rotation = opts.rotation ?? 0;
    this.locked = opts.locked ?? false;
    this.visible = opts.visible ?? true;
    this.metadata = { ...(opts.metadata || {}) };
  }

  getBounds(page) {
    const usableWidth = page.getWidth();
    const colWidth = page.getColWidth();
    const gutter = page.gutter;
    const baseline = page.baseline;
    const x = page.margins.left + this.position.col * (colWidth + gutter);
    const y = page.margins.top + this.position.row * baseline;
    const width = this.position.colSpan * colWidth + (this.position.colSpan - 1) * gutter;
    const height = this.position.rowSpan * baseline;
    return { x, y, width, height };
  }

  setBounds(page, x, y, width, height) {
    const colWidth = page.getColWidth();
    const gutter = page.gutter;
    const baseline = page.baseline;
    const col = Math.round((x - page.margins.left) / (colWidth + gutter));
    const row = Math.round((y - page.margins.top) / baseline);
    const colSpan = width > 0 ? Math.max(1, Math.round((width + gutter) / (colWidth + gutter))) : 1;
    const rowSpan = height > 0 ? Math.max(1, Math.round(height / baseline)) : 1;
    this.position.col = Math.max(0, col);
    this.position.row = Math.max(0, row);
    this.position.colSpan = colSpan;
    this.position.rowSpan = rowSpan;
  }

  toJSON() {
    return {
      id: this.id,
      type: this.type,
      position: { ...this.position },
      style: { ...this.style },
      content: { ...this.content },
      rotation: this.rotation,
      locked: this.locked,
      visible: this.visible,
      metadata: { ...this.metadata }
    };
  }

  static fromJSON(json) {
    return new ComponentBase(json.type, json);
  }
}
