import { EventBus } from './core/EventBus.js';
import { DocumentModel } from './model/DocumentModel.js';
import { createComponent } from './model/components/index.js';
import { CanvasRenderer } from './renderer/CanvasRenderer.js';
import { EditorEngine } from './editor/EditorEngine.js';
import { ExportManager } from './export/ExportManager.js';
import { StorageManager } from './storage/StorageManager.js';
import { Toast } from './ui/Toast.js';
import { Toolbar } from './ui/Toolbar.js';
import { ComponentLibrary } from './ui/ComponentLibrary.js';
import { Inspector } from './ui/Inspector.js';
import { StatusBar } from './ui/StatusBar.js';
import { Rulers } from './ui/Rulers.js';
import { PageEngine } from './core/page/PageEngine.js';
import { PaperEngine } from './core/paper/PaperEngine.js';
import { CanvasEngine } from './core/page/CanvasEngine.js';
import { mmToCssPx } from './core/page/UnitConverter.js';

let app = null;

function createDefaultDocument() {
  const doc = new DocumentModel({ title: 'The Daily Chronicle' });
  const page = doc.addPage();

  page.addComponent(createComponent('sectionLabel', {
    position: { col: 0, colSpan: 6, row: 0, rowSpan: 1 },
    style: {
      fontFamily: "'Special Elite', monospace",
      fontSize: 11,
      letterSpacing: 0.08,
      textTransform: "uppercase",
      color: "#8b0000",
      textAlign: "center",
      fontWeight: 700
    },
    content: { text: "FRONT PAGE — MONDAY, 20 JULY 2026" }
  }));

  page.addComponent(createComponent('masthead', {
    position: { col: 0, colSpan: 6, row: 1, rowSpan: 3 },
    style: {
      titleFontFamily: "'Playfair Display SC', serif",
      titleFontSize: 76,
      titleFontWeight: 900,
      titleColor: "#000",
      titleLineHeight: 0.85,
      titleLetterSpacing: 0.01,
      taglineFontFamily: "'Special Elite', monospace",
      taglineFontSize: 15,
      taglineLetterSpacing: 0.2,
      taglineColor: "#1a1a1a",
      borderBottom: "7px double #000",
      paddingBottom: 10,
      textAlign: "center",
      marginBottom: 4
    },
    content: {
      title: "THE DAILY CHRONICLE",
      tagline: "Est. 2026 — Truth in Every Column"
    }
  }));

  page.addComponent(createComponent('headline', {
    position: { col: 0, colSpan: 6, row: 6, rowSpan: 4 },
    style: {
      fontFamily: "'Black Ops One', Impact, sans-serif",
      fontSize: 72,
      fontWeight: 900,
      color: "#b80000",
      textAlign: "center",
      lineHeight: 0.82,
      letterSpacing: 0.5,
      textTransform: "uppercase",
      textShadow: "3px 3px 0 #000",
      WebkitTextStroke: "1.2px #000",
      marginTop: 20,
      marginBottom: 10,
      padding: 0
    },
    content: { text: "WORLD ORDER IN FLUX AS NATIONS RALLY FOR CHANGE" }
  }));

  page.addComponent(createComponent('subheadline', {
    position: { col: 0, colSpan: 6, row: 13, rowSpan: 2 },
    style: {
      fontFamily: "'Libre Baskerville', Georgia, serif",
      fontSize: 21,
      fontWeight: 700,
      fontStyle: "italic",
      color: "#111",
      textAlign: "center",
      lineHeight: 1.3,
      borderBottom: "4px double #000",
      paddingBottom: 14,
      marginBottom: 16
    },
    content: { text: "A sweeping realignment of global alliances reshapes the political landscape amid rising tensions" }
  }));

  page.addComponent(createComponent('imageFrame', {
    position: { col: 0, colSpan: 6, row: 16, rowSpan: 12 },
    style: {
      borderWidth: 4,
      borderColor: "#000",
      borderStyle: "solid",
      opacity: 1,
      filter: "contrast(1.2) brightness(0.92) saturate(1.1)",
      objectFit: "cover",
      backgroundColor: "#000",
      overflow: "hidden"
    },
    content: {
      caption: "Protests erupt across major capitals as citizens demand a new direction — PHOTO: REUTERS"
    }
  }));

  page.addComponent(createComponent('rule', {
    position: { col: 0, colSpan: 6, row: 28, rowSpan: 1 },
    style: { thickness: 5, color: "#000", lineStyle: "double", marginTop: 18, marginBottom: 18 }
  }));

  page.addComponent(createComponent('textFrame', {
    position: { col: 0, colSpan: 2, row: 30, rowSpan: 20 },
    style: {
      fontFamily: "'Libre Baskerville', Georgia, serif",
      fontSize: 15.7,
      fontWeight: 400,
      color: "#111",
      textAlign: "justify",
      lineHeight: 1.68,
      letterSpacing: 0,
      hyphens: "auto",
      marginBottom: "0.9em",
      padding: 0,
      columnGap: 20,
      borderRight: "1px solid #000",
      paddingRight: 24
    },
    content: {
      text: "The world watched in astonishment as a cascade of diplomatic upheavals unfolded across multiple continents this week, marking what analysts are calling the most significant realignment of global power structures since the end of the Cold War.\n\nFrom the halls of the United Nations to the streets of capital cities, the ripple effects of these changes were felt immediately. Trade agreements that had stood for decades were called into question, while new alliances formed with remarkable speed.\n\nEconomists warned that the sudden shifts could trigger volatility in global markets, with commodity prices already showing signs of instability. The International Monetary Fund convened an emergency session to assess the potential impact on developing nations.",
      dropCap: { enabled: true }
    }
  }));

  page.addComponent(createComponent('textFrame', {
    position: { col: 2, colSpan: 2, row: 30, rowSpan: 20 },
    style: {
      fontFamily: "'Libre Baskerville', Georgia, serif",
      fontSize: 15,
      fontWeight: 400,
      color: "#111",
      textAlign: "justify",
      lineHeight: 1.68,
      letterSpacing: 0,
      hyphens: "auto",
      marginBottom: "0.9em",
      padding: 0,
      columnGap: 20,
      borderRight: "1px solid #000",
      paddingRight: 24
    },
    content: {
      text: "Meanwhile, on the ground, ordinary citizens bore the brunt of the uncertainty. Supply chains disrupted by border closures left shelves empty in multiple regions, while energy prices spiked as管道 networks were redirected.\n\nMilitary analysts noted unusual troop movements along several contested borders, though diplomats worked feverishly behind the scenes to prevent escalation. The European Union called an extraordinary summit, with leaders arriving from all 27 member states.\n\nThe humanitarian toll continued to mount, with aid organizations reporting increased demand for emergency assistance in affected regions.",
      dropCap: { enabled: true }
    }
  }));

  page.addComponent(createComponent('textFrame', {
    position: { col: 4, colSpan: 2, row: 30, rowSpan: 20 },
    style: {
      fontFamily: "'Libre Baskerville', Georgia, serif",
      fontSize: 14,
      fontWeight: 400,
      color: "#111",
      textAlign: "justify",
      lineHeight: 1.34,
      letterSpacing: 0,
      hyphens: "auto",
      marginBottom: "0.9em",
      padding: 0,
      columnGap: 20,
      borderRight: "none",
      paddingRight: 0
    },
    content: {
      text: "Technology played a dual role in the crisis. Social media amplified both the voices of protesters and the reach of misinformation, while加密 communications allowed opposition groups to organize with unprecedented efficiency.\n\nUniversities and think tanks scrambled to produce analysis, with publications releasing special reports at a pace rarely seen. The academic community remained divided on whether the changes represented a genuine paradigm shift or merely a temporary disruption.\n\nAs the week drew to a close, one thing remained clear: the old order was passing, and what would replace it remained profoundly uncertain.",
      dropCap: { enabled: true }
    }
  }));

  page.addComponent(createComponent('pullQuote', {
    position: { col: 2, colSpan: 2, row: 46, rowSpan: 4 },
    style: {
      fontFamily: "'Playfair Display SC', serif",
      fontSize: 17,
      fontStyle: "italic",
      fontWeight: 400,
      color: "#111",
      textAlign: "left",
      lineHeight: 1.45
    },
    content: {
      text: "\"We are witnessing not merely a change of government, but a fundamental reimagining of how nations relate to one another.\"",
      attribution: "— Dr. Eleanor Vance, International Affairs Institute"
    }
  }));

  page.addComponent(createComponent('footer', {
    position: { col: 0, colSpan: 6, row: 73, rowSpan: 2 },
    style: {
      fontFamily: "'Special Elite', monospace",
      fontSize: 13.1,
      letterSpacing: 0.1,
      textTransform: "uppercase",
      borderTop: "6px double #000",
      paddingTop: 12,
      textAlign: "center",
      color: "#111"
    },
    content: { text: "Published by The Daily Chronicle — All Rights Reserved" }
  }));

  page.addComponent(createComponent('pageNumber', {
    position: { col: 0, colSpan: 6, row: 75, rowSpan: 1 },
    style: {
      fontFamily: "'Special Elite', monospace",
      fontSize: 11,
      textAlign: "center",
      color: "#666"
    },
    content: { format: "— {page} —" }
  }));

  return doc;
}

