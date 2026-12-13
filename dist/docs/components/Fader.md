# Fader

Group: Audio

Import: `import { Fader } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface FaderProps {
  unit?: 'db' | 'percent';
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  ticks?: number[];
  orientation?: 'vertical' | 'horizontal';
  length?: number;
  label?: string;
  meter?: MeterValue;
  meterProps?: Partial<Omit<MeterProps, 'value' | 'orientation' | 'length'>>;
  format?: (value: number) => React.ReactNode;
  showValue?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
}
```

Volume slider with a square cap and a dB scale in IBM Plex Mono. It can show a `Meter` beside the track.

- Values are in dB unless `unit` says otherwise: `min` (-60), `max` (6), `step` (0.5), `value`/`defaultValue` (0 dB), `onChange(db)`. At `min` the readout says -inf.
- `unit`: `db` (default) or `percent`. Percent runs 0 to 100 in steps of 1, reads "60%" (also in `aria-valuetext`, and "0%" at the bottom, not -inf) and defaults `ticks` to 0, 25, 50, 75, 100, evenly spaced. The `meter` still takes dB. `format` overrides the readout in both units.
- `ticks` lists the marked values between the ends (default 0, -6, -12, -24, -40). They are spaced evenly, so the travel is finer near 0 dB, like a real fader.
- `orientation`: `vertical` (default) or `horizontal`. `length` sets the track length in px (200 or 240).
- `meter`: a number or `[left, right]` in dB, drawn beside the track; `meterProps` passes options to the `Meter`.
- `label` names the slider for screen readers; `format(db)` and `showValue` change the readout; `disabled`.
- Click the track to jump, drag the cap to move it (Shift for fine control). Arrow keys move one step, PageUp and PageDown ten, Home and End go to the ends. Double-click resets to `defaultValue`.
- Exposed as `role="slider"` with `aria-valuetext` such as "-6.0 dB".

Do: give every fader a `label` that names its channel.
Don't: use it for non-audio values; use `Input.Slider`.
