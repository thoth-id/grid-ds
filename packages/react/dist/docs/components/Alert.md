# Alert

Group: Feedback

Import: `import { Alert } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface AlertProps {
  /** `Alert.Title`, `Alert.Content` and `Alert.Actions`. The actions sit at the end, whatever their place. */
  children?: ReactNode;
  className?: string;
  role?: AlertRole | null;
  tone?: Tone;
}
```

Inline message about the current page, with a square status icon.

- `tone`: `neutral`, `info`, `success`, `warning`, `danger`; each has its own icon so colour is never the only cue.
- Parts as children: `Alert.Title` (one line), `Alert.Content` (one or two sentences) and `Alert.Actions` (a small `Button`). The title and content render in the order written; the actions sit at the end whatever their place. Flat exports: `AlertTitle`, `AlertContent`, `AlertActions`. A part wrapped in your own component is not found.
- `role`: `warning` and `danger` default to `role="alert"`, the others to `role="status"`. Pass `role="status"` for a warning that is already on the page at load, so it is not announced as urgent, or `role={null}` for a static note that should not be announced at all.

Do: say what happened and what to do next.
Don't: stack more than two; don't use it for success after every save (a short toast or inline text is enough).
