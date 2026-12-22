# Kanban

Group: Data

Import: `import { Kanban } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface KanbanProps<Item extends KanbanItem> {
  cardLabel?: (item: Item) => string;
  className?: string;
  columns?: KanbanColumn<Item>[];
  defaultColumns?: KanbanColumn<Item>[];
  disabled?: boolean;
  footer?: (column: KanbanColumn<Item>) => ReactNode;
  handle?: boolean;
  renderCard?: (item: Item) => ReactNode;
  onColumnsChange?: (columns: KanbanColumn<Item>[], move: KanbanMove) => void;
}
```

A board of columns that share borders. Drag cards inside a column or between columns: a ghost follows the pointer, a dashed slot shows where the card will land and the others slide out of the way in 150ms.

- `columns`/`defaultColumns`: `{id, title, limit?, items}`. Each item needs a unique `id`. `onColumnsChange(columns, move)` gets the new columns and `move`, `{itemId, from: {column, index}, to: {column, index}}`, with column ids.
- `renderCard(item)` draws the card. `cardLabel(item)` names it for screen readers (default `title`, `label` or `id`).
- `limit`: the header shows `count / limit`. Past the limit it becomes a warning badge. It does not block drops.
- `footer(column)`: content under the cards, such as an "Add card" button.
- An empty column shows a drop area.
- `handle`: drag only by the grip on the left. Use it when cards have buttons or links. The grip starts a drag at once, also on touch.
- Works with mouse and pen after a 5px move. On touch, press and hold a card for 300ms (it takes the pressed background), then drag; a swipe that starts sooner scrolls the page. Dragging near the window edges scrolls the page, and near the board edges scrolls it sideways, faster the closer the pointer is to the edge.
- Keyboard: the board is one Tab stop, on the last focused card (or its grip). Up and Down move focus inside a column, Left and Right to the same position in the next column with cards, Home and End to the first and last card. Space or Enter picks a card up, then Up and Down move it within the column, Left and Right to the same position in the next column, Space drops it and Escape cancels. Each step is announced.
- `disabled` turns dragging off.

Do: keep WIP limits for columns that should stay short, such as In progress.
Don't: use it as the only way to change a card's status; offer a menu or a field in the card details too.
