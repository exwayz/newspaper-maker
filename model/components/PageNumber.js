import { ComponentBase } from '../ComponentBase.js';

export class PageNumber extends ComponentBase {
  constructor(opts = {}) {
    super('pageNumber', {
      position: { col: 0, colSpan: 6, row: 52, rowSpan: 1, ...opts.position },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 11,
        textAlign: 'center',
        color: '#666',
        ...opts.style
      },
      content: { format: '— {page} —', ...opts.content },
      ...opts
    });
  }
}
