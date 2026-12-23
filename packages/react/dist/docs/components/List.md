# List

Group: Data

Import: `import { List } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ListProps {
  /** `List.Row` elements, rendered after `items`. */
  children?: ReactNode;
  className?: string;
  /** Rows from data. Use `List.Row` when a row needs parts. */
  items?: ListItem[];
  label?: string;
  /** Descriptions wrap onto several lines instead of one line with an ellipsis. */
  wrap?: boolean;
}
```

Full-width rows split by `line`, each with a title, an optional description and leading and trailing slots.

- `items` (optional): `{title, description?, leading?, trailing?, icon?, chevron?, tone?, muted?, onClick?, href?, id?}[]`. Rows with `onClick` or `href` become buttons or links.
- `icon`: a leading icon in muted ink, a Material Symbols name or your own node. `leading` still works and wins when both are set.
- `chevron`: a trailing `chevron_right`, after `trailing`. Use it on rows that open something.
- `tone="danger"`: colours the title, icon and chevron, for rows that destroy data ("Delete all data"). Only `neutral` and `danger` exist.
- `muted`: title and description in subtle ink, for an unavailable row. It is not a tone and does not disable the row.
- `wrap`: descriptions wrap onto several lines instead of one line with an ellipsis.
- `onClick(event)` gets the click. Rows with `href` use `GridProvider linkComponent` when set.
- `label` names the list for screen readers.
- `List.Row` takes the same props as an item (`title`, `description`, `href`, `onClick`, `icon`, `chevron`, `tone`, `muted`) and these parts as children. Rows from `items` render first, then the `List.Row` children, in the order written.
  - `List.Leading` and `List.Trailing` replace `leading` and `trailing`.
  - `List.Actions` holds buttons (usually `IconButton` with an `aria-label`) at the end of the row. They are always visible and sit next to the row's button or link, never inside it, so the markup stays valid and a click on an action does not trigger the row. Tab goes to the row, then to each action.
- Each part also has a flat export (`ListRow`, `ListLeading`, `ListTrailing`, `ListActions`), which Next.js Server Components need.
- Parts are matched by type: a part wrapped in your own component is not found. `List` warns in development about children that are not `List.Row`, and `List.Row` about children that are not its parts.

```js
h(List, { label: 'Notes', items: [{ title: 'Settings', icon: 'settings', chevron: true, href: '/settings' }] },
  h(List.Row, { title: 'Saved notes', description: '12 notes', onClick: open },
    h(List.Actions, null,
      h(IconButton, { icon: 'edit', 'aria-label': 'Edit saved notes' }),
      h(IconButton, { icon: 'delete', 'aria-label': 'Delete saved notes' }))),
  h(List.Row, { title: 'Delete all data', icon: 'delete', tone: 'danger', onClick: wipe }))
```

Do: use for people, settings and mobile screens (App variant); use `List.Actions` for a second action on a clickable row.
Don't: use when people compare values across rows (use `Table`); put buttons in `trailing` of a clickable row (they would sit inside the row's button); use `muted` for state that needs a reason, say it in the description.
