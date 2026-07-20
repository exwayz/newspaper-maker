const MM_PER_INCH = 25.4;
const CSS_PX_PER_INCH = 96;
const PX_PER_MM = CSS_PX_PER_INCH / MM_PER_INCH;

export function mmToPx(mm, zoom = 1, dpr = window.devicePixelRatio || 1) {
  return mm * PX_PER_MM * zoom * dpr;
}

export function pxToMm(px, zoom = 1, dpr = window.devicePixelRatio || 1) {
  return px / (PX_PER_MM * zoom * dpr);
}

export function mmToCssPx(mm) {
  return mm * PX_PER_MM;
}

export function cssPxToMm(px) {
  return px / PX_PER_MM;
}

export function mmToInches(mm) {
  return mm / MM_PER_INCH;
}

export function inchesToMm(inches) {
  return inches * MM_PER_INCH;
}

export function inchesToCssPx(inches) {
  return inches * CSS_PX_PER_INCH;
}
