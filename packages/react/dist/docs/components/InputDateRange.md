# Input.DateRange

Group: Forms

Import: `import { InputDateRange } from '@thoth-dev/grid-ds';`

Date field for a start and an end day. It opens a popover with two months side by side (one on narrow screens) and a column of presets. Also exported as `InputDateRange`.

- `value`/`defaultValue` are `{start, end}` in ISO `YYYY-MM-DD`, or `null`. `onValueChange(range)` gets the range, or `null` when cleared.
- First click sets the start, hover previews the range, second click sets the end and closes. Picking the later day first also works.
- `presets`: array of `{label, value}` where `value` is a range or a function returning one. Default: Today, Last 7 days, Last 30 days, This month, Last month. `presets: false` hides the column.
- `min`, `max` disable days outside the limits. `locale` and `weekStart` work as on Input.Date.
- Clear with the button beside the field, or with Delete or Backspace on the trigger.
- Keyboard: Down arrow opens, arrows move a day or week, PageUp and PageDown a month, Home and End the week, Esc closes.
- `ref` goes to the trigger button. `name` submits two hidden inputs, `name.start` and `name.end`.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.
- `locked` keeps focus and `aria-readonly` but the popover does not open and nothing changes; the value is still submitted.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. `ref` stays on the field, so there is no `open()` handle. A locked or disabled field shows closed; when `open` is controlled, close it from the parent too.

Do: offer presets that match how the product reports (last 30 days, this month).
Don't: use it for a single date; use Input.Date.
