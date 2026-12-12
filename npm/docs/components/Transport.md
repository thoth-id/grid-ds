# Transport

Group: Audio

Import: `import { Transport } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface TransportProps {
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  recording?: boolean;
  defaultRecording?: boolean;
  onRecordingChange?: (recording: boolean) => void;
  loop?: boolean;
  defaultLoop?: boolean;
  onLoopChange?: (loop: boolean) => void;
  onStop?: () => void;
  onBack?: () => void;
  onForward?: () => void;
  controls?: Array<'back' | 'record' | 'forward' | 'loop'>;
  time?: number;
  duration?: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  disabled?: boolean;
  className?: string;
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
