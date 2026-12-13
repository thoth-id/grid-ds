# Alert

Group: Feedback

Import: `import { Alert } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AlertProps { tone?: Tone; title?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }
```

Inline message about the current page, with a square status icon.

- `tone`: `neutral`, `success`, `warning`, `danger`; each has its own icon so colour is never the only cue.
- `title` (one line), `children` (one or two sentences), `action` (a small `Button`).
- `warning` and `danger` use `role="alert"`, the others `role="status"`.

Do: say what happened and what to do next.
Don't: stack more than two; don't use it for success after every save (a short toast or inline text is enough).
