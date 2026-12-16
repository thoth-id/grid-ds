# Input.Number

Group: Forms

Import: `import { InputNumber } from '@thoth-dev/grid-ds';`

A number field with joined minus and plus buttons. Also exported as `InputNumber`.

- `value`/`defaultValue` are numbers or `null`. `onValueChange(value)` fires while typing (not clamped) and on every step.
- `min`, `max` and `step` (default 1). Values are clamped on blur and when stepping. `precision` fixes the decimal places; by default it follows `step`. `decrementLabel` and `incrementLabel` name the minus and plus buttons (defaults from `GridProvider`).
- `locale` formats on blur and reads what people type: `locale="pt-BR"` shows `1.234,5`.
- Keyboard: Up and Down step, PageUp and PageDown step by 10, Home and End jump to `min` and `max`.
- Hold a button to repeat. The buttons are not tab stops; the field is the spinbutton.
- `name` submits the plain number (not the formatted text) through a hidden input. `locked` ignores typing, steps and keys but keeps focus.
- `prefix`, `suffix`, `size`, `label`, `hint`, `error` and the other common props work as on Input.

Do: set `min` and `max` whenever the real limit is known.
Don't: use it for codes or phone numbers; use Input.
