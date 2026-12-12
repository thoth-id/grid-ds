# Meter

Group: Audio

Import: `import { Meter } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface MeterProps {
  value: MeterValue;
  unit?: 'db' | 'linear';
  min?: number;
  max?: number;
  orientation?: 'vertical' | 'horizontal';
  segments?: number;
  length?: number;
  thickness?: number;
  warnAt?: number;
  clipAt?: number;
  peak?: boolean;
  peakHold?: number;
  peakDecay?: number;
  peakStyle?: 'cell' | 'tick';
  clip?: boolean;
  onClipReset?: () => void;
  labels?: boolean;
  label?: string;
  className?: string;
}
```

Segmented level meter: square cells split by 1px gaps, vertical or horizontal, mono or stereo. The app pushes new values; the meter only animates the peak marker, which holds for 1.2s and then falls.

- `value`: a number for mono, `[left, right]` for stereo. `unit`: `db` (default, range -60 to 0) or `linear` (0 to 1). `min`/`max` change the range.
- Cells are `ink` while normal, `warning` above `warnAt` (default -12 dB or 0.7) and `danger` above `clipAt` (default -3 dB or 0.92). Unlit cells in those zones show a pale tint. The colour tells the level state, so keep a numeric readout next to it when it matters.
- `orientation`, `segments` (24 vertical, 32 horizontal), `length` and `thickness` in px (160 or 200, and 10).
- `peak` (default on), `peakHold` in ms, `peakDecay` in fractions of the range per second.
- `peakStyle`: `cell` (default, the peak lights a cell) or `tick` (a 1px ink line that holds the maximum for 1.5s by default, then falls).
- `clip`: adds a small lamp at the end of the meter. It turns `danger` when the level reaches `max` and stays lit until clicked; `onClipReset` is called on click.
- `labels` shows L and R beside a stereo meter.
- Exposed as `role="meter"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` ("L -12.0 dB, R -9.5 dB"). Set `label` to name it.

Do: update `value` at the audio frame rate you have (30 to 60 times per second is plenty).
Don't: use it for progress; use `Progress`.
