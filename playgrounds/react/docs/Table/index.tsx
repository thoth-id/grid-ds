import { apiPart } from '../../src/page'
import Empty from '../../../examples/table/empty'
import emptyRust from '../../../examples/table/empty.rs?raw'
import emptyTsx from '../../../examples/table/empty.tsx?raw'
import { playground } from './playground'
import SelectionAndToolbar from '../../../examples/table/selection_and_toolbar'
import selectionAndToolbarRust from '../../../examples/table/selection_and_toolbar.rs?raw'
import selectionAndToolbarTsx from '../../../examples/table/selection_and_toolbar.tsx?raw'
import Sorting from '../../../examples/table/sorting'
import sortingRust from '../../../examples/table/sorting.rs?raw'
import sortingTsx from '../../../examples/table/sorting.tsx?raw'
import StickyHeader from '../../../examples/table/sticky_header'
import stickyHeaderRust from '../../../examples/table/sticky_header.rs?raw'
import stickyHeaderTsx from '../../../examples/table/sticky_header.tsx?raw'
import type { PageDoc } from '../../src/page'
import type { TableColumn, TableProps, TableToolbarProps } from '@thoth-dev/grid-ds'

type Row = Record<string, unknown>

const page: PageDoc = {
  api: [
    apiPart<TableProps<Row>>('Table', [
      { name: 'columns', required: true, text: 'The columns, in order.', types: ['TableColumn[]'] },
      { name: 'rows', required: true, text: 'The data. An id field becomes the key.', types: ['object[]'] },
      { name: 'caption', text: 'Names the table for screen readers.', types: ['string'] },
      { name: 'children', text: 'Table.Empty replaces the text shown when there are no rows.', types: ['ReactNode'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] },
      { name: 'toolbar', text: 'Drawn above the grid. A function receives the selection.', types: ['ReactNode', '({ selected, clear }) => ReactNode'] },
      { def: 'false', name: 'selectable', text: 'Adds a checkbox column with select all.', types: ['boolean'] },
      { name: 'selected', text: 'Controlled selection, by row id.', types: ['RowId[]'] },
      { name: 'defaultSelected', text: 'Rows selected at first.', types: ['RowId[]'] },
      { name: 'onSelectionChange', text: 'Runs with the selected ids.', types: ['(ids: RowId[]) => void'] },
      { name: 'defaultSort', text: 'The column sorted at first.', types: ['{ key, dir }'] },
      { def: 'false', name: 'resizable', text: 'Adds a resize handle on each header.', types: ['boolean'] },
      { name: 'onColumnResize', text: 'Runs when a drag ends and on each key press.', types: ['(key, width) => void'] },
      { def: 'false', name: 'stickyHeader', text: 'Pins the header while the body scrolls. Set maxHeight too.', types: ['boolean'] },
      { name: 'maxHeight', text: 'Height past which the body scrolls.', types: ['number', 'string'] },
      { def: 'false', name: 'virtual', text: 'Renders only the visible rows, for thousands of rows.', types: ['boolean'] }
    ]),
    apiPart<TableColumn<Row>>('TableColumn', [
      { name: 'key', required: true, text: 'The field of the row, and the id of the column.', types: ['string'] },
      { name: 'label', required: true, text: 'The header text.', types: ['ReactNode'] },
      { name: 'align', text: 'Alignment of the header and cells.', types: ["'left'", "'center'", "'right'"] },
      { def: 'false', name: 'numeric', text: 'Uses tabular figures.', types: ['boolean'] },
      { name: 'render', text: 'Draws the cell.', types: ['(row) => ReactNode'] },
      { def: 'false', name: 'sortable', text: 'Makes the header a sort button.', types: ['boolean'] },
      { name: 'sortValue', text: 'Sorts by something other than the shown value.', types: ['(row) => string | number'] },
      { name: 'width', text: 'Width of the column.', types: ['number', 'string'] },
      { def: '48', name: 'minWidth', text: 'Smallest width when resizing.', types: ['number'] },
      { name: 'maxWidth', text: 'Largest width when resizing.', types: ['number'] },
      { def: 'true', name: 'resizable', text: 'False leaves this column without a handle.', types: ['boolean'] }
    ]),
    apiPart<TableToolbarProps>(
      'TableToolbar',
      [
        { name: 'search', text: 'Controlled search text.', types: ['string'] },
        { name: 'onSearchChange', text: 'Shows the search input and runs on each change.', types: ['(value: string) => void'] },
        { name: 'defaultSearch', text: 'First search text.', types: ['string'] },
        { name: 'searchLabel', text: 'Accessible name of the search input.', types: ['string'] },
        { name: 'searchPlaceholder', text: 'Placeholder of the search input.', types: ['string'] },
        { name: 'filters', text: 'Toggle chips. You filter the rows yourself.', types: ['TableFilter[]'] },
        { def: "'multiple'", name: 'filterType', text: 'Whether one or several filters can be on.', types: ["'single'", "'multiple'"] },
        { name: 'filterLabel', text: 'Accessible name of the filters.', types: ['string'] },
        { name: 'defaultFilterValue', text: 'Filters that start on.', types: ['string', 'string[]', 'null'] },
        { name: 'filterValue', text: 'Controlled filters.', types: ['string', 'string[]', 'null'] },
        { name: 'onFilterChange', text: 'Runs when the filters change.', types: ['(value) => void'] },
        { name: 'selectedCount', text: 'Selected rows, for a toolbar outside a table.', types: ['number'] },
        { name: 'onClearSelection', text: 'Runs on Clear, for a toolbar outside a table.', types: ['() => void'] },
        { name: 'bulkActions', text: 'Actions shown while rows are selected.', types: ['ReactNode'] },
        { name: 'children', text: 'Actions shown while no row is selected.', types: ['ReactNode'] }
      ],
      'Inside a table toolbar it reads the selection from the table.'
    )
  ],
  donts: ['Colour whole rows.'],
  dos: ['Right align money and counts.', 'Put a Badge in a status column.'],
  examples: [
    {
      title: 'Sorting',
      code: { rust: sortingRust, tsx: sortingTsx },
      component: Sorting,
      text: 'A sortable header is a button: ascending, descending, off.'
    },
    {
      title: 'Selection and toolbar',
      code: { rust: selectionAndToolbarRust, tsx: selectionAndToolbarTsx },
      component: SelectionAndToolbar,
      text: 'The toolbar searches and shows the bulk actions of the selected rows.'
    },
    {
      title: 'Empty',
      code: { rust: emptyRust, tsx: emptyTsx },
      component: Empty,
      text: 'Say why there is nothing with Table.Empty.'
    },
    {
      title: 'Sticky header',
      code: { rust: stickyHeaderRust, tsx: stickyHeaderTsx },
      component: StickyHeader,
      text: 'The header stays while the body scrolls inside the table.'
    }
  ],
  instead: [
    { name: 'List', text: 'Rows with a title and actions, on a phone.' },
    { name: 'DataList', text: 'The fields of one record.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves through the sort buttons, checkboxes and resize handles.' },
    { keys: ['Enter', 'Space'], text: 'On a header, sorts: ascending, descending, off.' },
    { keys: ['Space'], text: 'Toggles the focused checkbox, or the focused row of a virtual table.' },
    { keys: ['Left', 'Right'], text: 'On a resize handle, resizes by 10px.' },
    { keys: ['Shift+Left', 'Shift+Right'], text: 'On a resize handle, resizes by 50px.' },
    { keys: ['Home', 'End'], text: 'On a resize handle, sets the smallest or largest width. In a virtual table, goes to the first or last row.' },
    { keys: ['Up', 'Down'], text: 'Moves between the rows of a virtual table.' },
    { keys: ['PageUp', 'PageDown'], text: 'Moves one page of rows in a virtual table.' }
  ],
  mouse: [
    { gesture: ['Drag'], target: 'a column edge', text: 'Changes the width of the column when the table is resizable.' }
  ],
  playground,
  summary: 'Data table where every cell shares one line, with a surface header row.'
}

export default page
