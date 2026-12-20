# Menubar

Group: Navigation

Import: `import { Menubar } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MenubarProps {
  className?: string;
  /** `value` of the menu that starts open. */
  defaultValue?: string | null;
  label?: string;
  menus: MenubarMenu[];
  /** `value` of the open menu, or `null` when all are closed. */
  value?: string | null;
  /** Runs when the user opens, switches or closes a menu. */
  onValueChange?: (value: string | null) => void;
}
```

Row of menus such as File, Edit and View for desktop-style apps. It reuses the `DropdownMenu` list, so items are the same.

- `menus`: `{label, items, value?}`. `value` is a stable id and defaults to the index as a string. `items` take `{label, onSelect?, icon?, shortcut?, tone?, disabled?}`, `{type: 'separator'}` or `{type: 'label', label}`. A `shortcut` shows one `gds-kbd` per key: a sequence splits on spaces (`G D`), and each part on `+` (`Ctrl+Shift+Z`) or else after each leading `⌃ ⌥ ⇧ ⌘` (`⇧⌘Z`); any other text (`F2`, `Esc`) is one key. It is hidden from screen readers, so the item's name stays its label.
- `label` names the bar. `defaultValue` is the `value` of a menu that starts open. To keep the state in your app pass `value` (a menu's `value`, or `null` for none) with `onValueChange(value)`, which runs when the user opens, switches or closes a menu.
- Click opens a menu; while one is open, hovering another name switches to it. Click outside or Esc closes. Moving focus out of the bar (Tab, a click in a field) closes it too, and focus stays where it went.
- Keyboard: Left and Right move between names, and between open menus; Down, Up, Enter or Space opens a menu on its first or last item; arrows, Home and End move inside it; typing letters jumps to the next enabled item whose label starts with them (case-insensitive, wraps, resets after 700ms); Esc closes and returns focus to the name.
- Only the first name is in the tab order.

Do: keep top-level names to one word and under seven menus.
Don't: use it on pages; use `NavigationMenu` for site navigation or `DropdownMenu` for one list of actions.
