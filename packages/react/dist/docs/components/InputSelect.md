# Input.Select

Group: Forms

Import: `import { InputSelect } from '@thoth-dev/grid-ds';`

Single choice from a short list, opened as a square listbox under the trigger. Also exported as `InputSelect`.

- `options`: `{value, label, disabled?}[]`. `value`/`defaultValue` are a string or `null` (nothing chosen); `onValueChange(value)` gets the chosen string.
- `native` renders the browser's own `<select>` (the system picker on phones). `ref` points to the `<select>`, or to the trigger button of the list.
- `placeholder`, `prefix`, `suffix`, `size`, `label`, `hint`, `error`, `required`, `disabled`, `locked`. `defaultOpen` is for previews and docs; `open` with `onOpen` and `onClose` controls the list (not with `native`). A locked or disabled field shows closed; when `open` is controlled, close it from the parent too.
- Keyboard: Arrow keys, Home, End, Enter or Space to choose, Esc to close. Outside click closes. The trigger is a `combobox`.
- `name` submits the chosen value (an empty string when none) through a hidden input; the native select submits itself.
- `locked` keeps focus and the submitted value but never opens.

Do: keep labels short; past about 12 options use `Input.Combobox`.
Don't: use it for two or three options; use `Input.Radio` or `Input.Switch`.
