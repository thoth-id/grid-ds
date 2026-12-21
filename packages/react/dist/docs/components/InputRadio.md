# Input.Radio

Group: Forms

Import: `import { InputRadio } from '@thoth-dev/grid-ds';`

One choice from 2 to 5 visible options. The only round shape in the system (`radius-round`), because round is what tells a radio from a checkbox. Also exported as `InputRadio`.

- `options`: `{value, label, disabled?}[]`. `value`/`defaultValue` are a string or `null` (none chosen); `onValueChange(value)`.
- `label` is the legend; `orientation` is `vertical` (default) or `horizontal`.
- Native radios in a fieldset: arrow keys move between options and `name` submits the chosen one. `ref` points to the radio that holds the tab stop.
- `locked` keeps focus and `aria-readonly` but ignores clicks and arrow keys.
- The focus ring goes around the focused option (dot and label), inside its row.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.

Do: pick a sensible default.
Don't: use it for more than 5 options; use `Input.Select`.
