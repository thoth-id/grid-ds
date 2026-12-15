# ContextMenu

Group: Actions

Import: `import { ContextMenu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ContextMenuProps {
  items: MenuItem[];
  label?: string;
  defaultPosition?: {
    x: number;
    y: number;
  };
  className?: string;
  children?: ReactNode;
}
```

Right-click menu over an area, using the same items as `DropdownMenu`.

- `children`: the area. `items`: same shape as `DropdownMenu`. `label` for screen readers.

Do: offer the same actions somewhere visible too; right-click is hidden on touch.
Don't: put actions only here.
