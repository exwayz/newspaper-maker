# Newspaper Layout Editor — Architecture

## 1. Folder Tree

```
newspaper/
├── index.html                  ← Editor entry point
├── newspaper.html              ← Visual reference (untouched)
├── ARCHITECTURE.md             ← This document
│
├── core/
│   ├── EventBus.js             ← Global pub/sub event system
│   ├── uid.js                  ← Unique ID generator
│   ├── clamp.js                ← Math utilities
│   └── deepClone.js            ← Structured clone helpers
│
├── model/
│   ├── DocumentModel.js        ← Root document container
│   ├── Page.js                 ← Page factory & schema
│   ├── Region.js               ← Layout regions (margins, columns)
│   ├── ComponentBase.js        ← Base class for all components
│   ├── components/
│   │   ├── Headline.js
│   │   ├── Subheadline.js
│   │   ├── TextFrame.js
│   │   ├── ImageFrame.js
│   │   ├── Caption.js
│   │   ├── Divider.js
│   │   ├── Rule.js
│   │   ├── PullQuote.js
│   │   ├── Sidebar.js
│   │   ├── Masthead.js
│   │   ├── Footer.js
│   │   ├── Advertisement.js
│   │   ├── PageNumber.js
│   │   └── SectionLabel.js
│   └── Schema.js               ← JSON schema definitions & validators
│
├── editor/
│   ├── EditorEngine.js         ← Orchestrator: binds model ↔ view
│   ├── SelectionManager.js     ← Selection state, multi-select
│   ├── HistoryManager.js       ← Undo/redo stack (command pattern)
│   ├── commands/
│   │   ├── MoveComponent.js
│   │   ├── ResizeComponent.js
│   │   ├── SetProperty.js
│   │   ├── AddComponent.js
│   │   ├── DeleteComponent.js
│   │   ├── ReorderComponent.js
│   │   └── CompositeCommand.js
│   ├── DragManager.js          ← Drag & snap logic
│   ├── SnapEngine.js           ← Column, guide, baseline, margin snapping
│   ├── ClipboardManager.js     ← Copy/paste/duplicate
│   └── KeyboardManager.js      ← Keyboard shortcuts
│
├── renderer/
│   ├── CanvasRenderer.js       ← Renders page to DOM (editor view)
│   ├── PageRenderer.js         ← Single-page render logic
│   ├── ComponentRenderers/
│   │   ├── HeadlineRenderer.js
│   │   ├── TextFrameRenderer.js
│   │   ├── ImageFrameRenderer.js
│   │   ├── DividerRenderer.js
│   │   ├── SidebarRenderer.js
│   │   ├── PullQuoteRenderer.js
│   │   ├── MastheadRenderer.js
│   │   ├── CaptionRenderer.js
│   │   ├── FooterRenderer.js
│   │   ├── PageNumberRenderer.js
│   │   └── GenericRenderer.js  ← Fallback renderer
│   ├── GridOverlay.js          ← Column guides, margins, baseline grid
│   └── SelectionOverlay.js     ← Selection handles, bounding box
│
├── export/
│   ├── ExportManager.js        ← Orchestrates all export formats
│   ├── HtmlExporter.js         → Generates semantic HTML (newspaper.html style)
│   ├── SvgExporter.js          → Generates SVG representation
│   ├── PngExporter.js          → Canvas → PNG via toBlob
│   ├── PdfExporter.js          → Uses jsPDF or print-to-pdf
│   ├── JsonExporter.js         → Serializes DocumentModel
│   └── JsonImporter.js         → Deserializes JSON → DocumentModel
│
├── ui/
│   ├── Toolbar.js              ← Top toolbar (undo, redo, zoom, export, save, open)
│   ├── ComponentLibrary.js     ← Left panel: draggable component palette
│   ├── Inspector.js            ← Right panel: property editor
│   ├── InspectorSections/
│   │   ├── PositionSection.js
│   │   ├── TypographySection.js
│   │   ├── AppearanceSection.js
│   │   ├── SpacingSection.js
│   │   ├── EffectsSection.js
│   │   └── MetadataSection.js
│   ├── StatusBar.js            ← Bottom: page info, zoom %, cursor position
│   ├── ZoomControls.js         ← Zoom in/out/fit with keyboard shortcuts
│   ├── ModalManager.js         ← Generic modal system (export, settings)
│   └── Toast.js                ← Notification system
│
├── storage/
│   ├── StorageManager.js       ← Abstracts autosave/load
│   ├── IndexedDBAdapter.js     ← IndexedDB wrapper
│   └── FileAdapter.js          ← Download/upload JSON files
│
├── fonts/
│   ├── fonts.css               ← Google Fonts imports for all presets
│   └── presets.js              ← Font preset definitions
│
├── styles/
│   ├── reset.css               ← CSS reset
│   ├── editor.css              ← Editor chrome layout (panels, toolbar)
│   ├── canvas.css              ← Page canvas & zoom
│   ├── inspector.css           ← Inspector panel styles
│   ├── component-library.css   ← Left panel styles
│   ├── overlays.css            ← Selection, guides, snap lines
│   └── modal.css               ← Modal dialogs
│
└── assets/
    └── icons/                  ← SVG icons for toolbar & library
        ├── undo.svg
        ├── redo.svg
        ├── zoom-in.svg
        ├── zoom-out.svg
        ├── headline.svg
        ├── text.svg
        ├── image.svg
        ├── divider.svg
        ├── sidebar.svg
        ├── quote.svg
        └── ad.svg
```

---

## 2. Module Responsibilities

