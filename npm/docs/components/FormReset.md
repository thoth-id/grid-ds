# FormReset

Group: Forms

Import: `import { FormReset } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FormResetProps extends Omit<ButtonProps, 'type'> {}
```

A `Button` that sets every field back to `initialValues` and clears errors, touched state and server messages. Disabled while the form submits.

- Children default to "Reset"; say what is lost ("Undo changes").
- `onClick` runs first, then the reset.
