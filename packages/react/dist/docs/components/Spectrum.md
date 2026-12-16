# Spectrum

Group: Audio

Import: `import { Spectrum } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface SpectrumProps {
  analyser?: AnalyserNode;
  bands?: number;
  bins?: number[];
  className?: string;
  fMax?: number;
  fMin?: number;
  height?: number;
  label?: string;
  max?: number;
  min?: number;
  mode?: 'bars' | 'line';
  sampleRate?: number;
}
```

Frequency analyser on a log axis (100, 1k, 10k) with ink bars or one line over `line` gridlines. The level axis is in dB.

- `bins`: dB values from low to high frequency, spread linearly up to `sampleRate / 2` (`sampleRate` is 48000 by default), like `AnalyserNode.getFloatFrequencyData`.
- `analyser`: pass a Web Audio `AnalyserNode` instead and the chart redraws on `requestAnimationFrame`. It stops while the chart is off screen or the tab is hidden.
- `mode`: `bars` (default, 48 bands) or `line` (120 points). `bands` overrides the count.
- `min` (-80) and `max` (0) in dB, `fMin` (20) and `fMax` (20000), `height` in px (160).
- Exposed as `role="img"` with a label such as "Host voice, peak 186 Hz at -3.2 dB". Set `label` to name it.

Do: feed it the analyser of the signal you also meter.
Don't: use it for a few discrete values; use a bar chart.
