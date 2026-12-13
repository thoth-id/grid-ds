# Menubar

Group: Navigation

Import: `import { Menubar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MenubarProps {
  menus: MenubarMenu[];
  label?: string;
  /** Index of the menu that starts open. */
  defaultOpen?: number;
  className?: string;
}
```

Row of menus such as File, Edit and View for desktop-style apps. It reuses the `DropdownMenu` list, so items are the same.

- `menus`: `{label, items}`. `items` take `{label, onSelect?, icon?, shortcut?, danger?, disabled?}`, `{type: 'separator'}` or `{type: 'label', label}`. Shortcuts show on the right in mono text.
- `label` names the bar. `defaultOpen` is the index of a menu that starts open.
- Click opens a menu; while one is open, hovering another name switches to it. Click outside or Esc closes.
- Keyboard: Left and Right move between names, and between open menus; Down, Up, Enter or Space opens a menu on its first or last item; arrows, Home and End move inside it; Esc closes and returns focus to the name.
- Only the first name is in the tab order.

Do: keep top-level names to one word and under seven menus.
Don't: use it on pages; use `NavigationMenu` for site navigation or `DropdownMenu` for one list of actions.
