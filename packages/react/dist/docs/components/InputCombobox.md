# Input.Combobox

Group: Forms

Import: `import { InputCombobox } from '@thoth-dev/grid-ds';`

Autocomplete: a text field that filters a list of options as you type. Also exported as `InputCombobox`.

- `options`: `{value, label, disabled?, group?, description?, keywords?, icon?}[]` (see `Input.Select`). `value`/`defaultValue` are a string or `null`; `onValueChange(value)` fires when an option is picked, and with `null` when the text is emptied.
- Matching ignores case and accents ("sao" finds "São Paulo") over `label`, `description` and `keywords`, and bolds the matched part of the label.
- `group` puts the options under a section name that screen readers hear.
- `renderOption(option, {selected, query})` draws an option and `renderValue(option)` draws the chosen value over the closed field. Both are hidden from assistive tech.
- Privacy masking: with `renderValue` the chosen `label` is never the input's value, so nothing visible can show it (undo, forced colors, a selection). The input stays empty until the user types, `renderValue` is drawn over it, and a visually hidden text with the label describes the input for screen readers. Typing searches, Backspace or Delete on the empty box clears the value, and leaving the field shows `renderValue` again. Mask the list too with `renderOption`; the text the user types is shown.
- `Input.Combobox.Empty` (also `InputComboboxEmpty`) as a child replaces the text shown when nothing matches (default "No results"); a part wrapped in your own component is not found. `placeholder`, `prefix`, `suffix`, `size`, `label`, `hint`, `error`, `required`, `disabled`, `locked`.
- Keyboard: Down opens, arrows move, Enter picks, Esc closes, then clears the text. `ref` points to the text input.
- `name` submits the chosen value through a hidden input, not the typed text.
- For server search, filter `options` yourself on change; the component shows what it gets.
- `defaultOpen` starts it open. `open` with `onOpen` and `onClose` controls it; they run when the user asks, not when `open` changes from outside. `ref` stays on the text input, so there is no `open()` handle. A locked or disabled field shows closed; when `open` is controlled, close it from the parent too. `defaultQuery` sets the starting text.

Do: use it when there are more than about 12 options.
Don't: use it for 2 to 5 options; use `Input.Radio`.
