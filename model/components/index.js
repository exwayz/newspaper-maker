import { Headline } from './Headline.js';
import { Subheadline } from './Subheadline.js';
import { TextFrame } from './TextFrame.js';
import { ImageFrame } from './ImageFrame.js';
import { Caption } from './Caption.js';
import { Divider } from './Divider.js';
import { Rule } from './Rule.js';
import { PullQuote } from './PullQuote.js';
import { Sidebar } from './Sidebar.js';
import { Masthead } from './Masthead.js';
import { Footer } from './Footer.js';
import { Advertisement } from './Advertisement.js';
import { PageNumber } from './PageNumber.js';
import { SectionLabel } from './SectionLabel.js';

export const COMPONENT_TYPES = {
  headline: Headline,
  subheadline: Subheadline,
  textFrame: TextFrame,
  imageFrame: ImageFrame,
  caption: Caption,
  divider: Divider,
  rule: Rule,
  pullQuote: PullQuote,
  sidebar: Sidebar,
  masthead: Masthead,
  footer: Footer,
  advertisement: Advertisement,
  pageNumber: PageNumber,
  sectionLabel: SectionLabel
};

export function createComponent(type, opts = {}) {
  const Cls = COMPONENT_TYPES[type];
  if (!Cls) throw new Error(`Unknown component type: ${type}`);
  return new Cls(opts);
}

export function createComponentFromJSON(json) {
  const Cls = COMPONENT_TYPES[json.type];
  if (!Cls) throw new Error(`Unknown component type: ${json.type}`);
  return new Cls(json);
}

export { Headline, Subheadline, TextFrame, ImageFrame, Caption, Divider, Rule, PullQuote, Sidebar, Masthead, Footer, Advertisement, PageNumber, SectionLabel };
