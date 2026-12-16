# Group

Group: Actions

Import: `import { Group } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface GroupProps {
  children?: ReactNode;
  className?: string;
  label?: string;
  orientation?: 'horizontal' | 'vertical';
}
```

Joins neighbouring controls so they share one border line, the core of the grid look.

- Children: `Button`, `Input`, `Input.Select` or any element with a 1px border. Each overlaps the previous by 1px.
- `orientation`: `horizontal` (default) or `vertical` for stacked fields.
- `label` becomes the group's `aria-label`.

Do: use it for segmented choices, search plus button, a stack of related inputs.
Don't: put labelled fields in a horizontal group; labels break the shared edge. Label the group instead.
