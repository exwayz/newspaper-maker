const VALID_TYPES = new Set([
  'headline', 'subheadline', 'textFrame', 'imageFrame', 'caption',
  'divider', 'rule', 'pullQuote', 'sidebar', 'masthead',
  'footer', 'advertisement', 'pageNumber', 'sectionLabel'
]);

const POSITION_KEYS = ['col', 'row', 'colSpan', 'rowSpan'];

export function validateComponent(json) {
  const errors = [];
  if (!json || typeof json !== 'object') {
    return { valid: false, errors: ['Component must be an object'] };
  }
  if (!json.id || typeof json.id !== 'string') {
    errors.push('Component must have a string id');
  }
  if (!json.type || !VALID_TYPES.has(json.type)) {
    errors.push(`Invalid component type: "${json.type}"`);
  }
  if (json.position) {
    for (const key of POSITION_KEYS) {
      if (key in json.position && typeof json.position[key] !== 'number') {
        errors.push(`position.${key} must be a number`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validatePage(json) {
  const errors = [];
  if (!json || typeof json !== 'object') {
    return { valid: false, errors: ['Page must be an object'] };
  }
  if (!json.id) errors.push('Page must have an id');
  if (typeof json.width !== 'number' || json.width <= 0) errors.push('Invalid page width');
  if (typeof json.height !== 'number' || json.height <= 0) errors.push('Invalid page height');
  if (json.margins) {
    for (const side of ['top', 'right', 'bottom', 'left']) {
      if (typeof json.margins[side] !== 'number') errors.push(`margin.${side} must be a number`);
    }
  }
  if (json.components && Array.isArray(json.components)) {
    for (const comp of json.components) {
      const result = validateComponent(comp);
      if (!result.valid) {
        errors.push(...result.errors.map(e => `Component ${comp.id || '?'}: ${e}`));
      }
    }
  }
  return { valid: errors.length === 0, errors };
}

export function validateDocument(json) {
  const errors = [];
  if (!json || typeof json !== 'object') {
    return { valid: false, errors: ['Document must be an object'] };
  }
  if (!json.id) errors.push('Document must have an id');
  if (!json.pages || !Array.isArray(json.pages) || json.pages.length === 0) {
    errors.push('Document must have at least one page');
  } else {
    for (const page of json.pages) {
      const result = validatePage(page);
      if (!result.valid) {
        errors.push(...result.errors.map(e => `Page ${page.id || '?'}: ${e}`));
      }
    }
  }
  return { valid: errors.length === 0, errors };
}
