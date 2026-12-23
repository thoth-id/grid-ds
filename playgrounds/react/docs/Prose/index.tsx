import { apiPart } from '../../src/page'
import ArticlePage from '../../../examples/prose/article_page'
import articlePageRust from '../../../examples/prose/article_page.rs?raw'
import articlePageTsx from '../../../examples/prose/article_page.tsx?raw'
import InAChatBubble from '../../../examples/prose/in_a_chat_bubble'
import inAChatBubbleRust from '../../../examples/prose/in_a_chat_bubble.rs?raw'
import inAChatBubbleTsx from '../../../examples/prose/in_a_chat_bubble.tsx?raw'
import TableAndCode from '../../../examples/prose/table_and_code'
import tableAndCodeRust from '../../../examples/prose/table_and_code.rs?raw'
import tableAndCodeTsx from '../../../examples/prose/table_and_code.tsx?raw'
import WeeklySummary from '../../../examples/prose/weekly_summary'
import weeklySummaryRust from '../../../examples/prose/weekly_summary.rs?raw'
import weeklySummaryTsx from '../../../examples/prose/weekly_summary.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { ProseProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<ProseProps>('Prose', [
      { name: 'children', text: 'The rendered elements.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      {
        name: 'dangerouslySetInnerHTML',
        text: 'An HTML string you trust or have sanitized.',
        types: ['{ __html: string }']
      },
      { def: "'md'", name: 'size', text: 'Steps the text and the gap down or up.', types: ["'sm'", "'md'", "'lg'"] }
    ], 'Other attributes of the div pass through. A wide table needs a wrapper with the gds-scroll class.')
  ],
  donts: ['Use it for UI text. Use the Typography classes or components.'],
  dos: ['Sanitize HTML you did not write before passing it in.'],
  examples: [
    {
      title: 'Weekly summary',
      code: { rust: weeklySummaryRust, tsx: weeklySummaryTsx },
      component: WeeklySummary,
      text: 'Headings, paragraphs, nested lists and a quote, at the default size.'
    },
    {
      title: 'In a chat bubble',
      code: { rust: inAChatBubbleRust, tsx: inAChatBubbleTsx },
      component: InAChatBubble,
      text: 'The sm size is for chat bubbles and side panels.'
    },
    {
      title: 'Table and code',
      code: { rust: tableAndCodeRust, tsx: tableAndCodeTsx },
      component: TableAndCode,
      text: 'Tables, rules and a CodeBlock, which keeps its own look.'
    },
    {
      title: 'Article page',
      code: { rust: articlePageRust, tsx: articlePageTsx },
      component: ArticlePage,
      text: 'The lg size is for article pages.'
    }
  ],
  instead: [
    { name: 'Typography', text: 'UI text and one-off headings.' },
    { name: 'CodeBlock', text: 'Code on its own, with a Copy button.' },
    { name: 'DataList', text: 'The fields of one record.' },
    { name: 'Table', text: 'Records to sort or select.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the links.' },
    { keys: ['Enter'], text: 'Opens the focused link.' }
  ],
  playground,
  summary: 'Styles rich text that the app renders from markdown, a CMS or MDX.'
}

export default page
