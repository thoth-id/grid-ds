import { Input } from '@thoth-dev/grid-ds'

const BILLING = [
  { label: 'Monthly', value: 'monthly' },
  { label: 'Yearly', value: 'yearly' }
]

export default function InARow() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 280 }}>
      <Input.Radio
        defaultValue="monthly"
        label="Billing"
        options={BILLING}
        orientation="horizontal"
      />
    </div>
  )
}
