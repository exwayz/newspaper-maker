import { ComponentBase } from '../ComponentBase.js';

export class SectionLabel extends ComponentBase {
  constructor(opts = {}) {
    super('sectionLabel', {
      position: { col: 0, colSpan: 6, row: 5, rowSpan: 1, ...opts.position },
      style: {
        fontFamily: "'Special Elite', monospace",
        fontSize: 11,
        letterSpacing: 0.08,
        textTransform: 'uppercase',
        color: '#8b0000',
        textAlign: 'center',
        fontWeight: 700,
        ...opts.style
      },
      content: { text: 'SECTION', ...opts.content },
      ...opts
    });
  }
}
