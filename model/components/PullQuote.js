import { ComponentBase } from '../ComponentBase.js';

export class PullQuote extends ComponentBase {
  constructor(opts = {}) {
    super('pullQuote', {
      position: { col: 1, colSpan: 4, row: 0, rowSpan: 3, ...opts.position },
      style: {
        fontFamily: "'Playfair Display SC', serif",
        fontSize: 17,
        fontStyle: 'italic',
        fontWeight: 400,
        color: '#111',
        textAlign: 'left',
        lineHeight: 1.45,
        ...opts.style
      },
      content: {
        text: '"Important quote goes here"',
        attribution: '— Source',
        ...opts.content
      },
      ...opts
    });
  }
}
