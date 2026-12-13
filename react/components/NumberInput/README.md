# NumberInput

A number field with joined minus and plus buttons.

- `value`/`defaultValue` are numbers or `null`. `onChange(value)` fires while typing (not clamped) and on every step.
- `min`, `max` and `step` (default 1). Values are clamped on blur and when stepping. `precision` fixes the decimal places; by default it follows `step`.
- `locale` formats on blur and reads what people type: `locale="pt-BR"` shows `1.234,5`.
- Keyboard: Up and Down step, PageUp and PageDown step by 10, Home and End jump to `min` and `max`.
- Hold a button to repeat. The buttons are not tab stops; the field is the spinbutton.
- `prefix` and `suffix` work as on Input. `label`, `hint`, `error` too.

Do: set `min` and `max` whenever the real limit is known.
Don't: use it for codes or phone numbers; use Input.
