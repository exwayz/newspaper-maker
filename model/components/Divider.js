import { ComponentBase } from '../ComponentBase.js';

export class Divider extends ComponentBase {
  constructor(opts = {}) {
    super('divider', {
      position: { col: 0, colSpan: 6, row: 0, rowSpan: 1, ...opts.position },
      style: {
        thickness: 1,
        color: '#000',
        lineStyle: 'solid',
        marginTop: 8,
        marginBottom: 8,
        ...opts.style
      },
      content: {},
      ...opts
    });
  }
}
