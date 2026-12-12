# FormSubmit

Group: Forms

Import: `import { FormSubmit } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FormSubmitProps extends Omit<ButtonProps, 'type'> {}
```

The submit `Button` of a `Form` (primary, `type="submit"`). While the form submits it shows a Spinner and is disabled; pressing Enter in a field also submits.

- Children default to "Submit"; pass your own label ("Create account"). Other props go to `Button` (`variant`, `size`, `icon`).
- Pass `disabled` only for reasons the user can see; do not tie it to validity.
