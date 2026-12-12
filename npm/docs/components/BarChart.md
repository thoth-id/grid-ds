# BarChart

Group: Data

Import: `import { BarChart } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface BarChartProps {
  categories: string[];
  series?: BarSeries[];
  data?: number[];
  name?: string;
  orientation?: 'vertical' | 'horizontal';
  height?: number;
  format?: (value: number) => string;
  axisFormat?: (value: number) => string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  thresholds?: ChartThreshold[];
  label?: string;
  className?: string;
}
```

Bars for comparing amounts across categories: revenue per month, orders per channel. Hand-drawn SVG that fills the width of its container.

- `categories` and `data` for one series, or `series: [{name, data}]` for grouped bars. The first series is `ink`, the next ones `ink-muted` and `ink-subtle`. A legend appears when there is more than one series.
- `orientation`: `vertical` (default) or `horizontal`. Use horizontal for long category names.
- `height` in px (default 240). The width follows the container.
- `format` writes values in the popover and the labels (default `toLocaleString(locale)`); `axisFormat` shortens axis ticks ("R$ 40 mil"). `locale` sets the default format.
- `thresholds: [{value, label, tone}]` draws a dashed line. `tone` is `danger` (default), `warning` or `success`; status colours are used only here.
- Hover a category to see its values in a square popover. Tab into the chart and use the arrow keys, Home and End to move between bars; Escape hides the popover.
- Exposed as `role="img"` with `label` plus a hidden table with every value for screen readers. Always set `label`.
- Bars start at zero. Motion is a 120ms fade, off under `prefers-reduced-motion`.

Do: sort categories by meaning (time, then rank) and keep the zero baseline.
Don't: use more than three series or colour bars by status; draw a goal as a `threshold`.
