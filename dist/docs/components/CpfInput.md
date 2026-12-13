# CpfInput

Group: Forms

Import: `import { CpfInput } from '@thoth-dev/grid-ds';`

CPF field (`000.000.000-00`) with check-digit validation.

- `value`/`defaultValue`: the 11 digits; `onValueChange(raw, formatted)`.
- `validateOn`: `blur` (default) shows the error after the field loses focus; `change` shows it as soon as the 11 digits are typed. Once shown, it updates while typing.
- The error text is "Invalid CPF" (key `br.cpf.invalid`); pass `error` to replace it, for example for a CPF that is already registered.
- `onValidChange(valid)` fires when the number becomes valid or invalid.
- `isCpf(value)` and `formatCpf(value)` are also exported. Repeated digits such as 111.111.111-11 are rejected.

Do: disable the submit button until `onValidChange` reports true.
Don't: treat a valid CPF as proof of identity; check it on the server too.
