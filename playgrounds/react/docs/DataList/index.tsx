import { apiPart } from '../../src/page'
import ARecord from '../../../examples/data_list/a_record'
import aRecordRust from '../../../examples/data_list/a_record.rs?raw'
import aRecordTsx from '../../../examples/data_list/a_record.tsx?raw'
import BadgesAndFigures from '../../../examples/data_list/badges_and_figures'
import badgesAndFiguresRust from '../../../examples/data_list/badges_and_figures.rs?raw'
import badgesAndFiguresTsx from '../../../examples/data_list/badges_and_figures.tsx?raw'
import InACard from '../../../examples/data_list/in_a_card'
import inACardRust from '../../../examples/data_list/in_a_card.rs?raw'
import inACardTsx from '../../../examples/data_list/in_a_card.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { DataListItem, DataListProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<DataListProps>('DataList', [
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'items', required: true, text: 'The rows, in order.', types: ['DataListItem[]'] }
    ]),
    apiPart<DataListItem>('DataListItem', [
      { name: 'label', required: true, text: 'The name of the value.', types: ['ReactNode'] },
      { name: 'value', required: true, text: 'Text or any node.', types: ['ReactNode'] }
    ])
  ],
  donts: ['Use it for data that people compare across records. Use Table.'],
  dos: ['Keep labels short and in the same order across records.'],
  examples: [
    {
      title: 'A record',
      code: { rust: aRecordRust, tsx: aRecordTsx },
      component: ARecord,
      text: 'Keep labels short and in the same order across records.'
    },
    {
      title: 'Badges and figures',
      code: { rust: badgesAndFiguresRust, tsx: badgesAndFiguresTsx },
      component: BadgesAndFigures,
      text: 'A value can be any element.'
    },
    {
      title: 'In a card',
      code: { rust: inACardRust, tsx: inACardTsx },
      component: InACard,
      text: 'It sits well in the content of a card.'
    }
  ],
  instead: [
    { name: 'Table', text: 'People compare the values across records.' },
    { name: 'List', text: 'Rows of people or settings.' },
    { name: 'Stat', text: 'One metric and its change.' }
  ],
  summary: 'Label and value pairs of one record, one per row.'
}

export default page
