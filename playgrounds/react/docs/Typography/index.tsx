import { apiPart } from '../../src/page'
import DisplayForSites from '../../../examples/typography/display_for_sites'
import displayForSitesRust from '../../../examples/typography/display_for_sites.rs?raw'
import displayForSitesTsx from '../../../examples/typography/display_for_sites.tsx?raw'
import HeadingsAndText from '../../../examples/typography/headings_and_text'
import headingsAndTextRust from '../../../examples/typography/headings_and_text.rs?raw'
import headingsAndTextTsx from '../../../examples/typography/headings_and_text.tsx?raw'
import InlineStyles from '../../../examples/typography/inline_styles'
import inlineStylesRust from '../../../examples/typography/inline_styles.rs?raw'
import inlineStylesTsx from '../../../examples/typography/inline_styles.tsx?raw'
import QuoteAndCodeBlock from '../../../examples/typography/quote_and_code_block'
import quoteAndCodeBlockRust from '../../../examples/typography/quote_and_code_block.rs?raw'
import quoteAndCodeBlockTsx from '../../../examples/typography/quote_and_code_block.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'

type TextClass =
  | 'gds-display'
  | 'gds-lead'
  | 'gds-h1'
  | 'gds-h2'
  | 'gds-h3'
  | 'gds-text'
  | 'gds-muted'
  | 'gds-link'
  | 'gds-code'
  | 'gds-kbd'
  | 'gds-quote'
  | 'gds-pre'
  | 'gds-tnum'
  | 'gds-mono'
  | 'gds-scroll'

const page: PageDoc = {
  api: [
    apiPart<Record<TextClass, string>>('Classes', [
      { name: 'gds-display', text: 'Very large heading, for sites only.', types: ['h1'] },
      { name: 'gds-lead', text: 'Larger muted text under a site heading.', types: ['p'] },
      { name: 'gds-h1', text: 'Page title.', types: ['h1'] },
      { name: 'gds-h2', text: 'Section title.', types: ['h2'] },
      { name: 'gds-h3', text: 'Title of a block.', types: ['h3'] },
      { name: 'gds-text', text: 'Body text, at the size of the density.', types: ['p'] },
      { name: 'gds-muted', text: 'Secondary colour.', types: ['any'] },
      { name: 'gds-link', text: 'Underlined link that darkens on hover.', types: ['a'] },
      { name: 'gds-code', text: 'Code in a line of text.', types: ['code'] },
      { name: 'gds-kbd', text: 'One key.', types: ['kbd'] },
      { name: 'gds-quote', text: 'Quoted passage.', types: ['blockquote'] },
      { name: 'gds-pre', text: 'Block of code.', types: ['pre'] },
      { name: 'gds-tnum', text: 'Figures of one width, for columns of numbers.', types: ['any'] },
      { name: 'gds-mono', text: 'IBM Plex Mono.', types: ['any'] },
      { name: 'gds-scroll', text: 'Thin scrollbars.', types: ['div'] }
    ], 'CSS classes, not components: add them with className.')
  ],
  donts: ['Use colour or italics for emphasis in headings.'],
  dos: ['Use one h1 per page.'],
  examples: [
    {
      title: 'Headings and text',
      code: { rust: headingsAndTextRust, tsx: headingsAndTextTsx },
      component: HeadingsAndText,
      text: 'Three heading levels, body text and muted text.'
    },
    {
      title: 'Inline styles',
      code: { rust: inlineStylesRust, tsx: inlineStylesTsx },
      component: InlineStyles,
      text: 'A link, code and keys inside a sentence.'
    },
    {
      title: 'Quote and code block',
      code: { rust: quoteAndCodeBlockRust, tsx: quoteAndCodeBlockTsx },
      component: QuoteAndCodeBlock,
      text: 'A quoted passage and a block of code.'
    },
    {
      title: 'Display for sites',
      code: { rust: displayForSitesRust, tsx: displayForSitesTsx },
      component: DisplayForSites,
      text: 'The largest heading, for site pages only.'
    }
  ],
  instead: [
    { name: 'Prose', text: 'Rich text from markdown or a CMS.' },
    { name: 'CodeBlock', text: 'Code with a Copy button.' },
    { name: 'PageHeader', text: 'The title of a page with its actions.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the links.' },
    { keys: ['Enter'], text: 'Opens the focused link.' }
  ],
  playground,
  summary: 'Text styles for headings, body text, links, code, keys and quotes.'
}

export default page
