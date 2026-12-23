import { Input } from '@thoth-dev/grid-ds'

const DELIVERY = [
  { label: 'Standard', value: 'standard' },
  { label: 'Express', value: 'express' },
  { label: 'Pickup', value: 'pickup' }
]

export default function AShortList() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Radio defaultValue="standard" label="Delivery" options={DELIVERY} />
    </div>
  )
}
