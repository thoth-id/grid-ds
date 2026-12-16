# Input.Slider

Group: Forms

Import: `import { InputSlider } from '@thoth-dev/grid-ds';`

Native range input with a square thumb and a filled track. Also exported as `InputSlider`.

- `min` (0), `max` (100), `step` (1), `value`/`defaultValue` (numbers), `onValueChange(number)`, `label`, `hint`, `error`, `size`.
- Shows the value on the right; `format(value)` changes how, `showValue={false}` hides it.
- `ref` points to the range input (the thumb), and `name` submits its value.
- `locked` keeps focus and `aria-readonly` but ignores drags, clicks and keys.

Do: use it where an approximate value is fine.
Don't: use it for exact numbers; use `Input.Number`.
