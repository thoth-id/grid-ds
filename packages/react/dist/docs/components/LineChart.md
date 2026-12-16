# LineChart

Group: Data

Import: `import { LineChart } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface LineChartProps {
  axisFormat?: (value: number) => string;
  className?: string;
  format?: (value: number) => string;
  height?: number;
  label?: string;
  /** BCP 47 tag. Defaults to the GridProvider locale. */
  locale?: string;
  series: LineSeries[];
  thresholds?: ChartThreshold[];
  xFormat?: (x: number, full?: boolean) => string;
  yMax?: number;
  yMin?: number;
}
```

Lines for change over time: orders per day, latency per hour. Hand-drawn SVG that fills the width of its container.

- `series: [{name, data: [{x, y}]}]`. `x` is a number or an ISO date string (`2026-11-05`); dates get day or month ticks that fit the width, numbers get round ticks. Series may have different `x` values.
- The first series is a solid `ink` line, the next ones dashed `ink-muted` and dotted `ink-subtle`. A legend appears only with more than one series. Points are square and drawn only up to 16 points.
- `height` in px (default 240). `yMin`/`yMax` widen the range; ticks are rounded to nice values.
- `format` writes values (default `toLocaleString(locale)`), `axisFormat` shortens axis ticks, `xFormat(x, full)` writes x values (`full` is true in the popover and labels).
- `thresholds: [{value, label, tone}]` draws a dashed line with its label in `danger` (default), `warning` or `success`; status colours are used only here.
- Hover shows a crosshair and a square popover with every series at that x. Tab into the chart and use Left, Right, Home and End to move along the points; Escape hides the popover.
- Exposed as `role="img"` with `label` plus a hidden table with every value. Always set `label`.

Do: keep two or three series at most and put the unit in `format`.
Don't: fill under the line or use a status colour for a series; use a `threshold`.
