# Slider

Native range input with a square thumb and a filled track.

- `min` (0), `max` (100), `step` (1), `value`/`defaultValue`, `onChange(number)`, `label`, `disabled`.
- Shows the value on the right; `format(value)` changes how, `showValue: false` hides it.

Do: use where an approximate value is fine.
Don't: use for exact numbers; use an `Input` of type number.
