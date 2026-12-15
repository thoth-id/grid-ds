# Separator

Group: Layout

Import: `import { Separator } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SeparatorProps {
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}
```

1px `line` rule, horizontal or vertical.

- `orientation`: `horizontal` (default) or `vertical` (stretches to the row height).

Do: use it between groups of content in one surface.
Don't: stack it next to a border; one line is enough.
