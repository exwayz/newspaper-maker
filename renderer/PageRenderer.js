import { EventBus } from '../core/EventBus.js';

const RENDERERS = {};

function registerRenderer(type, renderFn) {
  RENDERERS[type] = renderFn;
}

function getRenderer(type) {
  return RENDERERS[type] || RENDERERS._generic;
}

registerRenderer('_generic', (comp, page) => {
  const div = document.createElement('div');
  div.textContent = `[${comp.type}]`;
  div.style.cssText = `
    display:flex;align-items:center;justify-content:center;
    background:#eee;border:1px dashed #999;color:#666;
    font-family:monospace;font-size:11px;text-align:center;
    padding:8px;
  `;
  return div;
});

registerRenderer('masthead', (comp, page) => {
  const header = document.createElement('header');
  header.classList.add('masthead');

  const h1 = document.createElement('h1');
  h1.textContent = comp.content.title || '';
  h1.style.cssText = `
    font-family:${comp.style.titleFontFamily};
    font-weight:${comp.style.titleFontWeight};
    font-size:${comp.style.titleFontSize}px;
    line-height:${comp.style.titleLineHeight};
    letter-spacing:${comp.style.titleLetterSpacing};
    color:${comp.style.titleColor};
    text-transform:uppercase;
  `;
  header.appendChild(h1);

  if (comp.content.tagline) {
    const tag = document.createElement('p');
    tag.classList.add('tagline');
    tag.textContent = comp.content.tagline;
    tag.style.cssText = `
      font-family:${comp.style.taglineFontFamily};
      font-size:${comp.style.taglineFontSize}px;
      letter-spacing:${comp.style.taglineLetterSpacing}em;
      color:${comp.style.taglineColor};
      text-transform:uppercase;
      margin-top:6px;
    `;
    header.appendChild(tag);
  }

  header.style.cssText += `
    text-align:${comp.style.textAlign};
    border-bottom:${comp.style.borderBottom};
    padding-bottom:${comp.style.paddingBottom}px;
    margin-bottom:${comp.style.marginBottom}px;
  `;
  return header;
});

registerRenderer('headline', (comp, page) => {
  const h2 = document.createElement('h2');
  h2.classList.add('headline');
  h2.textContent = comp.content.text || '';
  h2.style.cssText = `
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    font-weight:${comp.style.fontWeight};
    color:${comp.style.color};
    text-align:${comp.style.textAlign};
    line-height:${comp.style.lineHeight};
    letter-spacing:${comp.style.letterSpacing}px;
    text-transform:${comp.style.textTransform};
    text-shadow:${comp.style.textShadow};
    -webkit-text-stroke:${comp.style.WebkitTextStroke};
    margin-top:${comp.style.marginTop}px;
    margin-bottom:${comp.style.marginBottom}px;
    overflow-wrap:break-word;
    word-break:break-word;
  `;
  return h2;
});

registerRenderer('subheadline', (comp, page) => {
  const h3 = document.createElement('h3');
  h3.classList.add('subhead');
  h3.textContent = comp.content.text || '';
  h3.style.cssText = `
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    font-weight:${comp.style.fontWeight};
    font-style:${comp.style.fontStyle};
    color:${comp.style.color};
    text-align:${comp.style.textAlign};
    line-height:${comp.style.lineHeight};
    border-bottom:${comp.style.borderBottom};
    padding-bottom:${comp.style.paddingBottom}px;
    margin-bottom:${comp.style.marginBottom}px;
  `;
  return h3;
});

