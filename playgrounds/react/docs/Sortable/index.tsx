import { apiPart } from '../../src/page'
import ReorderAList from '../../../examples/sortable/reorder_a_list'
import reorderAListRust from '../../../examples/sortable/reorder_a_list.rs?raw'
import reorderAListTsx from '../../../examples/sortable/reorder_a_list.tsx?raw'
import APriorityList from '../../../examples/sortable/a_priority_list'
import aPriorityListRust from '../../../examples/sortable/a_priority_list.rs?raw'
import aPriorityListTsx from '../../../examples/sortable/a_priority_list.tsx?raw'
import InARow from '../../../examples/sortable/in_a_row'
import inARowRust from '../../../examples/sortable/in_a_row.rs?raw'
import inARowTsx from '../../../examples/sortable/in_a_row.tsx?raw'
import AGridOfWidgets from '../../../examples/sortable/a_grid_of_widgets'
import aGridOfWidgetsRust from '../../../examples/sortable/a_grid_of_widgets.rs?raw'
import aGridOfWidgetsTsx from '../../../examples/sortable/a_grid_of_widgets.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type { SortableItem, SortableProps } from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<SortableProps<SortableItem>>('Sortable', [
      { name: 'items', text: 'The items, when the app owns the order.', types: ['Item[]'] },
      { name: 'defaultItems', text: 'The first order, when the component owns it.', types: ['Item[]'] },
      { name: 'onItemsChange', text: 'Gets the new order when an item is dropped elsewhere.', types: ['(items: Item[]) => void'] },
      { name: 'label', text: 'Names the list for screen readers.', types: ['string'] },
      { name: 'renderItem', text: 'Draws the content of an item.', types: ['(item: Item) => ReactNode'] },
      {
        name: 'itemLabel',
        text: 'Names an item for screen readers. Default: its label, title or id.',
        types: ['(item: Item) => string']
      },
      {
        def: "'vertical'",
        name: 'layout',
        text: 'Also sets the arrow keys that move an item.',
        types: ["'vertical'", "'horizontal'", "'grid'"]
      },
      { def: '160', name: 'minWidth', text: 'Least width of a cell in the grid layout, in px.', types: ['number'] },
      { def: 'false', name: 'handle', text: 'Drags only by a grip on the left.', types: ['boolean'] },
      {
        name: 'locked',
        text: 'Items that cannot be moved or passed. They must be last in the list.',
        types: ['(item: Item) => boolean']
      },
      { def: 'false', name: 'disabled', text: 'Turns dragging off.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<SortableItem>('SortableItem', [
      { name: 'id', required: true, text: 'Unique in the list. Add your own fields next to it.', types: ['string | number'] }
    ])
  ],
  donts: [
    'Use it as the only way to set an order people care about; offer move up and move down too.',
    'Leave buttons or links in an item without handle.'
  ],
  dos: ['Save the new order as soon as onItemsChange fires, and keep a way to undo.', 'Name the list with label.'],
  examples: [
    {
      title: 'Reorder a list',
      code: { rust: reorderAListRust, tsx: reorderAListTsx },
      component: ReorderAList,
      text: 'Drag a whole row. On touch, press and hold first, so the page still scrolls.'
    },
    {
      title: 'A priority list',
      code: { rust: aPriorityListRust, tsx: aPriorityListTsx },
      component: APriorityList,
      text: 'A grip to drag by, a rank in each row and locked rows that stay at the end.'
    },
    {
      title: 'In a row',
      code: { rust: inARowRust, tsx: inARowTsx },
      component: InARow,
      text: 'The horizontal layout moves items with the left and right arrows.'
    },
    {
      title: 'A grid of widgets',
      code: { rust: aGridOfWidgetsRust, tsx: aGridOfWidgetsTsx },
      component: AGridOfWidgets,
      text: 'Cells wrap to the width. Up and down move an item by a whole row.'
    }
  ],
  instead: [
    { name: 'Kanban', text: 'Cards that also move between columns.' },
    { name: 'Table', text: 'An order that comes from a column, not from the person.' },
    { name: 'List', text: 'Rows in a fixed order, with actions.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves between the items, or their grips. While an item is picked up, it cancels.' },
    { keys: ['Enter', 'Space'], text: 'Picks the focused item up, then drops it.' },
    { keys: ['Up', 'Down'], text: 'Moves a picked up item in a vertical list, or by a row in a grid.' },
    { keys: ['Left', 'Right'], text: 'Moves a picked up item in a horizontal list or a grid.' },
    { keys: ['Esc'], text: 'Puts the item back where it was.' }
  ],
  mouse: [
    { gesture: ['Drag'], text: 'Moves an item, by its grip when handle is set. Without a grip, press and hold first on touch.' }
  ],
  playground,
  summary: 'A list whose items are put in order by dragging them or with the keyboard.'
}

export default page