function init() {
  const doc = createDefaultDocument();

  new Toast();

  const pageEngine = new PageEngine();
  const paperEngine = new PaperEngine();

  const canvasArea = document.getElementById('canvas-area');
  const toolbarEl = document.getElementById('toolbar');
  const libraryEl = document.getElementById('library');
  const inspectorEl = document.getElementById('inspector');
  const statusbarEl = document.getElementById('statusbar');

  const engine = new EditorEngine(doc);
  const renderer = new CanvasRenderer(canvasArea, doc, engine.selectionManager, paperEngine);
  engine.initWithRenderer(renderer);

  const canvasEngine = new CanvasEngine(canvasArea, doc);
  const toolbar = new Toolbar(toolbarEl, doc, renderer, canvasEngine);
  const library = new ComponentLibrary(libraryEl, doc);
  const inspector = new Inspector(inspectorEl, doc, pageEngine, paperEngine);
  const statusBar = new StatusBar(statusbarEl, doc);

  new ExportManager(doc, paperEngine);
  new StorageManager(doc);

  const rulerH = document.getElementById('ruler-horizontal');
  const rulerV = document.getElementById('ruler-vertical');
  const rulers = new Rulers(rulerH, rulerV, canvasArea, doc);

  app = { doc, renderer, engine, toolbar, library, inspector, statusBar, pageEngine, paperEngine, canvasEngine, rulers };

  EventBus.on('page:preset-changed', ({ preset, geometry }) => {
    const page = doc.getCurrentPage();
    if (!page) return;
    const g = geometry;
    page.widthMm = g.widthMm;
    page.heightMm = g.heightMm;
    page.marginMm = g.marginMm;
    page.gutterMm = g.gutterMm;
    page.baselineMm = g.baselineMm;
    page.bleedMm = g.bleedMm;
    page.safeAreaMm = g.safeAreaMm;
    page.columns = g.columns;
    page.width = mmToCssPx(g.widthMm);
    page.height = mmToCssPx(g.heightMm);
    page.margins = {
      top: mmToCssPx(g.marginMm),
      right: mmToCssPx(g.marginMm),
      bottom: mmToCssPx(g.marginMm),
      left: mmToCssPx(g.marginMm)
    };
    page.gutter = mmToCssPx(g.gutterMm);
    page.baseline = mmToCssPx(g.baselineMm);
    doc.settings.pagePreset = preset;
    doc.settings.widthMm = g.widthMm;
    doc.settings.heightMm = g.heightMm;
    doc.settings.columns = g.columns;
    doc.settings.marginMm = g.marginMm;
    doc.settings.gutterMm = g.gutterMm;
    doc.settings.baselineMm = g.baselineMm;
    doc.settings.bleedMm = g.bleedMm;
    doc.settings.safeAreaMm = g.safeAreaMm;
    EventBus.emit('model:changed', { source: 'page-preset' });
  });

  EventBus.emit('model:loaded', { document: doc });
  EventBus.emit('toast:show', { message: 'Editor ready — drag components from the left panel', type: 'info' });

  setTimeout(() => toolbar._fitZoom(), 100);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
