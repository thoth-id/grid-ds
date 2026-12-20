# DropdownMenu

Group: Actions

Import: `import { DropdownMenu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DropdownMenuProps {
  align?: 'start' | 'end';
  'aria-label'?: string;
  defaultOpen?: boolean;
  icon?: IconName;
  items: MenuItem[];
  label?: string;
  /** Controlled state. The menu asks to change it through `onOpen` and `onClose`. */
  open?: boolean;
  size?: ButtonProps['size'];
  tone?: ButtonProps['tone'];
  variant?: ButtonProps['variant'];
  onClose?: () => void;
  onOpen?: () => void;
}
```

Button that opens a list of actions.

- `label` (button text) or `icon` with `aria-label` for an icon-only trigger. `variant`, `tone`, `size`, `align` (`start` or `end`).
- `items`: `{label, onSelect?, icon?, shortcut?, tone?, disabled?}`, `{type: 'separator'}` or `{type: 'label', label}`. A `shortcut` shows one `gds-kbd` per key: a sequence splits on spaces (`G D`), and each part on `+` (`Ctrl+Shift+Z`) or else after each leading `⌃ ⌥ ⇧ ⌘` (`⇧⌘Z`); any other text (`F2`, `Esc`) is one key. It is hidden from screen readers, so the item's name stays its label.
- Opened from the keyboard, focus goes to the first item; opened with the mouse, the menu takes focus and no item is marked until an arrow key, like native menus.
- Keyboard: Enter, Space or Down opens it; arrows, Home, End move; typing letters jumps to the next enabled item whose label starts with them (case-insensitive, wraps, resets after 700ms); Esc closes and returns focus.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. A ref gives `open()` and `close()` too; `ref.open()` moves focus into the menu. When the menu closes with focus inside it, focus returns to the button. It also closes when focus lands on any element outside the button and the menu (Tab to another button, a click in a field), and then focus stays where it went.

Do: put destructive items last, after a separator.
Don't: use it to pick a value; use `Input.Select`.