registerRenderer('textFrame', (comp, page) => {
  const article = document.createElement('article');
  article.classList.add('article');

  const text = comp.content.text || '';
  const paragraphs = text.split(/\n\n+/).filter(Boolean);

  for (let i = 0; i < paragraphs.length; i++) {
    const p = document.createElement('p');
    const pStyle = `
      font-family:${comp.style.fontFamily};
      font-size:${comp.style.fontSize}px;
      line-height:${comp.style.lineHeight};
      text-align:${comp.style.textAlign};
      hyphens:${comp.style.hyphens};
      margin-bottom:${comp.style.marginBottom};
      color:${comp.style.color || '#111'};
    `;

    if (i === 0 && comp.content.dropCap?.enabled) {
      const dc = comp.content.dropCap || {};
      p.style.cssText = pStyle;
      p.classList.add('has-dropcap');

      const firstLetter = paragraphs[i][0] || '';
      const rest = paragraphs[i].slice(1);
      const span = document.createElement('span');
      span.classList.add('dropcap');
      span.textContent = firstLetter;
      span.style.cssText = `
        float:left;
        font-family:${dc.fontFamily || "'Playfair Display SC', serif"};
        font-size:${dc.fontSize || 60}px;
        line-height:${dc.lineHeight ?? 0.72};
        margin-right:${dc.marginRight ?? 4}px;
        margin-top:${dc.marginTop ?? 2}px;
        color:${dc.color || '#8b0000'};
        font-weight:900;
        text-shadow:1px 1px 0 #000;
      `;
      p.appendChild(span);
      p.appendChild(document.createTextNode(rest));
    } else {
      p.style.cssText = pStyle;
      p.textContent = paragraphs[i];
    }
    article.appendChild(p);
  }

  if (comp.content.author) {
    const author = document.createElement('p');
    author.classList.add('author');
    author.textContent = comp.content.author;
    author.style.cssText = `
      font-style:italic;font-size:${comp.style.fontSize - 2}px;
      margin-top:8px;
    `;
    article.appendChild(author);
  }

  article.style.cssText = `
    border-right:${comp.style.borderRight};
    padding-right:${comp.style.paddingRight}px;
  `;
  return article;
});

registerRenderer('imageFrame', (comp, page) => {
  const figure = document.createElement('figure');
  figure.classList.add('hero');

  if (comp.content.src) {
    const img = document.createElement('img');
    img.src = comp.content.src;
    img.alt = comp.content.alt || '';
    img.style.cssText = `
      width:100%;height:100%;object-fit:${comp.style.objectFit};
      filter:${comp.style.filter};
    `;
    figure.appendChild(img);
  } else {
    figure.style.cssText += `
      display:flex;align-items:center;justify-content:center;
      background:#222;color:#666;font-family:monospace;font-size:12px;
    `;
    figure.textContent = 'No image — drop or paste one here';
  }

  figure.style.cssText = `
    border:${comp.style.borderWidth}px solid ${comp.style.borderColor};
    background:${comp.style.backgroundColor};
    overflow:${comp.style.overflow};
    margin:0;
    position:relative;
  `;

  if (comp.content.caption) {
    const cap = document.createElement('figcaption');
    cap.classList.add('hero-caption');
    cap.textContent = comp.content.caption;
    const cs = comp.content.captionStyle || {};
    cap.style.cssText = `
      position:absolute;bottom:0;left:0;right:0;
      font-family:${cs.fontFamily || 'monospace'};
      font-size:${cs.fontSize || 11}px;
      color:${cs.color || '#f4ebd2'};
      background:${cs.backgroundColor || '#000'};
      text-align:${cs.textAlign || 'center'};
      letter-spacing:${cs.letterSpacing || 0.12}em;
      text-transform:${cs.textTransform || 'uppercase'};
      border-top:${cs.borderTop || '2px solid #8b0000'};
      padding:${cs.padding || '6px 8px'};
    `;
    figure.appendChild(cap);
  }

  return figure;
});

registerRenderer('divider', (comp, page) => {
  const hr = document.createElement('hr');
  hr.style.cssText = `
    border:none;
    border-top:${comp.style.thickness}px ${comp.style.lineStyle} ${comp.style.color};
    margin-top:${comp.style.marginTop}px;
    margin-bottom:${comp.style.marginBottom}px;
  `;
  return hr;
});

registerRenderer('rule', (comp, page) => {
  const hr = document.createElement('hr');
  hr.style.cssText = `
    border:none;
    border-top:${comp.style.thickness}px ${comp.style.lineStyle} ${comp.style.color};
    margin-top:${comp.style.marginTop}px;
    margin-bottom:${comp.style.marginBottom}px;
  `;
  return hr;
});

