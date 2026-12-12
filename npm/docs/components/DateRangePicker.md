# DateRangePicker

Group: Forms

Import: `import { DateRangePicker } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface DateRangePickerProps extends FieldProps {
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (value: DateRange) => void;
  /** Quick ranges listed beside the calendars. Pass false to hide them. */
  presets?: DateRangePreset[] | false;
  min?: string;
  max?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  /** 0 = Sunday, 1 = Monday */
  weekStart?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  placeholder?: string;
  disabled?: boolean;
  defaultOpen?: boolean;
  id?: string;
}
```

Date field for a start and an end day. It opens a popover with two months side by side (one on narrow screens) and a column of presets.

- `value`/`defaultValue` as `{start, end}` in ISO `YYYY-MM-DD`, `onChange(range)`.
- First click sets the start, hover previews the range, second click sets the end and closes. Picking the later day first also works.
- `presets`: array of `{label, value}` where `value` is a range or a function returning one. Default: Today, Last 7 days, Last 30 days, This month, Last month. `presets: false` hides the column.
- `locale` (e.g. `pt-BR`) formats the trigger, month and weekday names; `weekStart` (0 Sunday, 1 Monday).
- `min`, `max` disable days outside the limits. `label`, `hint`, `error`, `placeholder`, `disabled`.
- Keyboard: arrows move a day or week, PageUp/PageDown a month, Home/End the week, Enter to pick, Esc to close.
- The range is shaded with `surface-pressed`; both ends are filled with `primary`.

Do: offer presets that match how the product reports (last 30 days, this month).
Don't: use it for a single date; use DatePicker.
