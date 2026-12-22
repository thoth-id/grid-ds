# Input.Radio

Group: Forms

Import: `import { InputRadio } from '@thoth-dev/grid-ds';`

One choice from 2 to 5 visible options. The only round shape in the system (`radius-round`), because round is what tells a radio from a checkbox. Also exported as `InputRadio`.

- `options`: `{value, label, description?, disabled?}[]`. `value`/`defaultValue` are a string or `null` (none chosen); `onValueChange(value)`.
- `label` is the legend. `layout` is `list` (default) or `cells`.
- `list`: dots stacked in a column, or in a row with `orientation="horizontal"` (`list` only). A `description` goes under the label.
- `cells`: options joined as cards with a title and the description; the chosen cell gets a `surface-pressed` tint and its filled dot. `minWidth` (px per cell, default 180) applies to `cells` only. For plans or delivery methods.
- Native radios in a fieldset: arrow keys move between options and `name` submits the chosen one. `ref` points to the radio that holds the tab stop.
- `locked` keeps focus and `aria-readonly` but ignores clicks and arrow keys.
- The focus ring goes around the focused option (dot and label, or the whole cell), inside its row; in `cells` it also covers the lines shared with the neighbours.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.

Do: pick a sensible default; use `layout="cells"` when each option needs a line of explanation.
Don't: use it for more than 5 options; use `Input.Select`.
