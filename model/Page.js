import { uid } from '../core/uid.js';
import { ComponentBase } from './ComponentBase.js';
import { mmToCssPx, cssPxToMm } from '../core/page/UnitConverter.js';
import { getColumnWidthMm, getColXMm, getRowYMm, getUsableWidthMm, getUsableHeightMm, getBaselineCount } from '../core/page/GridCalculator.js';

export class Page {
  constructor(opts = {}) {
    this.id = opts.id || uid('page');
    this.backgroundColor = opts.backgroundColor ?? '#f4ebd2';
    this.components = [];

    if (opts.widthMm != null && opts.heightMm != null) {
      this.widthMm = opts.widthMm;
      this.heightMm = opts.heightMm;
      this.marginMm = opts.marginMm ?? 15;
      this.gutterMm = opts.gutterMm ?? 5;
      this.baselineMm = opts.baselineMm ?? 4;
      this.bleedMm = opts.bleedMm ?? 3;
      this.safeAreaMm = opts.safeAreaMm ?? 5;
      this.columns = opts.columns ?? 6;

      this.width = mmToCssPx(this.widthMm);
      this.height = mmToCssPx(this.heightMm);
      this.margins = {
        top: mmToCssPx(this.marginMm),
        right: mmToCssPx(this.marginMm),
        bottom: mmToCssPx(this.marginMm),
        left: mmToCssPx(this.marginMm)
      };
      this.gutter = mmToCssPx(this.gutterMm);
      this.baseline = mmToCssPx(this.baselineMm);
    } else {
      this.width = opts.width ?? 1160;
      this.height = opts.height ?? 1560;
      this.margins = {
        top: opts.margins?.top ?? 26,
        right: opts.margins?.right ?? 30,
        bottom: opts.margins?.bottom ?? 34,
        left: opts.margins?.left ?? 30
      };
      this.columns = opts.columns ?? 6;
      this.gutter = opts.gutter ?? 20;
      this.baseline = opts.baseline ?? 20;

      const avgMarginPx = (this.margins.top + this.margins.right + this.margins.bottom + this.margins.left) / 4;
      this.widthMm = Math.round(cssPxToMm(this.width) * 10) / 10;
      this.heightMm = Math.round(cssPxToMm(this.height) * 10) / 10;
      this.marginMm = Math.round(cssPxToMm(avgMarginPx) * 10) / 10;
      this.gutterMm = Math.round(cssPxToMm(this.gutter) * 10) / 10;
      this.baselineMm = Math.round(cssPxToMm(this.baseline) * 10) / 10;
      this.bleedMm = opts.bleedMm ?? 3;
      this.safeAreaMm = opts.safeAreaMm ?? 5;
    }

    if (opts.components) {
      for (const comp of opts.components) {
        this.addComponent(comp);
      }
    }
  }

  getWidth() {
    return this.width - this.margins.left - this.margins.right;
  }

  getHeight() {
    return this.height - this.margins.top - this.margins.bottom;
  }

  getColWidth() {
    return (this.getWidth() - (this.columns - 1) * this.gutter) / this.columns;
  }

  getRegions() {
    const regions = [];
    const usableWidth = this.getWidth();
    const colWidth = this.getColWidth();
    regions.push({
      id: `${this.id}_margin`,
      type: 'margin',
      x: this.margins.left,
      y: this.margins.top,
      width: usableWidth,
      height: this.getHeight()
    });
    for (let i = 0; i < this.columns; i++) {
      regions.push({
        id: `${this.id}_col_${i}`,
        type: 'column',
        colIndex: i,
        x: this.margins.left + i * (colWidth + this.gutter),
        y: this.margins.top,
        width: colWidth,
        height: this.getHeight()
      });
    }
    return regions;
  }

  addComponent(comp) {
    let component;
    if (comp instanceof ComponentBase) {
      component = comp;
    } else {
      component = ComponentBase.fromJSON(comp);
    }
    this.components.push(component);
    return component;
  }

  removeComponent(id) {
    const idx = this.components.findIndex(c => c.id === id);
    if (idx !== -1) {
      return this.components.splice(idx, 1)[0];
    }
    return null;
  }

  getComponent(id) {
    return this.components.find(c => c.id === id) || null;
  }

  getComponentsInColumn(col) {
    return this.components.filter(c => {
      const start = c.position.col;
      const end = start + c.position.colSpan;
      return start <= col && end > col;
    });
  }

  getComponentIndex(id) {
    return this.components.findIndex(c => c.id === id);
  }

  reorderComponent(id, newIndex) {
    const idx = this.getComponentIndex(id);
    if (idx === -1) return;
    const [comp] = this.components.splice(idx, 1);
    this.components.splice(newIndex, 0, comp);
  }

  toJSON() {
    return {
      id: this.id,
      widthMm: this.widthMm,
      heightMm: this.heightMm,
      marginMm: this.marginMm,
      gutterMm: this.gutterMm,
      baselineMm: this.baselineMm,
      bleedMm: this.bleedMm,
      safeAreaMm: this.safeAreaMm,
      width: this.width,
      height: this.height,
      margins: { ...this.margins },
      columns: this.columns,
      gutter: this.gutter,
      baseline: this.baseline,
      backgroundColor: this.backgroundColor,
      components: this.components.map(c => c.toJSON())
    };
  }

  static fromJSON(json) {
    return new Page(json);
  }
}
