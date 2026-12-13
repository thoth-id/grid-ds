# DropdownMenu

Group: Actions

Import: `import { DropdownMenu } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DropdownMenuProps {
  items: MenuItem[];
  label?: string;
  icon?: IconName;
  'aria-label'?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  align?: 'start' | 'end';
  defaultOpen?: boolean;
}
```

Button that opens a list of actions.

- `label` (button text) or `icon` with `aria-label` for an icon-only trigger. `variant`, `size`, `align` (`start` or `end`).
- `items`: `{label, onSelect?, icon?, shortcut?, danger?, disabled?}`, `{type: 'separator'}` or `{type: 'label', label}`.
- Keyboard: Enter, Space or Down opens it; arrows, Home, End move; Esc closes and returns focus.

Do: put destructive items last, after a separator.
Don't: use it to pick a value; use `Input.Select`.
