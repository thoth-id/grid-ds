# Input.Mask

Group: Forms

Import: `import { InputMask } from '@thoth-dev/grid-ds';`

Text field that formats what you type with a mask and can check the result. Also exported as `InputMask`. `Input.Tel` is the same field with the `phone` mask.

```tsx
<Input.Mask mask="cpf" />            // Grid preset
<Input.Mask mask="placa" />          // registered by the app
<Input.Mask mask="00/00/0000" />     // one-off
```

## Tokens

| Token | Accepts |
| --- | --- |
| `0` | a digit |
| `A` | a letter |
| `*` | a letter or a digit |
| any other character | a fixed separator (`.`, `-`, `/`, space) |

A mask may add its own tokens with one regex per character: `{ mask: 'HH:HH:HH', tokens: { H: /[0-9a-f]/i } }`. A custom token replaces a built-in one with the same character. A regex as the whole mask is not supported. A function `(raw) => mask` picks the mask from the raw value (the `phone` preset switches between 10 and 11 digits).

## Value

- `value`/`defaultValue` hold the raw text without separators; `onValueChange(raw)` reports it. Format it for display with `formatCpf`, `formatCnpj`, `formatPhone` and `formatCep`. `onChange(event)` is the native event.
- `name` submits the raw value through a hidden input; the visible field has no `name`.
- The caret stays next to the character you typed, even in the middle. Paste accepts formatted or raw text. Backspace over a separator deletes the character before it.
- `uppercase` upper-cases letters. `sanitize(text, pasted)` rewrites the text before it is masked.
- The mask sets the mobile keyboard: `inputMode="numeric"` when every slot is `0`, text otherwise. `nativeProps.inputMode` overrides it.
- The common props (`label`, `hint`, `error`, `prefix`, `suffix`, `size`, `locked`...) work as in `Input`.

## Validation

A mask may have `validate(raw)` that returns `true` or the message to show. The message appears on blur and as soon as the field is full; an empty field is never flagged. The `error` prop wins, and a locked field shows no validation error.

Presets bring their own check and translated message: `cpf` and `cnpj` check the check digits (`cnpj` also accepts the alphanumeric CNPJ), `phone` needs 10 or 11 digits, `cep` needs 8. `isCpf` and `isCnpj` work outside forms.

## Presets

`cpf`, `cnpj`, `phone` and `cep` set the mask, the placeholder, upper-casing for `cnpj` and the validation above.

## Registry

Masks of your app are defined once, with names the IDE lists:

```ts
// masks.ts
import { defineMasks } from '@thoth-dev/grid-ds';

export const masks = defineMasks({
  placa: { mask: 'AAA-0A00', validate: isPlaca },
  sku:   { mask: 'AA-0000' },
  hex:   { mask: 'HH:HH:HH', tokens: { H: /[0-9a-f]/i } },
});

declare module '@thoth-dev/grid-ds' {
  interface Register { masks: typeof masks }
}
```

```tsx
<GridProvider masks={masks}>
  <Input.Mask mask="placa" />
</GridProvider>
```

`mask` resolves as: registered name, then preset name, then a one-off string. A registered name may shadow a preset. A `MaskDefinition` is `{ mask, tokens?, validate?, uppercase?, placeholder?, sanitize? }`.

JSON works for masks without `validate` and without regex tokens: `defineMasks(jsonFile)`.

Do: store the raw value and format only for display.
Don't: put business rules in `sanitize`; use `validate`.
