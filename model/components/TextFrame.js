import { ComponentBase } from '../ComponentBase.js';

export class TextFrame extends ComponentBase {
  constructor(opts = {}) {
    super('textFrame', {
      position: { col: 0, colSpan: 2, row: 6, rowSpan: 20, ...opts.position },
      style: {
        fontFamily: "'Libre Baskerville', Georgia, serif",
        fontSize: 15.7,
        fontWeight: 400,
        color: '#111',
        textAlign: 'justify',
        lineHeight: 1.68,
        letterSpacing: 0,
        hyphens: 'auto',
        marginBottom: '0.9em',
        padding: 0,
        columnGap: 20,
        borderRight: '1px solid #000',
        paddingRight: 24,
        ...opts.style
      },
      content: {
        text: 'Article body text goes here. This is a placeholder for the full article content that will be edited by the user.',
        dropCap: {
          enabled: false,
          fontFamily: "'Playfair Display SC', serif",
          fontSize: 60,
          color: '#8b0000',
          lineHeight: 0.72,
          marginRight: 4,
          marginTop: 2
        },
        author: '',
        dateline: '',
        ...opts.content
      },
      ...opts
    });
  }
}
