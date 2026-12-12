# ChoiceCards

Group: Forms

Import: `import { ChoiceCards } from '@thoth-dev/grid-ds';`

Options laid out as joined cells, each with a title and a short description; radio or checkbox.

- `type`: `radio` (default, `value` is a string) or `checkbox` (`value` is a string array).
- `options`: `{value, label, description?, disabled?}[]`, `value`/`defaultValue`, `onChange`, `label`, `minWidth` (px per cell, default 180).
- The selected cell gets a 2px `primary` outline that covers the shared lines.

Do: use when each option needs a line of explanation (plans, delivery methods).
Don't: use for long lists; use `Select` or `Combobox`.
