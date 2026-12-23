import { apiPart } from '../../src/page'
import ActionsOnARow from '../../../examples/list/actions_on_a_row'
import actionsOnARowRust from '../../../examples/list/actions_on_a_row.rs?raw'
import actionsOnARowTsx from '../../../examples/list/actions_on_a_row.tsx?raw'
import DangerAndMutedRows from '../../../examples/list/danger_and_muted_rows'
import dangerAndMutedRowsRust from '../../../examples/list/danger_and_muted_rows.rs?raw'
import dangerAndMutedRowsTsx from '../../../examples/list/danger_and_muted_rows.tsx?raw'
import People from '../../../examples/list/people'
import peopleRust from '../../../examples/list/people.rs?raw'
import peopleTsx from '../../../examples/list/people.tsx?raw'
import { playground } from './playground'
import RowsFromData from '../../../examples/list/rows_from_data'
import rowsFromDataRust from '../../../examples/list/rows_from_data.rs?raw'
import rowsFromDataTsx from '../../../examples/list/rows_from_data.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { ListItem, ListPartProps, ListProps, ListRowProps } from '@thoth-dev/grid-ds'

const ANATOMY = `<List>
  <List.Row>
    <List.Leading />
    <List.Trailing />
    <List.Actions />
  </List.Row>
</List>`

const ROW_ROWS = [
  { name: 'title' as const, required: true, text: 'The first line of the row.', types: ['ReactNode'] },
  { name: 'description' as const, text: 'A second line in muted ink.', types: ['ReactNode'] },
  { name: 'icon' as const, text: 'Leading icon in muted ink, by name or your own (16px).', types: ['IconName', 'ReactNode'] },
  { def: 'false', name: 'chevron' as const, text: 'Trailing chevron, for rows that open something.', types: ['boolean'] },
  { def: "'neutral'", name: 'tone' as const, text: 'Danger is for rows that destroy data.', types: ["'neutral'", "'danger'"] },
  { def: 'false', name: 'muted' as const, text: 'Subtle ink, for an unavailable row. It does not disable it.', types: ['boolean'] },
  { name: 'href' as const, text: 'Makes the row a link. It uses the linkComponent of GridProvider.', types: ['string'] },
  { name: 'onClick' as const, text: 'Makes the row a button.', types: ['(event: MouseEvent) => void'] }
]

const page: PageDoc = {
  anatomy: ANATOMY,
  api: [
    apiPart<ListProps>('List', [
      { name: 'children', text: 'List.Row elements, drawn after the items.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'items', text: 'Rows from data.', types: ['ListItem[]'] },
      { name: 'label', text: 'Names the list for screen readers.', types: ['string'] },
      { def: 'false', name: 'wrap', text: 'Descriptions wrap instead of ending with an ellipsis.', types: ['boolean'] }
    ]),
    apiPart<ListItem>('ListItem', [
      ...ROW_ROWS,
      { name: 'leading', text: 'Content before the text. It wins over icon.', types: ['ReactNode'] },
      { name: 'trailing', text: 'Content after the text. No buttons on a clickable row.', types: ['ReactNode'] },
      { name: 'id', text: 'Key of the row.', types: ['RowId'] }
    ]),
    apiPart<ListRowProps>('List.Row', [
      ...ROW_ROWS,
      { name: 'children', text: 'List.Leading, List.Trailing and List.Actions.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the row.', types: ['string'] }
    ]),
    apiPart<ListPartProps>(
      'List.Leading, List.Trailing and List.Actions',
      [{ name: 'children', text: 'Actions are buttons next to the row, never inside it.', types: ['ReactNode'] }],
      'Every part also has a flat export, such as ListRow, for React Server Components.'
    )
  ],
  donts: ['Use it when people compare values across rows. Use Table.', 'Put buttons in the trailing part of a clickable row.'],
  dos: ['Use List.Actions for a second action on a clickable row.', 'Say why a muted row is unavailable in its description.'],
  examples: [
    {
      title: 'Rows from data',
      code: { rust: rowsFromDataRust, tsx: rowsFromDataTsx },
      component: RowsFromData,
      text: 'A row with a click or a link becomes a button or a link. The chevron says it opens something.'
    },
    {
      title: 'People',
      code: { rust: peopleRust, tsx: peopleTsx },
      component: People,
      text: 'Leading and trailing parts hold an avatar, a badge or a value.'
    },
    {
      title: 'Actions on a row',
      code: { rust: actionsOnARowRust, tsx: actionsOnARowTsx },
      component: ActionsOnARow,
      text: 'A click on an action does not trigger the row.'
    },
    {
      title: 'Danger and muted rows',
      code: { rust: dangerAndMutedRowsRust, tsx: dangerAndMutedRowsTsx },
      component: DangerAndMutedRows,
      text: 'Danger is for rows that destroy data. Muted marks a row that is not available.'
    }
  ],
  instead: [
    { name: 'Table', text: 'Compare, sort and select records.' },
    { name: 'DataList', text: 'The fields of one record.' },
    { name: 'Tree', text: 'Nested files or data.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves to the next clickable row, then to each of its actions.' },
    { keys: ['Enter'], text: 'Opens the focused row.' },
    { keys: ['Space'], text: 'Presses the focused row when it is a button.' }
  ],
  playground,
  summary: 'Full-width rows split by lines, each with a title, a description and leading and trailing parts.'
}

export default page