| Module | Responsibility | Depends On |
|--------|---------------|------------|
| **core/EventBus** | Decoupled pub/sub for cross-module communication | None |
| **core/uid** | Generate collision-free IDs (timestamp + random) | None |
| **core/deepClone** | Structured clone with circular-ref safety | None |
| **model/DocumentModel** | Root container. Holds pages[], metadata, settings. Entry point for serialization. | Page, EventBus |
| **model/Page** | Single page: holds grid config, components[], dimensions, margins | ComponentBase, Region |
| **model/Region** | Logical layout area: margin box, column boxes, safe area | None |
| **model/ComponentBase** | Abstract base: id, type, position{col, row, span}, style, content, locked, visibility | uid |
| **model/components/\*** | Concrete component types extending ComponentBase with type-specific defaults | ComponentBase |
| **model/Schema** | JSON schema definitions + validate() for runtime integrity checks | None |
| **editor/EditorEngine** | Main orchestrator. Creates DocumentModel, Renderer, binds UI. Manages lifecycle. | DocumentModel, CanvasRenderer, DragManager, SelectionManager, HistoryManager |
| **editor/SelectionManager** | Tracks selected component IDs. Emits selection:changed. Handles multi-select. | EventBus |
| **editor/HistoryManager** | Command-pattern undo/redo stack. Max 100 entries. | EventBus, commands/* |
| **editor/commands/\*** | Each command: execute() + undo(). All mutations go through commands. | ComponentBase |
| **editor/DragManager** | Handles mouse/touch drag. Calls SnapEngine for position constraints. | SnapEngine, EventBus |
| **editor/SnapEngine** | Pure logic: given (x,y), return snapped (x,y). Checks columns, guides, baseline, neighbors. | EventBus |
| **editor/ClipboardManager** | Copy/paste/duplicate selected components. Deep-clone with new IDs. | DocumentModel, uid |
| **editor/KeyboardManager** | Keyboard shortcut registry. Maps key combos → actions. | EventBus |
| **renderer/CanvasRenderer** | Renders entire page to DOM. Re-renders on model change. | PageRenderer, GridOverlay, SelectionOverlay |
| **renderer/PageRenderer** | Iterates page components, delegates to ComponentRenderers. | ComponentRenderers/* |
| **renderer/ComponentRenderers/\*** | Each converts model component → DOM element with correct styles. | None |
| **renderer/GridOverlay** | Draws column guides, margins, baseline grid as SVG/CSS overlay. | EventBus |
| **renderer/SelectionOverlay** | Draws selection box, resize handles, rotation handle. | SelectionManager, EventBus |
| **export/ExportManager** | Fans out to format-specific exporters. | HtmlExporter, SvgExporter, PngExporter, PdfExporter, JsonExporter |
| **export/HtmlExporter** | Generates clean HTML+CSS from DocumentModel. Aims for newspaper.html aesthetic. | DocumentModel |
| **export/JsonExporter** | JSON.stringify(documentModel.toJSON()). | DocumentModel |
| **export/JsonImporter** | JSON.parse → DocumentModel.fromJSON(). | DocumentModel |
| **ui/Toolbar** | Top bar buttons. Dispatches actions to EditorEngine. | EventBus, EditorEngine |
| **ui/ComponentLibrary** | Left panel with draggable component cards. | EventBus |
| **ui/Inspector** | Right panel. Dynamically renders sections based on selected component type. | SelectionManager, EventBus |
| **ui/StatusBar** | Page count, zoom level, selected component info. | EventBus |
| **storage/StorageManager** | Orchestrates autosave, manual save, load. | IndexedDBAdapter, FileAdapter |
| **storage/IndexedDBAdapter** | IndexedDB CRUD for project data. | None |
| **storage/FileAdapter** | download(blob) and upload() → blob. | None |

---

## 3. Class Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                          EventBus                                   │
│  + on(event, handler)                                               │
│  + off(event, handler)                                              │
│  + emit(event, data)                                                │
└─────────────────────────────────────────────────────────────────────┘

┌────────────────────────────────────┐     ┌────────────────────────┐
│         DocumentModel              │     │       Page[]           │
│  + id: string                      │────▶│  + id: string          │
│  + title: string                   │  1  │  + width: number       │
│  + pages: Page[]                   │  :n │  + height: number      │
│  + settings: DocumentSettings      │     │  + margins: Margins    │
│  + metadata: object                │     │  + columns: number     │
│  + addPage(config)                 │     │  + gutter: number      │
│  + removePage(id)                  │     │  + baseline: number    │
│  + getPage(id)                     │     │  + components: Comp[]  │
│  + toJSON() → object              │     │  + regions: Region[]   │
│  + fromJSON(json)                  │     │  + addComponent(c)     │
└────────────────────────────────────┘     │  + removeComponent(id) │
                                           │  + getComponent(id)    │
                                           │  + toJSON()            │
                                           └───────────┬────────────┘
                                                       │ 1:n
                                           ┌───────────▼────────────┐
                                           │     Region             │
                                           │  + id: string          │
                                           │  + type: "margin"      │
                                           │  | "column"|"safe"     │
                                           │  + x, y, w, h: number  │
                                           └────────────────────────┘
                                                       │ 1:n
┌────────────────────────────────────┐                │
│        ComponentBase               │◀───────────────┘
│  + id: string                      │
│  + type: string                    │
│  + position: {col, row, span}      │
│  + style: ComponentStyle           │
│  + content: any                    │
│  + rotation: number                │
│  + locked: boolean                 │
│  + visible: boolean                │
│  + metadata: object                │
│  + getBounds(page) → {x,y,w,h}    │
│  + toJSON()                        │
└───────────────┬────────────────────┘
                │ extends
    ┌───────────┼───────────┬──────────────┬──────────────┐
    ▼           ▼           ▼              ▼              ▼
┌────────┐ ┌────────┐ ┌─────────┐  ┌──────────┐  ┌──────────┐
│Headline│ │TextFrm │ │ImageFrm │  │Divider   │  │Masthead  │
│        │ │        │ │         │  │          │  │          │
│fontSz  │ │body    │ │src      │  │style     │  │title     │
│fontFam │ │columns │ │fit      │  │thickness │  │tagline   │
│weight  │ │dropCap │ │crop     │  │color     │  │font      │
│color   │ │justify │ │caption  │  │width     │  │          │
│align   │ │spacing │ │opacity  │  │          │  │          │
└────────┘ └────────┘ │filter   │  └──────────┘  └──────────┘
                      └─────────┘

┌──────────────────────────────────────────────────────────────────────┐
│                         EditorEngine                                 │
│  + init(rootElement)                                                 │
│  + loadDocument(json)                                                │
│  + createNewDocument()                                               │
│  + executeCommand(command)                                            │
│  + get selectedComponents → ComponentBase[]                          │
│                                                                      │
│  owns: DocumentModel, CanvasRenderer, SelectionManager,              │
│        DragManager, HistoryManager, KeyboardManager,                 │
│        ClipboardManager, ExportManager, StorageManager               │
└──────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────┐
│         Command (abstract)   │
│  + execute()                 │
│  + undo()                    │
│  + description: string       │
└──────────────┬───────────────┘
               │ extends
    ┌──────────┼──────────┬──────────┐
    ▼          ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│Move    │ │Resize  │ │Add     │ │Delete  │
│Command │ │Command │ │Command │ │Command │
└────────┘ └────────┘ └────────┘ └────────┘
```

---

## 4. Document Model (JSON Schema)

```jsonc
// DocumentModel
{
  "id": "doc_abc123",
  "type": "document",
  "title": "My Newspaper",
  "settings": {
    "pageWidth": 1160,       // px at 96dpi ≈ 12.1 inches
    "pageHeight": 1560,      // px ≈ 16.25 inches (broadsheet ratio)
    "unit": "px",
    "dpi": 96
  },
  "metadata": {
    "author": "",
    "created": "2026-07-20T00:00:00Z",
    "modified": "2026-07-20T00:00:00Z",
    "version": "1.0.0"
  },
  "pages": [
    {
      "id": "page_001",
      "type": "page",
      "width": 1160,
      "height": 1560,
      "margins": {
        "top": 26,
        "right": 30,
        "bottom": 34,
        "left": 30
      },
      "columns": 6,
      "gutter": 20,
      "baseline": 4,          // baseline grid increment in px
      "backgroundColor": "#f4ebd2",
      "regions": [
        {
          "id": "region_margin",
          "type": "region",
          "regionType": "margin",
          "x": 30, "y": 26,
          "width": 1100, "height": 1500
        },
        // Column regions auto-generated from columns + gutter
        {
          "id": "region_col_1",
          "type": "region",
          "regionType": "column",
          "colIndex": 0,
          "x": 30, "y": 26,
          "width": 170, "height": 1500
        }
      ],
      "components": [
        // Components are listed below
      ]
    }
  ]
}
```

### Component Schemas

Every component shares this base:

```jsonc
{
  "id": "comp_unique_id",
  "type": "headline",          // Component type enum
  "position": {
    "col": 0,                  // Starting column (0-indexed)
    "row": 0,                  // Starting row in baseline grid
    "colSpan": 6,              // How many columns to span
    "rowSpan": 4               // How many baseline rows to span
  },
  "style": {
    // Type-specific styles (see below)
  },
  "content": {
    // Type-specific content
  },
  "rotation": 0,               // Degrees (future)
  "locked": false,
  "visible": true,
  "metadata": {}
}
```

#### Headline
```jsonc
{
  "type": "headline",
  "style": {
    "fontFamily": "'Black Ops One', Impact, sans-serif",
    "fontSize": 72,
    "fontWeight": 900,
    "color": "#b80000",
    "textAlign": "center",
    "lineHeight": 0.82,
    "letterSpacing": 0.5,
    "textTransform": "uppercase",
    "textDecoration": "none",
    "WebkitTextStroke": "1.2px #000",
    "textShadow": "3px 3px 0 #000",
    "marginTop": 20,
    "marginBottom": 10,
    "padding": 0
  },
  "content": {
    "text": "HEADLINE TEXT"
  }
}
```

#### TextFrame
```jsonc
{
  "type": "textFrame",
  "style": {
    "fontFamily": "'Libre Baskerville', Georgia, serif",
    "fontSize": 15.7,
    "fontWeight": 400,
    "color": "#111",
    "textAlign": "justify",
    "lineHeight": 1.68,
    "letterSpacing": 0,
    "hyphens": "auto",
    "paragraphSpacing": "0.9em",
    "columns": 1,
    "columnGap": 20,
    "padding": 0
  },
  "content": {
    "text": "Article text here...",
    "dropCap": {
      "enabled": true,
      "fontFamily": "'Playfair Display SC', serif",
      "fontSize": 60,
      "color": "#8b0000",
      "lineHeight": 0.72,
      "marginRight": 4,
      "marginTop": 2
    },
    "author": "Author Name",
    "dateline": "JAKARTA, 17 Agustus 1945"
  }
}
```

#### ImageFrame
```jsonc
{
  "type": "imageFrame",
  "style": {
    "borderWidth": 4,
    "borderColor": "#000",
    "borderStyle": "solid",
    "opacity": 1,
    "filter": "contrast(1.2) brightness(0.92)",
    "objectFit": "cover",
    "backgroundColor": "#000"
  },
  "content": {
    "src": "data:image/...",    // or objectURL
    "alt": "Image description",
    "caption": "Caption text",
    "captionStyle": {
      "fontFamily": "'Special Elite', monospace",
      "fontSize": 10.9,
      "color": "#f4ebd2",
      "backgroundColor": "#000",
      "textAlign": "center",
      "letterSpacing": 0.12
    }
  }
}
```

#### Divider
```jsonc
{
  "type": "divider",
  "style": {
    "thickness": 1,
    "color": "#000",
    "lineStyle": "solid",       // solid | double | dashed | dotted
    "marginTop": 8,
    "marginBottom": 8
  }
}
```

#### Rule (section separator)
```jsonc
{
  "type": "rule",
  "style": {
    "thickness": 5,
    "color": "#000",
    "lineStyle": "double",
    "marginTop": 18,
    "marginBottom": 18
  }
}
```

#### PullQuote
```jsonc
{
  "type": "pullQuote",
  "style": {
    "fontFamily": "'Playfair Display SC', serif",
    "fontSize": 22,
    "fontStyle": "italic",
    "color": "#8b0000",
    "textAlign": "center",
    "borderTop": "2px solid #8b0000",
    "borderBottom": "2px solid #8b0000",
    "padding": "12px 16px",
    "marginTop": 12,
    "marginBottom": 12
  },
  "content": {
    "text": "Quote text here",
    "attribution": "— Source"
  }
}
```

#### Sidebar
```jsonc
{
  "type": "sidebar",
  "style": {
    "backgroundColor": "rgba(0,0,0,0.04)",
    "borderLeft": "3px solid #8b0000",
    "padding": 12,
    "fontFamily": "'Libre Baskerville', serif",
    "fontSize": 13,
    "color": "#333"
  },
  "content": {
    "title": "Sidebar Title",
    "text": "Sidebar content...",
    "titleStyle": {
      "fontFamily": "'Playfair Display SC', serif",
      "fontSize": 14,
      "textTransform": "uppercase"
    }
  }
}
```

#### Masthead
```jsonc
{
  "type": "masthead",
  "position": { "col": 0, "colSpan": 6, "row": 0, "rowSpan": 2 },
  "style": {
    "titleFontFamily": "'Playfair Display SC', serif",
    "titleFontSize": 100,
    "titleFontWeight": 900,
    "titleColor": "#000",
    "titleLetterSpacing": 0.01,
    "taglineFontFamily": "'Special Elite', monospace",
    "taglineFontSize": 15,
    "taglineLetterSpacing": 0.2,
    "borderBottom": "7px double #000",
    "paddingBottom": 10,
    "textAlign": "center"
  },
  "content": {
    "title": "THE MERDEKA TIMES",
    "tagline": "Est. 1945 — Suara Rakyat Merdeka"
  }
}
```

#### Footer
```jsonc
{
  "type": "footer",
  "style": {
    "fontFamily": "'Special Elite', monospace",
    "fontSize": 13.1,
    "letterSpacing": 0.1,
    "textTransform": "uppercase",
    "borderTop": "6px double #000",
    "paddingTop": 12,
    "textAlign": "center"
  },
  "content": {
    "text": "Dicetak oleh Rakyat Indonesia"
  }
}
```

#### PageNumber
```jsonc
{
  "type": "pageNumber",
  "style": {
    "fontFamily": "'Special Elite', monospace",
    "fontSize": 11,
    "textAlign": "center",
    "color": "#666"
  },
  "content": {
    "format": "— {page} —"    // {page} is interpolated
  }
}
```

#### SectionLabel
```jsonc
{
  "type": "sectionLabel",
  "style": {
    "fontFamily": "'Special Elite', monospace",
    "fontSize": 11,
    "letterSpacing": 0.08,
    "textTransform": "uppercase",
    "color": "#8b0000",
    "textAlign": "center"
  },
  "content": {
    "text": "HALAMAN UTAMA"
  }
}
```

#### Advertisement
```jsonc
{
  "type": "advertisement",
  "style": {
    "border": "2px dashed #999",
    "backgroundColor": "#fafafa",
    "textAlign": "center",
    "fontFamily": "sans-serif",
    "fontSize": 12,
    "color": "#999"
  },
  "content": {
    "label": "ADVERTISEMENT",
    "src": "",                  // optional ad image
    "link": ""
  }
}
```

---

## 5. Rendering Pipeline

```
┌──────────────────────────────────────────────────────────────┐
│                    RENDERING PIPELINE                         │
│                                                               │
│  ┌─────────────┐     ┌──────────────┐     ┌───────────────┐ │
│  │ DocumentModel│────▶│CanvasRenderer│────▶│  DOM Output   │ │
│  │  (source of  │     │              │     │  (editor view) │ │
│  │   truth)     │     └──────┬───────┘     └───────────────┘ │
│  └─────────────┘            │                                │
│                              │                                │
│              ┌───────────────┼───────────────┐                │
│              ▼               ▼               ▼                │
│  ┌─────────────────┐ ┌─────────────┐ ┌──────────────────┐   │
│  │  PageRenderer    │ │GridOverlay  │ │SelectionOverlay  │   │
│  │                  │ │             │ │                   │   │
│  │ For each page:   │ │ SVG layer   │ │ Selection box    │   │
│  │  1. Create page  │ │ on top of   │ │ Resize handles   │   │
│  │     container    │ │ canvas      │ │ Rotation handle  │   │
│  │  2. Set page     │ │             │ │ Snap lines       │   │
│  │     dimensions   │ │ Draws:      │ │ Drop targets     │   │
│  │  3. Set margins  │ │ • Columns   │ │                   │   │
│  │  4. For each     │ │ • Margins   │ │ Reactive to:     │   │
│  │     component:   │ │ • Baseline  │ │ • selection:     │   │
│  │     a. Resolve   │ │ • Guides    │ │   changed        │   │
│  │        bounds    │ │ • Safe area │ │ • drag:moving    │   │
│  │     b. Delegate  │ │             │ │ • drag:over      │   │
│  │        to        │ │ Visibility  │ │                   │   │
│  │        Component │ │ toggled by  │ └──────────────────┘   │
│  │        Renderer  │ │ Grid button │                         │
│  │     c. Position  │ └─────────────┘                         │
│  │        via CSS   │                                         │
│  │        Grid/     │                                         │
│  │        absolute  │                                         │
│  └─────────────────┘                                         │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐    │
│  │              ComponentRenderers/*                     │    │
│  │                                                       │    │
│  │  Each renderer:                                       │    │
│  │    render(component, bounds) → HTMLElement             │    │
│  │                                                       │    │
│  │  Output: semantic HTML that resembles newspaper.html  │    │
│  │  Example:                                             │    │
│  │    HeadlineRenderer → <h2 class="headline">           │    │
│  │    TextFrameRenderer → <article class="article">     │    │
│  │    ImageFrameRenderer → <figure class="hero">        │    │
│  │    DividerRenderer → <hr>                             │    │
│  │    MastheadRenderer → <header class="masthead">      │    │
│  └──────────────────────────────────────────────────────┘    │
│                                                               │
│  REACTIVE BINDING:                                            │
│  EventBus events trigger partial re-renders:                  │
│                                                               │
│  model:changed      → Full re-render of affected page        │
│  component:moved    → Update position of one element          │
│  component:resized  → Update size of one element              │
│  component:styled   → Update styles of one element            │
│  selection:changed  → Update SelectionOverlay                 │
│  grid:toggle        → Show/hide GridOverlay                   │
│  zoom:changed       → CSS transform scale on canvas           │
│                                                               │
│  PERFORMANCE:                                                 │
│  • Use requestAnimationFrame for drag re-renders              │
│  • Batch DOM writes via DocumentFragment                     │
│  • Only re-render dirty pages                                │
│  • Use CSS containment (contain: layout style paint)          │
│  • Virtualize pages beyond viewport (future multi-page)      │
└──────────────────────────────────────────────────────────────┘
```

### Positioning Logic

Components are positioned using **CSS absolute positioning** within a page container, with coordinates resolved from grid coordinates:

```
Given:
  page.margins = { top: 26, left: 30 }
  page.columns = 6
  page.gutter = 20
  page.width = 1160

Column width calculation:
  usableWidth = page.width - margins.left - margins.right
              = 1160 - 30 - 30 = 1100
  colWidth = (usableWidth - (columns - 1) * gutter) / columns
           = (1100 - 5 * 20) / 6
           = 1000 / 6 ≈ 166.67

Component bounds:
  x = margins.left + col * (colWidth + gutter)
  y = margins.top + row * baseline
  width = colSpan * colWidth + (colSpan - 1) * gutter
  height = rowSpan * baseline
```

---

## 6. Editor Interaction Flow

```
┌────────────────────────────────────────────────────────────────────┐
│                      EDITOR INTERACTION FLOW                        │
│                                                                     │
│  USER ACTION              SYSTEM RESPONSE                          │
│  ───────────              ───────────────                          │
│                                                                     │
│  ┌─── App Start ──────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  1. index.html loads (single entry point)                  │   │
│  │  2. import main.js (ES module)                             │   │
│  │  3. main.js creates EditorEngine                           │   │
│  │  4. EditorEngine.init(container)                           │   │
│  │     a. Creates EventBus (singleton)                        │   │
│  │     b. Creates DocumentModel (empty or loaded from IDB)    │   │
│  │     c. Creates CanvasRenderer → renders page               │   │
│  │     d. Creates DragManager (attaches to canvas)            │   │
│  │     e. Creates SelectionManager                            │   │
│  │     f. Creates HistoryManager                              │   │
│  │     g. Creates KeyboardManager (global shortcuts)          │   │
│  │     h. Creates UI: Toolbar, Library, Inspector, StatusBar  │   │
│  │     i. Checks IndexedDB for autosave → loads if found      │   │
│  │     j. If no autosave → creates default document           │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Add Component ──────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  User: Drags "Headline" from ComponentLibrary onto canvas   │   │
│  │                                                             │   │
│  │  1. ComponentLibrary: emit drag:start { type: "headline" } │   │
│  │  2. DragManager: receives drag event                       │   │
│  │  3. DragManager: SnapEngine.snap(x,y) → nearest valid pos  │   │
│  │  4. DragManager: Shows snap preview overlay                │   │
│  │  5. User: drops on canvas                                  │   │
│  │  6. DragManager: emit drag:end { type, position }          │   │
│  │  7. EditorEngine: creates new Headline model component     │   │
│  │  8. EditorEngine: wraps in AddComponent command            │   │
│  │  9. HistoryManager: pushes command, executes it            │   │
│  │  10. AddComponent.execute():                               │   │
│  │      a. page.addComponent(component)                       │   │
│  │      b. emit model:changed                                 │   │
│  │  11. CanvasRenderer: re-renders page                       │   │
│  │  12. SelectionManager: selects new component               │   │
│  │  13. Inspector: shows Headline properties                  │   │
│  │  14. StorageManager: autosave (debounced)                  │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Select Component ───────────────────────────────────────┐   │
│  │                                                             │   │
│  │  User: Clicks on a component on the canvas                 │   │
│  │                                                             │   │
│  │  1. CanvasRenderer: click handler on component element     │   │
│  │  2. CanvasRenderer: emit component:clicked { id }          │   │
│  │  3. SelectionManager: sets selected = [id]                 │   │
│  │  4. SelectionManager: emit selection:changed { ids }       │   │
│  │  5. SelectionOverlay: draws bounding box + handles         │   │
│  │  6. Inspector: reads component model, renders sections     │   │
│  │  7. StatusBar: shows component type and position           │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Move Component ─────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  User: Drags selected component to new position            │   │
│  │                                                             │   │
│  │  1. SelectionOverlay: mousedown on component → drag start  │   │
│  │  2. DragManager: captures drag, locks to component         │   │
│  │  3. For each mousemove:                                    │   │
│  │     a. SnapEngine.snap(dx, dy) → constrained position      │   │
│  │     b. Shows alignment guides (snapped to columns etc.)    │   │
│  │     c. Shows spacing indicators (distance to neighbors)    │   │
│  │     d. Updates CSS transform in real-time (no re-render)   │   │
│  │  4. On mouseup:                                            │   │
│  │     a. DragManager: emit drag:end { id, newPos }           │   │
│  │     b. EditorEngine: wraps in MoveComponent command        │   │
│  │     c. MoveComponent.execute():                            │   │
│  │        - Updates model component.position                  │   │
│  │        - Emit model:changed                                │   │
│  │     d. CanvasRenderer: re-render (position via CSS)        │   │
│  │     e. Inspector: update position values                   │   │
│  │     f. StorageManager: autosave                            │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Edit Properties ────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  User: Changes font size in Inspector                      │   │
│  │                                                             │   │
│  │  1. Inspector: input event → SetProperty command            │   │
│  │  2. HistoryManager: pushes command, executes it            │   │
│  │  3. SetProperty.execute():                                 │   │
│  │     a. component.style.fontSize = newValue                 │   │
│  │     b. emit model:changed                                  │   │
│  │  4. CanvasRenderer: re-renders affected component          │   │
│  │  5. Inspector: reflects current value (no loop)            │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Export ─────────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  User: Clicks "Export HTML"                                │   │
│  │                                                             │   │
│  │  1. Toolbar: emit action:export { format: "html" }         │   │
│  │  2. ExportManager: delegates to HtmlExporter               │   │
│  │  3. HtmlExporter.export(documentModel):                    │   │
│  │     a. Reads DocumentModel JSON                            │   │
│  │     b. Generates HTML+CSS matching newspaper.html style    │   │
│  │     c. Uses Google Fonts links                             │   │
│  │     d. Returns { blob, filename }                          │   │
│  │  4. FileAdapter.download(blob, filename)                   │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Undo / Redo ────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  User: Ctrl+Z                                              │   │
│  │  1. KeyboardManager: Ctrl+Z → HistoryManager.undo()        │   │
│  │  2. HistoryManager: pops last command, calls undo()        │   │
│  │  3. Command.undo(): reverts model state                    │   │
│  │  4. emit model:changed                                     │   │
│  │  5. CanvasRenderer: re-renders                             │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
│                                                                     │
│  ┌─── Save / Load ────────────────────────────────────────────┐   │
│  │                                                             │   │
│  │  AUTOSAVE (every 30s or on change):                        │   │
│  │  1. DocumentModel.toJSON() → JSON                          │   │
│  │  2. IndexedDBAdapter.put("autosave", json)                 │   │
│  │                                                             │   │
│  │  MANUAL SAVE:                                              │   │
│  │  1. Toolbar: Save button → FileAdapter.download(json)      │   │
│  │                                                             │   │
│  │  OPEN:                                                     │   │
│  │  1. Toolbar: Open button → FileAdapter.upload()            │   │
│  │  2. JSON.parse → DocumentModel.fromJSON()                  │   │
│  │  3. CanvasRenderer: full re-render                         │   │
│  │                                                             │   │
│  └─────────────────────────────────────────────────────────────┘   │
└────────────────────────────────────────────────────────────────────┘
```

---

## 7. Export Pipeline

```
┌──────────────────────────────────────────────────────────────┐
│                     EXPORT PIPELINE                           │
│                                                               │
│  ┌─────────────┐                                             │
│  │DocumentModel│  (single source of truth)                   │
│  └──────┬──────┘                                             │
│         │                                                     │
│         ▼                                                     │
│  ┌─────────────────┐                                         │
│  │  ExportManager   │  Receives format request                │
│  │  .export(format) │  from Toolbar or keyboard               │
│  └──────┬──────────┘                                         │
│         │                                                     │
│         ├──────────────┬──────────────┬──────────────┐        │
│         ▼              ▼              ▼              ▼        │
│  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐│
│  │HtmlExporter│ │SvgExporter │ │PngExporter │ │JsonExporter││
│  └─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └─────┬──────┘│
│        │              │              │              │         │
│        ▼              ▼              ▼              ▼         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │HTML+CSS  │  │  SVG     │  │  PNG     │  │  JSON    │    │
│  │document  │  │  markup  │  │  image   │  │  project │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘    │
│                                                               │
│  HTML EXPORT DETAIL:                                         │
│  ───────────────────                                         │
│                                                               │
│  HtmlExporter.generate(documentModel):                       │
│                                                               │
│  1. Resolve fonts → extract unique fontFamily values          │
│  2. Generate <link> tags for Google Fonts                     │
│  3. Generate page wrapper:                                    │
│     <div class="newspaper">                                  │
│  4. For each page in document:                               │
│     a. Inject page-level CSS (margins, background)           │
│     b. For each component in render order:                   │
│        - Resolve absolute position → CSS                     │
│        - Map model type → semantic HTML element               │
│        - Apply inline styles from component.style            │
│        - Render content with proper typography                │
│  5. Close wrapper: </div>                                    │
│  6. Wrap in <!DOCTYPE html> with <style> block               │
│  7. Output: complete self-contained HTML file                 │
│                                                               │
│  Style mapping (model → newspaper.html aesthetic):            │
│    Masthead  → <header class="masthead">                     │
│    Headline  → <h2 class="headline">                         │
│    Subhead   → <h3 class="subhead">                          │
│    Image     → <figure class="hero"> + <img>                 │
│    Text      → <article class="article"> + <p>               │
│    Divider   → <hr>                                          │
│    Rule      → <section class="columns"> wrapper             │
│    Quote     → <blockquote>                                  │
│    Footer    → <footer>                                      │
│                                                               │
│  CSS generation:                                              │
│    - Use CSS Grid for column layouts                          │
│    - Use @media queries for responsive breakpoints            │
│    - Match newspaper.html typography scale                    │
│    - Include background texture (SVG data URI)                │
│    - Include box-shadow newspaper frame                       │
│                                                               │
│  PNG EXPORT DETAIL:                                           │
│  ──────────────────                                           │
│  1. Render DocumentModel → DOM (offscreen, hidden)           │
│  2. Wait for all fonts to load (document.fonts.ready)        │
│  3. Wait for all images to load (Promise.all)                │
│  4. Use html2canvas or manual Canvas2D rendering:             │
│     - Parse DOM elements                                      │
│     - Draw backgrounds, borders, text via Canvas API          │
│  5. canvas.toBlob("image/png")                               │
│  6. Download via FileAdapter                                  │
│                                                               │
│  JSON EXPORT DETAIL:                                          │
│  ──────────────────                                           │
│  1. documentModel.toJSON()                                    │
│  2. JSON.stringify with 2-space indent                        │
│  3. Wrap in envelope:                                         │
│     {                                                         │
│       "version": "1.0.0",                                   │
│       "format": "newspaper-project",                         │
│       "data": { /* DocumentModel JSON */ }                   │
│     }                                                         │
│  4. Download as .newspaper.json                               │
│                                                               │
│  PDF EXPORT DETAIL:                                           │
│  ──────────────────                                           │
│  1. Render to offscreen DOM                                   │
│  2. Use window.print() with @media print CSS                  │
│     OR                                                       │
│  3. Load jsPDF from CDN (lazy-load only when needed)          │
│  4. Render each page to canvas                                │
│  5. pdf.addImage(canvas.toDataURL()) for each page           │
│  6. pdf.save("newspaper.pdf")                                │
└──────────────────────────────────────────────────────────────┘
```

---

## 8. Implementation Roadmap

### Phase 1: Foundation (Core + Model + Basic Renderer)
> Goal: Empty page renders with grid visible

| # | Task | Files | Est. Lines |
|---|------|-------|-----------|
| 1 | Project setup: index.html, CSS reset, module imports | `index.html`, `styles/reset.css`, `main.js` | ~80 |
| 2 | EventBus | `core/EventBus.js` | ~50 |
| 3 | UID generator | `core/uid.js` | ~15 |
| 4 | Deep clone utility | `core/deepClone.js` | ~15 |
| 5 | ComponentBase class | `model/ComponentBase.js` | ~80 |
| 6 | All component types | `model/components/*.js` (14 files) | ~40 each |
| 7 | Page model | `model/Page.js` | ~120 |
| 8 | DocumentModel | `model/DocumentModel.js` | ~100 |
| 9 | Schema validator | `model/Schema.js` | ~60 |
| 10 | CanvasRenderer | `renderer/CanvasRenderer.js` | ~100 |
| 11 | PageRenderer | `renderer/PageRenderer.js` | ~80 |
| 12 | GridOverlay | `renderer/GridOverlay.js` | ~120 |
| 13 | Editor chrome layout CSS | `styles/editor.css`, `styles/canvas.css` | ~150 |
| 14 | Main entry point | `main.js` | ~60 |

**Deliverable**: Blank newspaper page with visible column guides and margins.

---

### Phase 2: Component Rendering
> Goal: All component types render correctly on canvas

| # | Task | Files | Est. Lines |
|---|------|-------|-----------|
| 15 | HeadlineRenderer | `renderer/ComponentRenderers/HeadlineRenderer.js` | ~60 |
| 16 | TextFrameRenderer | `renderer/ComponentRenderers/TextFrameRenderer.js` | ~80 |
| 17 | ImageFrameRenderer | `renderer/ComponentRenderers/ImageFrameRenderer.js` | ~70 |
| 18 | MastheadRenderer | `renderer/ComponentRenderers/MastheadRenderer.js` | ~60 |
| 19 | DividerRenderer | `renderer/ComponentRenderers/DividerRenderer.js` | ~40 |
| 20 | SidebarRenderer | `renderer/ComponentRenderers/SidebarRenderer.js` | ~50 |
| 21 | PullQuoteRenderer | `renderer/ComponentRenderers/PullQuoteRenderer.js` | ~50 |
| 22 | FooterRenderer | `renderer/ComponentRenderers/FooterRenderer.js` | ~40 |
| 23 | PageNumberRenderer | `renderer/ComponentRenderers/PageNumberRenderer.js` | ~30 |
| 24 | GenericRenderer fallback | `renderer/ComponentRenderers/GenericRenderer.js` | ~30 |
| 25 | SelectionOverlay | `renderer/SelectionOverlay.js` | ~120 |
| 26 | Font presets + CSS | `fonts/fonts.css`, `fonts/presets.js` | ~60 |

**Deliverable**: Default newspaper layout renders with masthead, headline, image, columns, footer.

---

### Phase 3: Editor Interactions
> Goal: User can select, move, resize, edit components

| # | Task | Files | Est. Lines |
|---|------|-------|-----------|
| 27 | SelectionManager | `editor/SelectionManager.js` | ~80 |
| 28 | SnapEngine | `editor/SnapEngine.js` | ~150 |
| 29 | DragManager | `editor/DragManager.js` | ~180 |
| 30 | HistoryManager | `editor/HistoryManager.js` | ~80 |
| 31 | Command classes (6) | `editor/commands/*.js` | ~60 each |
| 32 | KeyboardManager | `editor/KeyboardManager.js` | ~100 |
| 33 | ClipboardManager | `editor/ClipboardManager.js` | ~60 |
| 34 | EditorEngine orchestrator | `editor/EditorEngine.js` | ~200 |
| 35 | Snap/guide overlay CSS | `styles/overlays.css` | ~80 |

**Deliverable**: Click-to-select, drag-to-move with snapping, undo/redo, copy/paste, delete, keyboard shortcuts.

---

### Phase 4: UI Panels
> Goal: Full editor chrome with all panels functional

| # | Task | Files | Est. Lines |
|---|------|-------|-----------|
| 36 | Toolbar | `ui/Toolbar.js` | ~120 |
| 37 | ComponentLibrary | `ui/ComponentLibrary.js` | ~120 |
| 38 | Inspector | `ui/Inspector.js` | ~150 |
| 39 | InspectorSections (6) | `ui/InspectorSections/*.js` | ~60 each |
| 40 | StatusBar | `ui/StatusBar.js` | ~50 |
| 41 | ZoomControls | `ui/ZoomControls.js` | ~60 |
| 42 | ModalManager | `ui/ModalManager.js` | ~80 |
| 43 | Toast notifications | `ui/Toast.js` | ~50 |
| 44 | Component library drag | `ui/ComponentLibrary.js` (update) | ~60 |
| 45 | Panel CSS | `styles/component-library.css`, `styles/inspector.css` | ~200 |

**Deliverable**: Complete editor UI. Drag components from library, edit all properties in inspector, zoom in/out.

---

### Phase 5: Export + Storage
> Goal: Export clean HTML/JSON, save/load projects

| # | Task | Files | Est. Lines |
|---|------|-------|-----------|
| 46 | ExportManager | `export/ExportManager.js` | ~60 |
| 47 | HtmlExporter | `export/HtmlExporter.js` | ~200 |
| 48 | JsonExporter | `export/JsonExporter.js` | ~50 |
| 49 | JsonImporter | `export/JsonImporter.js` | ~80 |
| 50 | SvgExporter | `export/SvgExporter.js` | ~120 |
| 51 | PngExporter | `export/PngExporter.js` | ~100 |
| 52 | PdfExporter | `export/PdfExporter.js` | ~80 |
| 53 | IndexedDBAdapter | `storage/IndexedDBAdapter.js` | ~80 |
| 54 | FileAdapter | `storage/FileAdapter.js` | ~60 |
| 55 | StorageManager | `storage/StorageManager.js` | ~80 |

**Deliverable**: Export to HTML matching newspaper.html aesthetic, save/load JSON projects, autosave to IndexedDB.

---

### Phase 6: Polish + Advanced Features
> Goal: Production-quality editor

| # | Task | Files | Est. Lines |
|---|------|-------|-----------|
| 56 | Image crop UI | `editor/ImageCropTool.js` | ~150 |
| 57 | Multi-page support | Extend DocumentModel, PageRenderer | ~100 |
| 58 | Master pages | `model/MasterPage.js` | ~100 |
| 59 | Template system | `editor/TemplateManager.js` | ~120 |
| 60 | Responsive export | Update HtmlExporter | ~80 |
| 61 | Print CSS | `styles/print.css` | ~60 |
| 62 | Touch support | Update DragManager | ~80 |
| 63 | Accessibility | Update renderers | ~60 |
| 64 | Performance optimization | RequestIdleCallback, virtualization | ~80 |
| 65 | Modal CSS | `styles/modal.css` | ~60 |

**Deliverable**: Feature-complete newspaper layout editor with export, templates, multi-page, and print support.

---

## Key Architecture Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Rendering | CSS absolute positioning on page container | Enables precise newspaper grid positioning while remaining in DOM (not Canvas) |
| State management | Single DocumentModel + EventBus | Simple, decoupled, no framework needed |
| Mutations | Command pattern (all changes via commands) | Clean undo/redo, auditability |
| Snap engine | Pure function (position → snapped position) | Testable, composable, no side effects |
| Component composition | Inheritance (ComponentBase + subclasses) | Clear type hierarchy maps to renderer delegation |
| Serialization | JSON round-trip (toJSON/fromJSON) | Enables save/load, export, clipboard |
| Export HTML | Template generation (model → HTML string) | Clean output, no runtime dependencies |
| Styling | Inline styles on rendered elements | Matches newspaper.html approach, enables clean export |
| Event bus | Singleton pub/sub | Decouples all modules, avoids circular deps |
| File format | `.newspaper.json` | Human-readable, debuggable, extensible |

## CSS Architecture Notes

The editor UI itself will use a **panel-based layout**:

```
┌──────────────────────────────────────────────────┐
│                    Toolbar (48px)                 │
├──────────┬──────────────────────────┬────────────┤
│          │                          │            │
│ Library  │       Canvas             │ Inspector  │
│ (240px)  │    (flex: 1)             │ (300px)    │
│          │                          │            │
│          │   ┌──────────────────┐   │            │
│          │   │  Page (centered) │   │            │
│          │   │                  │   │            │
│          │   └──────────────────┘   │            │
│          │                          │            │
├──────────┴──────────────────────────┴────────────┤
│                  StatusBar (28px)                 │
└──────────────────────────────────────────────────┘
```

## Event Catalog

| Event | Payload | Emitted By | Consumed By |
|-------|---------|-----------|-------------|
| `model:changed` | `{ pageId, source }` | Commands | CanvasRenderer |
| `model:loaded` | `{ document }` | EditorEngine | CanvasRenderer, Inspector |
| `selection:changed` | `{ ids: string[] }` | SelectionManager | CanvasRenderer, Inspector, StatusBar |
| `selection:cleared` | `{}` | SelectionManager | CanvasRenderer, Inspector |
| `component:clicked` | `{ id, event }` | CanvasRenderer | SelectionManager |
| `component:dblclicked` | `{ id, event }` | CanvasRenderer | Inspector (focus first field) |
| `drag:start` | `{ type, source, position }` | DragManager | CanvasRenderer |
| `drag:moving` | `{ id, position, snapped }` | DragManager | SelectionOverlay |
| `drag:end` | `{ id, position }` | DragManager | EditorEngine |
| `drag:over` | `{ position }` | DragManager | GridOverlay (highlight drop) |
| `snap:active` | `{ lines: SnapLine[] }` | SnapEngine | SelectionOverlay |
| `grid:toggle` | `{ visible: boolean }` | Toolbar | GridOverlay |
| `zoom:changed` | `{ level: number }` | ZoomControls | CanvasRenderer |
| `export:request` | `{ format: string }` | Toolbar | ExportManager |
| `save:request` | `{}` | Toolbar | StorageManager |
| `load:request` | `{}` | Toolbar | StorageManager |
| `history:changed` | `{ canUndo, canRedo }` | HistoryManager | Toolbar |
| `toast:show` | `{ message, type }` | Any | Toast |
