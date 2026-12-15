# Spinner

Group: Feedback

Import: `import { Spinner } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string | null;
  className?: string;
}
```

Four squares that light up in turn; shows that something is in progress.

- `size`: `sm` (in buttons), `md`, `lg` (page or panel).
- `label` is read by screen readers (default "Loading"); pass `null` when visible text already says it.
- Takes the current text colour.
- Under `prefers-reduced-motion` it keeps stepping at a third of the speed.

Do: show it after about 300ms, and say what is loading.
Don't: use for content with a known shape; show the layout with empty `surface` blocks instead.
