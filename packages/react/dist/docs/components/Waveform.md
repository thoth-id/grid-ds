# Waveform

Group: Audio

Import: `import { Waveform } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface WaveformProps {
  className?: string;
  defaultSelection?: WaveformSelection | null;
  defaultValue?: number;
  disabled?: boolean;
  duration: number;
  format?: 'abs' | 'pairs';
  height?: number;
  id?: string;
  label?: string;
  peaks: number[];
  selectable?: boolean;
  selection?: WaveformSelection | null;
  showTime?: boolean;
  step?: number;
  value?: number;
  onSelectionChange?: (selection: WaveformSelection | null) => void;
  onValueChange?: (seconds: number) => void;
}
```

Audio peaks with a time ruler (mm:ss, Mono), a playhead and an optional selected region.

- `peaks` and `duration` (seconds). `format`: `abs` (default, one 0..1 value per point) or `pairs` (min, max for each point, -1..1).
- `label` names the slider, `disabled` turns interaction off, `id` is set on the track.
- `value`/`defaultValue` is the playhead in seconds, `onValueChange(seconds)`. `height` in px (96), `step` for arrow keys in seconds (1), `showTime`.
- Click or drag anywhere to seek. With `selectable`, dragging in the waveform selects a region and dragging in the ruler scrubs; a click without movement seeks and clears the selection. `selection`/`defaultSelection` is `{ start, end }`, `onSelectionChange`.
- Keyboard: Left and Right seek by `step`, PageUp and PageDown by ten steps, Home and End jump to the ends. Shift with an arrow extends the selection (`selectable`). Escape clears it.
- The track is `role="slider"` and `aria-valuetext` reads "01:23 of 04:12, selection 01:36 to 02:11".

Do: precompute peaks once per file and pass them in.
Don't: feed raw samples; downsample first.
