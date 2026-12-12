# CepInput

Group: Forms

Import: `import { CepInput } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CepInputProps extends Omit<MaskedInputProps, 'mask' | 'uppercase' | 'sanitize'> {
  /** Called once the eighth digit is typed or pasted. `cep` is the 8 digits */
  onComplete?: (cep: string, formatted: string) => void;
}
```

Postal code field (`00000-000`).

- `value`/`defaultValue`: the 8 digits; `onValueChange(raw, formatted)`.
- `onComplete(cep, formatted)` runs once the eighth digit is typed or pasted. The component makes no network calls.
- `formatCep(value)` is also exported.

Look up the address from the app, for example with ViaCEP:

```js
async function fillAddress(cep) {
  const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
  const data = await res.json();
  if (data.erro) return setCepError('CEP not found.');
  setAddress({ street: data.logradouro, district: data.bairro, city: data.localidade, state: data.uf });
}
// <CepInput onComplete={fillAddress} error={cepError} />
```

Do: show the error from your lookup with `error`.
Don't: block typing while the request runs.
