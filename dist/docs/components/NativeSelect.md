# NativeSelect

Group: Forms

Import: `import { NativeSelect } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldProps { options: SelectOption[]; placeholder?: string }
```

The browser's own select, styled like `Input`. Opens the system picker on phones.

- `options`: `{value, label, disabled?}[]`, `placeholder`, `label`, `hint`, `error`, plus native select props.

Do: prefer it in the App variant and for long, plain lists on mobile.
Don't: use when options need icons or search; use `Select` or `Combobox`.
