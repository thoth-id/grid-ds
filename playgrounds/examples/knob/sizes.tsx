import { Knob } from '@thoth-dev/grid-ds'

export default function Sizes() {
  return (
    <div style={{ alignItems: 'flex-start', display: 'flex', gap: 32 }}>
      <Knob defaultValue={25} label="Low" size="sm" />
      <Knob defaultValue={50} label="Mid" />
      <Knob defaultValue={75} label="High" size="lg" />
    </div>
  )
}
