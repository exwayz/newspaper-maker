import { ComponentBase } from '../ComponentBase.js';

export class Caption extends ComponentBase {
  constructor(opts = {}) {
    super('caption', {
      position: { col: 0, colSpan: 2, row: 18, rowSpan: 2, ...opts.position },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 10.9,
        color: '#555',
        textAlign: 'left',
        letterSpacing: 0.06,
        lineHeight: 1.4,
        ...opts.style
      },
      content: { text: 'Image caption goes here.', ...opts.content },
      ...opts
    });
  }
}
