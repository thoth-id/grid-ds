# Textarea

Group: Forms

Import: `import { Textarea } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}
```

Multi-line text field with label, hint and error.

- Same props as `Input` plus native textarea props (`rows`, default 4). Resizes vertically only.

Do: size `rows` to the expected answer.
Don't: use for one-line answers.
