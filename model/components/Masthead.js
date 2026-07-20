import { ComponentBase } from '../ComponentBase.js';

export class Masthead extends ComponentBase {
  constructor(opts = {}) {
    super('masthead', {
      position: { col: 0, colSpan: 6, row: 0, rowSpan: 3, ...opts.position },
      style: {
        titleFontFamily: "'Playfair Display SC', serif",
        titleFontSize: 100,
        titleFontWeight: 900,
        titleColor: '#000',
        titleLineHeight: 0.85,
        titleLetterSpacing: 0.01,
        taglineFontFamily: "'Special Elite', monospace",
        taglineFontSize: 15,
        taglineLetterSpacing: 0.2,
        taglineColor: '#1a1a1a',
        borderBottom: '7px double #000',
        paddingBottom: 10,
        textAlign: 'center',
        marginBottom: 4,
        ...opts.style
      },
      content: {
        title: 'THE NEWSPAPER',
        tagline: 'Est. 2026 — Your Tagline Here',
        ...opts.content
      },
      ...opts
    });
  }
}
