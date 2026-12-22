# Input.Checkbox

Group: Forms

Import: `import { InputCheckbox } from '@thoth-dev/grid-ds';`

Square box for an independent on/off choice, or a group of boxes (`options`) for several choices. Also exported as `InputCheckbox`. `Input.Switch` shares this preview.

- `value`/`defaultValue` are `true`, `false` or `null`. `null` is the dash of a "select all" parent: the element is `indeterminate` and has `aria-checked="mixed"`. A click on it gives `true`. There is no `checked` prop.
- `onValueChange(boolean)`. `label` goes next to the box, not above it.
- With `options` it is a group of native checkboxes in a fieldset, `label` is the legend, `value`/`defaultValue` are a string array and `onValueChange(string[])` gets the new array. Without `options` it is the single checkbox above, and a string array is a type error.
- Group options: `{value, label, description?, disabled?}[]`. `layout` is `list` (default) or `cells` (joined cards with a tint when checked; `minWidth` sets the cell width, default 180). `name` submits one entry per checked value, and `required` in a `Form` fails when none is checked.
- Native input underneath: `ref` points to it, and `name` submits `on` when checked (set `nativeProps={{ value }}` to change it).
- `locked` keeps focus and the value but ignores clicks and Space; `disabled` fades it.
- The focus ring goes around the whole row (box and label), inside it. The row has 4px by 8px of padding with an equal negative margin, so the layout does not change.

Do: use it for options that take effect on save; use a group with `layout="cells"` when each option needs a line of explanation.
Don't: use it for a setting that applies immediately; use `Input.Switch`.
