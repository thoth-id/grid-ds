# Toolbar

Group: Actions

Import: `import { Toolbar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ToolbarProps {
  label?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  children?: React.ReactNode;
}
```

Row of related controls that is one tab stop. Put `IconButton`, `Toggle`, `ToggleGroup`, `Separator`, `DropdownMenu` and links in it.

- `label` names it. `orientation`: `horizontal` (default) or `vertical`.
- Buttons join with shared 1px borders like `Group`. A `Separator` becomes a gap with a thin line; it turns the right way for the toolbar by itself. A `gds-link` anchor sits apart from the buttons, and `style={{marginLeft: 'auto'}}` on any child pushes it and the rest to the end.
- Keyboard: Tab enters on the last focused control (the first at the start). Left and Right (Up and Down when vertical) move, wrapping around; Home and End jump. Disabled controls are skipped.
- Icon-only buttons need an `aria-label`.

Do: group by task and keep each group to a handful of controls.
Don't: put inputs in it, or more than about ten controls; move the rest into a `DropdownMenu`.
