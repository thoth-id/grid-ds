# Checkbox

Group: Forms

Import: `import { Checkbox } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> { label?: React.ReactNode; indeterminate?: boolean }
```

Square box for independent on/off choices and multi-select lists.

- `label`, `checked`/`defaultChecked`, `onChange`, `disabled`, `indeterminate` (a "some selected" parent).
- Native input underneath, so forms and keyboard work as usual.

Do: use for options that take effect on save.
Don't: use for a setting that applies immediately; use `Switch`.
