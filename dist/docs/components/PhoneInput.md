# PhoneInput

Group: Forms

Import: `import { PhoneInput } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface PhoneInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Shows +55 as a fixed prefix */
  showCountryCode?: boolean;
}
```

Brazilian phone field. The mask follows the length: `(11) 3456-7890` for 10 digits, `(11) 91234-5678` for 11.

- `value`/`defaultValue`: digits only, area code first; `onValueChange(raw, formatted)`.
- `showCountryCode` shows `+55` as a fixed prefix. A pasted `+55 11 91234-5678` or `5511912345678` is stored without the 55.
- Sets `type="tel"` and `autoComplete="tel-national"`.
- `formatPhone(value)` is also exported.

Do: store the digits and add `+55` only when you send an SMS.
Don't: reject 10-digit numbers; landlines are valid.
