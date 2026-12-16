# Input.Date

Group: Forms

Import: `import { InputDate } from '@thoth-dev/grid-ds';`

Date field that opens a month grid of joined square cells. Also exported as `InputDate`.

- `value`/`defaultValue` are ISO `YYYY-MM-DD` strings or `null`. `onValueChange(value)` gets the string, or `null` when cleared.
- `min`, `max` disable days outside the range. `locale` (e.g. `pt-BR`) formats the trigger, month and weekday names; `weekStart` (0 Sunday, 1 Monday).
- Clear with the button beside the field, or with Delete or Backspace on the trigger.
- Keyboard: Down arrow opens, arrows move a day or week, PageUp and PageDown a month, Home and End the week, Enter picks, Esc closes.
- `ref` goes to the trigger button. `name` submits the ISO string (empty when there is no date) through a hidden input.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.
- `locked` keeps focus and `aria-readonly` but the popover does not open and nothing changes; the value is still submitted. `disabled` is not submitted.
- `prefix`, `suffix`, `size`, `label`, `hint`, `error` and the other common props work as on Input.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. `ref` stays on the field, so there is no `open()` handle. A locked or disabled field shows closed; when `open` is controlled, close it from the parent too.

Do: set `locale` from the product's language.
Don't: use it for birth dates far in the past; use three fields or `Input.Mask`.
