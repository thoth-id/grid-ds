# FormError

Group: Forms

Import: `import { FormError } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FormErrorProps {
  className?: string;
}
```

Shows the form-level message from `onSubmit` (`formError`, or the generic message when it throws) as a danger `Alert`. Renders nothing when there is none.

- Place it above the actions. Without one, the message shows in the alert at the top of the form.
- For messages that belong to a field, return `fieldErrors` instead.