registerRenderer('pullQuote', (comp, page) => {
  const bq = document.createElement('blockquote');
  bq.classList.add('pull-quote');
  const textNode = document.createTextNode(comp.content.text || '');
  bq.appendChild(textNode);
  bq.style.cssText = `
    border-left:3px solid ${comp.style.color || '#111'};
    padding-left:1rem;
    margin:1rem 0;
    font-family:'Playfair Display SC',serif;
    font-style:italic;
    font-size:${comp.style.fontSize}px;
    font-weight:${comp.style.fontWeight || 400};
    color:${comp.style.color || '#111'};
    text-align:left;
    line-height:1.45;
  `;
  if (comp.content.attribution) {
    const attr = document.createElement('cite');
    attr.textContent = comp.content.attribution;
    attr.style.cssText = 'display:block;margin-top:8px;font-size:0.7em;font-style:normal;color:#888;font-family:"Libre Baskerville",serif;';
    bq.appendChild(attr);
  }
  return bq;
});

registerRenderer('sidebar', (comp, page) => {
  const aside = document.createElement('aside');
  aside.classList.add('sidebar');
  const ts = comp.content.titleStyle || {};
  if (comp.content.title) {
    const title = document.createElement('h5');
    title.textContent = comp.content.title;
    title.style.cssText = `
      font-family:${ts.fontFamily || 'serif'};
      font-size:${ts.fontSize || 14}px;
      font-weight:${ts.fontWeight || 900};
      text-transform:${ts.textTransform || 'uppercase'};
      margin-bottom:${ts.marginBottom || 8}px;
      border-bottom:${ts.borderBottom || '1px solid #000'};
      padding-bottom:${ts.paddingBottom || 4}px;
    `;
    aside.appendChild(title);
  }
  const p = document.createElement('p');
  p.textContent = comp.content.text || '';
  aside.appendChild(p);
  aside.style.cssText = `
    background-color:${comp.style.backgroundColor};
    border-left:${comp.style.borderLeft};
    padding:${comp.style.padding}px;
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    color:${comp.style.color};
    line-height:${comp.style.lineHeight};
  `;
  return aside;
});

registerRenderer('caption', (comp, page) => {
  const figcap = document.createElement('figcaption');
  figcap.textContent = comp.content.text || '';
  figcap.style.cssText = `
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    color:${comp.style.color};
    text-align:${comp.style.textAlign};
    letter-spacing:${comp.style.letterSpacing}em;
    line-height:${comp.style.lineHeight};
  `;
  return figcap;
});

registerRenderer('footer', (comp, page) => {
  const footer = document.createElement('footer');
  footer.classList.add('newspaper-footer');
  footer.textContent = comp.content.text || '';
  footer.style.cssText = `
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    letter-spacing:${comp.style.letterSpacing}em;
    text-transform:${comp.style.textTransform};
    border-top:${comp.style.borderTop};
    padding-top:${comp.style.paddingTop}px;
    text-align:${comp.style.textAlign};
    color:${comp.style.color};
  `;
  return footer;
});

registerRenderer('pageNumber', (comp, page, pageIndex) => {
  const div = document.createElement('div');
  div.classList.add('page-number');
  const text = (comp.content.format || '— {page} —').replace('{page}', String((pageIndex || 0) + 1));
  div.textContent = text;
  div.style.cssText = `
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    text-align:${comp.style.textAlign};
    color:${comp.style.color};
  `;
  return div;
});

registerRenderer('sectionLabel', (comp, page) => {
  const div = document.createElement('div');
  div.classList.add('section-label');
  div.textContent = comp.content.text || '';
  div.style.cssText = `
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    letter-spacing:${comp.style.letterSpacing}em;
    text-transform:${comp.style.textTransform};
    color:${comp.style.color};
    text-align:${comp.style.textAlign};
    font-weight:${comp.style.fontWeight};
  `;
  return div;
});

registerRenderer('advertisement', (comp, page) => {
  const div = document.createElement('div');
  div.classList.add('advertisement');
  div.textContent = comp.content.label || 'ADVERTISEMENT';
  div.style.cssText = `
    border:${comp.style.border};
    background-color:${comp.style.backgroundColor};
    text-align:${comp.style.textAlign};
    font-family:${comp.style.fontFamily};
    font-size:${comp.style.fontSize}px;
    color:${comp.style.color};
    display:flex;align-items:center;justify-content:center;
  `;
  return div;
});

export { registerRenderer, getRenderer, RENDERERS };
