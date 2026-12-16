# NavigationMenu

Group: Navigation

Import: `import { NavigationMenu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface NavigationMenuProps {
  className?: string;
  /** Index of the item whose panel starts open. */
  defaultOpen?: number;
  items: NavigationItem[];
  label?: string;
}
```

Site header navigation. Items either link straight to a page or open a square panel of links with short descriptions.

- `items`: `{label, href?, active?, onClick?}` for a plain link, or `{label, links, columns?, align?, onClick?}` for a panel. `links` are `{label, description?, href, icon?, active?, onClick?}`. The item's `columns` (1 or 2, default 2 for more than three links) and `align: 'end'` shape the panel. `label` names the nav. `defaultOpen` is the index of a panel that starts open.
- Hover opens a panel after 100ms and closes it 150ms after the pointer leaves; moving to another item switches at once. Click keeps a panel open until you click again.
- Esc, a click outside or tabbing out closes it. Esc returns focus to the item.
- Keyboard: Left, Right, Home and End move between top-level items, Down opens a panel on its first link, arrows move between links, Tab continues in page order.
- The current page gets `aria-current="page"` and an underline.
- Narrow widths: this is a desktop bar. On phones show a menu `IconButton` that opens a `Sheet` with the same links as a `Sidebar` or plain list.

Do: write link titles as nouns and descriptions as one short sentence.
Don't: nest panels or put forms in them; use `Popover`.
