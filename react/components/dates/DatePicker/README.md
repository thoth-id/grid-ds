# DatePicker

Date field that opens a month grid of joined square cells.

- `value`/`defaultValue` as ISO `YYYY-MM-DD`, `onChange(iso)`.
- `locale` (e.g. `pt-BR`) formats the trigger, month and weekday names; `weekStart` (0 Sunday, 1 Monday).
- `min`, `max` disable days outside the range. `label`, `hint`, `error`, `placeholder`, `disabled`.
- Keyboard: arrows move a day or week, PageUp/PageDown a month, Home/End the week, Enter to pick, Esc to close.
- Today has an `ink` underline; the selected day is filled with `primary`.

Do: set `locale` from the product's language.
Don't: use it for birth dates far in the past; use three inputs or a typed field.
