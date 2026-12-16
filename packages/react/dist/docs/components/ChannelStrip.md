# ChannelStrip

Group: Audio

Import: `import { ChannelStrip } from '@thoth-dev/grid-ds';`

Props:

```ts
export interface ChannelStripProps {
  className?: string;
  defaultMuted?: boolean;
  defaultPan?: number;
  defaultSolo?: boolean;
  defaultVolume?: number;
  disabled?: boolean;
  label: string;
  length?: number;
  level?: MeterValue;
  muted?: boolean;
  pan?: number;
  solo?: boolean;
  volume?: number;
  onMutedChange?: (muted: boolean) => void;
  onPanChange?: (pan: number) => void;
  onSoloChange?: (solo: boolean) => void;
  onVolumeChange?: (db: number) => void;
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
