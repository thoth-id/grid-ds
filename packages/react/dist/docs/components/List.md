# List

Group: Data

Import: `import { List } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ListProps {
  className?: string;
  items: ListItem[];
  label?: string;
}
```

Full-width rows split by `line`, each with a title, an optional description and leading and trailing slots.

- `items`: `{title, description?, leading?, trailing?, onClick?, href?, id?}[]`. Rows with `onClick` or `href` become buttons or links.
- `label` names the list for screen readers.

Do: use for people, settings and mobile screens (App variant).
Don't: use when people compare values across rows; use `Table`.
