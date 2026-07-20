export class HtmlExporter {
  export(documentModel, paperEngine) {
    const html = this.generate(documentModel, paperEngine);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const filename = documentModel.title.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.html';
    return { blob, filename };
  }

  generate(documentModel, paperEngine) {
    if (!documentModel.pages || documentModel.pages.length === 0) {
      return '<!DOCTYPE html><html><body>Empty document</body></html>';
    }

    const fonts = this._extractFonts(documentModel);
    const firstPage = documentModel.pages[0];
    const pageWidth = firstPage.width || 1160;
    const pageHeight = firstPage.height || 1560;

    let paperCss = '';
    let paperOverlayHtml = '';
    if (paperEngine) {
      paperCss = paperEngine.getExportCSS();
      paperOverlayHtml = paperEngine.getExportOverlayCSS();
    } else {
      paperCss = 'background-color: ' + (firstPage.backgroundColor || '#f4ebd2') + ';';
    }

    let pagesHtml = '';
    for (let pi = 0; pi < documentModel.pages.length; pi++) {
      const page = documentModel.pages[pi];
      const pullquotes = page.components.filter(c => c.type === 'pullQuote' && c.visible);
      const consumedPqIds = new Set();

      let componentsHtml = '';
      for (let ci = 0; ci < page.components.length; ci++) {
        const comp = page.components[ci];
        if (!comp.visible) continue;
        if (comp.type === 'pullQuote' && consumedPqIds.has(comp.id)) continue;
        componentsHtml += this._renderComponent(comp, page, pi, pullquotes, consumedPqIds);
      }

      pagesHtml += '  <div class="newspaper">\n' + componentsHtml + '  </div>\n';
    }

    return this._buildHtmlShell(documentModel.title, fonts, pagesHtml, paperCss, paperOverlayHtml, pageWidth, pageHeight);
  }

  _buildHtmlShell(title, fonts, pagesHtml, paperCss, paperOverlayHtml, pageWidth, pageHeight) {
    const SLASH = '/';
    let overlayStyle = '';
    if (paperOverlayHtml) {
      overlayStyle = '\n    .newspaper::before {\n      content: \'\';\n      position: absolute;\n      inset: 0;\n      pointer-events: none;\n      z-index: 1;\n    }';
    }

    let html = '<!DOCTYPE html>\n<html lang="en">\n<head>\n';
    html += '  <meta charset="UTF-8">\n';
    html += '  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n';
    html += '  <title>' + this._escapeHtml(title) + '</title>\n';
    html += fonts + '\n';
    html += '  <style>\n';
    html += '    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }\n';
    html += '    html, body { height: 100%; }\n';
    html += '    body {\n';
    html += '      background: #0a0a0a;\n';
    html += '      background-image: radial-gradient(circle at center, #2a2a2a 0%, #000 100%);\n';
    html += '      padding: 16px;\n';
    html += '      font-family: \'Libre Baskerville\', Georgia, serif;\n';
    html += '      color: #111;\n';
    html += '      -webkit-font-smoothing: antialiased;\n';
    html += '    }\n';
    html += '    .newspaper {\n';
    html += '      width: ' + pageWidth + 'px;\n';
    html += '      height: ' + pageHeight + 'px;\n';
    html += '      margin: 20px auto;\n';
    html += '      color: #111;\n';
    html += '      position: relative;\n';
    html += '      overflow: hidden;\n';
    html += '      box-shadow: 0 0 0 10px #111, 0 30px 70px rgba(0,0,0,.9);\n';
    html += '      border: 1px solid #000;\n';
    html += '      ' + paperCss + '\n';
    html += '    }\n';
    html += overlayStyle + '\n';
    html += '    .comp { position: absolute; }\n';
    html += '    .masthead { text-align: center; }\n';
    html += '    .masthead h1 {\n';
    html += '      font-family: \'Playfair Display SC\', serif; font-weight: 900;\n';
    html += '      line-height: 0.85; letter-spacing: 0.01em; color: #000; text-transform: uppercase;\n';
    html += '    }\n';
    html += '    .tagline {\n';
    html += '      font-family: \'Special Elite\', monospace;\n';
    html += '      letter-spacing: 0.2em; text-transform: uppercase; margin-top: 6px; color: #1a1a1a;\n';
    html += '    }\n';
    html += '    .headline {\n';
    html += '      font-family: \'Black Ops One\', Impact, sans-serif;\n';
    html += '      line-height: 0.82; text-transform: uppercase; color: #b80000;\n';
    html += '      overflow-wrap: break-word; word-break: break-word;\n';
    html += '    }\n';
    html += '    .subhead { font-weight: 700; font-style: italic; }\n';
    html += '    .hero { position: relative; overflow: hidden; background: #000; }\n';
    html += '    .hero img { width: 100%; height: 100%; display: block; object-fit: cover; }\n';
    html += '    .hero-caption {\n';
    html += '      position: absolute; bottom: 0; left: 0; right: 0;\n';
    html += '      background: #000; color: #f4ebd2; font-family: \'Special Elite\', monospace;\n';
    html += '      font-size: 0.68rem; letter-spacing: 0.12em; text-transform: uppercase;\n';
    html += '      padding: 6px 8px; text-align: center; border-top: 2px solid #b80000;\n';
    html += '    }\n';
    html += '    .article p {\n';
    html += '      font-size: 0.98rem; line-height: 1.68; text-align: justify; hyphens: auto; margin-bottom: 0.9em;\n';
    html += '    }\n';
    html += '    blockquote.pull-quote {\n';
    html += '      font-style: italic;\n';
    html += '      color: #8b0000; border-left: 3px solid #8b0000;\n';
    html += '      padding: 0.6rem 1rem; margin: 1.2em 0;\n';
    html += '    }\n';
    html += '    aside.sidebar {\n';
    html += '      background: rgba(0,0,0,0.04); border-left: 3px solid #8b0000; padding: 12px;\n';
    html += '      font-family: \'Libre Baskerville\', serif; font-size: 0.85rem; color: #333;\n';
    html += '    }\n';
    html += '    footer { text-align: center; font-family: \'Special Elite\', monospace; text-transform: uppercase; }\n';
    html += '    @media (max-width: 600px) {\n';
    html += '      body { padding: 8px; }\n';
    html += '      .newspaper { box-shadow: none; width: 100%; height: auto; }\n';
    html += '    }\n';
    html += '  ' + '<' + SLASH + 'style>\n';
    html += '<' + SLASH + 'head>\n<body>\n';
    html += pagesHtml;
    html += '<' + SLASH + 'body>\n<' + SLASH + 'html>';

    return html;
  }

  _renderComponent(comp, page, pageIndex, pullquotes, consumedPqIds) {
    const bounds = comp.getBounds(page);
    const s = comp.style;
    const c = comp.content;
    const pos = 'left:' + bounds.x + 'px;top:' + bounds.y + 'px;width:' + bounds.width + 'px;min-height:' + bounds.height + 'px;';

    switch (comp.type) {
      case 'masthead':
        return '<div class="comp" style="' + pos + 'z-index:2"><header class="masthead" style="text-align:' + s.textAlign + ';border-bottom:' + s.borderBottom + ';padding-bottom:' + s.paddingBottom + 'px;margin-bottom:' + s.marginBottom + 'px">\n' +
          '  <h1 style="font-family:' + s.titleFontFamily + ';font-weight:' + s.titleFontWeight + ';font-size:' + s.titleFontSize + 'px;line-height:' + s.titleLineHeight + ';letter-spacing:' + s.titleLetterSpacing + ';color:' + s.titleColor + '">' + this._escapeHtml(c.title || '') + '</h1>\n' +
          (c.tagline ? '  <p class="tagline" style="font-family:' + s.taglineFontFamily + ';font-size:' + s.taglineFontSize + 'px;letter-spacing:' + s.taglineLetterSpacing + 'em;color:' + s.taglineColor + '">' + this._escapeHtml(c.tagline) + '</p>' : '') +
          '</header></div>\n';

      case 'headline':
        return '<div class="comp" style="' + pos + 'z-index:2"><h2 class="headline" style="font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;font-weight:' + s.fontWeight + ';color:' + s.color + ';text-align:' + s.textAlign + ';line-height:' + s.lineHeight + ';letter-spacing:' + s.letterSpacing + 'px;text-transform:' + s.textTransform + ';text-shadow:' + s.textShadow + ';-webkit-text-stroke:' + s.WebkitTextStroke + ';margin-top:' + s.marginTop + 'px;margin-bottom:' + s.marginBottom + 'px">' + this._escapeHtml(c.text || '') + '</h2></div>\n';

      case 'subheadline':
        return '<div class="comp" style="' + pos + 'z-index:2"><h3 class="subhead" style="font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;font-weight:' + s.fontWeight + ';font-style:' + s.fontStyle + ';color:' + s.color + ';text-align:' + s.textAlign + ';line-height:' + s.lineHeight + ';border-bottom:' + s.borderBottom + ';padding-bottom:' + s.paddingBottom + 'px;margin-bottom:' + s.marginBottom + 'px">' + this._escapeHtml(c.text || '') + '</h3></div>\n';

      case 'imageFrame': {
        let inner = '';
        if (c.src) {
          inner = '<img src="' + c.src + '" alt="' + this._escapeHtml(c.alt || '') + '" style="filter:' + s.filter + ';object-fit:' + (s.objectFit || 'cover') + ';width:100%;height:100%">';
        } else {
          inner = '<div style="display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#222;color:#666;font-family:monospace;font-size:12px">No image</div>';
        }
        const caption = c.caption ? '<figcaption class="hero-caption">' + this._escapeHtml(c.caption) + '</figcaption>' : '';
        return '<div class="comp" style="' + pos + 'z-index:2"><figure class="hero" style="border:' + s.borderWidth + 'px solid ' + s.borderColor + ';background:' + s.backgroundColor + ';overflow:' + s.overflow + ';margin:0;height:100%">' + inner + caption + '</figure></div>\n';
      }

      case 'textFrame': {
        const paragraphs = (c.text || '').split(/\n\n+/).filter(Boolean);
        const dc = c.dropCap && c.dropCap.enabled ? c.dropCap : null;
        const pStyle = 'font-family:' + (s.fontFamily || "'Libre Baskerville', Georgia, serif") + ';font-size:' + (s.fontSize || 15) + 'px;line-height:' + (s.lineHeight || 1.68) + ';text-align:' + (s.textAlign || 'justify') + ';hyphens:' + (s.hyphens || 'auto') + ';margin-bottom:' + (s.marginBottom || '0.9em') + ';color:' + (s.color || '#111') + ';';

        const overlappingPq = this._findOverlappingPullquote(comp, page, pullquotes, consumedPqIds);
        let pqInsertIndex = -1;
        if (overlappingPq && paragraphs.length > 1) {
          const compStartRow = comp.position.row;
          const pqRelativeRow = overlappingPq.position.row - compStartRow;
          const ratio = Math.max(0, Math.min(1, pqRelativeRow / comp.position.rowSpan));
          pqInsertIndex = Math.max(1, Math.min(paragraphs.length - 1, Math.round(ratio * paragraphs.length)));
          consumedPqIds.add(overlappingPq.id);
        }

        let pHtml = '';
        for (let i = 0; i < paragraphs.length; i++) {
          if (i === pqInsertIndex) {
            pHtml += this._renderPullquoteInline(overlappingPq);
          }
          if (i === 0 && dc) {
            const firstLetter = paragraphs[i][0] || '';
            const rest = paragraphs[i].slice(1);
            const dcFont = dc.fontFamily || "'Playfair Display SC', serif";
            const dcSize = dc.fontSize || 60;
            const dcLH = dc.lineHeight != null ? dc.lineHeight : 0.72;
            const dcMR = dc.marginRight != null ? dc.marginRight : 4;
            const dcMT = dc.marginTop != null ? dc.marginTop : 2;
            const dcColor = dc.color || '#8b0000';
            pHtml += '<p style="' + pStyle + '"><span style="float:left;font-family:' + dcFont + ';font-size:' + dcSize + 'px;line-height:' + dcLH + ';margin-right:' + dcMR + 'px;margin-top:' + dcMT + 'px;color:' + dcColor + ';font-weight:900;text-shadow:1px 1px 0 #000">' + this._escapeHtml(firstLetter) + '</span>' + this._escapeHtml(rest) + '</p>\n';
          } else {
            pHtml += '<p style="' + pStyle + '">' + this._escapeHtml(paragraphs[i]) + '</p>\n';
          }
        }
        if (pqInsertIndex >= paragraphs.length) {
          pHtml += this._renderPullquoteInline(overlappingPq);
        }
        const borderRight = s.borderRight && s.borderRight !== 'none' ? 'border-right:' + s.borderRight + ';padding-right:' + s.paddingRight + 'px;' : '';
        return '<div class="comp" style="' + pos + 'z-index:2"><article class="article" style="' + borderRight + '">' + pHtml + '</article></div>\n';
      }

      case 'divider':
      case 'rule':
        return '<div class="comp" style="' + pos + 'z-index:2"><hr style="border:none;border-top:' + s.thickness + 'px ' + (s.lineStyle || 'solid') + ' ' + s.color + ';margin-top:' + (s.marginTop || 8) + 'px;margin-bottom:' + (s.marginBottom || 8) + 'px"></div>\n';

      case 'pullQuote':
        return '<div class="comp" style="' + pos + 'z-index:3"><blockquote class="pull-quote" style="font-family:' + (s.fontFamily || "'Playfair Display SC', serif") + ';font-size:' + (s.fontSize || 17) + 'px;font-weight:' + (s.fontWeight || 400) + ';font-style:' + (s.fontStyle || 'italic') + ';text-align:' + (s.textAlign || 'left') + ';line-height:1.45;color:' + (s.color || '#8b0000') + '">' + this._escapeHtml(c.text || '') + (c.attribution ? '<cite style="display:block;margin-top:8px;font-size:0.7em;font-style:normal;color:#888;font-family:\'Libre Baskerville\',serif">' + this._escapeHtml(c.attribution) + '</cite>' : '') + '</blockquote></div>\n';

      case 'sidebar':
        return '<div class="comp" style="' + pos + 'z-index:2"><aside class="sidebar" style="background-color:' + s.backgroundColor + ';border-left:' + s.borderLeft + ';padding:' + s.padding + 'px;font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;color:' + s.color + ';line-height:' + s.lineHeight + '">' +
          (c.title ? '<h5 style="font-weight:900;text-transform:uppercase;border-bottom:1px solid #000;padding-bottom:4px;margin-bottom:8px">' + this._escapeHtml(c.title) + '</h5>' : '') +
          '<p>' + this._escapeHtml(c.text || '') + '</p></aside></div>\n';

      case 'footer':
        return '<div class="comp" style="' + pos + 'z-index:2"><footer style="font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;letter-spacing:' + s.letterSpacing + 'em;text-transform:' + s.textTransform + ';border-top:' + s.borderTop + ';padding-top:' + s.paddingTop + 'px;text-align:' + s.textAlign + ';color:' + s.color + '">' + this._escapeHtml(c.text || '') + '</footer></div>\n';

      case 'caption':
        return '<div class="comp" style="' + pos + 'z-index:2"><figcaption style="font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;color:' + s.color + ';text-align:' + s.textAlign + ';letter-spacing:' + s.letterSpacing + 'em;line-height:' + s.lineHeight + '">' + this._escapeHtml(c.text || '') + '</figcaption></div>\n';

      case 'sectionLabel':
        return '<div class="comp" style="' + pos + 'z-index:2"><div style="font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;letter-spacing:' + s.letterSpacing + 'em;text-transform:' + s.textTransform + ';color:' + s.color + ';text-align:' + s.textAlign + ';font-weight:' + s.fontWeight + '">' + this._escapeHtml(c.text || '') + '</div></div>\n';

      case 'pageNumber': {
        const text = (c.format || '— {page} —').replace('{page}', String((pageIndex || 0) + 1));
        return '<div class="comp" style="' + pos + 'z-index:2"><div style="font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;text-align:' + s.textAlign + ';color:' + s.color + '">' + this._escapeHtml(text) + '</div></div>\n';
      }

      case 'advertisement':
        return '<div class="comp" style="' + pos + 'z-index:2"><div style="border:' + s.border + ';background-color:' + s.backgroundColor + ';text-align:' + s.textAlign + ';font-family:' + s.fontFamily + ';font-size:' + s.fontSize + 'px;color:' + s.color + ';display:flex;align-items:center;justify-content:center;width:100%;height:100%">' + this._escapeHtml(c.label || 'ADVERTISEMENT') + '</div></div>\n';

      default:
        return '<div class="comp" style="' + pos + 'z-index:2"><div style="background:#eee;border:1px dashed #999;color:#666;font-family:monospace;font-size:11px;text-align:center;padding:8px">[' + comp.type + ']</div></div>\n';
    }
  }

  _findOverlappingPullquote(textFrameComp, page, pullquotes, consumedPqIds) {
    if (!pullquotes || pullquotes.length === 0) return null;
    const tfColStart = textFrameComp.position.col;
    const tfColEnd = tfColStart + textFrameComp.position.colSpan;
    const tfRowStart = textFrameComp.position.row;
    const tfRowEnd = tfRowStart + textFrameComp.position.rowSpan;

    for (let i = 0; i < pullquotes.length; i++) {
      const pq = pullquotes[i];
      if (consumedPqIds.has(pq.id)) continue;
      const pqColStart = pq.position.col;
      const pqColEnd = pqColStart + pq.position.colSpan;
      const pqRowStart = pq.position.row;
      const pqRowEnd = pqRowStart + pq.position.rowSpan;
      const colOverlap = pqColStart < tfColEnd && pqColEnd > tfColStart;
      const rowOverlap = pqRowStart < tfRowEnd && pqRowEnd > tfRowStart;
      if (colOverlap && rowOverlap) return pq;
    }
    return null;
  }

  _renderPullquoteInline(pq) {
    if (!pq) return '';
    const s = pq.style;
    const c = pq.content;
    return '<blockquote class="pull-quote" style="font-family:' + (s.fontFamily || "'Playfair Display SC', serif") + ';font-size:' + (s.fontSize || 17) + 'px;font-weight:' + (s.fontWeight || 400) + ';font-style:' + (s.fontStyle || 'italic') + ';text-align:' + (s.textAlign || 'left') + ';line-height:1.45;color:' + (s.color || '#8b0000') + '">' + this._escapeHtml(c.text || '') + (c.attribution ? '<cite style="display:block;margin-top:8px;font-size:0.7em;font-style:normal;color:#888;font-family:\'Libre Baskerville\',serif">' + this._escapeHtml(c.attribution) + '</cite>' : '') + '</blockquote>\n';
  }

  _extractFonts(documentModel) {
    const url = 'https://fonts.googleapis.com/css2?family=Assistant:wght@400;700&family=Bebas+Neue&family=Archivo+Narrow:wght@400;700&family=Black+Ops+One&family=Bodoni+Moda:ital,wght@0,400;0,700;1,400&family=Cascadia+Code&family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Crimson+Pro:ital,wght@0,400;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Fira+Code:wght@400;700&family=Figtree:wght@400;700&family=GFS+Didot&family=IBM+Plex+Mono:wght@400;700&family=IBM+Plex+Sans:wght@400;700&family=IBM+Plex+Sans+Condensed:wght@400;700&family=JetBrains+Mono:wght@400;700&family=League+Gothic&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&family=Libre+Caslon+Display&family=Lora:ital,wght@0,400;0,700;1,400&family=Merriweather:ital,wght@0,400;0,700;1,400&family=News+Cycle&family=Newsreader:ital,wght@0,400;0,700;1,400&family=Noto+Sans:wght@400;700&family=Oswald:wght@400;700&family=Open+Sans:wght@400;700&family=PT+Serif:ital,wght@0,400;0,700;1,400&family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Playfair+Display+SC:wght@700;900&family=Prata&family=Public+Sans:wght@400;700&family=Roboto+Condensed:wght@400;700&family=Roboto+Mono:wght@400;700&family=Spectral:ital,wght@0,400;0,700;1,400&family=Source+Code+Pro:wght@400;700&family=Source+Sans+3:wght@400;700&family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&family=Special+Elite&family=Vidaloka&family=Vollkorn:ital,wght@0,400;0,700;1,400&family=Work+Sans:wght@400;700&display=swap';
    return '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
      '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
      '<link href="' + url + '" rel="stylesheet">';
  }

  _escapeHtml(str) {
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}