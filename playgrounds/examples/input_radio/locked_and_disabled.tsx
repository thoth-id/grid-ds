import { Input } from '@thoth-dev/grid-ds'

const DELIVERY = [
  { label: 'Standard', value: 'standard' },
  { label: 'Express', value: 'express' },
  { label: 'Pickup', value: 'pickup' }
]

export default function LockedAndDisabled() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Radio defaultValue="express" label="Locked" locked options={DELIVERY} />
      <Input.Radio defaultValue="express" disabled label="Disabled" options={DELIVERY} />
    </div>
  )
}
