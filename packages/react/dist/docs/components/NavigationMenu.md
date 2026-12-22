# NavigationMenu

Group: Navigation

Import: `import { NavigationMenu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface NavigationMenuProps {
  className?: string;
  /** `value` of the item whose panel starts open. */
  defaultValue?: string | null;
  items: NavigationItem[];
  label?: string;
  /** `value` of the item whose panel is open, or `null` when all are closed. */
  value?: string | null;
  /** Runs when the user opens, switches or closes a panel. */
  onValueChange?: (value: string | null) => void;
}
```

Site header navigation. Items either link straight to a page or open a square panel of links with short descriptions.

- `items`: `{label, href?, active?, onClick?}` for a plain link, or `{label, links, columns?, align?, value?, onClick?}` for a panel. `value` is a stable id and defaults to the index as a string. `links` are `{label, description?, href, icon?, active?, onClick?}`. The item's `columns` (1 or 2, default 2 for more than three links) and `align: 'end'` shape the panel. `label` names the nav. `defaultValue` is the `value` of a panel that starts open. To keep the state in your app pass `value` (an item's `value`, or `null` for none) with `onValueChange(value)`.
- Hover opens a panel after 100ms and closes it 150ms after the pointer leaves; moving to another item switches at once. Click keeps a panel open until you click again.
- Esc, a click outside or tabbing out closes it. Esc returns focus to the item.
- Keyboard: Left, Right, Home and End move between top-level items, Down opens a panel on its first link, arrows move between links, Tab continues in page order.
- The current page gets `aria-current="page"` and an underline.
- Narrow widths: this is a desktop bar. On phones show a menu `IconButton` that opens a `Dialog` with `side="left"` with the same links as a `Sidebar` or plain list.

Do: write link titles as nouns and descriptions as one short sentence.
Don't: nest panels or put forms in them; use `Popover`.
