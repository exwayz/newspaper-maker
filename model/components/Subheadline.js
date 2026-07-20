import { ComponentBase } from '../ComponentBase.js';

export class Subheadline extends ComponentBase {
  constructor(opts = {}) {
    super('subheadline', {
      position: { col: 0, colSpan: 6, row: 4, rowSpan: 2, ...opts.position },
      style: {
        fontFamily: "'Libre Baskerville', Georgia, serif",
        fontSize: 21,
        fontWeight: 700,
        fontStyle: 'italic',
        color: '#111',
        textAlign: 'center',
        lineHeight: 1.3,
        borderBottom: '4px double #000',
        paddingBottom: 14,
        marginBottom: 16,
        ...opts.style
      },
      content: { text: 'Subheadline text here', ...opts.content },
      ...opts
    });
  }
}
