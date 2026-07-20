import { ComponentBase } from '../ComponentBase.js';

export class Footer extends ComponentBase {
  constructor(opts = {}) {
    super('footer', {
      position: { col: 0, colSpan: 6, row: 50, rowSpan: 2, ...opts.position },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 13.1,
        letterSpacing: 0.1,
        textTransform: 'uppercase',
        borderTop: '6px double #000',
        paddingTop: 12,
        textAlign: 'center',
        color: '#111',
        ...opts.style
      },
      content: { text: 'Footer text here', ...opts.content },
      ...opts
    });
  }
}
