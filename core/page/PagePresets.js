export const PAGE_PRESETS = {
  'modern-broadsheet': {
    name: 'Modern Broadsheet',
    widthMm: 320,
    heightMm: 450,
    columns: 6,
    marginMm: 15,
    gutterMm: 5,
    baselineMm: 4,
    bleedMm: 3,
    safeAreaMm: 5
  },
  'classic-broadsheet': {
    name: 'Classic Broadsheet',
    widthMm: 315,
    heightMm: 470,
    columns: 6,
    marginMm: 15,
    gutterMm: 5,
    baselineMm: 4,
    bleedMm: 3,
    safeAreaMm: 5
  },
  'berliner': {
    name: 'Berliner',
    widthMm: 315,
    heightMm: 470,
    columns: 6,
    marginMm: 15,
    gutterMm: 5,
    baselineMm: 4,
    bleedMm: 3,
    safeAreaMm: 5
  },
  'compact': {
    name: 'Compact',
    widthMm: 280,
    heightMm: 430,
    columns: 6,
    marginMm: 12,
    gutterMm: 4,
    baselineMm: 4,
    bleedMm: 3,
    safeAreaMm: 5
  },
  'tabloid': {
    name: 'Tabloid',
    widthMm: 260,
    heightMm: 380,
    columns: 6,
    marginMm: 12,
    gutterMm: 4,
    baselineMm: 4,
    bleedMm: 3,
    safeAreaMm: 5
  },
  'magazine': {
    name: 'Magazine',
    widthMm: 210,
    heightMm: 297,
    columns: 6,
    marginMm: 15,
    gutterMm: 5,
    baselineMm: 4,
    bleedMm: 3,
    safeAreaMm: 5
  }
};

export function getPagePreset(name) {
  return PAGE_PRESETS[name] || null;
}

export function getPagePresetNames() {
  return Object.keys(PAGE_PRESETS);
}

export function createCustomPreset(config) {
  return {
    name: 'Custom',
    widthMm: config.widthMm || 320,
    heightMm: config.heightMm || 450,
    columns: config.columns || 6,
    marginMm: config.marginMm || 15,
    gutterMm: config.gutterMm || 5,
    baselineMm: config.baselineMm || 4,
    bleedMm: config.bleedMm || 3,
    safeAreaMm: config.safeAreaMm || 5
  };
}
