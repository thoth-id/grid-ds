# CardGrid

Group: Layout

Import: `import { CardGrid } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface CardGridProps {
  children?: ReactNode;
  className?: string;
  minWidth?: number;
}
```

Lays cards out in a responsive grid where neighbours share one border line instead of gaps.

- `children`: `Card` elements. `minWidth` (px, default 200) sets the narrowest column before wrapping.

Do: use for metric tiles, settings sections, galleries.
Don't: mix cards of very different heights in one row; split them into two grids.
