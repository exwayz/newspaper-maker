import { EventBus } from '../core/EventBus.js';

const FONT_FAMILIES = [
  { group: 'Sans-serif', fonts: [
    { value: "'Source Sans 3', sans-serif", label: 'Source Sans 3' },
    { value: "'IBM Plex Sans', sans-serif", label: 'IBM Plex Sans' },
    { value: "'Public Sans', sans-serif", label: 'Public Sans' },
    { value: "'Open Sans', sans-serif", label: 'Open Sans' },
    { value: "'Work Sans', sans-serif", label: 'Work Sans' },
    { value: "'Assistant', sans-serif", label: 'Assistant' },
    { value: "'Noto Sans', sans-serif", label: 'Noto Sans' },
    { value: "'Figtree', sans-serif", label: 'Figtree' },
    { value: "'News Cycle', sans-serif", label: 'News Cycle' },
  ]},
  { group: 'Condensed', fonts: [
    { value: "'Oswald', sans-serif", label: 'Oswald' },
    { value: "'League Gothic', sans-serif", label: 'League Gothic' },
    { value: "'Archivo Narrow', sans-serif", label: 'Archivo Narrow' },
    { value: "'Roboto Condensed', sans-serif", label: 'Roboto Condensed' },
    { value: "'IBM Plex Sans Condensed', sans-serif", label: 'IBM Plex Sans Condensed' },
    { value: "'Bebas Neue', sans-serif", label: 'Bebas Neue' },
  ]},
  { group: 'Serif', fonts: [
    { value: "'Source Serif 4', serif", label: 'Source Serif 4' },
    { value: "'Libre Baskerville', Georgia, serif", label: 'Libre Baskerville' },
    { value: "'EB Garamond', serif", label: 'EB Garamond' },
    { value: "'Playfair Display', serif", label: 'Playfair Display' },
    { value: "'Playfair Display SC', serif", label: 'Playfair Display SC' },
    { value: "'Cormorant Garamond', serif", label: 'Cormorant Garamond' },
    { value: "'Merriweather', serif", label: 'Merriweather' },
    { value: "'Lora', serif", label: 'Lora' },
    { value: "'Crimson Pro', serif", label: 'Crimson Pro' },
    { value: "'Spectral', serif", label: 'Spectral' },
    { value: "'PT Serif', serif", label: 'PT Serif' },
    { value: "'Vollkorn', serif", label: 'Vollkorn' },
    { value: "'Newsreader', serif", label: 'Newsreader' },
    { value: "'Bodoni Moda', serif", label: 'Bodoni Moda' },
    { value: "'Prata', serif", label: 'Prata' },
    { value: "'Libre Caslon Display', serif", label: 'Libre Caslon Display' },
    { value: "'GFS Didot', serif", label: 'GFS Didot' },
    { value: "'Vidaloka', serif", label: 'Vidaloka' },
  ]},
  { group: 'Monospace', fonts: [
    { value: "'IBM Plex Mono', monospace", label: 'IBM Plex Mono' },
    { value: "'JetBrains Mono', monospace", label: 'JetBrains Mono' },
    { value: "'Source Code Pro', monospace", label: 'Source Code Pro' },
    { value: "'Courier Prime', monospace", label: 'Courier Prime' },
    { value: "'Fira Code', monospace", label: 'Fira Code' },
    { value: "'Roboto Mono', monospace", label: 'Roboto Mono' },
    { value: "'Cascadia Code', monospace", label: 'Cascadia Code' },
    { value: "'Special Elite', monospace", label: 'Special Elite' },
  ]}
];

function buildFontOptions(currentValue) {
  let html = '';
  for (const group of FONT_FAMILIES) {
    html += `<optgroup label="${group.group}">`;
    for (const f of group.fonts) {
      const sel = String(f.value) === String(currentValue) ? ' selected' : '';
      html += `<option value="${f.value}"${sel}>${f.label}</option>`;
    }
    html += `</optgroup>`;
  }
  return html;
}

