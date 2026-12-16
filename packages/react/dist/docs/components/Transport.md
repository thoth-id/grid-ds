# Transport

Group: Audio

Import: `import { Transport } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TransportProps {
  className?: string;
  controls?: TransportControl[];
  defaultLoop?: boolean;
  defaultPlaying?: boolean;
  defaultRecording?: boolean;
  disabled?: boolean;
  duration?: number;
  label?: string;
  loop?: boolean;
  playing?: boolean;
  recording?: boolean;
  size?: TransportSize;
  time?: number;
  onBack?: () => void;
  onForward?: () => void;
  onLoopChange?: (loop: boolean) => void;
  onPlayingChange?: (playing: boolean) => void;
  onRecordingChange?: (recording: boolean) => void;
  onStop?: () => void;
}
```

Joined play, stop, record, loop, back and forward buttons with an optional time readout (mm:ss.mmm, Mono, tabular).

- Play: `playing`/`defaultPlaying`, `onPlayingChange(bool)`. The button switches between Play and Pause. Stop calls `onStop` and clears playing and recording.
- Record: `recording`/`defaultRecording`, `onRecordingChange`. It is the only control that uses `danger`, and only while recording. Its mark stays a round dot on purpose: it is the conventional record symbol and a square already means Stop. It is the one round shape besides radio dots.
- Glyphs are Material Symbols Sharp through `Icon`, 16px: `skip_previous`, `play_arrow`, `pause`, `stop`, `fiber_manual_record`, `skip_next`, `repeat`.
- Loop: `loop`/`defaultLoop`, `onLoopChange`. `onBack` and `onForward` handle the skip buttons.
- `controls` picks which optional buttons show, from `back`, `record`, `forward`, `loop` (all by default).
- `time` in seconds shows the readout; pass `duration` so long takes show hours. `size`, `label`, `disabled`.
- Space toggles play from anywhere inside it, except in text fields.

Do: drive `time` from your audio clock.
Don't: leave Record visible when the app cannot record; hide it with `controls`.
