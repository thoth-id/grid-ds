# Progress

Group: Feedback

Import: `import { Progress } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ProgressProps {
  value?: number;
  label?: string;
  tone?: Exclude<Tone, 'neutral'>;
  className?: string;
}
```

4px bar for a task's progress; indeterminate when there is no `value`.

- `value` (0 to 100), `label` (for screen readers), `tone` (`success`, `warning`, `danger`) for quotas.
- Indeterminate: the bar slides across the track; under `prefers-reduced-motion` it fills the track and pulses in place.

Do: show the number next to it when it matters ("64%").
Don't: use for short waits; use `Spinner`.
