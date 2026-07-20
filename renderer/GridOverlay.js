import { EventBus } from '../core/EventBus.js';
import { mmToCssPx } from '../core/page/UnitConverter.js';

export class GridOverlay {
  constructor(container) {
    this.container = container;
    this.visible = true;
    this.showSafeArea = true;
    this.showBleed = false;
    this.gridOpacity = 1;
    this.gridColor = null;
    this.svg = null;
    this._init();
  }

  _init() {
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.classList.add('grid-overlay');
    this.svg.style.cssText = `
      position:absolute;top:0;left:0;width:100%;height:100%;
      pointer-events:none;z-index:10;
    `;
    this.container.appendChild(this.svg);

    EventBus.on('grid:toggle', ({ visible }) => {
      this.visible = visible;
      this.svg.style.display = visible ? '' : 'none';
    });
    EventBus.on('grid:safe-area', ({ visible }) => {
      this.showSafeArea = visible;
    });
    EventBus.on('grid:bleed', ({ visible }) => {
      this.showBleed = visible;
    });
  }

  render(page) {
    while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);
    if (!this.visible) return;

    const ns = 'http://www.w3.org/2000/svg';
    const lineColor = this.gridColor || 'rgba(100,130,200,0.08)';
    const lineColorStrong = this.gridColor
      ? this.gridColor.replace(/[\d.]+\)$/, m => `${Math.min(1, parseFloat(m) * 3)})`)
      : 'rgba(100,130,200,0.25)';

    const defs = document.createElementNS(ns, 'defs');
    const pattern = document.createElementNS(ns, 'pattern');
    pattern.setAttribute('id', 'baseline-grid');
    pattern.setAttribute('width', page.width);
    pattern.setAttribute('height', page.baseline);
    pattern.setAttribute('patternUnits', 'userSpaceOnUse');
    const pLine = document.createElementNS(ns, 'line');
    pLine.setAttribute('x1', 0);
    pLine.setAttribute('y1', page.baseline);
    pLine.setAttribute('x2', page.width);
    pLine.setAttribute('y2', page.baseline);
    pLine.setAttribute('stroke', lineColor);
    pLine.setAttribute('stroke-width', 0.5);
    pattern.appendChild(pLine);
    defs.appendChild(pattern);
    this.svg.appendChild(defs);

    const bgRect = document.createElementNS(ns, 'rect');
    bgRect.setAttribute('width', page.width);
    bgRect.setAttribute('height', page.height);
    bgRect.setAttribute('fill', 'url(#baseline-grid)');
    this.svg.appendChild(bgRect);

    for (let r = 0; r * page.baseline < page.height; r += 5) {
      const y = r * page.baseline;
      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', 8);
      label.setAttribute('y', y + 4);
      label.setAttribute('font-size', 8);
      label.setAttribute('fill', lineColorStrong);
      label.setAttribute('font-family', 'monospace');
      label.textContent = String(r);
      this.svg.appendChild(label);
    }

    const colWidth = page.getColWidth();
    for (let i = 0; i < page.columns; i++) {
      const x = page.margins.left + i * (colWidth + page.gutter);
      const rect = document.createElementNS(ns, 'rect');
      rect.setAttribute('x', x);
      rect.setAttribute('y', page.margins.top);
      rect.setAttribute('width', colWidth);
      rect.setAttribute('height', page.getHeight());
      rect.setAttribute('fill', 'rgba(139,0,0,0.025)');
      rect.setAttribute('stroke', 'rgba(139,0,0,0.12)');
      rect.setAttribute('stroke-width', 0.5);
      rect.setAttribute('stroke-dasharray', '4,4');
      this.svg.appendChild(rect);

      const label = document.createElementNS(ns, 'text');
      label.setAttribute('x', x + colWidth / 2);
      label.setAttribute('y', page.margins.top + 14);
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', 9);
      label.setAttribute('fill', 'rgba(139,0,0,0.35)');
      label.setAttribute('font-family', 'monospace');
      label.textContent = `col ${i + 1}`;
      this.svg.appendChild(label);
    }

    const marginLine = document.createElementNS(ns, 'rect');
    marginLine.setAttribute('x', page.margins.left);
    marginLine.setAttribute('y', page.margins.top);
    marginLine.setAttribute('width', page.getWidth());
    marginLine.setAttribute('height', page.getHeight());
    marginLine.setAttribute('fill', 'none');
    marginLine.setAttribute('stroke', 'rgba(0,100,255,0.15)');
    marginLine.setAttribute('stroke-width', 1);
    marginLine.setAttribute('stroke-dasharray', '8,4');
    this.svg.appendChild(marginLine);

    if (this.showSafeArea && page.safeAreaMm != null) {
      const safeOffset = mmToCssPx(page.safeAreaMm);
      const safeX = page.margins.left + safeOffset;
      const safeY = page.margins.top + safeOffset;
      const safeW = page.getWidth() - 2 * safeOffset;
      const safeH = page.getHeight() - 2 * safeOffset;
      if (safeW > 0 && safeH > 0) {
        const safeRect = document.createElementNS(ns, 'rect');
        safeRect.setAttribute('x', safeX);
        safeRect.setAttribute('y', safeY);
        safeRect.setAttribute('width', safeW);
        safeRect.setAttribute('height', safeH);
        safeRect.setAttribute('fill', 'none');
        safeRect.setAttribute('stroke', 'rgba(0,180,0,0.18)');
        safeRect.setAttribute('stroke-width', 1);
        safeRect.setAttribute('stroke-dasharray', '6,3');
        this.svg.appendChild(safeRect);

        const safeLabel = document.createElementNS(ns, 'text');
        safeLabel.setAttribute('x', safeX + 4);
        safeLabel.setAttribute('y', safeY - 4);
        safeLabel.setAttribute('font-size', 8);
        safeLabel.setAttribute('fill', 'rgba(0,180,0,0.4)');
        safeLabel.setAttribute('font-family', 'monospace');
        safeLabel.textContent = 'safe area';
        this.svg.appendChild(safeLabel);
      }
    }

    if (this.showBleed && page.bleedMm != null) {
      const bleedOffset = mmToCssPx(page.bleedMm);
      const bleedRect = document.createElementNS(ns, 'rect');
      bleedRect.setAttribute('x', -bleedOffset);
      bleedRect.setAttribute('y', -bleedOffset);
      bleedRect.setAttribute('width', page.width + 2 * bleedOffset);
      bleedRect.setAttribute('height', page.height + 2 * bleedOffset);
      bleedRect.setAttribute('fill', 'none');
      bleedRect.setAttribute('stroke', 'rgba(255,100,0,0.2)');
      bleedRect.setAttribute('stroke-width', 1);
      bleedRect.setAttribute('stroke-dasharray', '4,4');
      this.svg.appendChild(bleedRect);

      const bleedLabel = document.createElementNS(ns, 'text');
      bleedLabel.setAttribute('x', -bleedOffset + 4);
      bleedLabel.setAttribute('y', -bleedOffset + 12);
      bleedLabel.setAttribute('font-size', 8);
      bleedLabel.setAttribute('fill', 'rgba(255,100,0,0.4)');
      bleedLabel.setAttribute('font-family', 'monospace');
      bleedLabel.textContent = 'bleed';
      this.svg.appendChild(bleedLabel);
    }
  }

  destroy() {
    this.svg?.remove();
  }
}
