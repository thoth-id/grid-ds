# Fader

Group: Audio

Import: `import { Fader } from '@geisonjr/grid';`

Props:

```ts
export interface FaderProps {
  value?: number;
  defaultValue?: number;
  onChange?: (db: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number[];
  orientation?: 'vertical' | 'horizontal';
  length?: number;
  label?: string;
  meter?: MeterValue;
  meterProps?: Partial<Omit<MeterProps, 'value' | 'orientation' | 'length'>>;
  format?: (db: number) => React.ReactNode;
  showValue?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}
```

Volume slider with a square cap and a dB scale in IBM Plex Mono. It can show a `Meter` beside the track.

- Values are in dB: `min` (-60), `max` (6), `step` (0.5), `value`/`defaultValue` (0 dB), `onChange(db)`. At `min` the readout says -inf.
- `ticks` lists the marked values between the ends (default 0, -6, -12, -24, -40). They are spaced evenly, so the travel is finer near 0 dB, like a real fader.
- `orientation`: `vertical` (default) or `horizontal`. `length` sets the track length in px (200 or 240).
- `meter`: a number or `[left, right]` in dB, drawn beside the track; `meterProps` passes options to the `Meter`.
- `label` names the slider for screen readers; `format(db)` and `showValue` change the readout; `disabled`.
- Click the track to jump, drag the cap to move it (Shift for fine control). Arrow keys move one step, PageUp and PageDown ten, Home and End go to the ends. Double-click resets to `defaultValue`.
- Exposed as `role="slider"` with `aria-valuetext` such as "-6.0 dB".

Do: give every fader a `label` that names its channel.
Don't: use it for non-audio values; use `Slider`.
