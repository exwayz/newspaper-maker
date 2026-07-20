import { ComponentBase } from '../ComponentBase.js';

export class Headline extends ComponentBase {
  constructor(opts = {}) {
    super('headline', {
      position: { col: 0, colSpan: 6, row: 0, rowSpan: 4, ...opts.position },
      style: {
        fontFamily: "'Black Ops One', Impact, sans-serif",
        fontSize: 72,
        fontWeight: 900,
        color: '#b80000',
        textAlign: 'center',
        lineHeight: 0.82,
        letterSpacing: 0.5,
        textTransform: 'uppercase',
        textShadow: '3px 3px 0 #000',
        WebkitTextStroke: '1.2px #000',
        marginTop: 20,
        marginBottom: 10,
        padding: 0,
        ...opts.style
      },
      content: { text: 'HEADLINE TEXT', ...opts.content },
      ...opts
    });
  }
}
