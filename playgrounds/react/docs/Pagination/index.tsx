import { apiPart } from '../../src/page'
import FewPages from '../../../examples/pagination/few_pages'
import fewPagesRust from '../../../examples/pagination/few_pages.rs?raw'
import fewPagesTsx from '../../../examples/pagination/few_pages.tsx?raw'
import LongRange from '../../../examples/pagination/long_range'
import longRangeRust from '../../../examples/pagination/long_range.rs?raw'
import longRangeTsx from '../../../examples/pagination/long_range.tsx?raw'
import { playground } from './playground'
import UnderATable from '../../../examples/pagination/under_a_table'
import underATableRust from '../../../examples/pagination/under_a_table.rs?raw'
import underATableTsx from '../../../examples/pagination/under_a_table.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { PaginationProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<PaginationProps>('Pagination', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { def: '1', name: 'defaultPage', text: 'The page at first, counted from 1.', types: ['number'] },
      { name: 'label', text: 'Names the navigation. Defaults to the built-in text.', types: ['string'] },
      { name: 'nextLabel', text: 'Name of the next button for screen readers.', types: ['string'] },
      { name: 'page', text: 'Controlled page.', types: ['number'] },
      { name: 'pageCount', required: true, text: 'How many pages there are.', types: ['number'] },
      { name: 'previousLabel', text: 'Name of the previous button for screen readers.', types: ['string'] },
      { name: 'onPageChange', text: 'Runs when the user picks another page.', types: ['(page: number) => void'] }
    ])
  ],
  donts: ['Use it for feeds. Load more as people scroll.'],
  dos: ['Put it under the table it controls, aligned right.'],
  examples: [
    {
      title: 'Few pages',
      code: { rust: fewPagesRust, tsx: fewPagesTsx },
      component: FewPages,
      text: 'Up to seven pages are all shown.'
    },
    {
      title: 'Long range',
      code: { rust: longRangeRust, tsx: longRangeTsx },
      component: LongRange,
      text: 'With more than seven, the range collapses around the current page.'
    },
    {
      title: 'Under a table',
      code: { rust: underATableRust, tsx: underATableTsx },
      component: UnderATable,
      text: 'Keep the page in your app and slice the rows.'
    }
  ],
  instead: [
    { name: 'Table', text: 'Thousands of rows that scroll, with virtual rows.' },
    { name: 'List', text: 'Rows on a phone, loaded as people scroll.' },
    { name: 'Stepper', text: 'Steps of a flow.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next button. Disabled ones are skipped.' },
    { keys: ['Enter', 'Space'], text: 'Opens the focused page.' }
  ],
  playground,
  summary: 'Joined page buttons with previous and next. Long ranges collapse with an ellipsis.'
}

export default page
