# Select

Single choice from a short list, opened as a square listbox under the trigger.

- `options`: `{value, label, disabled?}[]`. `value`/`onChange` for controlled use, `defaultValue` otherwise.
- `label`, `hint`, `error`, `placeholder`, `disabled`.
- Keyboard: Arrow keys, Home, End, Enter or Space to choose, Esc to close. Outside click closes.
- `defaultOpen` is for previews and docs.

Do: keep labels short; past about 12 options, add search (a Combobox, not part of the core).
Don't: use it for two options; use `RadioGroup` or `Switch`.
