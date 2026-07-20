import { clamp } from '../core/clamp.js';

const SNAP_THRESHOLD = 6;

export class SnapEngine {
  constructor() {
    this.snapLines = [];
  }

  snap(x, y, width, height, page, excludeId = null) {
    this.snapLines = [];
    const snapped = { x, y };
    const regions = page.getRegions();
    const colWidth = page.getColWidth();
    const gutter = page.gutter;
    const baseline = page.baseline;

    const colEdges = [];
    for (let i = 0; i <= page.columns; i++) {
      colEdges.push(page.margins.left + i * (colWidth + gutter) - (i > 0 ? gutter : 0));
    }
    colEdges.push(page.margins.left + page.getWidth());

    let bestXDist = SNAP_THRESHOLD;
    for (const edge of colEdges) {
      const dist = Math.abs(x - edge);
      if (dist < bestXDist) {
        bestXDist = dist;
        snapped.x = edge;
      }
      const distEnd = Math.abs((x + width) - edge);
      if (distEnd < bestXDist) {
        bestXDist = distEnd;
        snapped.x = edge - width;
      }
    }

    const marginEdges = [
      page.margins.left,
      page.width - page.margins.right
    ];
    for (const edge of marginEdges) {
      const dist = Math.abs(x - edge);
      if (dist < bestXDist) {
        bestXDist = dist;
        snapped.x = edge;
      }
    }

    if (bestXDist < SNAP_THRESHOLD) {
      this.snapLines.push({ orientation: 'vertical', x: snapped.x });
    }

    let bestYDist = SNAP_THRESHOLD;
    const rowEdges = [];
    const maxRow = Math.max(...page.components
      .filter(c => c.id !== excludeId)
      .map(c => c.position.row + c.position.rowSpan), 0);

    for (let r = 0; r <= maxRow + 5; r++) {
      rowEdges.push(page.margins.top + r * baseline);
    }

    for (const edge of rowEdges) {
      const dist = Math.abs(y - edge);
      if (dist < bestYDist) {
        bestYDist = dist;
        snapped.y = edge;
      }
      const distEnd = Math.abs((y + height) - edge);
      if (distEnd < bestYDist) {
        bestYDist = distEnd;
        snapped.y = edge - height;
      }
    }

    if (bestYDist < SNAP_THRESHOLD) {
      this.snapLines.push({ orientation: 'horizontal', y: snapped.y });
    }

    for (const comp of page.components) {
      if (comp.id === excludeId) continue;
      const cb = comp.getBounds(page);
      const neighborEdgesX = [cb.x, cb.x + cb.width];
      const neighborEdgesY = [cb.y, cb.y + cb.height];

      for (const edge of neighborEdgesX) {
        const dist = Math.abs(x - edge);
        if (dist < bestXDist) {
          bestXDist = dist;
          snapped.x = edge;
        }
      }
      for (const edge of neighborEdgesY) {
        const dist = Math.abs(y - edge);
        if (dist < bestYDist) {
          bestYDist = dist;
          snapped.y = edge;
        }
      }
    }

    snapped.x = clamp(snapped.x, page.margins.left, page.width - page.margins.right - width);
    snapped.y = clamp(snapped.y, page.margins.top, page.height - page.margins.bottom - height);

    return { snapped, snapLines: this.snapLines };
  }

  snapToGrid(x, y, page) {
    const colWidth = page.getColWidth();
    const gutter = page.gutter;
    const baseline = page.baseline;

    const col = Math.round((x - page.margins.left) / (colWidth + gutter));
    const row = Math.round((y - page.margins.top) / baseline);

    return {
      x: page.margins.left + col * (colWidth + gutter),
      y: page.margins.top + row * baseline
    };
  }
}
