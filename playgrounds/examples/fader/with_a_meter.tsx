import { Fader } from '@thoth-dev/grid-ds'

export default function WithAMeter() {
  return (
    <div style={{ display: 'flex', gap: 32 }}>
      <Fader defaultValue={-4} label="Mic volume" meter={-18} />
      <Fader label="Master volume" meter={[-12, -9]} />
    </div>
  )
}
