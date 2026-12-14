# Alert

Group: Feedback

Import: `import { Alert } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AlertProps { tone?: Tone; role?: 'alert' | 'status' | 'note' | null; title?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }
```

Inline message about the current page, with a square status icon.

- `tone`: `neutral`, `success`, `warning`, `danger`; each has its own icon so colour is never the only cue.
- `title` (one line), `children` (one or two sentences), `action` (a small `Button`).
- `role`: `warning` and `danger` default to `role="alert"`, the others to `role="status"`. Pass `role="status"` for a warning that is already on the page at load, so it is not announced as urgent, or `role={null}` for a static note that should not be announced at all.

Do: say what happened and what to do next.
Don't: stack more than two; don't use it for success after every save (a short toast or inline text is enough).