const TEXT_STYLE_FIELDS = {
  headline: [
    { key: 'content.text', label: 'Text', type: 'textarea' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 8, max: 200, step: 1 },
    { key: 'style.fontWeight', label: 'Weight', type: 'select', options: [
      { value: 400, label: 'Normal' }, { value: 700, label: 'Bold' }, { value: 900, label: 'Black' }
    ]},
    { key: 'style.fontStyle', label: 'Style', type: 'select', options: [
      { value: 'normal', label: 'Normal' }, { value: 'italic', label: 'Italic' }
    ]},
    { key: 'style.textDecoration', label: 'Decoration', type: 'select', options: [
      { value: 'none', label: 'None' }, { value: 'underline', label: 'Underline' },
      { value: 'line-through', label: 'Strikethrough' }
    ]},
    { key: 'style.color', label: 'Color', type: 'color' },
    { key: 'style.textAlign', label: 'Align', type: 'select', options: [
      { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }
    ]},
    { key: 'style.lineHeight', label: 'Line Height', type: 'number', min: 0.5, max: 3, step: 0.01 },
    { key: 'style.letterSpacing', label: 'Letter Spacing', type: 'number', min: -5, max: 20, step: 0.1 },
    { key: 'style.textTransform', label: 'Transform', type: 'select', options: [
      { value: 'none', label: 'None' }, { value: 'uppercase', label: 'UPPERCASE' },
      { value: 'lowercase', label: 'lowercase' }, { value: 'capitalize', label: 'Capitalize' }
    ]},
  ],
  subheadline: [
    { key: 'content.text', label: 'Text', type: 'textarea' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 8, max: 80, step: 1 },
    { key: 'style.fontWeight', label: 'Weight', type: 'select', options: [
      { value: 400, label: 'Normal' }, { value: 700, label: 'Bold' }
    ]},
    { key: 'style.fontStyle', label: 'Style', type: 'select', options: [
      { value: 'normal', label: 'Normal' }, { value: 'italic', label: 'Italic' }
    ]},
    { key: 'style.color', label: 'Color', type: 'color' },
    { key: 'style.textAlign', label: 'Align', type: 'select', options: [
      { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }
    ]},
  ],
  textFrame: [
    { key: 'content.text', label: 'Text', type: 'textarea' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 6, max: 40, step: 0.5 },
    { key: 'style.fontWeight', label: 'Weight', type: 'select', options: [
      { value: 400, label: 'Normal' }, { value: 700, label: 'Bold' }
    ]},
    { key: 'style.fontStyle', label: 'Style', type: 'select', options: [
      { value: 'normal', label: 'Normal' }, { value: 'italic', label: 'Italic' }
    ]},
    { key: 'style.textDecoration', label: 'Decoration', type: 'select', options: [
      { value: 'none', label: 'None' }, { value: 'underline', label: 'Underline' },
      { value: 'line-through', label: 'Strikethrough' }
    ]},
    { key: 'style.lineHeight', label: 'Line Height', type: 'number', min: 0.8, max: 3, step: 0.01 },
    { key: 'style.textAlign', label: 'Align', type: 'select', options: [
      { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' },
      { value: 'right', label: 'Right' }, { value: 'justify', label: 'Justify' }
    ]},
    { key: 'style.color', label: 'Color', type: 'color' },
    { key: 'content.dropCap.enabled', label: 'Drop Cap', type: 'checkbox' },
    { key: 'content.dropCap.fontFamily', label: 'DropCap Font', type: 'font' },
    { key: 'content.dropCap.fontSize', label: 'DropCap Size', type: 'number', min: 20, max: 200, step: 2 },
    { key: 'content.dropCap.color', label: 'DropCap Color', type: 'color' },
    { key: 'content.dropCap.lineHeight', label: 'DropCap Line H', type: 'number', min: 0.3, max: 1.5, step: 0.01 },
    { key: 'content.dropCap.marginRight', label: 'DropCap Right Gap', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'content.dropCap.marginTop', label: 'DropCap Top Gap', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'content.author', label: 'Author', type: 'text' },
    { key: 'content.dateline', label: 'Dateline', type: 'text' },
  ],
  imageFrame: [
    { key: 'content.src', label: 'Image URL', type: 'text' },
    { key: 'content.alt', label: 'Alt Text', type: 'text' },
    { key: 'content.caption', label: 'Caption', type: 'text' },
    { key: 'style.borderWidth', label: 'Border', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'style.borderColor', label: 'Border Color', type: 'color' },
    { key: 'style.opacity', label: 'Opacity', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'style.filter', label: 'Filter', type: 'text' }
  ],
  masthead: [
    { key: 'content.title', label: 'Title', type: 'text' },
    { key: 'style.titleFontFamily', label: 'Title Font', type: 'font' },
    { key: 'style.titleFontSize', label: 'Title Size', type: 'number', min: 24, max: 200, step: 2 },
    { key: 'style.titleFontWeight', label: 'Title Weight', type: 'select', options: [
      { value: 400, label: 'Normal' }, { value: 700, label: 'Bold' }, { value: 900, label: 'Black' }
    ]},
    { key: 'style.titleColor', label: 'Title Color', type: 'color' },
    { key: 'content.tagline', label: 'Tagline', type: 'text' },
    { key: 'style.taglineFontFamily', label: 'Tagline Font', type: 'font' },
    { key: 'style.taglineFontSize', label: 'Tagline Size', type: 'number', min: 6, max: 40, step: 1 },
    { key: 'style.taglineColor', label: 'Tagline Color', type: 'color' },
  ],
  divider: [
    { key: 'style.thickness', label: 'Thickness', type: 'number', min: 1, max: 10, step: 1 },
    { key: 'style.color', label: 'Color', type: 'color' },
    { key: 'style.lineStyle', label: 'Style', type: 'select', options: [
      { value: 'solid', label: 'Solid' }, { value: 'dashed', label: 'Dashed' },
      { value: 'dotted', label: 'Dotted' }, { value: 'double', label: 'Double' }
    ]}
  ],
  rule: [
    { key: 'style.thickness', label: 'Thickness', type: 'number', min: 1, max: 15, step: 1 },
    { key: 'style.color', label: 'Color', type: 'color' },
    { key: 'style.lineStyle', label: 'Style', type: 'select', options: [
      { value: 'solid', label: 'Solid' }, { value: 'double', label: 'Double' },
      { value: 'dashed', label: 'Dashed' }
    ]}
  ],
  pullQuote: [
    { key: 'content.text', label: 'Quote', type: 'textarea' },
    { key: 'content.attribution', label: 'Attribution', type: 'text' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 12, max: 60, step: 1 },
    { key: 'style.fontWeight', label: 'Weight', type: 'select', options: [
      { value: 400, label: 'Normal' }, { value: 700, label: 'Bold' }
    ]},
    { key: 'style.fontStyle', label: 'Style', type: 'select', options: [
      { value: 'normal', label: 'Normal' }, { value: 'italic', label: 'Italic' }
    ]},
    { key: 'style.color', label: 'Color', type: 'color' },
    { key: 'style.textAlign', label: 'Align', type: 'select', options: [
      { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' }, { value: 'right', label: 'Right' }
    ]},
  ],
  sidebar: [
    { key: 'content.title', label: 'Title', type: 'text' },
    { key: 'content.text', label: 'Content', type: 'textarea' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 8, max: 24, step: 0.5 },
    { key: 'style.backgroundColor', label: 'Background', type: 'color' },
    { key: 'style.color', label: 'Text Color', type: 'color' },
  ],
  footer: [
    { key: 'content.text', label: 'Text', type: 'text' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 8, max: 30, step: 0.5 },
    { key: 'style.color', label: 'Color', type: 'color' }
  ],
  caption: [
    { key: 'content.text', label: 'Text', type: 'text' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 6, max: 24, step: 0.5 },
    { key: 'style.color', label: 'Color', type: 'color' }
  ],
  advertisement: [
    { key: 'content.label', label: 'Label', type: 'text' },
    { key: 'content.src', label: 'Image URL', type: 'text' },
    { key: 'style.backgroundColor', label: 'Background', type: 'color' }
  ],
  pageNumber: [
    { key: 'content.format', label: 'Format', type: 'text' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 8, max: 24, step: 0.5 },
    { key: 'style.color', label: 'Color', type: 'color' }
  ],
  sectionLabel: [
    { key: 'content.text', label: 'Text', type: 'text' },
    { key: 'style.fontFamily', label: 'Font', type: 'font' },
    { key: 'style.fontSize', label: 'Size', type: 'number', min: 8, max: 24, step: 0.5 },
    { key: 'style.color', label: 'Color', type: 'color' }
  ]
};

export class Inspector {
  constructor(el, documentModel, pageEngine, paperEngine) {
    this.el = el;
    this.document = documentModel;
    this.pageEngine = pageEngine || null;
    this.paperEngine = paperEngine || null;
    this.selectedId = null;
    this._suppressRender = false;
    this._renderEmpty();
    this._bindEvents();
  }

  setPageEngine(pageEngine) {
    this.pageEngine = pageEngine;
  }

  setPaperEngine(paperEngine) {
    this.paperEngine = paperEngine;
  }

  _bindEvents() {
    EventBus.on('selection:changed', ({ ids }) => {
      this.selectedId = ids && ids.length > 0 ? ids[0] : null;
      this._renderInspector();
    });
    EventBus.on('selection:cleared', () => {
      this.selectedId = null;
      this._renderEmpty();
    });
    EventBus.on('model:changed', ({ source } = {}) => {
      if (source === 'inspector') return;
      if (this.selectedId) this._renderInspector();
    });
    EventBus.on('resize:end', () => {
      if (this.selectedId) this._renderInspector();
    });
    EventBus.on('paper:preset-changed', () => {
      if (!this.selectedId) this._renderEmpty();
    });
    EventBus.on('paper:changed', () => {
      if (!this.selectedId) this._renderEmpty();
    });
    EventBus.on('page:preset-changed', () => {
      if (!this.selectedId) this._renderEmpty();
    });
  }

  _renderEmpty() {
    let html = `<div class="inspector-header">Inspector</div>`;

    if (this.pageEngine) {
      html += this._renderPageSection();
    }

    if (this.paperEngine) {
      html += this._renderPaperSection();
    }

    if (!this.pageEngine && !this.paperEngine) {
      html += `<div class="inspector-empty">Select a component on the canvas to edit its properties.</div>`;
    } else {
      html += `<div class="inspector-empty">Select a component to edit its properties.</div>`;
    }

    this.el.innerHTML = html;

    if (this.pageEngine) this._bindPageEvents();
    if (this.paperEngine) this._bindPaperEvents();
  }

  _renderPageSection() {
    const g = this.pageEngine.getGeometry();
    const presets = this.pageEngine.getPresets();
    const activeName = this.pageEngine.getActivePresetName();

    let presetOptions = '';
    for (const [key, val] of Object.entries(presets)) {
      const sel = key === activeName ? ' selected' : '';
      presetOptions += `<option value="${key}"${sel}>${val.name}</option>`;
    }

    const colWidthMm = this.pageEngine.getColumnWidthMm();
    const baselineCount = this.pageEngine.getBaselineCount();

    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Page Geometry</div>
        <div class="inspector-section-body">
          <div class="inspector-field">
            <label>Preset</label>
            <select id="page-preset-select">${presetOptions}</select>
          </div>
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Width (mm)</label>
              <input type="number" id="page-width-mm" value="${g.widthMm}" min="100" max="1000" step="1">
            </div>
            <div class="inspector-field">
              <label>Height (mm)</label>
              <input type="number" id="page-height-mm" value="${g.heightMm}" min="100" max="1500" step="1">
            </div>
          </div>
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Margin (mm)</label>
              <input type="number" id="page-margin-mm" value="${g.marginMm}" min="0" max="50" step="0.5">
            </div>
            <div class="inspector-field">
              <label>Gutter (mm)</label>
              <input type="number" id="page-gutter-mm" value="${g.gutterMm}" min="1" max="20" step="0.5">
            </div>
          </div>
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Columns</label>
              <input type="number" id="page-columns" value="${g.columns}" min="1" max="12" step="1">
            </div>
            <div class="inspector-field">
              <label>Baseline (mm)</label>
              <input type="number" id="page-baseline-mm" value="${g.baselineMm}" min="1" max="20" step="0.5">
            </div>
          </div>
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Bleed (mm)</label>
              <input type="number" id="page-bleed-mm" value="${g.bleedMm}" min="0" max="10" step="0.5">
            </div>
            <div class="inspector-field">
              <label>Safe Area (mm)</label>
              <input type="number" id="page-safe-mm" value="${g.safeAreaMm}" min="0" max="30" step="0.5">
            </div>
          </div>
          <div class="inspector-field-row">
            <div class="inspector-readonly" style="flex:1">Col Width: ${colWidthMm.toFixed(1)}mm</div>
            <div class="inspector-readonly" style="flex:1">Rows: ${baselineCount}</div>
          </div>
        </div>
      </div>
    `;
  }

  _renderPaperSection() {
    const config = this.paperEngine.getConfig();
    const activeName = this.paperEngine.getActivePresetName();
    const presets = this.paperEngine.getPresets();

    let presetOptions = '';
    for (const [key, val] of Object.entries(presets)) {
      const sel = key === activeName ? ' selected' : '';
      presetOptions += `<option value="${key}"${sel}>${val.name}</option>`;
    }

    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Paper</div>
        <div class="inspector-section-body">
          <div class="inspector-field">
            <label>Paper Preset</label>
            <select id="paper-preset-select">${presetOptions}</select>
          </div>
          <div class="inspector-field">
            <label>Paper Color</label>
            <div class="inspector-field-row">
              <input type="color" id="paper-color" value="${this._normalizeColor(config.color)}">
              <input type="text" id="paper-color-text" value="${config.color}" style="flex:1">
            </div>
          </div>
          <div class="inspector-field">
            <label>Brightness</label>
            <input type="range" id="paper-brightness" min="-0.5" max="0.5" step="0.01" value="${config.brightness}">
          </div>
          <div class="inspector-field">
            <label>Warmth</label>
            <input type="range" id="paper-warmth" min="-0.3" max="0.5" step="0.01" value="${config.warmth}">
          </div>
          <div class="inspector-field">
            <label>Texture Strength</label>
            <input type="range" id="paper-texture" min="0" max="3" step="0.1" value="${config.textureStrength}">
          </div>
          <div class="inspector-field">
            <label>Fiber Strength</label>
            <input type="range" id="paper-fiber" min="0" max="3" step="0.1" value="${config.fiberStrength}">
          </div>
          <div class="inspector-field">
            <label>Noise Strength</label>
            <input type="range" id="paper-noise" min="0" max="3" step="0.1" value="${config.noiseStrength}">
          </div>
          <div class="inspector-field">
            <label>Paper Aging</label>
            <input type="range" id="paper-aging" min="0" max="1" step="0.01" value="${config.aging}">
          </div>
          <div class="inspector-field">
            <label>Yellowing</label>
            <input type="range" id="paper-yellowing" min="0" max="1" step="0.01" value="${config.yellowing}">
          </div>
          <div class="inspector-field">
            <label>Fold Visibility</label>
            <input type="range" id="paper-fold" min="0" max="1" step="0.01" value="${config.foldVisibility}">
          </div>
          <div class="inspector-field">
            <label>Edge Shadow</label>
            <input type="range" id="paper-edge" min="0" max="0.3" step="0.01" value="${config.edgeShadow}">
          </div>
          <div class="inspector-field">
            <label>Ink Bleeding</label>
            <input type="range" id="paper-ink" min="0" max="1" step="0.01" value="${config.inkBleeding}">
          </div>
          <div class="inspector-field">
            <label>Opacity</label>
            <input type="range" id="paper-opacity" min="0.5" max="1" step="0.01" value="${config.opacity}">
          </div>
          <div class="inspector-field">
            <button id="paper-reset-btn" class="layer-btn" style="width:100%">Reset to Preset</button>
          </div>
        </div>
      </div>
    `;
  }

  _bindPageEvents() {
    const presetSelect = this.el.querySelector('#page-preset-select');
    if (presetSelect) {
      presetSelect.addEventListener('change', () => {
        const val = presetSelect.value;
        if (val === 'custom') {
          this.pageEngine.setCustom({
            widthMm: parseFloat(this.el.querySelector('#page-width-mm')?.value) || 320,
            heightMm: parseFloat(this.el.querySelector('#page-height-mm')?.value) || 450,
            columns: parseInt(this.el.querySelector('#page-columns')?.value) || 6,
            marginMm: parseFloat(this.el.querySelector('#page-margin-mm')?.value) || 15,
            gutterMm: parseFloat(this.el.querySelector('#page-gutter-mm')?.value) || 5,
            baselineMm: parseFloat(this.el.querySelector('#page-baseline-mm')?.value) || 4,
            bleedMm: parseFloat(this.el.querySelector('#page-bleed-mm')?.value) || 3,
            safeAreaMm: parseFloat(this.el.querySelector('#page-safe-mm')?.value) || 5
          });
        } else {
          this.pageEngine.setPreset(val);
        }
      });
    }

    const fields = ['page-width-mm', 'page-height-mm', 'page-margin-mm', 'page-gutter-mm', 'page-columns', 'page-baseline-mm', 'page-bleed-mm', 'page-safe-mm'];
    for (const fieldId of fields) {
      const input = this.el.querySelector(`#${fieldId}`);
      if (input) {
        input.addEventListener('change', () => {
          this.pageEngine.setCustom({
            widthMm: parseFloat(this.el.querySelector('#page-width-mm')?.value) || 320,
            heightMm: parseFloat(this.el.querySelector('#page-height-mm')?.value) || 450,
            columns: parseInt(this.el.querySelector('#page-columns')?.value) || 6,
            marginMm: parseFloat(this.el.querySelector('#page-margin-mm')?.value) || 15,
            gutterMm: parseFloat(this.el.querySelector('#page-gutter-mm')?.value) || 5,
            baselineMm: parseFloat(this.el.querySelector('#page-baseline-mm')?.value) || 4,
            bleedMm: parseFloat(this.el.querySelector('#page-bleed-mm')?.value) || 3,
            safeAreaMm: parseFloat(this.el.querySelector('#page-safe-mm')?.value) || 5
          });
          if (presetSelect) presetSelect.value = 'custom';
        });
      }
    }
  }

  _bindPaperEvents() {
    const presetSelect = this.el.querySelector('#paper-preset-select');
    if (presetSelect) {
      presetSelect.addEventListener('change', () => {
        this.paperEngine.setPreset(presetSelect.value);
        this._suppressRender = true;
        this._renderEmpty();
        this._suppressRender = false;
      });
    }

    const colorInput = this.el.querySelector('#paper-color');
    const colorText = this.el.querySelector('#paper-color-text');
    if (colorInput && colorText) {
      colorInput.addEventListener('input', () => {
        colorText.value = colorInput.value;
        this.paperEngine.setConfig('color', colorInput.value);
      });
      colorText.addEventListener('change', () => {
        const normalized = this._normalizeColor(colorText.value);
        colorText.value = normalized;
        colorInput.value = normalized;
        this.paperEngine.setConfig('color', normalized);
      });
    }

    const sliders = [
      { id: 'paper-brightness', key: 'brightness' },
      { id: 'paper-warmth', key: 'warmth' },
      { id: 'paper-texture', key: 'textureStrength' },
      { id: 'paper-fiber', key: 'fiberStrength' },
      { id: 'paper-noise', key: 'noiseStrength' },
      { id: 'paper-aging', key: 'aging' },
      { id: 'paper-yellowing', key: 'yellowing' },
      { id: 'paper-fold', key: 'foldVisibility' },
      { id: 'paper-edge', key: 'edgeShadow' },
      { id: 'paper-ink', key: 'inkBleeding' },
      { id: 'paper-opacity', key: 'opacity' }
    ];
    for (const s of sliders) {
      const input = this.el.querySelector(`#${s.id}`);
      if (input) {
        input.addEventListener('input', () => {
          this.paperEngine.setConfig(s.key, parseFloat(input.value));
        });
      }
    }

    const resetBtn = this.el.querySelector('#paper-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        this.paperEngine.resetToPreset();
        this._suppressRender = true;
        this._renderEmpty();
        this._suppressRender = false;
      });
    }
  }

  _renderInspector() {
    if (this._suppressRender) return;
    if (!this.selectedId) { this._renderEmpty(); return; }
    const page = this.document.getCurrentPage();
    const comp = page?.getComponent(this.selectedId);
    if (!comp) { this._renderEmpty(); return; }

    const fields = TEXT_STYLE_FIELDS[comp.type] || [];
    const bounds = comp.getBounds(page);
    const colW = Math.round(page.getColWidth());
    const maxRow = Math.floor((page.height - page.margins.top - page.margins.bottom) / page.baseline);

    this.el.innerHTML = `
      <div class="inspector-header">Inspector — ${comp.type}</div>
      ${this._renderSizeSection(comp, page, bounds, colW)}
      ${this._renderPositionSection(comp, page, maxRow)}
      ${fields.length > 0 ? this._renderStyleSection(comp, fields) : ''}
      ${this._renderLayerSection(comp, page)}
      ${this._renderAppearanceSection(comp)}
    `;

    this._bindFieldEvents(comp);
    this._bindLayerEvents(comp, page);
  }

  _renderSizeSection(comp, page, bounds, colW) {
    const pxW = Math.round(bounds.width);
    const pxH = Math.round(bounds.height);
    const mmW = page.widthMm ? ((pxW / page.width) * page.widthMm).toFixed(1) : '?';
    const mmH = page.heightMm ? ((pxH / page.height) * page.heightMm).toFixed(1) : '?';
    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Size</div>
        <div class="inspector-section-body">
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Width</label>
              <div class="inspector-readonly">${comp.position.colSpan} col = ${pxW}px (${mmW}mm)</div>
            </div>
            <div class="inspector-field">
              <label>Height</label>
              <div class="inspector-readonly">${comp.position.rowSpan} row = ${pxH}px (${mmH}mm)</div>
            </div>
          </div>
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Position</label>
              <div class="inspector-readonly">x:${Math.round(bounds.x)} y:${Math.round(bounds.y)}</div>
            </div>
            <div class="inspector-field">
              <label>Col Width</label>
              <div class="inspector-readonly">${colW}px</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _renderPositionSection(comp, page, maxRow) {
    const colCount = page.columns;
    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Position</div>
        <div class="inspector-section-body">
          <div class="inspector-field-row">
            ${this._renderField({ key: 'position.col', label: 'Column', type: 'number', min: 0, max: colCount - 1, step: 1 }, comp)}
            ${this._renderField({ key: 'position.row', label: 'Row', type: 'number', min: 0, max: maxRow, step: 1 }, comp)}
          </div>
          <div class="inspector-field-row">
            ${this._renderField({ key: 'position.colSpan', label: 'Col Span', type: 'number', min: 1, max: colCount, step: 1 }, comp)}
            ${this._renderField({ key: 'position.rowSpan', label: 'Row Span', type: 'number', min: 1, max: 200, step: 1 }, comp)}
          </div>
        </div>
      </div>
    `;
  }

  _renderStyleSection(comp, fields) {
    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Properties</div>
        <div class="inspector-section-body">
          ${fields.map(f => this._renderField(f, comp)).join('')}
        </div>
      </div>
    `;
  }

  _renderLayerSection(comp, page) {
    const idx = page.getComponentIndex(comp.id);
    const total = page.components.length;
    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Layer Order</div>
        <div class="inspector-section-body">
          <div class="inspector-layer-info">Layer ${idx + 1} of ${total}</div>
          <div class="inspector-field-row">
            <button class="layer-btn" data-layer="top" ${idx === total - 1 ? 'disabled' : ''} title="Bring to Front">\u2191\u2191 Front</button>
            <button class="layer-btn" data-layer="up" ${idx === total - 1 ? 'disabled' : ''} title="Bring Forward">\u2191 Up</button>
          </div>
          <div class="inspector-field-row">
            <button class="layer-btn" data-layer="down" ${idx === 0 ? 'disabled' : ''} title="Send Backward">\u2193 Down</button>
            <button class="layer-btn" data-layer="bottom" ${idx === 0 ? 'disabled' : ''} title="Send to Back">\u2193\u2193 Back</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderAppearanceSection(comp) {
    return `
      <div class="inspector-section">
        <div class="inspector-section-header">Appearance</div>
        <div class="inspector-section-body">
          <div class="inspector-field-row">
            <div class="inspector-field">
              <label>Locked</label>
              <input type="checkbox" data-field="locked" ${comp.locked ? 'checked' : ''}>
            </div>
            <div class="inspector-field">
              <label>Visible</label>
              <input type="checkbox" data-field="visible" ${comp.visible ? 'checked' : ''}>
            </div>
          </div>
          <div class="inspector-field">
            <label>Rotation</label>
            <input type="number" data-field="rotation" value="${comp.rotation}" min="-180" max="180" step="1">
          </div>
          <div class="inspector-field">
            <button id="btn-delete-comp" class="btn-delete">Delete Component</button>
          </div>
        </div>
      </div>
    `;
  }

  _renderField(fieldDef, comp) {
    const value = this._getNestedValue(comp, fieldDef.key);
    const dataAttr = `data-field="${fieldDef.key}"`;

    switch (fieldDef.type) {
      case 'text':
        return `<div class="inspector-field"><label>${fieldDef.label}</label><input type="text" ${dataAttr} value="${this._escapeAttr(String(value || ''))}"></div>`;
      case 'number':
        return `<div class="inspector-field"><label>${fieldDef.label}</label><input type="number" ${dataAttr} value="${value ?? ''}" min="${fieldDef.min}" max="${fieldDef.max}" step="${fieldDef.step}"></div>`;
      case 'color':
        return `<div class="inspector-field"><label>${fieldDef.label}</label><input type="color" ${dataAttr} value="${this._normalizeColor(value)}"></div>`;
      case 'textarea':
        return `<div class="inspector-field"><label>${fieldDef.label}</label><textarea ${dataAttr}>${this._escapeHtml(String(value || ''))}</textarea></div>`;
      case 'select':
        return `<div class="inspector-field"><label>${fieldDef.label}</label><select ${dataAttr}>${fieldDef.options.map(o => `<option value="${o.value}" ${String(o.value) === String(value) ? 'selected' : ''}>${o.label}</option>`).join('')}</select></div>`;
      case 'checkbox':
        return `<div class="inspector-field"><label>${fieldDef.label}</label><input type="checkbox" ${dataAttr} ${value ? 'checked' : ''}></div>`;
      case 'font': {
        const fontVal = String(value || '');
        const matchExisting = FONT_FAMILIES.some(g => g.fonts.some(f => f.value === fontVal));
        let optionsHtml = `<option value="${this._escapeAttr(fontVal)}" selected>${fontVal || '— custom —'}</option>`;
        if (matchExisting) {
          optionsHtml = buildFontOptions(fontVal);
        } else {
          optionsHtml = `<option value="${this._escapeAttr(fontVal)}" selected>${fontVal}</option>` + buildFontOptions(fontVal);
        }
        return `<div class="inspector-field"><label>${fieldDef.label}</label><select ${dataAttr}>${optionsHtml}</select></div>`;
      }
      default:
        return '';
    }
  }

  _getNestedValue(obj, path) {
    return path.split('.').reduce((o, k) => o?.[k], obj);
  }

  _setNestedValue(obj, path, value) {
    const keys = path.split('.');
    const last = keys.pop();
    let target = obj;
    for (const k of keys) {
      if (target[k] === undefined) target[k] = {};
      target = target[k];
    }
    target[last] = value;
  }

  _escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  _escapeAttr(str) {
    return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  }

  _normalizeColor(val) {
    if (!val) return '#000000';
    let v = String(val).trim();
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
      v = '#' + v[1]+v[1] + v[2]+v[2] + v[3]+v[3];
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(v)) return '#000000';
    return v.toLowerCase();
  }

  _emitChange(comp, page) {
    this._suppressRender = true;
    EventBus.emit('model:changed', { pageId: page?.id, source: 'inspector' });
    this._suppressRender = false;
  }

  _bindFieldEvents(comp) {
    const page = this.document.getCurrentPage();
    this.el.querySelectorAll('[data-field]').forEach(input => {
      const field = input.dataset.field;
      const isPositionField = field.startsWith('position.');

      const handler = () => {
        if (field === 'locked') {
          comp.locked = input.checked;
        } else if (field === 'visible') {
          comp.visible = input.checked;
        } else if (field === 'rotation') {
          comp.rotation = parseFloat(input.value) || 0;
        } else {
          let value = input.value;
          if (input.type === 'number') value = parseFloat(value) || 0;
          if (input.type === 'checkbox') value = input.checked;
          this._setNestedValue(comp, field, value);
        }

        this._emitChange(comp, page);

        if (isPositionField) {
          this._updateSizeReadouts(comp, page);
        }
      };

      input.addEventListener('input', handler);
      input.addEventListener('change', handler);
    });

    const delBtn = this.el.querySelector('#btn-delete-comp');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        if (page) {
          page.removeComponent(comp.id);
          EventBus.emit('selection:cleared');
          this._suppressRender = true;
          EventBus.emit('model:changed', { pageId: page.id, source: 'delete' });
          this._suppressRender = false;
          EventBus.emit('toast:show', { message: 'Component deleted', type: 'info' });
        }
      });
    }
  }

  _updateSizeReadouts(comp, page) {
    const bounds = comp.getBounds(page);
    const readouts = this.el.querySelectorAll('.inspector-readonly');
    if (readouts.length >= 3) {
      readouts[0].textContent = `${comp.position.colSpan} col = ${Math.round(bounds.width)}px`;
      readouts[1].textContent = `${comp.position.rowSpan} row = ${Math.round(bounds.height)}px`;
      readouts[2].textContent = `x:${Math.round(bounds.x)} y:${Math.round(bounds.y)}`;
    }
  }

  _bindLayerEvents(comp, page) {
    this.el.querySelectorAll('.layer-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.dataset.layer;
        const idx = page.getComponentIndex(comp.id);
        const total = page.components.length;

        switch (action) {
          case 'top':
            page.reorderComponent(comp.id, total - 1);
            break;
          case 'bottom':
            page.reorderComponent(comp.id, 0);
            break;
          case 'up':
            if (idx < total - 1) page.reorderComponent(comp.id, idx + 1);
            break;
          case 'down':
            if (idx > 0) page.reorderComponent(comp.id, idx - 1);
            break;
        }

        this._emitChange(comp, page);
        EventBus.emit('toast:show', { message: `Layer ${action}`, type: 'info' });
      });
    });
  }
}
