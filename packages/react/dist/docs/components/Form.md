# Form

Group: Forms

Import: `import { Form } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FormProps<V = FormValues, I = V> extends Omit<FormHTMLAttributes<HTMLFormElement>, 'children' | 'onSubmit'> {
  children?: ReactNode;
  /** Starting values, shaped like `V`; any part may be left out. `reset` returns to them */
  initialValues?: FormInitial<I>;
  /** Form-level check: returns `{ 'field.path': message }`. Runs on every change; keep it synchronous */
  validate?: (values: I) => Record<string, string | undefined> | void;
  /** Wait before an async rule runs after typing (default 300) */
  validateDelay?: number;
  /**
   * Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError
   * }` to show server errors
   */
  onSubmit: (values: V, helpers: FormHelpers<I>) => void | FormServerErrors | Promise<void | FormServerErrors>;
}
```

Fields register themselves by `name`: no wrapper around each field and no `{...register()}`. `createForm(schema)` returns components typed from the schema, and `onSubmit` receives values shaped like the API JSON. No dependencies.

```tsx
const cadastro = createForm({
  nome: 'string',
  endereco: { cep: 'string', cidade: 'string' },
  telefones: [{ tipo: 'string', numero: 'string' }],
});

<cadastro.Form initialValues={...} onSubmit={(valores) => salvar(valores)}>   // valores typed
  <cadastro.Input name="nome" label="Nome" required />

  <cadastro.Scope name="endereco">
    <cadastro.Input.Mask name="cep" mask="cep" label="CEP" />
    <cadastro.Input name="cidade" label="Cidade" />
  </cadastro.Scope>

  <cadastro.List name="telefones" add="Adicionar telefone">
    {(t, { remove }) => (
      <>
        <t.Input.Tel name="numero" label="Telefone" />
        <Button onClick={remove}>Remover</Button>
      </>
    )}
  </cadastro.List>

  <cadastro.Submit>Salvar</cadastro.Submit>
