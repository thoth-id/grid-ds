# Sortable

Group: Data

Import: `import { Sortable } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SortableProps<Item extends SortableItem> {
  className?: string;
  defaultItems?: Item[];
  disabled?: boolean;
  handle?: boolean;
  itemLabel?: (item: Item) => string;
  items?: Item[];
  label?: string;
  layout?: SortableLayout;
  locked?: (item: Item) => boolean;
  minWidth?: number;
  renderItem?: (item: Item) => ReactNode;
  onItemsChange?: (items: Item[]) => void;
}
```

Reorder items by dragging: a ghost follows the pointer, a dashed slot shows where the item will land and the others slide out of the way in 150ms.

- `items`/`defaultItems`: objects with a unique `id`. `onItemsChange(items)` gets the new order. `label` names the list.
- `renderItem(item)` draws the content. `itemLabel(item)` names it for screen readers (default `label`, `title` or `id`).
- `layout`: `vertical` (default), `horizontal` or `grid` (`minWidth` per cell, default 160px).
- `handle`: drag only by the grip on the left. Use it when rows have buttons or links. The grip starts a drag at once, also on touch.
- Works with mouse, touch and pen. Without `handle`, touch needs a 300ms press and hold (the item takes the pressed background) so the page still scrolls. Dragging near the top or bottom of the window scrolls it.
- Keyboard: focus an item or its grip, Space to pick up, arrows to move (by row in a grid), Space to drop, Escape to cancel. Each step is announced.
- `locked(item)` marks items that cannot be picked up or passed, shown dimmed with a lock icon in the handle column. They must be last in the list; other items stop before them.
- `disabled` turns dragging off.

Priority list: use `handle`, a rank number and a `Badge` in `renderItem`, and `locked` for rows that stay at the end (the preview shows one row "In use" and two locked fallbacks).

Do: save the new order as soon as `onItemsChange` fires, and keep a way to undo.
Don't: use it as the only way to set an order people care about; offer move up and move down in a menu too.
