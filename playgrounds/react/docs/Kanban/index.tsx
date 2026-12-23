import { apiPart } from '../../src/page'
import MoveCards from '../../../examples/kanban/move_cards'
import moveCardsRust from '../../../examples/kanban/move_cards.rs?raw'
import moveCardsTsx from '../../../examples/kanban/move_cards.tsx?raw'
import ALimitPerColumn from '../../../examples/kanban/a_limit_per_column'
import aLimitPerColumnRust from '../../../examples/kanban/a_limit_per_column.rs?raw'
import aLimitPerColumnTsx from '../../../examples/kanban/a_limit_per_column.tsx?raw'
import CardsAndAFooter from '../../../examples/kanban/cards_and_a_footer'
import cardsAndAFooterRust from '../../../examples/kanban/cards_and_a_footer.rs?raw'
import cardsAndAFooterTsx from '../../../examples/kanban/cards_and_a_footer.tsx?raw'
import DragByTheGrip from '../../../examples/kanban/drag_by_the_grip'
import dragByTheGripRust from '../../../examples/kanban/drag_by_the_grip.rs?raw'
import dragByTheGripTsx from '../../../examples/kanban/drag_by_the_grip.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type {
  KanbanColumn,
  KanbanItem,
  KanbanMove,
  KanbanPosition,
  KanbanProps
} from '@thoth-dev/grid-ds'

const page: PageDoc = {
  api: [
    apiPart<KanbanProps<KanbanItem>>('Kanban', [
      { name: 'columns', text: 'The columns, when the app owns them.', types: ['KanbanColumn<Item>[]'] },
      { name: 'defaultColumns', text: 'The first columns, when the component owns them.', types: ['KanbanColumn<Item>[]'] },
      {
        name: 'onColumnsChange',
        text: 'Gets the new columns and the move when a card is dropped elsewhere.',
        types: ['(columns, move: KanbanMove) => void']
      },
      { name: 'renderCard', text: 'Draws the content of a card.', types: ['(item: Item) => ReactNode'] },
      {
        name: 'cardLabel',
        text: 'Names a card for screen readers. Default: its title, label or id.',
        types: ['(item: Item) => string']
      },
      { name: 'footer', text: 'Content under the cards of a column.', types: ['(column) => ReactNode'] },
      { def: 'false', name: 'handle', text: 'Drags only by a grip on the left.', types: ['boolean'] },
      { def: 'false', name: 'disabled', text: 'Turns dragging off.', types: ['boolean'] },
      { name: 'className', text: 'Extra class on the root.', types: ['string'] }
    ]),
    apiPart<KanbanColumn<KanbanItem>>('KanbanColumn', [
      { name: 'id', required: true, text: 'Unique on the board.', types: ['string | number'] },
      { name: 'title', required: true, text: 'Heading and accessible name of the column.', types: ['string'] },
      { name: 'items', required: true, text: 'The cards, top to bottom.', types: ['Item[]'] },
      {
        name: 'limit',
        text: 'Shows count / limit, as a warning past it. It does not block drops.',
        types: ['number']
      }
    ]),
    apiPart<KanbanItem>('KanbanItem', [
      { name: 'id', required: true, text: 'Unique on the board. Add your own fields next to it.', types: ['string | number'] }
    ]),
    apiPart<KanbanMove>('KanbanMove', [
      { name: 'itemId', required: true, text: 'The card that moved.', types: ['string | number'] },
      { name: 'from', required: true, text: 'Where it was.', types: ['KanbanPosition'] },
      { name: 'to', required: true, text: 'Where it is now.', types: ['KanbanPosition'] }
    ]),
    apiPart<KanbanPosition>('KanbanPosition', [
      { name: 'column', required: true, text: 'Id of the column.', types: ['string | number'] },
      { name: 'index', required: true, text: 'Position in the column, from 0.', types: ['number'] }
    ])
  ],
  donts: [
    "Use it as the only way to change a card's status; offer a menu or a field in the card details too.",
    'Put buttons or links in a card without handle.'
  ],
  dos: [
    'Keep limits for the columns that should stay short, such as In progress.',
    'Save the columns as soon as onColumnsChange fires.'
  ],
  examples: [
    {
      title: 'Move cards',
      code: { rust: moveCardsRust, tsx: moveCardsTsx },
      component: MoveCards,
      text: 'Drag a card inside its column or to another one. An empty column shows a drop area.'
    },
    {
      title: 'A limit per column',
      code: { rust: aLimitPerColumnRust, tsx: aLimitPerColumnTsx },
      component: ALimitPerColumn,
      text: 'Past the limit the count becomes a warning badge.'
    },
    {
      title: 'Cards and a footer',
      code: { rust: cardsAndAFooterRust, tsx: cardsAndAFooterTsx },
      component: CardsAndAFooter,
      text: 'Draw each card your way and put an action under a column.'
    },
    {
      title: 'Drag by the grip',
      code: { rust: dragByTheGripRust, tsx: dragByTheGripTsx },
      component: DragByTheGrip,
      text: 'For cards with buttons or links.'
    }
  ],
  instead: [
    { name: 'Sortable', text: 'One list to put in order.' },
    { name: 'Table', text: 'Many fields per record, sorted by column.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Enters and leaves the board, which is one Tab stop. It cancels a picked up card.' },
    { keys: ['Up', 'Down'], text: 'Moves focus in a column, or a picked up card.' },
    { keys: ['Left', 'Right'], text: 'Moves focus to the next column with cards, or a picked up card to the next column.' },
    { keys: ['Home', 'End'], text: 'Moves focus to the first or last card of the column.' },
    { keys: ['Enter', 'Space'], text: 'Picks the focused card up, then drops it.' },
    { keys: ['Esc'], text: 'Puts the card back where it was.' }
  ],
  mouse: [
    { gesture: ['Drag'], text: 'Moves a card, by its grip when handle is set. Without a grip, press and hold first on touch.' }
  ],
  playground,
  summary: 'A board of columns with cards that move by drag and drop or with the keyboard.'
}

export default page
