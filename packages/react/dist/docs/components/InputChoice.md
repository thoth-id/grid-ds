# Input.Choice

Group: Forms

Import: `import { InputChoice } from '@thoth-dev/grid-ds';`

Options laid out as joined cells, each with a title and a short description. Also exported as `InputChoice`.

- Default: one choice, `value` is a string or `null`. With `multiple`, `value` is a string array. Both are typed together: a string array without `multiple` is a type error.
- `options`: `{value, label, description?, disabled?}[]`, `onValueChange(value)`, `label` (legend), `minWidth` (px per cell, default 180).
- Native radios or checkboxes inside, so `name` submits the choice (one entry per chosen value with `multiple`). `ref` points to the first tab stop.
- The selected cell gets a 2px `primary` outline that covers the shared lines. `locked` keeps focus but ignores clicks and keys. The focus ring is drawn inside the focused cell.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.

Do: use it when each option needs a line of explanation (plans, delivery methods).
Don't: use it for long lists; use `Input.Select` or `Input.Combobox`.
