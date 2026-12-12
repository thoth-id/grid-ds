# CnpjInput

Group: Forms

Import: `import { CnpjInput } from '@thoth-dev/grid-ds';`

CNPJ field (`00.000.000/0000-00`) with check-digit validation. It accepts the new alphanumeric CNPJ, valid from July 2026.

- Alphanumeric format: the first 12 characters are digits or letters, the last 2 are numeric check digits (`12.ABC.345/01DE-35`). Letters are upper-cased and count as their ASCII code minus 48 when the check digits are computed. Numeric CNPJs are still valid.
- `value`/`defaultValue`: the 14 characters; `onValueChange(raw, formatted)`.
- `validateOn`: `blur` (default) or `change` (as soon as 14 characters are typed).
- The error text is "Invalid CNPJ" (key `br.cnpj.invalid`); pass `error` to replace it. `onValidChange(valid)` fires on changes.
- `isCnpj(value)` and `formatCnpj(value)` are also exported. Repeated characters are rejected.
- The keyboard is the text one, because letters are allowed.

Do: keep the column in your database as text, not a number.
Don't: strip letters before sending the value to your API.
