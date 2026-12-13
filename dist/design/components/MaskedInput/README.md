# MaskedInput

Text field that formats what you type with a mask. The base for `CpfInput`, `CnpjInput`, `PhoneInput` and `CepInput`.

- `mask`: `0` is a digit, `A` a letter, `*` a letter or digit; anything else is a fixed separator (`'000.000.000-00'`). Pass a function `(raw) => mask` to switch masks by length.
- `value`/`defaultValue` hold the raw text without separators; `onValueChange(raw, formatted)` reports both.
- The caret stays next to the character you typed, even in the middle. Paste accepts formatted or raw text. Backspace over a separator deletes the character before it.
- `uppercase` upper-cases letters. `sanitize(text, pasted)` rewrites the text before it is masked.
- Digit-only masks set `inputMode="numeric"`. Label, hint, error, `prefix`, `suffix` and density work as in `Input`.

Do: store the raw value and format only for display.
Don't: validate in the mask; use `CpfInput` or `CnpjInput` for documents.
