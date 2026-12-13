# Input.Mask

Group: Forms

Import: `import { InputMask } from '@thoth-dev/grid-ds';`

Text field that formats what you type with a mask. Also exported as `InputMask`. `Input.Tel` is the same field with the `phone` mask.

- `mask`: `0` is a digit, `A` a letter, `*` a letter or digit; anything else is a fixed separator (`'000.000.000-00'`). Pass a function `(raw) => mask` to switch masks by length. The names `cpf`, `cnpj`, `phone` and `cep` pick a ready mask with its placeholder.
- `value`/`defaultValue` hold the raw text without separators; `onValueChange(raw)` reports the raw text; format it with `formatCpf`, `formatPhone` and the like. `onChange(event)` is the native event.
- The caret stays next to the character you typed, even in the middle. Paste accepts formatted or raw text. Backspace over a separator deletes the character before it.
- `uppercase` upper-cases letters. `sanitize(text, pasted)` rewrites the text before it is masked.
- Digit-only masks set `inputMode="numeric"`. The common props (`label`, `hint`, `error`, `prefix`, `suffix`, `size`, `locked`...) work as in `Input`.
- `name` submits the raw value (no separators) through a hidden input; the visible field has no `name`.

Do: store the raw value and format only for display.
Don't: validate in the mask; use `CpfInput` or `CnpjInput` for documents.
