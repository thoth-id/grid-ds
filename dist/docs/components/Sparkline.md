# Sparkline

Group: Data

Import: `import { Sparkline } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SparklineProps {
  data: number[];
  height?: number;
  showLast?: boolean;
  format?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  label?: string;
  className?: string;
}
```

A small trend line with no axes, for a metric card or a table row. It fills the width of its container.

- `data`: the numbers, oldest first. `height` in px (default 32).
- `showLast` adds a square dot on the last point and prints its value in mono beside the line.
- `format` and `locale` shape the numbers in the label and the last value.
- Exposed as `role="img"` with a label like "Revenue: 12 points, last R$ 41.000, lowest R$ 18.000, highest R$ 41.000". Set `label` to name it.
- The line is always `ink`. The scale is the data's own range, so compare shapes, not heights, between sparklines.

Do: put the current figure next to it as text.
Don't: use it to read exact values; use `LineChart` or `BarChart`.
