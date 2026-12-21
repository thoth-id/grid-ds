# Input.Checkbox

Group: Forms

Import: `import { InputCheckbox } from '@thoth-dev/grid-ds';`

Square box for independent on/off choices and multi-select lists. Also exported as `InputCheckbox`. `Input.Switch` shares this preview.

- `value`/`defaultValue` are `true`, `false` or `null`. `null` is the dash of a "select all" parent: the element is `indeterminate` and has `aria-checked="mixed"`. A click on it gives `true`. There is no `checked` prop.
- `onValueChange(boolean)`. `label` goes next to the box, not above it.
- Native input underneath: `ref` points to it, and `name` submits `on` when checked (set `nativeProps={{ value }}` to change it).
- `locked` keeps focus and the value but ignores clicks and Space; `disabled` fades it.
- The focus ring goes around the whole row (box and label), inside it. The row has 4px by 8px of padding with an equal negative margin, so the layout does not change.

Do: use it for options that take effect on save.
Don't: use it for a setting that applies immediately; use `Input.Switch`.
