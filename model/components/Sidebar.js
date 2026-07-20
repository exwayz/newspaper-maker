import { ComponentBase } from '../ComponentBase.js';

export class Sidebar extends ComponentBase {
  constructor(opts = {}) {
    super('sidebar', {
      position: { col: 4, colSpan: 2, row: 8, rowSpan: 12, ...opts.position },
      style: {
        backgroundColor: 'rgba(0,0,0,0.04)',
        borderLeft: '3px solid #8b0000',
        padding: 12,
        fontFamily: "'Libre Baskerville', serif",
        fontSize: 13,
        color: '#333',
        lineHeight: 1.5,
        ...opts.style
      },
      content: {
        title: 'Sidebar Title',
        text: 'Sidebar content goes here.',
        titleStyle: {
          fontFamily: "'Playfair Display SC', serif",
          fontSize: 14,
          fontWeight: 900,
          textTransform: 'uppercase',
          marginBottom: 8,
          borderBottom: '1px solid #000',
          paddingBottom: 4
        },
        ...opts.content
      },
      ...opts
    });
  }
}
