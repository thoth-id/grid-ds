# Input.Time

Group: Forms

Import: `import { InputTime } from '@thoth-dev/grid-ds';`

24-hour time field that opens two scrolling columns, hours and minutes, in IBM Plex Mono. Also exported as `InputTime`.

- `value`/`defaultValue` are `HH:mm` strings or `null`. `onValueChange(value)` gets the string, or `null` when cleared.
- `step` is the minute step (default 15). `min` and `max` (`HH:mm`) disable the hours and minutes outside the range.
- Picking an hour keeps the popover open; picking minutes closes it. Clear with the button beside the field, or with Delete or Backspace on the trigger.
- `hourLabel`, `minuteLabel` for translation.
- Keyboard: Down arrow opens, arrows move within a column, Tab moves between columns, Esc closes.
- `ref` goes to the trigger button. `name` submits the `HH:mm` string through a hidden input.
- `required` is exposed to assistive technology (`aria-required`) and to `Form`, not enforced by native browser validation.
- `locked` keeps focus and `aria-readonly` but the popover does not open and nothing changes; the value is still submitted.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. `ref` stays on the field, so there is no `open()` handle. A locked or disabled field shows closed; when `open` is controlled, close it from the parent too.

Do: use `step` 5, 10, 15 or 30 to match what the product accepts.
Don't: use it for durations; use Input.Number with a `suffix`.
