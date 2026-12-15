# Skeleton

Group: Feedback

Import: `import { Skeleton } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  className?: string;
}
```

Flat `surface-pressed` block that holds the place of content while it loads.

- `width`, `height` (any CSS length; default full width, 16px).

Do: match the real layout so nothing jumps when the content arrives.
Don't: use it for actions or for waits under 300ms.
