import { Fader } from '@thoth-dev/grid-ds'

export default function YourOwnScale() {
  return (
    <Fader
      format={(db) => (db <= -60 ? 'Off' : `${db} dB`)}
      label="Input trim"
      max={12}
      step={1}
      ticks={[6, 0, -6, -18, -36]}
    />
  )
}
