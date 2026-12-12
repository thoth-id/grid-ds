# Switch

Group: Forms

Import: `import { Switch } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SwitchProps { 'aria-label'?: string; 'aria-labelledby'?: string; checked?: boolean; defaultChecked?: boolean; onChange?: (checked: boolean) => void; label?: React.ReactNode; disabled?: boolean; id?: string; className?: string }
```

Square toggle for a setting that takes effect immediately.

- `checked`/`defaultChecked`, `onChange(checked)`, `label` (or `aria-label`/`aria-labelledby` when there is no visible label), `disabled`.
- A `role="switch"` button; Space and Enter toggle it.

Do: label the setting, not the state ("Notifications", not "On").
Don't: use inside a form that needs a Save button; use `Checkbox`.
