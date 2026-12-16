# Knob

Group: Audio

Import: `import { Knob } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface KnobProps {
  'aria-label'?: string;
  bipolar?: boolean;
  className?: string;
  defaultValue?: number;
  disabled?: boolean;
  format?: (value: number) => ReactNode;
  id?: string;
  label?: string;
  layout?: 'stack' | 'inline';
  max?: number;
  min?: number;
  showValue?: boolean;
  size?: KnobSize;
  step?: number;
  value?: number;
  onValueChange?: (value: number) => void;
}
```

Rotary control with a square body, an arc track and an indicator line. The label and the formatted value sit under it.

- `min` (0), `max` (100), `step` (1), `value`/`defaultValue`, `onValueChange(number)`, `label`, `format(value)`, `showValue`, `size` (`sm`, `md`, `lg`), `disabled`.
- `id` goes to the slider element.
- `layout`: `stack` (default, label and value under the knob) or `inline` (value to the right, label above it, for dense table cells; leave `label` out to show only the value).
- `bipolar`: the arc fills from the centre, for pan or balance. It needs `min` below 0 and `max` above 0; the reset value is 0.
- Drag up or down to change it; hold Shift for fine control. The wheel (only while the knob has focus, and the page scrolls once it reaches `min` or `max`), arrow keys (one step), PageUp and PageDown (ten steps), Home and End also work.
- Double-click resets to `defaultValue` (`min`, or 0 when bipolar).
- Exposed as `role="slider"` with `aria-valuetext` set from `format`. Pass `aria-label` when `label` is not enough.

Do: use for settings that are tweaked by feel, such as gain and pan.
Don't: use it when people need to type an exact value; use an `Input`.
