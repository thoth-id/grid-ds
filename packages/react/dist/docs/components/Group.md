# Group

Group: Actions

Import: `import { Group } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface GroupProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  /** `horizontal` and `vertical` join controls in one row or column. `grid` puts cells in as many equal columns as fit. Defaults to `horizontal`. */
  layout?: GroupLayout;
  /** Narrowest column of `layout="grid"` in px, before the cells wrap. Defaults to 200. */
  minWidth?: number;
}
```

Joins neighbouring controls or cells so they share one border line, the core of the grid look.

- `layout="horizontal"` (default) and `layout="vertical"` join controls in one row or column. Children: `Button`, `Input`, `Input.Select` or any element with a 1px border. Each overlaps the previous by 1px.
- `layout="grid"` puts cells in as many equal columns as fit, with the lines drawn by the group. Children: `Card`, `Stat`, `Pad` or your own cells, which lose their own border. `minWidth` (px, default 200) sets the narrowest column before wrapping.
- `label` becomes the group's `aria-label`.
- Keyboard: every control is a tab stop, except `Pad`. The pads of a group, also inside your own cells, are one tab stop: arrow keys (left and right wrap, up and down move by row), Home and End move focus.

Do: use a row or a column for segmented choices, search plus button, a stack of related inputs; a grid for metric tiles, settings sections, soundboards, galleries.
Don't: put labelled fields in a horizontal group; labels break the shared edge. Label the group instead.
Don't: mix cells of very different heights in one row of a grid; split them into two groups.
