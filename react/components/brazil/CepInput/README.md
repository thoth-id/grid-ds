# CepInput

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
