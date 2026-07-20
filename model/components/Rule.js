import { ComponentBase } from '../ComponentBase.js';

export class Rule extends ComponentBase {
  constructor(opts = {}) {
    super('rule', {
      position: { col: 0, colSpan: 6, row: 0, rowSpan: 1, ...opts.position },
      style: {
        thickness: 5,
        color: '#000',
        lineStyle: 'double',
        marginTop: 18,
        marginBottom: 18,
        ...opts.style
      },
      content: {},
      ...opts
    });
  }
}
