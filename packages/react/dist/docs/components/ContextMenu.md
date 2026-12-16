# ContextMenu

Group: Actions

Import: `import { ContextMenu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ContextMenuProps {
  children?: ReactNode;
  className?: string;
  defaultPosition?: ContextMenuPosition;
  items: MenuItem[];
  label?: string;
}
```

Right-click menu over an area, using the same items as `DropdownMenu`.

- `children`: the area. `items`: same shape as `DropdownMenu`. `label` for screen readers. `defaultPosition` `{x, y}` opens it on the first render (previews).

Do: offer the same actions somewhere visible too; right-click is hidden on touch.
Don't: put actions only here.
