# Input.MultiSelect

Group: Forms

Import: `import { InputMultiSelect } from '@thoth-dev/grid-ds';`

A tags input. Chosen values are square tags with a remove button inside the field; typing filters a list. Also exported as `InputMultiSelect`.

- `options` are `{value, label, disabled?, group?, description?, keywords?, icon?}` (see `Input.Select`); search covers `label`, `description` and `keywords`.
- `renderOption` draws an option and `renderValue(option)` the text of a chosen tag, hidden from assistive tech; screen readers still get `label`, also in the remove button and the announcements. A value added with `creatable` has no option, so it is shown as typed.
- `value`/`defaultValue` are arrays of values; `onValueChange(values)` gets the new array.
- Enter adds the highlighted option. Arrow keys move, Escape closes. Backspace on an empty input removes the last tag.
- Filtering ignores case and accents: "juri" finds "Jurídico". Chosen options leave the list.
- `creatable` adds a `Create "text"` row; Enter or comma creates the value. `max` stops adding once reached.
- `name` submits one hidden input per value. `locked` keeps the tags and focus but hides the remove buttons and ignores typing.
- `label`, `hint`, `error`, `placeholder`, `size`, `required`, `disabled`, `defaultOpen`, `open` with `onOpen` and `onClose`. `ref` points to the text input.
- `Input.MultiSelect.Empty` (also `InputMultiSelectEmpty`) as a child replaces the text shown when nothing matches (default "No results"); a part wrapped in your own component is not found.
- Adds and removals are announced to screen readers.

Do: use it when people pick several values from a known set.
Don't: use it for fewer than four options; use `Input.Checkbox` with `options`.
