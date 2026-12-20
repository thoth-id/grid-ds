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

Opened from the keyboard (Shift+F10, the Menu key), focus goes to the first item; opened with the mouse, the menu takes focus and no item is marked until an arrow key, like native menus. A right-click while it is open moves it there. Keyboard: arrows, Home, End move; typing letters jumps to the next enabled item whose label starts with them (case-insensitive, wraps, resets after 700ms); Esc closes, and so does moving focus outside the menu.

Do: offer the same actions somewhere visible too; right-click is hidden on touch.
Don't: put actions only here.
