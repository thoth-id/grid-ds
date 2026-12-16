# Badge

Group: Feedback

Import: `import { Badge } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BadgeProps {
  children?: ReactNode;
  className?: string;
  dot?: boolean;
  tone?: Tone;
}
```

Short status label; the main place where status colour appears.

- `tone`: `neutral` (default), `info`, `success`, `warning`, `danger`. `dot` adds a 6px square in the tone colour.
- Text is the meaning; colour only reinforces it.

Do: one or two words, sentence case.
Don't: use colour tones for categories or tags; use `neutral`.
