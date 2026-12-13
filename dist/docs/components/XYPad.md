# XYPad

Group: Audio

Import: `import { XYPad } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface XYPadProps {
  value?: XYValue;
  defaultValue?: XYValue;
  onChange?: (value: XYValue) => void;
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  step?: number;
  bigStep?: number;
  xLabel?: string;
  yLabel?: string;
  formatX?: (x: number) => string;
  formatY?: (y: number) => string;
  size?: number;
  showValue?: boolean;
  label?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}
```

Square 2D control with crosshair lines and a square handle, for pan on x and a send or depth on y.

- `value`/`defaultValue` as `{ x, y }`, `onChange`. Ranges `xMin`/`xMax` (-100 to 100) and `yMin`/`yMax` (0 to 100), `step` (1), `bigStep` (10, used with Shift).
- `xLabel` (Pan), `yLabel` (Send), `formatX` (L30, C, R25 for a -100 to 100 range) and `formatY` (percent), `size` in px (200), `showValue`.
- Drag with mouse, touch or pen. Arrow keys move one step, Shift moves `bigStep`. Double-click or Home resets to `defaultValue` (centre, bottom).
- Exposed as one `role="slider"`; `aria-valuenow` is x and `aria-valuetext` reads both, such as "Pan L30, Reverb 25%".

Do: use it when two parameters are tweaked together.
Don't: use it for a single value; use `Knob` or `Fader`.
