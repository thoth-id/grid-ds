# DropdownMenu

Button that opens a list of actions.

- `label` (button text) or `icon` with `aria-label` for an icon-only trigger. `variant`, `size`, `align` (`start` or `end`).
- `items`: `{label, onSelect?, icon?, shortcut?, danger?, disabled?}`, `{type: 'separator'}` or `{type: 'label', label}`.
- Keyboard: Enter, Space or Down opens it; arrows, Home, End move; Esc closes and returns focus.
- `defaultOpen` starts it open.

Do: put destructive items last, after a separator.
Don't: use it to pick a value; use `Input.Select`.
