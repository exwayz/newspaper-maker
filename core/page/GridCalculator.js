import { mmToCssPx } from './UnitConverter.js';

export function getColumnWidthMm(pageWidthMm, columns, gutterMm, marginMm) {
  const usableWidth = pageWidthMm - 2 * marginMm;
  return (usableWidth - (columns - 1) * gutterMm) / columns;
}

export function getColXMm(colIndex, marginMm, colWidthMm, gutterMm) {
  return marginMm + colIndex * (colWidthMm + gutterMm);
}

export function getRowYMm(rowIndex, marginMm, baselineMm) {
  return marginMm + rowIndex * baselineMm;
}

export function getUsableWidthMm(pageWidthMm, marginMm) {
  return pageWidthMm - 2 * marginMm;
}

export function getUsableHeightMm(pageHeightMm, marginTopMm, marginBottomMm) {
  return pageHeightMm - marginTopMm - marginBottomMm;
}

export function getBaselineCount(usableHeightMm, baselineMm) {
  return Math.floor(usableHeightMm / baselineMm);
}

export function getComponentBoundsMm(position, geometry) {
  const colWidthMm = getColumnWidthMm(
    geometry.widthMm, geometry.columns, geometry.gutterMm, geometry.marginMm
  );
  const x = getColXMm(position.col, geometry.marginMm, colWidthMm, geometry.gutterMm);
  const y = getRowYMm(position.row, geometry.marginMm, geometry.baselineMm);
  const width = position.colSpan * colWidthMm + (position.colSpan - 1) * geometry.gutterMm;
  const height = position.rowSpan * geometry.baselineMm;
  return { x, y, width, height };
}

export function getComponentBoundsPx(position, geometry, zoom, dpr) {
  const mm = getComponentBoundsMm(position, geometry);
  return {
    x: mmToCssPx(mm.x),
    y: mmToCssPx(mm.y),
    width: mmToCssPx(mm.width),
    height: mmToCssPx(mm.height)
  };
}

export function geometryToPagePx(geometry) {
  return {
    width: mmToCssPx(geometry.widthMm),
    height: mmToCssPx(geometry.heightMm),
    margins: {
      top: mmToCssPx(geometry.marginMm),
      right: mmToCssPx(geometry.marginMm),
      bottom: mmToCssPx(geometry.marginMm),
      left: mmToCssPx(geometry.marginMm)
    },
    gutter: mmToCssPx(geometry.gutterMm),
    baseline: mmToCssPx(geometry.baselineMm)
  };
}
