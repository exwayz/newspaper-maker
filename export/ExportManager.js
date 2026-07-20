import { EventBus } from '../core/EventBus.js';
import { HtmlExporter } from './HtmlExporter.js';
import { JsonExporter } from './JsonExporter.js';
import { FileAdapter } from '../storage/FileAdapter.js';

export class ExportManager {
  constructor(documentModel, paperEngine) {
    this.document = documentModel;
    this.paperEngine = paperEngine || null;
    this.htmlExporter = new HtmlExporter();
    this.jsonExporter = new JsonExporter();
    this.fileAdapter = new FileAdapter();
    this._bindEvents();
  }

  setPaperEngine(paperEngine) {
    this.paperEngine = paperEngine;
  }

  _bindEvents() {
    EventBus.on('export:request', ({ format }) => this.export(format));
    EventBus.on('model:loaded', ({ document }) => {
      this.document = document;
    });
  }

  export(format) {
    let result;
    switch (format) {
      case 'html':
        result = this.htmlExporter.export(this.document, this.paperEngine);
        break;
      case 'json':
        result = this.jsonExporter.export(this.document);
        break;
      case 'png':
        this._exportPng();
        return;
      case 'pdf':
        this._exportPdf();
        return;
      default:
        EventBus.emit('toast:show', { message: 'Unsupported format: ' + format, type: 'error' });
        return;
    }

    if (result) {
      this.fileAdapter.download(result.blob, result.filename);
      EventBus.emit('toast:show', { message: 'Exported as ' + format.toUpperCase(), type: 'success' });
    }
  }

  _exportPng() {
    EventBus.emit('toast:show', { message: 'Rendering PNG...', type: 'info' });

    const html = this.htmlExporter.generate(this.document, this.paperEngine);
    const pageIndex = this.document.currentPageIndex || 0;
    const page = this.document.getCurrentPage();
    if (!page) {
      EventBus.emit('toast:show', { message: 'No page to export', type: 'error' });
      return;
    }

    const pageWidth = page.width || 1160;
    const pageHeight = page.height || 1560;
    const scale = 2;

    const cleanHtml = html
      .replace(/<link[^>]*>/g, '')
      .replace(/@import[^;]+;/g, '');
    const container = document.createElement('div');
    container.style.cssText = 'position:fixed;left:-9999px;top:0;overflow:hidden';
    container.innerHTML = cleanHtml;
    document.body.appendChild(container);

    const newspaper = container.querySelectorAll('.newspaper')[pageIndex];
    if (!newspaper) {
      document.body.removeChild(container);
      EventBus.emit('toast:show', { message: 'Page element not found', type: 'error' });
      return;
    }

    document.fonts.ready.then(() => {
      setTimeout(() => {
        try {
          const serializer = new XMLSerializer();
          const xhtml = serializer.serializeToString(newspaper);
          const svgString = '<svg xmlns="http://www.w3.org/2000/svg" width="' + pageWidth + '" height="' + pageHeight + '">' +
            '<foreignObject width="' + pageWidth + '" height="' + pageHeight + '">' +
            xhtml +
            '</foreignObject></svg>';

          const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
          const svgUrl = URL.createObjectURL(svgBlob);
          const img = new Image();

          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = pageWidth * scale;
            canvas.height = pageHeight * scale;
            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0, pageWidth, pageHeight);
            URL.revokeObjectURL(svgUrl);
            document.body.removeChild(container);

            canvas.toBlob((blob) => {
              if (blob) {
                const title = this.document.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
                const filename = title + '_page' + (pageIndex + 1) + '.png';
                this.fileAdapter.download(blob, filename);
                EventBus.emit('toast:show', { message: 'Exported page ' + (pageIndex + 1) + ' as PNG', type: 'success' });
              }
            }, 'image/png');
          };

          img.onerror = () => {
            URL.revokeObjectURL(svgUrl);
            document.body.removeChild(container);
            EventBus.emit('toast:show', { message: 'PNG render failed', type: 'error' });
          };

          img.src = svgUrl;
        } catch (e) {
          document.body.removeChild(container);
          EventBus.emit('toast:show', { message: 'PNG render failed: ' + e.message, type: 'error' });
        }
      }, 300);
    });
  }

  _exportPdf() {
    EventBus.emit('toast:show', { message: 'Generating PDF... opening print dialog', type: 'info' });

    const html = this.htmlExporter.generate(this.document, this.paperEngine);

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;left:-9999px;top:0;width:0;height:0;border:none';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument || iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();

    const checkReady = () => {
      if (doc.readyState === 'complete' || doc.readyState === 'interactive') {
        setTimeout(() => {
          try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          } catch (e) {
            const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
            window.open(url, '_blank');
            setTimeout(() => URL.revokeObjectURL(url), 5000);
          }
          setTimeout(() => document.body.removeChild(iframe), 1000);
        }, 500);
      } else {
        setTimeout(checkReady, 100);
      }
    };
    checkReady();
  }
}