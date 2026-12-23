# Input.Select

Group: Forms

Import: `import { InputSelect } from '@thoth-dev/grid-ds';`

Single choice from a short list, opened as a square listbox under the trigger. Also exported as `InputSelect`.

- `options`: `{value, label, disabled?, group?, description?, keywords?, icon?}[]` (`InputListOption`, shared with `Input.Combobox` and `Input.MultiSelect`). `value`/`defaultValue` are a string or `null` (nothing chosen); `onValueChange(value)` gets the chosen string.
- `group` lists the options with the same name together under it; screen readers hear the group. `description` is a second line in muted ink. `icon` is a Material Symbols name or your own node, such as a bank logo, drawn before the label in the list and in the field. `keywords` only matter to the pickers that search.
- `renderOption(option, {selected, query})` draws the content of an option and `renderValue(option)` the chosen value in the closed field, both hidden from assistive tech: screen readers still get the plain `label` (and `description`). To mask names, mask in both functions; `label` stays in the accessibility tree, never on screen.
- `native` renders the browser's own `<select>` (the system picker on phones), which shows `label` and `group` only. `ref` points to the `<select>`, or to the trigger button of the list.
- `placeholder`, `prefix`, `suffix`, `size`, `label`, `hint`, `error`, `required`, `disabled`, `locked`. `defaultOpen` is for previews and docs; `open` with `onOpen` and `onClose` controls the list (not with `native`). A locked or disabled field shows closed; when `open` is controlled, close it from the parent too.
- Keyboard: Arrow keys, Home, End, Enter or Space to choose, Esc to close. Outside click closes. The trigger is a `combobox`.
- `name` submits the chosen value (an empty string when none) through a hidden input; the native select submits itself.
- `locked` keeps focus and the submitted value but never opens.

Do: keep labels short; past about 12 options use `Input.Combobox`.
Don't: use it for two or three options; use `Input.Radio` or `Input.Switch`.