</cadastro.Form>
```

Without a schema, `Form` works the same with `name` as a plain string: `h(Form, { onSubmit }, h(Input, { name: 'email', required: true }), h(Form.Submit))`. Every `Input` variation with a `name` inside a `Form` registers, and so does a custom field with `useField`. Without a `Form` they work alone.

## Form props

- `initialValues`: optional, shaped like the values, any part may be left out (an empty field starts empty, a list starts with the items given). `reset` returns to it.
- `onSubmit(values, helpers)`: runs only when every field is valid and may return a promise. While it runs, fields, `Form.Reset` and `Form.Submit` are disabled and `Form.Submit` shows a Spinner. `values` is nested: `{ endereco: { cidade }, telefones: [{ numero }] }`. Only mounted fields are included; an empty list is `[]`.
- Server errors: return or throw `{ fieldErrors: { 'endereco.cidade': 'Unknown city' }, formError: 'Try again later' }`. Field errors show on their fields and move focus to the first one; a field error clears when that field changes. Any other thrown error shows a generic form message. `helpers` has `setFieldError(path, message)`, `setFormError`, `setValue(path, value)`, `getValues()` and `reset`.
- `validate(values)`: form-level check that returns `{ 'field.path': message }` for cross-field rules. It runs on every change, so keep it synchronous.
- `validateDelay`: wait before an async rule runs after typing (default 300ms).
- Other props go to the `<form>` element. It is `noValidate`: the browser shows no bubbles.

## Field rules

A field takes its rules from the Input props that exist already: `required`, `minLength`, `maxLength`, `min`, `max`, plus the format check of `Input.Email`, `Input.Url` and the masks. For an async or custom check use the `validate` prop of the field, `validate={(value, values) => api.free(value).then((ok) => ok || 'Already in use')}`: it returns the message (or `false`), may return a promise, runs 300ms after the last change (at once on blur and submit) and only the latest call counts; "Checking..." shows in the hint meanwhile. The schema can carry rules too (below); the field props win over the schema.

## Names, Scope and List

| Component | What it does |
| --- | --- |
| `Scope name="endereco"` | Groups fields: `cidade` inside it is `endereco.cidade`. Renders no element. |
| `List name="telefones"` | Repeats its children once per item: `numero` inside it is `telefones[0].numero`. Items keep their own state when another is removed. |

Two ways inside `Scope` and `List`:

| Form | What TypeScript checks | When |
| --- | --- | --- |
| Direct: `<cadastro.Input name="cidade" />` | the name exists somewhere in the schema | simple groups |
| Function: `{(e) => <e.Input name="cidade" />}` | only the names of that group | lists with add and remove, or full checking |

In the direct form, Grid also warns in the console (development only, once per name) when the full path is not in the schema. A `List` needs the function form to get `{ index, count, remove, move(to) }` of each item. The function receives `{ Input, Scope, List, useField }` limited to that group.

Adding items: `add="Adicionar telefone"` draws a secondary button under the items. For your own control pass a function, `add={(add, { count, full }) => <Button onClick={() => add({ tipo: 'celular' })}>Mais</Button>}`; `add(initialItem?)` appends an item. `max` stops adding, and disables the built-in button. Start with items by giving them in `initialValues`.

## Schema sources

| Source | Typed | Validation |
| --- | --- | --- |
| Object in `.ts`: `'string'`, `'number'`, `'boolean'`, `'date'`, `'time'`, `'file'`, `'files'`, `'strings'`, `'dateRange'`, or `{ type, required, min, max, minLength, maxLength, email, pattern, validate }`; nested objects; lists as `[itemSchema]` | names and values | the rules above |
| JSON (`import schema from './cadastro.json'`) | names; values are `unknown` | declarative rules only (`pattern` is a string) |
| Standard Schema v1 (zod, valibot, arktype: anything with `~standard`) | names and values, from its output type | all of it, including cross-field; `onSubmit` gets the parsed output |

JSON limitation: TypeScript widens JSON strings to `string`, so a leaf's type name is not known and its value is `unknown`. Names stay typed. To type the values too, tag the import: `createForm(schema as FormTyped<Cadastro>)`. A group that has a field called `type` must write it as `{ type: { type: 'string' } }`.

A Standard Schema validates the whole nested values object; each issue goes to the field named by its `path` (`['telefones', 0, 'numero']` is `telefones[0].numero`). An issue with no matching field shows in the form message. The schema sees only the values of mounted fields, and `onSubmit` receives the parsed output of those; a field the page does not render is missing, so a schema that requires it fails. `initialValues`, `validate`, `getValues` and `useField` are typed with the schema's input type, `onSubmit` with its output type. Grid cannot read the shape of a Standard Schema, so the development warning for a name outside the schema does not run for it. A sync schema runs on every change, an async one after the wait of an async rule and on submit.

## Custom fields

```tsx
function Stars({ name }: { name: string }) {
  const f = useField<number>(name, { defaultValue: 0, pick: true });
  return <StarPicker id={f.id} value={f.value} onChange={f.setValue} onBlur={f.onBlur} aria-invalid={f.invalid} />;
}
```

`useField(name, { defaultValue, label, rules, pick })` returns `{ id, name, value, setValue, onBlur, error, checking, disabled, invalid }`. It registers under the full path, validates like any field, and works alone outside a Form. `pick` shows the error on change instead of on blur. `useForm()` returns `{ submitting, submitCount, formError, submit, setValue, setFieldError, setFormError, getValues, reset }` for buttons and status text.

## Parts

- `Form.Submit`: primary submit button; shows a Spinner and is disabled while sending. Pressing Enter in a field also submits.
- `Form.Reset`: returns every field and list to `initialValues`; disabled while sending.
- `Form.Error`: shows the form-level message. Without one, the message shows in the summary.

## When errors show

- Nothing shows while the user types the first time.
- After a change, an error shows when the field loses focus. Lists, checkboxes, switches, radios, dates and other pick controls have no typing, so their error shows on change.
- A blur without a change shows nothing.
- On submit every field shows its error. After the first submit, errors update on every change.

On submit with errors, focus moves to the first invalid field in document order. With 3 or more errors an alert at the top of the form lists them, each a link that focuses its field. A form-level message shows in that alert unless the form has a `Form.Error`.

Typing in a field re-renders that field only: the form keeps no values in state and reads them when it validates, submits or resets.

Do: put `Form.Submit` last and keep one primary action per form.
Don't: disable `Form.Submit` until the form is valid; people then cannot learn what is wrong.
