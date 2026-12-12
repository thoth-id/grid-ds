# TimePicker

Group: Forms

Import: `import { TimePicker } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TimePickerProps extends FieldProps {
  /** 24-hour HH:MM */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Minute step, default 15 */
  step?: number;
  hourLabel?: string;
  minuteLabel?: string;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
```

24-hour time field that opens two scrolling columns, hours and minutes, in IBM Plex Mono.

- `value`/`defaultValue` as `HH:MM`, `onChange(value)`, `step` in minutes (default 15).
- Picking an hour keeps the popover open; picking minutes closes it.
- `hourLabel`, `minuteLabel` for translation. `label`, `hint`, `error`, `placeholder`, `disabled`.
- Keyboard: arrows move within a column, Tab moves between columns, Esc closes.

Do: use `step` 5, 10, 15 or 30 to match what the product accepts.
Don't: use for durations; use a number `Input` with a unit.
