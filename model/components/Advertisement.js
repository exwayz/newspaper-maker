import { ComponentBase } from '../ComponentBase.js';

export class Advertisement extends ComponentBase {
  constructor(opts = {}) {
    super('advertisement', {
      position: { col: 4, colSpan: 2, row: 30, rowSpan: 8, ...opts.position },
      style: {
        border: '2px dashed #999',
        backgroundColor: '#fafafa',
        textAlign: 'center',
        fontFamily: 'sans-serif',
        fontSize: 12,
        color: '#999',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...opts.style
      },
      content: {
        label: 'ADVERTISEMENT',
        src: '',
        link: '',
        ...opts.content
      },
      ...opts
    });
  }
}
