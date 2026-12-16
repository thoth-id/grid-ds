# IconButton

Group: Actions

Import: `import { IconButton } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface IconButtonProps extends Omit<ButtonProps, 'icon' | 'loading'> {
  'aria-label': string;
  icon: IconName;
}
```

Square button holding one 16px glyph; same variants and sizes as `Button`.

- `icon` (required), `aria-label` (required), plus every `Button` prop except `loading`.
- Width equals the control height, so it lines up in a `Group`.

Do: wrap it in `Tooltip` when the icon alone is not obvious.
Don't: use it for the main action of a page; use a labelled `Button`.
