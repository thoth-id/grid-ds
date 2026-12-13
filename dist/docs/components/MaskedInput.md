# MaskedInput

Group: Forms

Import: `import { MaskedInput } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MaskedInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix' | 'value' | 'defaultValue' | 'onChange'>, FieldProps {
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  /** `0` digit, `A` letter, `*` letter or digit; any other character is a fixed separator. A function picks the mask from the raw value. */
  mask: string | ((raw: string) => string);
  /** Raw value, without separators */
  value?: string;
  defaultValue?: string;
  onValueChange?: (raw: string, formatted: string) => void;
  /** Upper-case every letter typed */
  uppercase?: boolean;
  /** Rewrites the typed or pasted text before it is masked */
  sanitize?: (text: string, pasted: boolean) => string;
}
```

Text field that formats what you type with a mask. The base for `CpfInput`, `CnpjInput`, `PhoneInput` and `CepInput`.

- `mask`: `0` is a digit, `A` a letter, `*` a letter or digit; anything else is a fixed separator (`'000.000.000-00'`). Pass a function `(raw) => mask` to switch masks by length.
- `value`/`defaultValue` hold the raw text without separators; `onValueChange(raw, formatted)` reports both.
- The caret stays next to the character you typed, even in the middle. Paste accepts formatted or raw text. Backspace over a separator deletes the character before it.
- `uppercase` upper-cases letters. `sanitize(text, pasted)` rewrites the text before it is masked.
- Digit-only masks set `inputMode="numeric"`. Label, hint, error, `prefix`, `suffix` and density work as in `Input`.

Do: store the raw value and format only for display.
Don't: validate in the mask; use `CpfInput` or `CnpjInput` for documents.
