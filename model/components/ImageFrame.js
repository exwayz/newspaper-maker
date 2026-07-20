import { ComponentBase } from '../ComponentBase.js';

export class ImageFrame extends ComponentBase {
  constructor(opts = {}) {
    super('imageFrame', {
      position: { col: 0, colSpan: 6, row: 6, rowSpan: 12, ...opts.position },
      style: {
        borderWidth: 4,
        borderColor: '#000',
        borderStyle: 'solid',
        opacity: 1,
        filter: 'contrast(1.2) brightness(0.92) saturate(1.1)',
        objectFit: 'cover',
        backgroundColor: '#000',
        overflow: 'hidden',
        ...opts.style
      },
      content: {
        src: '',
        alt: '',
        caption: '',
        captionStyle: {
          fontFamily: "'Special Elite', monospace",
          fontSize: 10.9,
          color: '#f4ebd2',
          backgroundColor: '#000',
          textAlign: 'center',
          letterSpacing: 0.12,
          textTransform: 'uppercase',
          borderTop: '2px solid #8b0000',
          padding: '6px 8px'
        },
        ...opts.content
      },
      ...opts
    });
  }
}
