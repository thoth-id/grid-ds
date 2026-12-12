# Form

Group: Forms

Import: `import { Form } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, 'onSubmit' | 'children'> {
  initialValues: FormValues;
  /** Form-level check: returns `{ fieldName: message }`. Runs on every change; keep it synchronous */
  validate?: (values: FormValues) => Record<string, string | undefined> | void;
  /** Runs when every field is valid. May return a promise; return or throw `{ fieldErrors, formError }` to show server errors */
  onSubmit: (values: FormValues, helpers: FormHelpers) => void | FormServerErrors | Promise<void | FormServerErrors>;
  /** Wait before an async `validate` rule runs after typing (default 300) */
  validateDelay?: number;
  children?: React.ReactNode;
}
```

Holds the values, touched state and errors of a form, validates, and submits. No dependencies; fields are `FormField`.

```js
h(Form, { initialValues: { email: '' }, onSubmit: function (values, helpers) { return api.save(values); } },
  h(FormField, { name: 'email', label: 'Email', rules: { required: true, email: true } }, h(Input)),
  h(FormSubmit, null, 'Save'))
```

- `initialValues`: an object keyed by field name (flat names). `reset` returns to it.
- `onSubmit(values, helpers)` runs only when every field is valid and may return a promise. While it runs, fields, `FormReset` and `FormSubmit` are disabled and `FormSubmit` shows a Spinner.
- Server errors: return or throw `{ fieldErrors: { email: 'Already in use' }, formError: 'Try again later' }`. Field errors show on their fields and move focus to the first one; a field error clears when that field changes. Any other thrown error shows a generic form message. `helpers` has `setFieldError`, `setFormError`, `setValue` and `reset`.
- `validate(values)`: optional form-level check that returns `{ name: message }` for cross-field rules. It runs on every change, so keep it synchronous. Async checks go in a field's `validate` rule.
- `validateDelay`: wait before an async rule runs after typing (default 300ms).
- Other props go to the `<form>` element. It is `noValidate`: the browser shows no bubbles.

When errors show:
- Nothing shows while the user types the first time.
- After a change, an error shows when the field loses focus. Select, checkbox, switch, radio, date and other pick controls have no typing, so their error shows on change.
- A blur without a change shows nothing.
- On submit every field shows its error. After the first submit, errors update on every change.

On submit with errors, focus moves to the first invalid field in document order. With 3 or more errors an alert at the top of the form lists them, each a link that focuses its field. A form-level message shows in that alert unless the form has a `FormError`.

Do: put `FormSubmit` last and keep one primary action per form.
Don't: disable `FormSubmit` until the form is valid; people then cannot learn what is wrong.
