# ChannelStrip

Group: Audio

Import: `import { ChannelStrip } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChannelStripProps {
  label: string;
  level?: MeterValue;
  volume?: number;
  defaultVolume?: number;
  onVolumeChange?: (db: number) => void;
  pan?: number;
  defaultPan?: number;
  onPanChange?: (pan: number) => void;
  muted?: boolean;
  defaultMuted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  solo?: boolean;
  defaultSolo?: boolean;
  onSoloChange?: (solo: boolean) => void;
  length?: number;
  disabled?: boolean;
  className?: string;
}
```

One mixer channel as a bordered column: name, pan `Knob`, `Fader` with its `Meter`, and Mute and Solo toggles. Put strips side by side (in a flex row or a `Group`) and they share borders like a mixer.

- `label`: channel name; it also names the group and the controls for screen readers.
- `level`: number or `[left, right]` in dB pushed to the meter.
- `volume`/`defaultVolume` (dB) with `onVolumeChange`; `pan`/`defaultPan` (-100 to 100) with `onPanChange`; `muted`/`defaultMuted` with `onMutedChange`; `solo`/`defaultSolo` with `onSoloChange`. Each is controlled or uncontrolled.
- A muted strip dims its fader. Silencing the audio is up to the app.
- `length` sets the fader length in px (160); `disabled` turns off every control.

Do: lay out four to eight strips in one row and scroll the row on small screens.
Don't: nest strips in cards; the strip already has its own border.
